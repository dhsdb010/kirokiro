// SpacetimeDB module: round state, players, event log, votes, command queue.
// All writes go through reducers that range-check their input.
import { schema, table, t, SenderError } from 'spacetimedb/server';

const round = table(
  { name: 'round', public: true },
  {
    id: t.u8().primaryKey(), // always 1: a single live round
    wave: t.u32(),
    running: t.bool(),
    startedAtMs: t.f64(),
    lastAction: t.string(),
  },
);

const player = table(
  { name: 'player', public: true },
  {
    name: t.string().primaryKey(),
    kills: t.u32(),
    deaths: t.u32(),
    gold: t.u32(),
  },
);

const event = table(
  { name: 'event', public: true },
  {
    id: t.u64().primaryKey().autoInc(),
    kind: t.string(),
    text: t.string(),
    tsMs: t.f64(),
  },
);

const vote = table(
  { name: 'vote', public: true },
  {
    id: t.u64().primaryKey().autoInc(),
    wave: t.u32(),
    voter: t.string(),
    choice: t.string(),
  },
);

// The two AI companions, as they report themselves. Every field is checked in set_agent.
const agent = table(
  { name: 'agent', public: true },
  {
    name: t.string().primaryKey(),
    stance: t.string(),
    doing: t.string(),
    hp: t.u32(),
    gold: t.u32(),
    source: t.string(),
  },
);

const command = table(
  { name: 'command', public: true },
  {
    id: t.u64().primaryKey().autoInc(),
    cmd: t.string(),
    phrase: t.u32(),
    source: t.string(), // director | vote
    status: t.string(), // queued | sent | failed
  },
);

// Meta progress that outlives a match: the Echo balance and the best workshop tier reached.
// Game money (player.gold) stays per match and is reset at round start; this table is not.
const profile = table(
  { name: 'profile', public: true },
  {
    name: t.string().primaryKey(),
    echoes: t.u32(),
    bestTier: t.u32(),
  },
);

const spacetimedb = schema({ round, player, event, vote, command, agent, profile });
export default spacetimedb;

const COMMANDS = ['spawn_boss', 'drop_loot', 'taunt', 'heal_all'];
const VOTE_CHOICES = ['spawn_boss', 'drop_loot', 'heal_all'];
const PHRASES = 6; // must match TAUNTS.length in bridge/src/commands.ts
const MAX_EVENTS = 60;

function cleanName(s: string): string {
  const n = s.replace(/[^\x20-\x7e]/g, '').trim();
  if (n.length === 0 || n.length > 24) throw new SenderError('bad name');
  return n;
}

export const init = spacetimedb.init((ctx) => {
  ctx.db.round.insert({ id: 1, wave: 0, running: false, startedAtMs: 0, lastAction: '' });
});

function addEvent(ctx: any, kind: string, text: string, tsMs: number) {
  ctx.db.event.insert({ id: 0n, kind, text: text.slice(0, 120), tsMs });
  // keep the log short: drop the oldest rows
  const rows = [...ctx.db.event.iter()];
  if (rows.length > MAX_EVENTS) {
    rows.sort((a: any, b: any) => (a.id < b.id ? -1 : 1));
    for (const r of rows.slice(0, rows.length - MAX_EVENTS)) ctx.db.event.id.delete(r.id);
  }
}

function getRound(ctx: any) {
  return ctx.db.round.id.find(1) ?? ctx.db.round.insert({ id: 1, wave: 0, running: false, startedAtMs: 0, lastAction: '' });
}

// A parsed [ZG] line from the bridge. Unknown kinds are rejected.
export const record_event = spacetimedb.reducer(
  { kind: t.string(), p: t.string(), n: t.u32(), a: t.u32(), name: t.string(), state: t.string(), tsMs: t.f64() },
  (ctx, { kind, p, n, a, name, state, tsMs }) => {
    const r = getRound(ctx);
    switch (kind) {
      case 'round': {
        if (!['start', 'end', 'win', 'lose'].includes(state)) throw new SenderError('bad state');
        if (state === 'start') {
          for (const pl of [...ctx.db.player.iter()]) ctx.db.player.name.update({ ...pl, kills: 0, deaths: 0, gold: 0 });
          for (const v of [...ctx.db.vote.iter()]) ctx.db.vote.id.delete(v.id);
        }
        ctx.db.round.id.update({ ...r, running: state === 'start', wave: state === 'start' ? 0 : r.wave, startedAtMs: state === 'start' ? tsMs : r.startedAtMs });
        addEvent(ctx, 'round', `round ${state}`, tsMs);
        break;
      }
      case 'wave': {
        if (n < 1 || n > 1000) throw new SenderError('bad wave');
        ctx.db.round.id.update({ ...r, wave: n });
        for (const v of [...ctx.db.vote.iter()]) ctx.db.vote.id.delete(v.id); // new vote window per wave
        addEvent(ctx, 'wave', `wave ${n} begins`, tsMs);
        break;
      }
      case 'kill':
      case 'death':
      case 'gold': {
        const who = cleanName(p);
        const pl = ctx.db.player.name.find(who) ?? ctx.db.player.insert({ name: who, kills: 0, deaths: 0, gold: 0 });
        if (kind === 'gold') {
          if (a > 10000) throw new SenderError('bad gold');
          ctx.db.player.name.update({ ...pl, gold: pl.gold + a });
        } else if (kind === 'kill') {
          ctx.db.player.name.update({ ...pl, kills: pl.kills + 1 });
          addEvent(ctx, 'kill', `${who} killed a zombie`, tsMs);
        } else {
          ctx.db.player.name.update({ ...pl, deaths: pl.deaths + 1 });
          addEvent(ctx, 'death', `${who} died`, tsMs);
        }
        break;
      }
      case 'buy': {
        if (n < 1 || n > 21) throw new SenderError('bad item');
        const who = cleanName(p);
        addEvent(ctx, 'buy', `${who} bought ${['a medkit', 'a shield', 'a sharp sword', 'a speed boost', 'a heat shield', 'an iron sword', 'a diamond sword', 'iron armor', 'diamond armor', 'a bow', 'a Pistol', 'a Rifle', 'a Flamethrower', 'a Blow Dart', 'a Sniper', 'an Elder Gun', 'a Zapper', 'a Gold Digger', 'a Rail Gun', 'a gun upgrade', 'gun ammo'][n - 1]}`, tsMs);
        break;
      }
      case 'echo': {
        // a is the new balance printed by the datapack
        if (a > 100000) throw new SenderError('bad echoes');
        const who = cleanName(p);
        const pr = ctx.db.profile.name.find(who);
        if (pr) ctx.db.profile.name.update({ ...pr, echoes: a });
        else ctx.db.profile.insert({ name: who, echoes: a, bestTier: 0 });
        break;
      }
      case 'enhance': {
        if (n < 1 || n > 5) throw new SenderError('bad tier');
        const who = cleanName(p);
        const pr = ctx.db.profile.name.find(who);
        if (pr) ctx.db.profile.name.update({ ...pr, bestTier: Math.max(pr.bestTier, n) });
        else ctx.db.profile.insert({ name: who, echoes: 0, bestTier: n });
        addEvent(ctx, 'enhance', `${who} enhanced a sword to +${n}`, tsMs);
        break;
      }
      case 'cmd': {
        if (!COMMANDS.includes(name)) throw new SenderError('bad command');
        ctx.db.round.id.update({ ...r, lastAction: name });
        addEvent(ctx, 'cmd', `command ${name}`, tsMs);
        break;
      }
      default:
        throw new SenderError('unknown kind');
    }
  },
);

const AGENTS = ['Mira', 'Brannock'];
const STANCES = ['stick_with_player', 'hunt_nearest', 'focus_boss', 'retreat_heal'];
const DOING = ['idle', 'following', 'fighting', 'healing', 'shopping', 'holding', 'rescuing'];
const SOURCES = ['model', 'heuristic', 'rule'];
export const set_agent = spacetimedb.reducer(
  { name: t.string(), stance: t.string(), doing: t.string(), hp: t.u32(), gold: t.u32(), source: t.string() },
  (ctx, { name, stance, doing, hp, gold, source }) => {
    if (!AGENTS.includes(name) || !STANCES.includes(stance) || !DOING.includes(doing) || !SOURCES.includes(source)) throw new SenderError('bad agent');
    if (hp > 40 || gold > 100000) throw new SenderError('bad agent numbers');
    const row = { name, stance, doing, hp, gold, source };
    if (ctx.db.agent.name.find(name)) ctx.db.agent.name.update(row);
    else ctx.db.agent.insert(row);
  },
);

// Spectator vote: one per voter per wave window. Taunt is not votable.
export const cast_vote = spacetimedb.reducer({ voter: t.string(), choice: t.string() }, (ctx, { voter, choice }) => {
  if (!VOTE_CHOICES.includes(choice)) throw new SenderError('bad choice');
  const who = cleanName(voter);
  const r = getRound(ctx);
  for (const v of ctx.db.vote.iter()) if (v.voter === who) throw new SenderError('already voted');
  ctx.db.vote.insert({ id: 0n, wave: r.wave, voter: who, choice });
});

// The bridge calls this after it turns the winning vote into a command.
export const clear_votes = spacetimedb.reducer((ctx) => {
  for (const v of [...ctx.db.vote.iter()]) ctx.db.vote.id.delete(v.id);
});

export const queue_command = spacetimedb.reducer(
  { cmd: t.string(), phrase: t.u32(), source: t.string() },
  (ctx, { cmd, phrase, source }) => {
    if (!COMMANDS.includes(cmd)) throw new SenderError('bad command');
    if (phrase >= PHRASES) throw new SenderError('bad phrase');
    if (source !== 'director' && source !== 'vote') throw new SenderError('bad source');
    ctx.db.command.insert({ id: 0n, cmd, phrase, source, status: 'queued' });
  },
);

export const mark_command = spacetimedb.reducer({ id: t.u64(), status: t.string() }, (ctx, { id, status }) => {
  if (status !== 'sent' && status !== 'failed') throw new SenderError('bad status');
  const c = ctx.db.command.id.find(id);
  if (!c) throw new SenderError('no such command');
  ctx.db.command.id.update({ ...c, status });
});
