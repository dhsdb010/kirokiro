// Bridge main loop: tail the log -> state -> SSE page; Director/votes -> RCON.
// Env: MC_LOG (path to latest.log), RCON_HOST, RCON_PORT, RCON_PASSWORD, PORT, REPLAY=1,
//      LLM_URL, LLM_API_KEY, LLM_MODEL
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseLine } from './parser.ts';
import { applyEvent, initialState, topVote } from './state.ts';
import { buildRcon, isCommandName } from './commands.ts';
import { direct } from './director.ts';
import { Rcon } from './rcon.ts';
import { createServer } from './server.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const state = initialState();
const port = Number(process.env.PORT ?? 8787);

const { server, broadcast } = createServer({
  webDir: path.join(root, 'web'),
  replayDir: path.join(root, 'replay'),
  getState: () => state,
  onVote(voter, choice) {
    state.votes[choice] = (state.votes[choice] ?? 0) + 1;
    broadcast();
    return true;
  },
});

function ingest(line: string) {
  const e = parseLine(line);
  if (e) {
    applyEvent(state, e);
    console.log('event', JSON.stringify(e));
    broadcast();
  }
}

// --- RCON (optional) ---
let rcon: Rcon | null = null;
async function connectRcon() {
  if (!process.env.RCON_PASSWORD) return;
  try {
    rcon = new Rcon(process.env.RCON_HOST ?? '127.0.0.1', Number(process.env.RCON_PORT ?? 25575), process.env.RCON_PASSWORD);
    await rcon.connect();
    console.log('RCON connected');
  } catch (err) {
    console.error('RCON unavailable:', (err as Error).message);
    rcon = null;
  }
}

async function runCommand(name: string, phrase: number, source: string) {
  if (!isCommandName(name)) return;
  const text = buildRcon(name, phrase);
  state.lastAction = `${name} (${source})`;
  console.log(`[${source}] ${name} -> ${text}`);
  if (!rcon) return;
  try {
    await rcon.command(text);
  } catch (err) {
    console.error('RCON failed:', (err as Error).message);
  }
}

// --- Log tail: remember byte offset, read new bytes, split on newline ---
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

// --- Director loop: every 20 s, a winning vote beats the model ---
function startDirector() {
  setInterval(async () => {
    if (!state.running) return;
    const vote = topVote(state);
    if (vote) {
      state.votes = {};
      await runCommand(vote, 0, 'vote');
    } else {
      const pick = await direct(state);
      await runCommand(pick.name, pick.phrase, 'director');
    }
    broadcast();
  }, 20000);
}

server.listen(port, '127.0.0.1', () => console.log(`Arena page: http://127.0.0.1:${port}`));

if (process.env.REPLAY) {
  // Feed the sample log through the same ingest path, one line at a time.
  const lines = fs.readFileSync(path.join(root, 'replay/sample.log'), 'utf8').split('\n');
  const delay = Number(process.env.REPLAY_MS ?? 700);
  let i = 0;
  const timer = setInterval(() => {
    if (i >= lines.length) return clearInterval(timer);
    ingest(lines[i++]);
  }, delay);
} else {
  await connectRcon();
  const log = process.env.MC_LOG;
  if (log) tail(log);
  else console.log('MC_LOG not set: waiting for nothing. Use REPLAY=1 or set MC_LOG.');
  startDirector();
}
