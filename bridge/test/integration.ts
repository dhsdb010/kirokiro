// Needs a local SpacetimeDB with the module published as "arena" (see README).
// Proves: dashboard vote -> reducer -> bridge -> validated command -> RCON.
// Run: npm run integration
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import { startFakeRcon } from './fake-rcon.ts';
import { Stdb } from '../src/stdb.ts';

const stdb = new Stdb('http://127.0.0.1:3000', 'arena');
const fake = await startFakeRcon('pw', 25903);

// start a round, wave 1, and make sure no old votes or queued commands interfere
assert.ok(await stdb.call('record_event', ['round', '', 0, 0, '', 'start', Date.now()]));
assert.ok(await stdb.call('record_event', ['wave', '', 1, 0, '', '', Date.now()]));
await stdb.call('clear_votes', []);

const bridge = spawn('node', ['bridge/src/index.ts'], {
  env: { ...process.env, PORT: '8797', DIRECTOR_MS: '1500', RCON_PASSWORD: 'pw', RCON_PORT: '25903', REPLAY: '', MC_LOG: '' },
  stdio: 'inherit',
});
await new Promise((r) => setTimeout(r, 800));

const res = await fetch('http://127.0.0.1:8797/api/vote', {
  method: 'POST',
  body: JSON.stringify({ voter: 'tester', choice: 'spawn_boss' }),
});
assert.equal(res.status, 200);
// a second vote from the same voter in the same wave is refused
const again = await fetch('http://127.0.0.1:8797/api/vote', { method: 'POST', body: JSON.stringify({ voter: 'tester', choice: 'heal_all' }) });
assert.equal(again.status, 400);
// taunt is not votable
const bad = await fetch('http://127.0.0.1:8797/api/vote', { method: 'POST', body: JSON.stringify({ voter: 'x', choice: 'taunt' }) });
assert.equal(bad.status, 400);

// the director only acts after the state is running in the BRIDGE, so replay a start line via the reducer path:
// The director reads the round row from the database, which the reducer calls above set to running.
await new Promise((r) => setTimeout(r, 4500));
bridge.kill('SIGTERM');
fake.close();

console.log('fake RCON received:', fake.commands);
assert.ok(fake.commands.includes('function arena:boss/spawn'), 'vote winner reached RCON');
for (const c of fake.commands) assert.ok(/^(function arena:|tellraw @a \{"text":")/.test(c), 'only templates reach RCON');
const sent = await stdb.sql("SELECT * FROM command WHERE status = 'sent' AND source = 'vote'");
assert.ok(sent.length >= 1);
console.log('integration ok');
process.exit(0);
