// The brain of an AI co-player. Pure functions, no Minecraft, easy to test.
// Rule (same as the Director): the model picks ONE stance from a fixed list.
// It never writes chat text or commands. Anything else falls back to the heuristic.

export const STANCES = ['stick_with_player', 'hunt_nearest', 'focus_boss', 'retreat_heal'];

export const PERSONAS = {
  Mira: {
    style: 'aggressive scout: likes to hunt, leaves a fight late',
    lean: 'hunt_nearest',
    lines: {
      wave: ['Surge incoming. Stay sharp.', 'Here they come again.', 'Count them as they fall.'],
      boss: ['That one is big. Everyone on it.', 'Focus the boss. I will take the left.'],
      hurt: ['I am hurt. Covering for a moment.', 'Need a breath. Hold the line.'],
      kill: ['One less.', 'Got it.'],
      win: ['The Breach is quiet. Good work.'],
      order_attack: ['Finally. Going in!', 'On it. Watch them drop.'],
      order_defend: ['Fine, I will guard you.', 'Staying close. Nothing touches you.'],
      order_retreat: ['Falling back!', 'Pulling out. Move!'],
      order_boss: ['The big one? Gladly.', 'Going for the boss.'],
      order_hold: ['Holding here.', 'I will not move from this spot.'],
      order_follow: ['Back on your six.', 'Following you.'],
      order_come: ['On my way.', 'Coming to you.'],
    },
  },
  Brannock: {
    style: 'steady guardian: stays close to the human and holds the line',
    lean: 'stick_with_player',
    lines: {
      wave: ['Steady now.', 'Shields up. Stay together.', 'Another wave. We hold.'],
      boss: ['Do not split up. We take it down together.', 'It remembers. So do we.'],
      hurt: ['Falling back to heal.', 'Eating something. Back in a moment.'],
      kill: ['Down.', 'That is how it is done.'],
      win: ['Rest easy. It is done.'],
      order_attack: ['Charging. Stay behind me.', 'As you say. Attack!'],
      order_defend: ['Shield up. I guard you.', 'At your side.'],
      order_retreat: ['Fall back with me!', 'Retreating. Stay together.'],
      order_boss: ['Everyone on the boss.', 'I will take its front.'],
      order_hold: ['I hold this ground.', 'Holding the line here.'],
      order_follow: ['Following.', 'With you.'],
      order_come: ['Coming.', 'To you, now.'],
    },
  },
};

// The shop. Same four items a human buys with /trigger buy set N. Costs must match the datapack.
export const SHOP = {
  1: { name: 'medkit', cost: 80 },
  2: { name: 'shield', cost: 120 },
  3: { name: 'sharp', cost: 200 },
  4: { name: 'speed', cost: 100 },
  5: { name: 'heat', cost: 90 },
};

// ctx: { gold, hp, hasFood, bossAlive, owned: { heat, shield, sharp } }. Returns 0 (buy nothing) or 1..5.
// Part 1 is the desert: the heat shield comes before the shield, so nobody keeps taking heat damage.
export function heuristicPurchase(ctx) {
  const can = (n) => ctx.gold >= SHOP[n].cost;
  if ((!ctx.hasFood || ctx.hp < 12) && can(1)) return 1;
  if (!ctx.owned?.heat && can(5)) return 5;
  if (!ctx.owned?.shield && can(2)) return 2;
  if (!ctx.owned?.sharp && can(3)) return 3;
  if (ctx.bossAlive && can(4)) return 4;
  return 0;
}

// Strict parse: {"item": 0..5}. Anything else is null.
export function parseItem(text) {
  try {
    const m = /\{[^{}]*\}/.exec(String(text));
    if (!m) return null;
    const j = JSON.parse(m[0]);
    return Number.isInteger(j.item) && j.item >= 0 && j.item <= 5 ? j.item : null;
  } catch {
    return null;
  }
}

export async function decidePurchase(ctx, env = process.env, fetchFn = fetch) {
  const fallback = heuristicPurchase(ctx);
  if (!env.LLM_API_KEY || !env.LLM_URL) return { item: fallback, source: 'heuristic' };
  try {
    const prompt =
      `You are ${ctx.persona ?? 'an AI teammate'} in a Minecraft zombie run. Gold ${ctx.gold}, health ${ctx.hp}/20, ` +
      `food in pack: ${ctx.hasFood}, boss alive: ${ctx.bossAlive}, own heat shield: ${!!ctx.owned?.heat}, own shield: ${!!ctx.owned?.shield}, own sharp sword: ${!!ctx.owned?.sharp}. ` +
      `The desert heat burns anyone without a heat shield. ` +
      `Shop: 1 medkit 80, 2 shield 120, 3 sharp sword 200, 4 speed boost 100, 5 heat shield 90, 0 buy nothing. ` +
      `Reply ONLY with JSON like {"item":2}.`;
    const r = await fetchFn(env.LLM_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${env.LLM_API_KEY}` },
      body: JSON.stringify({ model: env.LLM_MODEL ?? 'gpt-4o-mini', messages: [{ role: 'user', content: prompt }], max_tokens: 20 }),
      signal: AbortSignal.timeout(6000),
    });
    const j = await r.json();
    const item = parseItem(j?.choices?.[0]?.message?.content ?? '');
    // The model may pick only something it can afford. Otherwise the rule decides.
    if (item === null || (item > 0 && ctx.gold < SHOP[item].cost)) return { item: fallback, source: 'heuristic' };
    return { item, source: 'model' };
  } catch {
    return { item: fallback, source: 'heuristic' };
  }
}

export function pickLine(persona, kind, rand = Math.random) {
  const list = PERSONAS[persona]?.lines?.[kind];
  if (!list || list.length === 0) return null;
  return list[Math.min(list.length - 1, Math.floor(rand() * list.length))];
}

// ctx: { hp, hasFood, bossAlive, humanDist (null if no human), hostiles (count), persona }
export function heuristicStance(ctx) {
  if (ctx.hp <= 8 && ctx.hasFood) return 'retreat_heal';
  if (ctx.bossAlive) return 'focus_boss';
  if (ctx.humanDist != null && ctx.humanDist > 14) return 'stick_with_player';
  if (ctx.hostiles === 0 && ctx.humanDist != null) return 'stick_with_player';
  return PERSONAS[ctx.persona]?.lean === 'stick_with_player' && ctx.humanDist != null ? 'stick_with_player' : 'hunt_nearest';
}

// Strict parse of a model reply. Returns a stance name or null.
export function parseStance(text) {
  try {
    const m = /\{[^{}]*\}/.exec(String(text));
    if (!m) return null;
    const j = JSON.parse(m[0]);
    return STANCES.includes(j.stance) ? j.stance : null;
  } catch {
    return null;
  }
}

export function stancePrompt(ctx) {
  const p = PERSONAS[ctx.persona];
  return (
    `You are ${ctx.persona}, an AI teammate in a Minecraft zombie-survival run (${p?.style ?? 'fighter'}). ` +
    `Health ${ctx.hp}/20, food in pack: ${ctx.hasFood}, boss alive: ${ctx.bossAlive}, ` +
    `enemies near: ${ctx.hostiles}, distance to the human player: ${ctx.humanDist == null ? 'none' : Math.round(ctx.humanDist)}. ` +
    `Pick ONE stance. Reply ONLY with JSON like {"stance":"focus_boss"}. Allowed: ${STANCES.join(', ')}.`
  );
}

// Ask an OpenAI-style endpoint if configured, else the heuristic. Never throws. 6 s cap.
export async function decideStance(ctx, env = process.env, fetchFn = fetch) {
  const fallback = heuristicStance(ctx);
  // Safety first: a hurt agent with food always heals, whatever the model says.
  if (ctx.hp <= 6 && ctx.hasFood) return { stance: 'retreat_heal', source: 'rule' };
  if (!env.LLM_API_KEY || !env.LLM_URL) return { stance: fallback, source: 'heuristic' };
  try {
    const r = await fetchFn(env.LLM_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${env.LLM_API_KEY}` },
      body: JSON.stringify({
        model: env.LLM_MODEL ?? 'gpt-4o-mini',
        messages: [{ role: 'user', content: stancePrompt(ctx) }],
        max_tokens: 30,
      }),
      signal: AbortSignal.timeout(6000),
    });
    const j = await r.json();
    const s = parseStance(j?.choices?.[0]?.message?.content ?? '');
    return s ? { stance: s, source: 'model' } : { stance: fallback, source: 'heuristic' };
  } catch {
    return { stance: fallback, source: 'heuristic' };
  }
}
