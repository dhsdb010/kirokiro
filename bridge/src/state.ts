// Round state folded from events. Same reducer feeds live mode and replay mode (R4.3).
import type { ZgEvent } from './parser.ts';
import type { AgentInfo } from './agent.ts';

export const SHOP_NAMES = ['a medkit', 'a shield', 'a sharp sword', 'a speed boost', 'a heat shield', 'an iron sword', 'a diamond sword', 'iron armor', 'diamond armor', 'a bow', 'a Pistol', 'a Rifle', 'a Flamethrower', 'a Blow Dart', 'a Sniper', 'an Elder Gun', 'a Zapper', 'a Gold Digger', 'a Rail Gun', 'a gun upgrade', 'gun ammo'];

export type FeedItem = { ts: number; type: string; text: string };
export type State = {
  wave: number;
  running: boolean;
  startedAt: number;
  players: Record<string, { kills: number; deaths: number; gold: number }>;
  feed: FeedItem[];
  votes: Record<string, number>;
  agents: Record<string, AgentInfo>;
  lastAction: string;
  skipped: number;
  // Echo balance per player (meta currency, kept across rounds) and the top workshop tier each one reached
  echoes: Record<string, number>;
  tiers: Record<string, number>;
};

export function initialState(): State {
  return { wave: 0, running: false, startedAt: 0, players: {}, feed: [], votes: {}, agents: {}, lastAction: '', skipped: 0, echoes: {}, tiers: {} };
}

function player(s: State, name: string) {
  return (s.players[name] ??= { kills: 0, deaths: 0, gold: 0 });
}

function push(s: State, type: string, text: string, ts: number) {
  s.feed.push({ ts, type, text });
  if (s.feed.length > 40) s.feed.shift();
}

export function applyEvent(s: State, e: ZgEvent, ts = Date.now()): State {
  const p = e.data.p;
  switch (e.type) {
    case 'round':
      s.running = e.data.state === 'start';
      if (s.running) {
        s.wave = 0;
        s.startedAt = ts;
        for (const k of Object.keys(s.players)) s.players[k] = { kills: 0, deaths: 0, gold: 0 };
      }
      push(s, 'round', `round ${e.data.state ?? ''}`.trim(), ts);
      break;
    case 'wave':
      s.wave = Number(e.data.n) || s.wave + 1;
      push(s, 'wave', `wave ${s.wave} begins`, ts);
      break;
    case 'kill':
      if (p) player(s, p).kills++;
      push(s, 'kill', `${p ?? '?'} killed a zombie`, ts);
      break;
    case 'gold': {
      // range check: a must be a whole number 0..10000
      const a = Number(e.data.a);
      if (p && Number.isInteger(a) && a >= 0 && a <= 10000) player(s, p).gold += a;
      else s.skipped++;
      break;
    }
    case 'death':
      if (p) player(s, p).deaths++;
      push(s, 'death', `${p ?? '?'} died`, ts);
      break;
    case 'buy': {
      const n = Number(e.data.n);
      if (p && Number.isInteger(n) && n >= 1 && n <= SHOP_NAMES.length) push(s, 'buy', `${p} bought ${SHOP_NAMES[n - 1]}`, ts);
      else s.skipped++;
      break;
    }
    case 'echo': {
      // a is the new balance, a whole number 0..100000. Not reset by a new round.
      const a = Number(e.data.a);
      if (p && Number.isInteger(a) && a >= 0 && a <= 100000) s.echoes[p] = a;
      else s.skipped++;
      break;
    }
    case 'enhance': {
      const n = Number(e.data.n);
      if (p && Number.isInteger(n) && n >= 1 && n <= 5) {
        s.tiers[p] = Math.max(s.tiers[p] ?? 0, n);
        push(s, 'enhance', `${p} enhanced a sword to +${n}`, ts);
      } else s.skipped++;
      break;
    }
    case 'cmd':
      s.lastAction = e.data.name ?? '';
      push(s, 'cmd', `command ${e.data.name ?? ''}`.trim(), ts);
      break;
    default:
      s.skipped++;
  }
  return s;
}

export function topVote(s: State): string | null {
  let best: string | null = null;
  let n = 0;
  for (const [k, v] of Object.entries(s.votes)) if (v > n) ((best = k), (n = v));
  return best;
}
