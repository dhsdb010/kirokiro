// Test the giant maze and the heat shield with a stand-in human ("Walker"). The maze layout comes from the same
// generator that built it, so the test knows where every lever, gate, chest, plate and door is.
// Run ON the server with arena-agents running, online-mode=false, Walker whitelisted with his offline id:
//   set -a; . ~/.arena.env; set +a; node bot/maze-test.mjs
import mineflayer from 'mineflayer';
import { Vec3 } from 'vec3';
import { Rcon } from '../bridge/src/rcon.ts';
import { MAZE, MAZE_STARTS, HALL_X0, DOOR_X, doorZ, gateRegion, leverSpot, cell3, F } from '../tools/build-map.mjs';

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
const block = async (x, y, z, b) => passed(await run(`execute if block ${x} ${y} ${z} ${b}`));
const near = async (name, x, y, z, r) => passed(await run(`execute if entity @a[name=${name},x=${x - r},y=${y - r},z=${z - r},dx=${2 * r},dy=${2 * r},dz=${2 * r}]`));
const gold = async () => Number(/has (-?\d+)/.exec(await run('scoreboard players get Walker arena_gold'))?.[1] ?? NaN);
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

// ---- enter the maze with the MAZE button
await run('tp Walker 4994.5 200 5014.5 180 0');
await sleep(1200);
const btn = walker.blockAt(new Vec3(4994, 202, 5016));
check('the MAZE button exists', btn?.name === 'polished_blackstone_button', btn?.name);
const g1 = gateRegion(MAZE.gates[0]);
check('gate 1 is closed before the run', await block(g1[0], F + 1, g1[2], 'minecraft:polished_blackstone_bricks'));
await walker.activateBlock(btn);
await sleep(2500);
const start = cell3(`${MAZE_STARTS.red[0]},${MAZE_STARTS.red[1]}`);
check('the maze run started', (await score('#maze')) === 1, `#maze=${await score('#maze')}`);
check('Walker is in the red start cell', await near('Walker', start.cx, 200, start.cz, 3));
check('Mira is in the same cell', await near('Mira', start.cx, 200, start.cz, 4));
check('Brannock is in the same cell', await near('Brannock', start.cx, 200, start.cz, 4));

// ---- levers and gates
const press = async (g) => {
  const [lx, ly, lz] = leverSpot(g);
  const c = cell3(g.lever);
  await run(`tp Walker ${c.cx + 0.5} 200 ${c.cz + 0.5}`);
  await sleep(1200);
  const lever = walker.blockAt(new Vec3(lx, ly, lz));
  if (lever?.name === 'lever') await walker.activateBlock(lever);
  await sleep(1500);
  return lever?.name;
};
const gateOpen = async (g) => { const r = gateRegion(g); return block(r[0], F + 1, r[2], 'minecraft:air'); };
const lever1 = await press(MAZE.gates[0]);
check('lever 1 exists', lever1 === 'lever', lever1);
check('lever 1 opens gate 1', await gateOpen(MAZE.gates[0]));
check('gate 1 stays open (not timed)', (await score('#gt1')) === -1, `#gt1=${await score('#gt1')}`);

// timed gate 3: opens, then closes again, but never on someone standing in it
const lever3 = await press(MAZE.gates[2]);
check('lever 3 exists', lever3 === 'lever', lever3);
check('lever 3 opens gate 3', await gateOpen(MAZE.gates[2]));
const r3 = gateRegion(MAZE.gates[2]);
await run(`tp Walker ${(r3[0] + r3[3]) / 2 + 0.5} 200 ${(r3[2] + r3[5]) / 2 + 0.5}`);
await run('scoreboard players set #gt3 arena 25');
await sleep(3000);
check('gate 3 does not close on a player standing in it', await gateOpen(MAZE.gates[2]));
const c3 = cell3(MAZE.gates[2].lever);
await run(`tp Walker ${c3.cx + 0.5} 200 ${c3.cz + 0.5}`);
await sleep(3500);
check('gate 3 closes again after the time is up', !(await gateOpen(MAZE.gates[2])));
check('the lever of gate 3 is reset when it closes', await block(...leverSpot(MAZE.gates[2]).slice(0, 3), 'minecraft:lever[powered=false]'));

// ---- traps
const pit = MAZE.traps.find((t) => t.kind === 'pit'), pn = MAZE.traps.indexOf(pit) + 1, pc = cell3(pit.cell);
await run(`tp Walker ${pc.cx + 0.5} 200 ${pc.cz + 0.5}`);
await sleep(1800);
const dx = (d) => (pit.axis === 'x' ? [pc.x + d, pc.cz] : [pc.cx, pc.z + d]);
const [ex, ez] = dx(0), [mx, mz] = dx(1);
check('pit trap: the floor gives way, with a cobweb at the bottom', (await block(mx, F - 1, mz, 'minecraft:air')) && (await block(mx, F - 2, mz, 'minecraft:cobweb')));
check('pit trap: it is only a shallow dip (solid floor 2 blocks down at the edges)', await block(ex, F - 1, ez, 'minecraft:air') && !(await block(ex, F - 2, ez, 'minecraft:air')));
check('pit trap: stays fired until reset', (await score(`#tr${pn}`)) === -1);
const arrow = MAZE.traps.find((t) => t.kind === 'arrow'), an = MAZE.traps.indexOf(arrow) + 1, ac = cell3(arrow.cell);
await run(`tp Walker ${ac.cx + 0.5} 200 ${ac.cz + 0.5}`);
await sleep(900);
check('arrow trap: it fired and is cooling down', (await score(`#tr${an}`)) > 100, `#tr${an}=${await score(`#tr${an}`)}`);

// ---- key chests refill 60 s after a key is taken (sped up by setting the timer)
const k1 = cell3(MAZE.keys[0].cell);
check('key chest 1 holds a key', passed(await run(`execute if data block ${k1.cx} ${F} ${k1.cz} Items[{Slot:13b}]`)));
await run(`item replace block ${k1.cx} ${F} ${k1.cz} container.13 with minecraft:air`);
await sleep(900);
const timer = await score('#kc1');
check('taking a key starts the 60 second timer', timer > 1000, `#kc1=${timer}`);
await run('scoreboard players set #kc1 arena 41');
await sleep(3000);
check('the key is back in the chest', passed(await run(`execute if data block ${k1.cx} ${F} ${k1.cz} Items[{Slot:13b}]`)));

// ---- the red door opens only with 3 red keys, then the exit pad leads to the game over zone
await run(`tp Walker ${HALL_X0 + 3.5} 200 ${doorZ(0) + 0.5}`);
await run('give Walker minecraft:tripwire_hook[custom_name={text:"Blue key",color:"blue"},custom_data={key:"blue"}] 3');
await sleep(1500);
check('3 keys of the wrong color do not open the red door', await block(DOOR_X, F + 1, doorZ(0), 'minecraft:red_concrete'));
await run('give Walker minecraft:tripwire_hook[custom_name={text:"Red key",color:"red"},custom_data={key:"red"}] 2');
await sleep(1500);
check('only 2 red keys do not open it either', await block(DOOR_X, F + 1, doorZ(0), 'minecraft:red_concrete'));
await run('give Walker minecraft:tripwire_hook[custom_name={text:"Red key",color:"red"},custom_data={key:"red"}] 1');
await sleep(1500);
check('3 red keys open the red door', await block(DOOR_X, F + 1, doorZ(0), 'minecraft:air'));
check('the 3 red keys were used up', /(No items were found|Found 0)/.test(await run('clear Walker minecraft:tripwire_hook[minecraft:custom_data~{key:"red"}] 0')));
check('the other team doors stay closed', await block(DOOR_X, F + 1, doorZ(1), 'minecraft:blue_concrete'));
await run(`tp Walker ${DOOR_X + 4.5} 200 ${doorZ(0) + 0.5}`);
await sleep(2500);
check('the exit pad moves the team to the game over zone', await near('Walker', 5400, 200, 4992, 5) && (await score('#in_match')) === 2);
check('the companions went with the team', await near('Mira', 5400, 200, 4992, 8) && await near('Brannock', 5400, 200, 4992, 8));
check('the escape was announced', seen.some((m) => /Team RED escaped the maze: place 1/.test(m)), seen.find((m) => /escaped/.test(m)) ?? '');

// ---- RETURN TO LOBBY resets the maze
await run('tp Walker 5400.5 200 5016.5 180 0');
await sleep(1200);
await walker.activateBlock(walker.blockAt(new Vec3(5400, 202, 5018)));
await sleep(3500);
check('reset: back in the lobby, maze run over', (await inHub('Walker')) && (await score('#maze')) === 0);
check('reset: gate 1 is closed again', !(await gateOpen(MAZE.gates[0])));
check('reset: the red door is closed again', await block(DOOR_X, F + 1, doorZ(0), 'minecraft:red_concrete'));
check('reset: the pit floor is back and the plate is re-armed', await block(mx, F - 1, mz, 'minecraft:smooth_sandstone') && await block(pc.cx, F, pc.cz, 'minecraft:stone_pressure_plate'));
check('reset: gate 1 lever is off again', await block(...leverSpot(MAZE.gates[0]).slice(0, 3), 'minecraft:lever[powered=false]'));

// ---- heat shield (Part 1, the desert)
await run('function arena:start');
await run('scoreboard players set #delay arena 100000'); // no zombies during this check
await run('effect clear Walker');
await run('gamemode survival Walker');
await run('scoreboard players set Walker arena_gold 100');
await sleep(800);
// natural regeneration heals half a heart within a second, so watch the lowest health seen, not the health afterwards
let lowest = 20;
walker.on('health', () => { lowest = Math.min(lowest, walker.health); });
await sleep(600);
lowest = walker.health;
await run('scoreboard players set Walker arena_heat 399');
await sleep(1800);
check('heat: no shield means heat damage', lowest < 20, `lowest health ${lowest}`);
walker.chat('/trigger buy set 5');
await sleep(1500);
check('the heat shield costs 90 gold', (await gold()) === 10, `gold ${await gold()}`);
check('the heat shield gives fire resistance', passed(await run('execute if entity @a[name=Walker,nbt={active_effects:[{id:"minecraft:fire_resistance"}]}]')));
await run('effect give Walker minecraft:instant_health 1 4');
await sleep(1200);
lowest = walker.health;
await run('scoreboard players set Walker arena_heat 399');
await sleep(1800);
check('heat: with the shield there is no damage', lowest >= 20, `lowest health ${lowest}`);
await run('function arena:match/reset');
await run('whitelist remove Walker');
walker.quit();
rcon.close();
const failed = results.filter((x) => !x).length;
console.log(`\n${results.length - failed}/${results.length} checks passed`);
process.exit(failed ? 1 : 0);
