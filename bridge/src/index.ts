// Bridge main loop: tail the log -> SpacetimeDB (+ local state for the SSE fallback).
// Director/votes -> command table -> drained here -> RCON.
// Env: MC_LOG, RCON_HOST, RCON_PORT, RCON_PASSWORD, PORT, REPLAY=1, REPLAY_MS,
//      STDB_HOST (default http://127.0.0.1:3000), STDB_DB (default arena), STDB=off,
//      DIRECTOR_MS (default 20000), DRY_RUN=1, LLM_URL, LLM_API_KEY, LLM_MODEL
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseLine } from './parser.ts';
import { applyEvent, initialState, topVote } from './state.ts';
import { buildRcon, isCommandName, clampPhrase } from './commands.ts';
import { direct } from './director.ts';
import { Rcon } from './rcon.ts';
import { createServer } from './server.ts';
import { Stdb, toReducerArgs } from './stdb.ts';
import { joinedName, profileQuery, restoreCommand } from './profile.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const state = initialState();
const port = Number(process.env.PORT ?? 8787);
const stdb = process.env.STDB === 'off' ? null : new Stdb(process.env.STDB_HOST ?? 'http://127.0.0.1:3000', process.env.STDB_DB ?? 'arena');
const dryRun = process.env.DRY_RUN === '1';

const { server, broadcast } = createServer({
  webDir: path.join(root, 'web'),
  replayDir: path.join(root, 'replay'),
  getState: () => state,
  stdbHint: stdb ? { host: stdb.base.replace(/^http/, 'ws'), db: stdb.db } : null,
  async onAgent(info) {
    state.agents[info.name] = info;
    broadcast();
    if (stdb) await stdb.call('set_agent', [info.name, info.stance, info.doing, info.hp, info.gold, info.source]);
  },
  async onVote(voter, choice) {
    if (stdb) return stdb.call('cast_vote', [voter, choice]);
    state.votes[choice] = (state.votes[choice] ?? 0) + 1;
    broadcast();
    return true;
  },
});

// A player joined: put their saved Echo balance back (SpacetimeDB first, else what this bridge saw).
async function restoreEchoes(name: string) {
  let saved: unknown = state.echoes[name];
  const q = profileQuery(name);
  if (stdb && q) {
    const row = (await stdb.sql(q))[0];
    if (row) saved = row.echoes;
  }
  if (saved === undefined) return;
  const cmd = restoreCommand(name, saved);
  if (!cmd) return;
  if (dryRun || !rcon) return console.log(`[dry-run restore] ${cmd}`);
  try {
    await rcon.command(cmd);
    console.log(`[restore] ${name} af_echo ${saved}`);
  } catch (err) {
    console.error('restore failed:', (err as Error).message);
  }
}

function ingest(line: string) {
  const joined = joinedName(line);
  if (joined) setTimeout(() => void restoreEchoes(joined), 1500); // after the join tick has run
  const e = parseLine(line);
  if (!e) return;
  const ts = Date.now();
  applyEvent(state, e, ts);
  console.log('event', JSON.stringify(e));
  broadcast();
  if (stdb) void stdb.call('record_event', toReducerArgs(e.type, e.data, ts));
}

// --- RCON (optional) ---
let rcon: Rcon | null = null;
async function connectRcon() {
  if (!process.env.RCON_PASSWORD) return;
  // Kept even if the first login fails: every command logs in again when the connection is gone
  // (the Minecraft server restarted, or was not up yet).
  rcon = new Rcon(process.env.RCON_HOST ?? '127.0.0.1', Number(process.env.RCON_PORT ?? 25575), process.env.RCON_PASSWORD);
  try {
    await rcon.connect();
    console.log('RCON connected');
  } catch (err) {
    console.error('RCON not up yet, will retry on the next command:', (err as Error).message);
  }
}

// Validate, then send. Returns true if sent (or dry-run logged).
async function runCommand(name: unknown, phrase: unknown, source: string): Promise<boolean> {
  if (!isCommandName(name)) return false;
  const text = buildRcon(name, clampPhrase(phrase));
  state.lastAction = `${name} (${source})`;
  if (dryRun || !rcon) {
    console.log(`[dry-run ${source}] ${name} -> ${text}`);
    return true;
  }
  try {
    await rcon.command(text);
    console.log(`[${source}] ${name} -> ${text}`);
    return true;
  } catch (err) {
    console.error('RCON failed:', (err as Error).message);
    return false;
  }
}

// --- Log tail ---
function tail(file: string) {
  let pos = fs.existsSync(file) ? fs.statSync(file).size : 0;
  let rest = '';
  setInterval(() => {
    if (!fs.existsSync(file)) return;
    const size = fs.statSync(file).size;
    if (size < pos) pos = 0; // log rotated
    if (size === pos) return;
    const fd = fs.openSync(file, 'r');
    const buf = Buffer.alloc(size - pos);
    fs.readSync(fd, buf, 0, buf.length, pos);
    fs.closeSync(fd);
    pos = size;
    const lines = (rest + buf.toString('utf8')).split('\n');
    rest = lines.pop() ?? '';
    for (const l of lines) ingest(l);
  }, 500);
}

// --- Director + votes: both only ever ENQUEUE a command. The drain loop sends it. ---
async function enqueue(cmd: string, phrase: number, source: 'director' | 'vote') {
  if (!isCommandName(cmd)) return;
  if (stdb) await stdb.call('queue_command', [cmd, clampPhrase(phrase), source]);
  else await runCommand(cmd, phrase, source); // no DB: send directly
}

function startDirector() {
  const every = Number(process.env.DIRECTOR_MS ?? 20000);
  setInterval(async () => {
    // With a database, the round row is the truth (the log may be tailed by another bridge).
    const running = stdb ? (await stdb.sql('SELECT * FROM round'))[0]?.running === true : state.running;
    if (!running) return;
    let winner: string | null = null;
    if (stdb) {
      const votes = await stdb.sql('SELECT * FROM vote');
      const tally: Record<string, number> = {};
      for (const v of votes) tally[String(v.choice)] = (tally[String(v.choice)] ?? 0) + 1;
      winner = Object.entries(tally).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
    } else {
      winner = topVote(state);
    }
    if (winner) {
      state.votes = {};
      if (stdb) await stdb.call('clear_votes', []);
      await enqueue(winner, 0, 'vote');
    } else {
      const pick = await direct(state);
      await enqueue(pick.name, pick.phrase, 'director');
    }
    broadcast();
  }, every);
}

let draining = false;
function startDrain() {
  if (!stdb) return;
  setInterval(async () => {
    if (draining) return;
    draining = true;
    try {
      const rows = await stdb.sql("SELECT * FROM command WHERE status = 'queued'");
      rows.sort((a, b) => (BigInt(a.id as number | bigint) < BigInt(b.id as number | bigint) ? -1 : 1));
      for (const r of rows) {
        const ok = await runCommand(r.cmd, r.phrase, String(r.source));
        await stdb.call('mark_command', [r.id, ok ? 'sent' : 'failed']);
        if (ok && isCommandName(r.cmd)) state.lastAction = `${r.cmd} (${r.source})`;
      }
    } finally {
      draining = false;
    }
  }, 1000);
}

server.listen(port, '127.0.0.1', () => console.log(`Arena page: http://127.0.0.1:${port}`));

if (process.env.REPLAY) {
  const lines = fs.readFileSync(path.join(root, 'replay/sample.log'), 'utf8').split('\n');
  const delay = Number(process.env.REPLAY_MS ?? 700);
  let i = 0;
  const timer = setInterval(() => {
    if (i >= lines.length) return clearInterval(timer);
    ingest(lines[i++]);
  }, delay);
  startDirector();
  startDrain();
} else {
  await connectRcon();
  const log = process.env.MC_LOG;
  if (log) tail(log);
  else console.log('MC_LOG not set. Use REPLAY=1 or set MC_LOG.');
  startDirector();
  startDrain();
}
