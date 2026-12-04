// Live test of the stadium chase and the game over score boards, with a stand-in human ("Walker").
// Run ON the server with arena-agents running, online-mode=false, Walker whitelisted with his offline id:
//   set -a; . ~/.arena.env; set +a; node bot/chase-score-test.mjs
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
const count = async (sel) => { const r = await run(`execute if entity ${sel}`); const m = /count: (\d+)/i.exec(r); return m ? Number(m[1]) : (/passed/i.test(r) ? 1 : 0); };
const score = async (who, obj) => Number(/has (-?\d+)/.exec(await run(`scoreboard players get ${who} ${obj}`))?.[1] ?? NaN);
const posX = async (n) => Number(/\[(-?\d+(\.\d+)?)d/.exec(await run(`data get entity ${n} Pos`))?.[1] ?? NaN);
const near = async (name, x, y, z, r) => passed(await run(`execute if entity @a[name=${name},x=${x - r},y=${y - r},z=${z - r},dx=${2 * r},dy=${2 * r},dz=${2 * r}]`));
const seen = [];

await run('function arena:match/reset');
await sleep(1500);
const walker = mineflayer.createBot({ host: '127.0.0.1', port: Number(process.env.MC_PORT ?? 25570), username: 'Walker', version: process.env.MC_VERSION ?? '1.21.11' });
walker.on('error', (e) => console.log('walker error', e.message));
walker.on('messagestr', (m) => seen.push(m));
await new Promise((res, rej) => { walker.once('spawn', res); setTimeout(() => rej(new Error('walker did not spawn')), 30000); });
await sleep(1500);
await run('gamemode survival Walker');
await run('function arena:lobby/enter');
await sleep(2500);

async function pressChase() {
  await run('tp Walker 5012.5 200 5014.5 180 0');
  await sleep(1200);
  const btn = walker.blockAt(new Vec3(5012, 202, 5016));
  if (btn?.name === 'polished_blackstone_button') await walker.activateBlock(btn);
  await sleep(1200);
  return btn?.name;
}

// ---- chase 1: the carrier stands still and is caught by the hounds
check('the CHASE button exists', (await pressChase()) === 'polished_blackstone_button');
check('the chase started (head start)', (await score('#chase', 'arena')) === 1);
check('Walker carries the relic and glows', passed(await run('execute if items entity Walker container.* minecraft:heart_of_the_sea[minecraft:custom_data~{relic:1b}]')) && passed(await run('execute if entity @a[name=Walker,tag=chase_carrier,nbt={active_effects:[{id:"minecraft:glowing"}]}]')));
check('Walker and both companions are the runner team', (await count('@a[tag=chase_run]')) === 3);
check('the runners start past the gates', (await posX('Walker')) > 5554 && (await posX('Mira')) > 5554 && (await posX('Brannock')) > 5554, `x ${(await posX('Walker')).toFixed(1)}, ${(await posX('Mira')).toFixed(1)}, ${(await posX('Brannock')).toFixed(1)}`);
check('no human hunters, so 3 hounds wait behind the closed gate', (await count('@e[type=minecraft:husk,tag=chase_hound,x=5530,y=190,z=4980,dx=24,dy=30,dz=40]')) === 3 && passed(await run('execute if block 5554 201 4993 minecraft:iron_bars')));
await sleep(3200);
check('after 3 seconds the hunters are released', (await score('#chase', 'arena')) === 2 && passed(await run('execute if block 5554 201 4993 minecraft:air')));
let caught = false;
// the companions stand behind the carrier and take hits for it, so a catch can take most of the 60 seconds;
// the time limit also ends in a catch
const t0 = Date.now();
for (let i = 0; i < 130 && !caught; i++) { await sleep(500); caught = seen.some((m) => /was caught with the relic/.test(m)); }
check('the carrier who stands still is caught (by a hound, or at the 60 s limit)', caught, `after ${((Date.now() - t0) / 1000).toFixed(0)} s, ${seen.some((m) => /TIME UP/.test(m)) ? 'time up' : 'a hound'}`);
await sleep(3500);
check('the chase ends: everyone back in the lobby, hounds and relic gone', (await score('#chase', 'arena')) === 0 && (await inHub('Walker')) && (await count('@e[type=minecraft:husk,tag=chase_hound]')) === 0 && !passed(await run('execute if items entity Walker container.* minecraft:heart_of_the_sea')));

// ---- chase 2: the hounds are held back, the carrier runs to the arch
seen.length = 0;
await pressChase();
await run('effect give @e[type=minecraft:husk,tag=chase_hound] minecraft:slowness 120 255 true');
await sleep(3300);
walker.look(-Math.PI / 2, 0, true);
walker.setControlState('forward', true);
walker.setControlState('sprint', true);
let escaped = false, maxGap = 0;
for (let i = 0; i < 80 && !escaped; i++) {
  walker.look(-Math.PI / 2, 0, true);
  walker.setControlState('jump', walker.entity.isCollidedHorizontally);
  for (const n of ['Mira', 'Brannock']) { const p = walker.players[n]?.entity?.position; if (p) maxGap = Math.max(maxGap, p.distanceTo(walker.entity.position)); }
  await sleep(300);
  escaped = seen.some((m) => /brought the relic home/.test(m));
}
walker.clearControlStates();
check('the carrier who reaches the arch wins the chase', escaped, seen.find((m) => /brought the relic home/.test(m)) ?? '');
check('the companions kept up on the trail (catch-up at 20 blocks)', maxGap < 25, `max ${maxGap.toFixed(1)} blocks`);
await sleep(3500);
check('back in the lobby after the escape', (await score('#chase', 'arena')) === 0 && (await inHub('Walker')));

// ---- score boards: waves survived (from a real wave change), keys found (from real key pickups in the maze)
await run('function arena:match/reset');
await sleep(1000);
await run('scoreboard players set #maze arena 1');
await run('give Walker minecraft:tripwire_hook[custom_name={text:"Red key",color:"red"},custom_data={key:"red"}] 2');
await sleep(600);
await run('give Walker minecraft:tripwire_hook[custom_name={text:"Red key",color:"red"},custom_data={key:"red"}] 1');
await sleep(600);
check('keys found are counted as they are picked up', (await score('Walker', 'arena_keys')) === 3, `${await score('Walker', 'arena_keys')}`);
await run('clear Walker minecraft:tripwire_hook');
await sleep(400);
check('using the keys does not lower the count', (await score('Walker', 'arena_keys')) === 3);
await run('scoreboard players set #maze arena 0');
await run('scoreboard players set #wave arena 2');
await run('scoreboard players set #delay arena 100000');
await run('function arena:wave/next');
await sleep(300);
check('a cleared wave counts as survived', (await score('Walker', 'arena_waves')) === 1 && (await score('Mira', 'arena_waves')) === 1);
await run('function arena:stop');
await run('scoreboard players set Walker arena_kills 7');
await run('scoreboard players set Walker arena_gold 123');
await run('function arena:score/boards');
await sleep(400);
check('one board per player: Walker and both companions', (await count('@e[type=minecraft:text_display,tag=score_board]')) === 3);
const text = await run('data get entity @e[type=minecraft:text_display,tag=score_board,limit=1,sort=nearest,x=5380,y=202,z=5011] text');
check('the first board is the human, with his real numbers', /Walker/.test(text) && /Kills {2}/.test(text) && /"7"|text: "7"|'7'/.test(text) && /123/.test(text) && /Keys found/.test(text), text.replace(/\s+/g, ' ').slice(0, 160));
check('the companions get their own boards beside it', passed(await run('execute if entity @e[type=minecraft:text_display,tag=score_board,x=5384,y=201,z=5010,dx=2,dy=3,dz=2]')) && passed(await run('execute if entity @e[type=minecraft:text_display,tag=score_board,x=5389,y=201,z=5010,dx=2,dy=3,dz=2]')));
check('the scratch chest is removed', passed(await run('execute if block 5400 195 5000 minecraft:air')));
await run('function arena:match/reset');
await sleep(800);
check('reset removes the boards', (await count('@e[type=minecraft:text_display,tag=score_board]')) === 0);

await run('whitelist remove Walker');
walker.quit();
rcon.close();
const failed = results.filter((x) => !x).length;
console.log(`\n${results.length - failed}/${results.length} checks passed`);
process.exit(failed ? 1 : 0);
