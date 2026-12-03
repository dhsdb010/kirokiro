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
    },
  },
};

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
