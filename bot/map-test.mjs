// Test the lobby -> colosseum -> game over -> reset flow with a stand-in human ("Walker").
// Run ON the server with arena-agents running, online-mode=false, Walker whitelisted with his offline id:
//   set -a; . ~/.arena.env; set +a; node bot/map-test.mjs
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

await run('function arena:stop');
await run('function arena:match/reset');
await sleep(1500);

const walker = mineflayer.createBot({ host: '127.0.0.1', port: Number(process.env.MC_PORT ?? 25570), username: 'Walker', version: process.env.MC_VERSION ?? '1.21.11' });
walker.on('error', (e) => console.log('walker error', e.message));
await new Promise((res, rej) => { walker.once('spawn', res); setTimeout(() => rej(new Error('walker did not spawn')), 30000); });
await sleep(1500);
await run('gamemode creative Walker');
await run('function arena:lobby/enter');
await sleep(2500);
check('companions are online', passed(await run('execute if entity @a[name=Mira]')) && passed(await run('execute if entity @a[name=Brannock]')));

// 1. step on the red carpet: Walker joins team red
await run('tp Walker 4989.5 200 4997.5');
await sleep(1500);
check('stepping on the red carpet joins team red', passed(await run('execute if entity @a[name=Walker,team=red]')));

// 2. press START (the real button). This test plays the Colosseum (arena 1).
await run('scoreboard players set #arena_sel arena 1');
await run('tp Walker 5000.5 200 5014.5 180 0');
await sleep(1200);
const btn = walker.blockAt(new Vec3(5000, 202, 5016));
check('the START button exists', btn?.name === 'polished_blackstone_button', btn?.name);
await walker.activateBlock(btn);
await sleep(2500);

// 3. the match began: in the colosseum, in team red's room, companions beside
check('match state is "in colosseum"', (await score('#in_match')) === 1, `#in_match=${await score('#in_match')}`);
check('Walker starts on the arena floor (red corner)', await near('Walker', 5186, 200, 4990, 6));
check('Mira is beside Walker', await near('Mira', 5186, 200, 4990, 8));
check('Brannock is beside Walker', await near('Brannock', 5186, 200, 4990, 8));
check('companions joined team red', passed(await run('execute if entity @a[name=Mira,team=red]')) && passed(await run('execute if entity @a[name=Brannock,team=red]')));

// 4. wave 1 comes out of the wave pens
await sleep(6000);
const zombies = await run('execute if entity @e[type=zombie,tag=arena_mob]');
check('wave 1 zombies exist', passed(zombies), zombies.slice(0, 40));
// wave mobs appear at once, each at one of 16 colosseum spawn spots (12 on the floor, 4 pens)
const spots = Number(/Count: (\d+)/.exec(await run('execute if entity @e[type=minecraft:marker,tag=wave_pt]'))?.[1] ?? 0);
const mobs = Number(/Count: (\d+)/.exec(await run('execute if entity @e[tag=arena_mob,x=5140,y=190,z=4950,dx=120,dy=30,dz=100]'))?.[1] ?? 0);
check('wave 1: 10 mobs inside the colosseum, from 16 spawn spots', spots === 16 && mobs >= 8, `${mobs} mobs, ${spots} spots`);
const wave = await score('#wave');
check('wave counter is 1', wave === 1, `#wave=${wave}`);

// 5. end the run: win. A few seconds later everyone is on the podium.
await run('function arena:win');
await sleep(8000);
check('game over state is set', (await score('#in_match')) === 2, `#in_match=${await score('#in_match')}`);
check('Walker stands on the podium (rank 1)', await near('Walker', 5395, 203, 5000, 4));
check('Mira is on the pedestal beside Walker', await near('Mira', 5392, 203, 5000, 4));
check('Brannock is on the pedestal beside Walker', await near('Brannock', 5398, 203, 5000, 4));

// 6. RETURN TO LOBBY: master reset
await run('tp Walker 5400.5 200 5016.5 180 0');
await sleep(1200);
const rb = walker.blockAt(new Vec3(5400, 202, 5018));
check('the RETURN button exists', rb?.name === 'polished_blackstone_button', rb?.name);
await walker.activateBlock(rb);
await sleep(3000);
check('reset: match state back to lobby', (await score('#in_match')) === 0 && (await score('#map')) === 0);
check('reset: Walker is back in the lobby', await inHub('Walker'));
check('reset: companions are back in the lobby', (await inHub('Mira')) && (await inHub('Brannock')));
check('reset: teams are cleared', !passed(await run('execute if entity @a[team=red]')));
check('reset: no leftover mobs', !passed(await run('execute if entity @e[type=zombie,tag=arena_mob]')));

await run('gamemode survival Walker');
await run('whitelist remove Walker');
walker.quit();
rcon.close();
const failed = results.filter((x) => !x).length;
console.log(`\n${results.length - failed}/${results.length} checks passed`);
process.exit(failed ? 1 : 0);
