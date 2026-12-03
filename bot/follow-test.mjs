// Test the companion follow system with a stand-in human ("Walker"). Run ON the server, with
// arena-agents running and online-mode=false:   set -a; . ~/.arena.env; set +a; node bot/follow-test.mjs
import mineflayer from 'mineflayer';
import { Rcon } from '../bridge/src/rcon.ts';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
const check = (name, pass, detail = '') => {
  results.push(pass);
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? '  (' + detail + ')' : ''}`);
};

const rcon = new Rcon('127.0.0.1', Number(process.env.RCON_PORT ?? 25575), process.env.RCON_PASSWORD);
await rcon.connect();
const run = (c) => rcon.command(c);
await run('function arena:stop');
await run('whitelist add Walker');

const walker = mineflayer.createBot({ host: '127.0.0.1', port: Number(process.env.MC_PORT ?? 25570), username: 'Walker', version: process.env.MC_VERSION ?? '1.21.11' });
walker.on('error', (e) => console.log('walker error', e.message));
await new Promise((res, rej) => { walker.once('spawn', res); setTimeout(() => rej(new Error('walker did not spawn')), 30000); });
await sleep(1500);
await run('gamemode creative Walker');
await run('spreadplayers 0 0 2 20 false Walker Mira Brannock');
await sleep(3000);

const pos = (n) => {
  const e = n === 'Walker' ? walker.entity : walker.players[n]?.entity;
  return e ? e.position : null;
};
const gap = (n) => {
  const a = pos('Walker'), b = pos(n);
  return a && b ? Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) : null;
};
const online = Object.keys(walker.players);
check('companions are online', online.includes('Mira') && online.includes('Brannock'), online.join(','));

// 1. Walk a zigzag for 24 s. The companions should stay close behind, never ahead of the walker.
const samples = { Mira: [], Brannock: [] };
let ahead = 0;
const t0 = Date.now();
let leg = 0;
while (Date.now() - t0 < 24000) {
  if ((Date.now() - t0) / 4000 > leg) { leg++; walker.look(walker.entity.yaw + (leg % 2 ? 1.0 : -1.0), 0, true); }
  walker.setControlState('forward', true);
  walker.setControlState('sprint', true);
  walker.setControlState('jump', walker.entity.isCollidedHorizontally);
  await sleep(500);
  for (const n of ['Mira', 'Brannock']) {
    const g = gap(n);
    if (g != null) samples[n].push(g);
    // "ahead" = the companion is nearer to the point 6 blocks in front of the walker than the walker is
    const w = pos('Walker'), c = pos(n);
    if (w && c) {
      const fx = w.x - Math.sin(walker.entity.yaw) * 6, fz = w.z - Math.cos(walker.entity.yaw) * 6;
      if (Math.hypot(c.x - fx, c.z - fz) < 3.5) ahead++;
    }
  }
}
walker.clearControlStates();
for (const n of ['Mira', 'Brannock']) {
  const s = samples[n].slice(6); // skip the start-up
  const avg = s.reduce((a, b) => a + b, 0) / Math.max(1, s.length);
  const max = Math.max(...s);
  check(`${n} stays close while the player walks`, s.length > 10 && avg < 7, `avg ${avg.toFixed(1)}, max ${max.toFixed(1)} blocks`);
}
check('companions never run ahead of the player', ahead === 0, `${ahead} samples`);

// 2. The player jumps 60 blocks away. Companions must teleport to the side within a few seconds.
await run('execute at Walker run spreadplayers ~60 ~ 4 8 false Walker');
const tFar = Date.now();
let near = { Mira: false, Brannock: false };
while (Date.now() - tFar < 12000 && !(near.Mira && near.Brannock)) {
  await sleep(500);
  for (const n of ['Mira', 'Brannock']) if ((gap(n) ?? 99) < 6) near[n] = true;
}
check('Mira teleports to the player after a 60-block jump', near.Mira, `${((Date.now() - tFar) / 1000).toFixed(1)} s`);
check('Brannock teleports to the player after a 60-block jump', near.Brannock);

// 3. A portal-like jump: the player enters the Nether. Companions must follow into that dimension.
await run('execute in minecraft:the_nether run tp Walker 0 100 0');
await sleep(500);
let inNether = { Mira: false, Brannock: false };
const tN = Date.now();
while (Date.now() - tN < 10000 && !(inNether.Mira && inNether.Brannock)) {
  await sleep(500);
  for (const n of ['Mira', 'Brannock']) {
    const r = await run(`execute in minecraft:the_nether if entity ${n}`);
    if (/passed/i.test(r)) inNether[n] = true;
  }
}
check('Mira follows the player into another dimension', inNether.Mira, `${((Date.now() - tN) / 1000).toFixed(1)} s`);
check('Brannock follows the player into another dimension', inNether.Brannock);

// Back home, then clean up.
await run('execute in minecraft:overworld run tp Walker 0 100 0');
await sleep(4000);
await run('gamemode survival Walker');
await run('whitelist remove Walker');
walker.quit();
rcon.close();
const failed = results.filter((x) => !x).length;
console.log(`\n${results.length - failed}/${results.length} checks passed`);
process.exit(failed ? 1 : 0);
