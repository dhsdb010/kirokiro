// AI co-players: bots that join the arena as real players and fight beside the human.
// Run ON the server:  set -a; . ~/.arena.env; set +a; node bot/coplayers.mjs
//
// Safety rules (same spirit as the Director):
//  - The model only picks a STANCE from a fixed list. Code does all moving and fighting.
//  - Chat lines come from fixed lists in agent-brain.mjs. The bots never read player chat as orders.
//  - Bots have no RCON and no commands. They act only as players do.
// Env: AGENTS="Mira,Brannock"  MC_PORT=25570  MC_VERSION=1.21.11  LLM_URL LLM_API_KEY LLM_MODEL
import mineflayer from 'mineflayer';
import pf from 'mineflayer-pathfinder';
import { decideStance, decidePurchase, pickLine, PERSONAS, SHOP } from './agent-brain.mjs';
import { Trail, StuckTracker, formationTarget, shouldRescue, chooseTarget, orderMove, ORDERS, ORDER_STANCE, GAP, SIDE, FAR_LIMIT } from './follow.mjs';

const { pathfinder, Movements, goals } = pf;
const NAMES = (process.env.AGENTS ?? 'Mira,Brannock').split(',').map((s) => s.trim()).filter((n) => PERSONAS[n]);
const PORT = Number(process.env.MC_PORT ?? 25570);
const VERSION = process.env.MC_VERSION ?? '1.21.11';
// follow = walk the player's breadcrumb trail in formation (default). squad = old free-roaming pathfinder mode.
const MODE = process.env.MODE === 'squad' ? 'squad' : 'follow';
const SWORDS = ['netherite_sword', 'diamond_sword', 'iron_sword', 'stone_sword', 'wooden_sword'];
const FOOD = ['golden_apple', 'cooked_beef'];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let stopping = false;

function startAgent(name) {
  const bot = mineflayer.createBot({ host: '127.0.0.1', port: PORT, username: name, version: VERSION });
  bot.loadPlugin(pathfinder);
  const st = {
    stance: 'stick_with_player', decideAt: 0, attackAt: 0, sayAt: {}, eating: false, hurtSaid: false,
    gold: 0, owned: {}, shopAt: 0,
    doing: 'idle', source: 'heuristic', reportAt: 0, shopUntil: 0, rescueUntil: 0,
    order: null, holdPos: null, // a squad order from the human (follow.mjs ORDERS), or null: the AI picks
    hold: false, trail: new Trail(), stuck: new StuckTracker(), rescueAt: 0, playerTarget: null, humanSwingAt: 0, defendAt: 0,
  };
  const log = (...a) => console.log(`[${name}]`, ...a);

  const say = (kind, delay = 0) => {
    const now = Date.now();
    if ((st.sayAt[kind] ?? 0) > now - 20000) return; // at most one line per kind per 20 s
    st.sayAt[kind] = now;
    const line = pickLine(name, kind);
    if (line) setTimeout(() => bot.chat(line), delay + Math.floor(Math.random() * 1500));
  };

  const isAgent = (n) => NAMES.includes(n);
  // Spectators (a downed player, or the camera account riding in our head) are not someone to follow.
  const humans = () => Object.values(bot.players).filter((p) => p.gamemode !== 3).map((p) => p.entity).filter((e) => e && e !== bot.entity && !isAgent(e.username));
  const dist = (e) => bot.entity.position.distanceTo(e.position);
  // Every hostile mob the waves send, plus the boss bodies that are not hostile mobs in vanilla.
  const BOSS_BODIES = ['zombie', 'iron_golem', 'ravager'];
  const hostiles = () => Object.values(bot.entities).filter((e) => (e.type === 'hostile' || BOSS_BODIES.includes(e.name)) && e.position && dist(e) < 48);
  // Bosses carry a custom name. If the name is not readable, any enemy can be the target.
  const BOSS_NAMES = ['Rotgut', 'Pale Matron', 'Sandcaller', 'Tidebreaker', 'Ironclad', 'Ember Choir', 'Breeze Tyrant', 'Brute King', 'Hollow Knight', 'Heart of the Breach'];
  const isBoss = (e) => { const m = JSON.stringify(e.metadata ?? []); return BOSS_NAMES.some((n) => m.includes(n)); };
  const bossBar = () => Object.values(bot.bossBars ?? {}).some((b) => b?.title?.toString?.().includes('Rotgut') || b?.health > 0);
  const food = () => bot.inventory.items().find((i) => FOOD.includes(i.name));
  const nearest = (list) => list.sort((a, b) => dist(a) - dist(b))[0];

  async function equipBest() {
    const have = bot.inventory.items();
    for (const s of SWORDS) {
      const it = have.find((i) => i.name === s);
      if (it) {
        if (bot.heldItem?.name !== s) await bot.equip(it, 'hand').catch(() => {});
        return;
      }
    }
  }

  async function heal() {
    if (st.eating) return;
    const f = food();
    if (!f || bot.health >= 16) return;
    st.eating = true;
    try {
      await bot.equip(f, 'hand');
      await bot.consume();
    } catch {
      /* interrupted: try again next loop */
    } finally {
      st.eating = false;
      await equipBest();
    }
  }

  function follow(entity, range) {
    bot.pathfinder.setGoal(new goals.GoalFollow(entity, range), true);
  }

  const stopMoving = () => { for (const c of ['forward', 'sprint', 'jump']) bot.setControlState(c, false); };

  // Walk straight at a point. Jump when blocked. No route planning: the point is on the player's own trail.
  function steerTo(pos, { sprint = false, stopDist = 0.8 } = {}) {
    const me = bot.entity.position;
    const dx = pos.x - me.x;
    const dz = pos.z - me.z;
    if (Math.hypot(dx, dz) < stopDist) { stopMoving(); return; }
    bot.look(Math.atan2(-dx, -dz), 0, true);
    bot.setControlState('forward', true);
    bot.setControlState('sprint', sprint);
    bot.setControlState('jump', bot.entity.isCollidedHorizontally || pos.y - me.y > 0.8);
  }

  // Follow mode: stand on the player's trail, beside and behind. Fight what the player fights.
  // Returns the enemy to hit this tick, or null.
  function followMove(hs, hu, now) {
    if (!hu) {
      // No human to follow (a lobby or a test): fight what is near, otherwise wait.
      const t = nearest(hs);
      if (t) { steerTo(t.position, { sprint: true, stopDist: 2.2 }); return t; }
      stopMoving();
      return null;
    }
    st.trail.push(hu.position);
    const me = bot.entity.position;
    const dHuman = dist(hu);
    const spot = formationTarget(st.trail.points, hu.position, GAP, SIDE[name] ?? 1.6);
    if (st.order) {
      // A squad order from the human: follow.mjs orderMove says whom to hit and where to stand.
      const o = orderMove({
        order: st.order, human: hu.position, self: me, holdPos: st.holdPos,
        enemies: hs.map((e) => ({ id: e.id, pos: e.position, boss: isBoss(e), ent: e })),
      });
      const to = o.moveTo ?? spot;
      // a companion that is far behind still gets the rescue teleport, except on a hold order
      if (st.order !== 'hold') {
        st.stuck.update(me, Math.hypot(to.x - me.x, to.z - me.z) > 1.5, now);
        if (dHuman > FAR_LIMIT + 8 && now - st.rescueAt > 6000) { st.rescueAt = now; st.rescueUntil = now + 2500; stopMoving(); bot.chat('/trigger rescue set 1'); return null; }
      }
      steerTo(to, { sprint: !!o.target || st.order === 'retreat' || dHuman > 4.5, stopDist: o.target ? 2.2 : 0.9 });
      return o.target?.ent ?? null;
    }
    st.stuck.update(me, Math.hypot(spot.x - me.x, spot.z - me.z) > 1.5, now);
    if (shouldRescue({ distToHuman: dHuman, stuckMs: st.stuck.stuckMs(now), sinceRescueMs: now - st.rescueAt })) {
      st.rescueAt = now;
      st.rescueUntil = now + 2500;
      log(`rescue (${dHuman > FAR_LIMIT ? 'far' : 'stuck'})`);
      st.trail.clear();
      st.stuck.reset(now);
      stopMoving();
      bot.chat('/trigger rescue set 1'); // the datapack teleports us to the player's side
      return null;
    }
    const target = chooseTarget({
      stance: st.stance,
      enemies: hs.map((e) => ({ id: e.id, pos: e.position, boss: isBoss(e), ent: e })),
      human: hu.position,
      self: me,
      playerTargetId: st.playerTarget && now - st.playerTarget.at < 8000 ? st.playerTarget.id : null,
      defendActive: now - st.defendAt < 3000,
    });
    if (target) { steerTo(target.pos, { sprint: true, stopDist: 2.2 }); return target.ent; }
    steerTo(spot, { sprint: dHuman > 4.5, stopDist: 0.9 });
    return null;
  }

  async function report() {
    try {
      await fetch(`${process.env.BRIDGE_URL ?? 'http://127.0.0.1:8787'}/api/agent`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-agent-token': process.env.AGENT_TOKEN ?? '' },
        body: JSON.stringify({ name, stance: st.stance, doing: st.doing, hp: Math.round(bot.health ?? 20), gold: Math.max(0, st.gold), source: st.source }),
        signal: AbortSignal.timeout(1500),
      });
    } catch {
      /* the dashboard is optional: never let it slow the game down */
    }
  }

  async function step() {
    if (!bot.entity) return;
    const hs = hostiles();
    const hu = nearest(humans());
    const now = Date.now();

    if (st.order) {
      // the human's order wins over the model until the human says "follow"
      st.stance = ORDER_STANCE[st.order] ?? st.stance;
      st.source = 'order';
    } else if (now >= st.decideAt) {
      st.decideAt = now + 6000;
      const ctx = {
        hp: bot.health ?? 20,
        hasFood: !!food(),
        bossAlive: bossBar(),
        humanDist: hu ? dist(hu) : null,
        hostiles: hs.length,
        persona: name,
      };
      const d = await decideStance(ctx);
      if (d.stance !== st.stance) log(`stance ${st.stance} -> ${d.stance} (${d.source})`);
      st.stance = d.stance;
      st.source = d.source;
    }

    // Eat on your own when hurt and no enemy is close, whatever the stance.
    if (bot.health < 13 && !st.eating && !hs.some((e) => dist(e) < 6)) void heal();
    // Shop with the same /trigger a human uses, only when no enemy is close. The model picks an item number.
    if (now >= st.shopAt && !st.eating && !hs.some((e) => dist(e) < 10)) {
      st.shopAt = now + 8000;
      const d = await decidePurchase({
        gold: st.gold, hp: bot.health ?? 20, hasFood: !!food(), bossAlive: bossBar(), owned: st.owned, persona: name,
      });
      if (d.item > 0) {
        log(`buys ${SHOP[d.item].name} (${d.source}), gold ${st.gold}`);
        st.shopUntil = now + 3000;
        st.gold -= SHOP[d.item].cost; // corrected below if the server says it failed
        if (d.item === 5) st.owned.heat = true;
        if (d.item === 2) st.owned.shield = true;
        if (d.item === 3) st.owned.sharp = true;
        bot.chat(`/trigger buy set ${d.item}`);
      }
    }

    if (bot.health <= 8 && !st.hurtSaid) { st.hurtSaid = true; say('hurt'); }
    if (bot.health > 14) st.hurtSaid = false;

    let target = null;
    if (st.hold) {
      stopMoving(); // results screen: stay put
    } else if (MODE === 'follow') {
      if (st.stance === 'retreat_heal') void heal();
      target = followMove(hs, hu, now);
    } else if (st.stance === 'retreat_heal') {
      void heal();
      if (hu) follow(hu, 3);
    } else if (st.stance === 'stick_with_player' && hu) {
      follow(hu, 3);
      target = nearest(hs.filter((e) => dist(e) < 4));
    } else if (st.stance === 'focus_boss') {
      target = hs.find(isBoss) ?? nearest(hs);
      if (target) follow(target, 2);
      else if (hu) follow(hu, 3);
    } else {
      target = nearest(hs);
      if (target) follow(target, 2);
      else if (hu) follow(hu, 3);
    }

    // Tell the dashboard what we are doing. The bridge checks every field against fixed lists.
    st.doing = st.hold ? 'holding' : st.eating ? 'healing' : now < st.shopUntil ? 'shopping' : now < st.rescueUntil ? 'rescuing' : target ? 'fighting' : hu ? 'following' : 'idle';
    if (now >= st.reportAt) {
      st.reportAt = now + 1500;
      void report();
    }

    if (target && dist(target) < 3.4 && now >= st.attackAt && !st.eating) {
      st.attackAt = now + 650; // sword cooldown
      await bot.lookAt(target.position.offset(0, 1.4, 0), true);
      bot.attack(target);
    }
  }

  bot.once('spawn', async () => {
    const mv = new Movements(bot);
    mv.canDig = false; // never break blocks
    mv.allowSprinting = true;
    bot.pathfinder.setMovements(mv);
    log(`joined (${PERSONAS[name].style}) mode=${MODE}`);
    // What the player attacks becomes our target. When the player is hurt we defend.
    bot.on('entitySwingArm', (e) => {
      if (e !== bot.entity && e.type === 'player' && !isAgent(e.username)) st.humanSwingAt = Date.now();
    });
    bot.on('entityHurt', (e) => {
      const now = Date.now();
      if (e.type === 'player' && !isAgent(e.username)) { st.defendAt = now; return; }
      if (e.name === 'zombie' && now - st.humanSwingAt < 600) {
        const hu = nearest(humans());
        if (hu && e.position.distanceTo(hu.position) < 6) st.playerTarget = { id: e.id, at: now };
      }
    });
    setInterval(() => { void equipBest(); }, 3000);
    const loop = async () => {
      try { await step(); } catch (e) { log('step error', e.message); }
      if (!stopping) setTimeout(loop, 150);
    };
    loop();
  });

  // Only server-made [ZG] lines trigger chatter. Player chat is never read.
  bot.on('messagestr', (msg) => {
    let m;
    if (/^<[^<>\s]+>/.test(msg)) return; // player chat is never read
    // Track our own gold from the server's gold lines. A run starts everyone with 100.
    const g = new RegExp(`\\[ZG\\] gold p=${name} a=(\\d{1,5})\\b`).exec(msg);
    if (g) st.gold += Number(g[1]);
    else if (/\[ZG\] round state=start/.test(msg)) { st.gold = 100; st.owned = {}; st.hold = false; st.order = null; }
    // A squad order: a fixed server line made by the datapack from /trigger order. Only listed orders count.
    else if ((m = /^\[ZG\] order o=([a-z]+)$/.exec(msg)) && ORDERS.includes(m[1])) {
      const o = m[1];
      st.order = o === 'follow' || o === 'come' ? null : o;
      st.holdPos = o === 'hold' && bot.entity ? bot.entity.position.clone() : null;
      st.decideAt = 0;
      st.sayAt[`order_${o}`] = 0;
      log(`order ${o}`);
      say(`order_${o}`, 200);
      return;
    }
    else if (/Not enough gold/.test(msg)) { st.gold = 0; st.owned = {}; } // our count was off: wait for more kills
    if ((m = /\[ZG\] wave n=(\d+)/.exec(msg))) say(Number(m[1]) === 5 ? 'boss' : 'wave', 1000);
    else if (/\[ZG\] round state=win/.test(msg)) { st.hold = true; say('win', 1500); }
    else if (/\[ZG\] round state=lose/.test(msg)) st.hold = true; // stand on the podium pedestal until the lobby reopens
    else if (/^\[AFTERFALL\] lobby open/.test(msg)) st.hold = false;
    else if (new RegExp(`\\[ZG\\] kill p=${name}\\b`).test(msg) && Math.random() < 0.2) say('kill');
  });

  bot.on('kicked', (r) => log('kicked:', JSON.stringify(r)));
  bot.on('error', (e) => log('error:', e.message));
  bot.on('end', async () => {
    if (stopping) return;
    log('disconnected, rejoining in 5 s');
    await sleep(5000);
    startAgent(name);
  });
  return bot;
}

const bots = NAMES.map(startAgent);
const quit = () => { stopping = true; for (const b of bots) b.quit(); setTimeout(() => process.exit(0), 500); };
process.on('SIGTERM', quit);
process.on('SIGINT', quit);
console.log(`AI co-players starting: ${NAMES.join(', ')} -> 127.0.0.1:${PORT}`);
