// Round state folded from events. Same reducer feeds live mode and replay mode (R4.3).
import type { ZgEvent } from './parser.ts';

export type FeedItem = { ts: number; type: string; text: string };
export type State = {
  wave: number;
  running: boolean;
  players: Record<string, { kills: number; deaths: number }>;
  feed: FeedItem[];
  votes: Record<string, number>;
  skipped: number;
};

export function initialState(): State {
  return { wave: 0, running: false, players: {}, feed: [], votes: {}, skipped: 0 };
}

function player(s: State, name: string) {
  return (s.players[name] ??= { kills: 0, deaths: 0 });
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
        for (const k of Object.keys(s.players)) s.players[k] = { kills: 0, deaths: 0 };
      }
      push(s, 'round', `round ${e.data.state ?? ''}`.trim(), ts);
      break;
    case 'wave':
      s.wave = Number(e.data.n) || s.wave + 1;
      push(s, 'wave', `wave ${s.wave} begins`, ts);
      break;
    case 'kill':
      if (p) player(s, p).kills++;
      push(s, 'kill', `${p ?? '?'} killed a ${e.data.mob ?? 'mob'}`, ts);
      break;
    case 'death':
      if (p) player(s, p).deaths++;
      push(s, 'death', `${p ?? '?'} died`, ts);
      break;
    case 'cmd':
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
