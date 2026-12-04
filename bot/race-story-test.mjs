// Test the stadium race and the Part 1 story pieces with a stand-in human ("Walker").
// Run ON the server with arena-agents running, online-mode=false, Walker whitelisted with his offline id:
//   set -a; . ~/.arena.env; set +a; node bot/race-story-test.mjs
import mineflayer from 'mineflayer';
import { Vec3 } from 'vec3';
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
// the main lobby (dimension arena:hub): in front of the game panel
const inHub = async (n) => /passed/i.test(await run(`execute in arena:hub if entity @a[name=${n},x=86,y=74,z=86,dx=26,dy=14,dz=16]`));
const passed = (r) => /passed/i.test(r);
const score = async (n) => Number(/has (-?\d+)/.exec(await run(`scoreboard players get ${n} arena`))?.[1] ?? NaN);
const near = async (name, x, y, z, r) => passed(await run(`execute if entity @a[name=${name},x=${x - r},y=${y - r},z=${z - r},dx=${2 * r},dy=${2 * r},dz=${2 * r}]`));
const seen = [];

await run('function arena:match/reset');
await sleep(1500);
const walker = mineflayer.createBot({ host: '127.0.0.1', port: Number(process.env.MC_PORT ?? 25570), username: 'Walker', version: process.env.MC_VERSION ?? '1.21.11' });
walker.on('error', (e) => console.log('walker error', e.message));
walker.on('messagestr', (m) => seen.push(m));
await new Promise((res, rej) => { walker.once('spawn', res); setTimeout(() => rej(new Error('walker did not spawn')), 30000); });
await sleep(1500);
await run('gamemode creative Walker');
await run('function arena:lobby/enter');
await sleep(2500);

// ---- the race
await run('tp Walker 5006.5 200 5014.5 180 0');
await sleep(1200);
const btn = walker.blockAt(new Vec3(5006, 202, 5016));
check('the RACE button exists', btn?.name === 'polished_blackstone_button', btn?.name);
await walker.activateBlock(btn);
await sleep(1500);
check('race countdown started', (await score('#race')) === 1, `#race=${await score('#race')}`);
check('Walker is at the start of lane 1 (red)', await near('Walker', 5552.5, 200, 4993.5, 3));
check('Mira is behind Walker in the lane', await near('Mira', 5550.5, 200, 4993.5, 4));
check('Brannock is behind Walker in the lane', await near('Brannock', 5548.5, 200, 4993.5, 4));
check('the start gate is closed during the countdown', passed(await run('execute if block 5554 201 4993 minecraft:iron_bars')));
await sleep(3800);
check('GO: the race is running', (await score('#race')) === 2, `#race=${await score('#race')}`);
check('GO: the start gate is open', passed(await run('execute if block 5554 201 4993 minecraft:air')));

// run east along lane 1
walker.look(-Math.PI / 2, 0, true);
walker.setControlState('forward', true);
walker.setControlState('sprint', true);
const t0 = Date.now();
let maxDist = 0;
while (Date.now() - t0 < 45000 && (await score('#race')) !== 0) {
  walker.look(-Math.PI / 2, 0, true);
  walker.setControlState('jump', walker.entity.isCollidedHorizontally);
  for (const n of ['Mira', 'Brannock']) {
    const p = walker.players[n]?.entity?.position;
    if (p) maxDist = Math.max(maxDist, p.distanceTo(walker.entity.position));
  }
  await sleep(300);
}
walker.clearControlStates();
await sleep(2500);
check('Walker crossed the finish line', (await score('#race_place')) >= 1, `place ${await score('#race_place')}`);
check('the finish was announced in chat', seen.some((m) => /finished in place 1/.test(m)), seen.find((m) => /finished in place/.test(m)) ?? '');
// The catch-up teleport fires at 20 blocks, so a sprinting player can pull ahead by about that much, then they snap back.
check('companions kept up with the player (catch-up teleport at 20 blocks)', maxDist < 25, `max ${maxDist.toFixed(1)} blocks`);
check('race over: everyone is back in the lobby', (await inHub('Walker')) && (await inHub('Mira')) && (await inHub('Brannock')));
check('race over: gates closed again', passed(await run('execute if block 5554 201 4993 minecraft:iron_bars')));

// ---- the story
await run('execute as Walker run function arena:story/document');
await sleep(1200);
check('Document 01 is in the inventory', passed(await run('execute if items entity Walker container.* minecraft:written_book')));
check('Walker is marked as having found Document 01', passed(await run('execute if entity @a[name=Walker,tag=doc01]')));
seen.length = 0;
walker.chat('/trigger journal set 1');
await sleep(1500);
check('the journal lists Document 01', seen.some((m) => /Document 01: The burn was not the war/.test(m)), seen.find((m) => /Document 01/.test(m)) ?? '');
seen.length = 0;
await run('function arena:story/ending');
await sleep(26000);
check('ending: radio call, static, then the answering signal', seen.some((m) => /This is anyone/.test(m)) && seen.some((m) => /kssshh/.test(m)) && seen.some((m) => /far side of the Moon/.test(m)));

await run('gamemode survival Walker');
await run('whitelist remove Walker');
walker.quit();
rcon.close();
const failed = results.filter((x) => !x).length;
console.log(`\n${results.length - failed}/${results.length} checks passed`);
process.exit(failed ? 1 : 0);
