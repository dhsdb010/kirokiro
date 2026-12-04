// Live test of the boss rig, with a stand-in human ("Walker"). Run ON the server, online-mode=false, Walker whitelisted:
//   set -a; . ~/.arena.env; set +a; node bot/boss-test.mjs
// Checks: the rig attaches in both maps, parts follow the core, idle -> walk -> attack, hurt flash, enrage at half health,
// death animation, the win and Document 01 still work, one rigged boss at a time, and the reset leaves no parts.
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
const passed = (r) => /passed/i.test(r);
const count = async (sel) => { const r = await run(`execute if entity ${sel}`); const m = /count: (\d+)/i.exec(r); return m ? Number(m[1]) : (/passed/i.test(r) ? 1 : 0); };
const num = async (cmd) => Number(/(-?\d+(\.\d+)?)/.exec((await run(cmd)).split(':').pop())?.[1] ?? NaN);
const score = async (who, obj) => Number(/has (-?\d+)/.exec(await run(`scoreboard players get ${who} ${obj}`))?.[1] ?? NaN);
const PART = '@e[type=minecraft:item_display,tag=rig_part]';
const CORE = '@e[type=minecraft:zombie,tag=rig_core,limit=1]';

await run('function arena:match/reset');
await sleep(1500);
check('no rig parts before the test', (await count(PART)) === 0);

const walker = mineflayer.createBot({ host: '127.0.0.1', port: Number(process.env.MC_PORT ?? 25570), username: 'Walker', version: process.env.MC_VERSION ?? '1.21.11' });
walker.on('error', (e) => console.log('walker error', e.message));
await new Promise((res, rej) => { walker.once('spawn', res); setTimeout(() => rej(new Error('walker did not spawn')), 30000); });
await sleep(1500);

// ---- colosseum map: the final boss in the middle of the arena floor
await run('tp Walker 5200.5 200 5014.5 180 0');
await run('gamemode survival Walker');
await run('effect give Walker minecraft:resistance 600 4 true');
await run('effect give Walker minecraft:regeneration 600 4 true');
await run('scoreboard players set #map arena 1');
await run('scoreboard players set #state arena 1');
await run('scoreboard players set #in_match arena 1');
await sleep(500);
await run('function arena:boss/final');
// the model checks below need a quiet boss: hold its attack patterns (they have their own probe)
await run(`scoreboard players set ${CORE} bs_cd 99999`);
await sleep(1200);
check('the final boss is a rigged core', (await count(CORE)) === 1 && passed(await run('execute if entity @e[type=minecraft:zombie,tag=arena_final,tag=rig_core]')));
check('the core is invisible', passed(await run('execute if entity @e[type=minecraft:zombie,tag=rig_core,nbt={active_effects:[{id:"minecraft:invisibility"}]}]')));
check('Rotgut v2: 10 model parts exist (cap 12)', (await count(PART)) === 10, `${await count(PART)} parts`);
check('the eye and the cracks are full bright', passed(await run('execute if entity @e[type=minecraft:item_display,tag=rig_p_eye,nbt={brightness:{sky:15,block:15}}]')) && passed(await run('execute if entity @e[type=minecraft:item_display,tag=rig_p_cracks,nbt={brightness:{sky:15,block:15}}]')));
check('the core keeps its gameplay numbers (200 health, the boss tags)', (await num('data get entity @e[tag=arena_final,limit=1] Health')) === 200 && passed(await run('execute if entity @e[tag=arena_final,tag=arena_boss,tag=arena_mob]')));
check('each part uses the custom item model', passed(await run('execute if entity @e[type=minecraft:item_display,tag=rig_p_head,nbt={item:{components:{"minecraft:item_model":"afterfall:rotgut_head"}}}]')));

// ---- the boss walks toward Walker: walk state, parts follow
let sawWalk = false, sawAttack = false, maxGap = 0;
for (let i = 0; i < 40 && !(sawWalk && sawAttack); i++) {
  await sleep(250);
  const st = await score(CORE, 'rig_state');
  if (st === 1) sawWalk = true;
  if (st === 2) sawAttack = true;
  const cx = await num(`data get entity ${CORE} Pos[0]`), px = await num('data get entity @e[type=minecraft:item_display,tag=rig_p_torso,limit=1] Pos[0]');
  if (Number.isFinite(cx) && Number.isFinite(px)) maxGap = Math.max(maxGap, Math.abs(cx - px));
}
check('the rig switches to the walk animation when the boss moves', sawWalk);
check('the rig plays the attack animation when a player is in reach', sawAttack);
check('the parts stay on the core while it moves', maxGap < 0.6, `largest gap ${maxGap.toFixed(2)} blocks`);
const yawCore = await num(`data get entity ${CORE} Rotation[0]`), yawPart = await num('data get entity @e[type=minecraft:item_display,tag=rig_p_torso,limit=1] Rotation[0]');
check('the parts face where the core faces', Math.abs(((yawCore - yawPart + 540) % 360) - 180) < 25, `core ${yawCore.toFixed(0)}, part ${yawPart.toFixed(0)}`);

// ---- hurt flash
await run(`damage ${CORE} 2 minecraft:generic`);
await sleep(150);
check('getting hit flashes the parts red', passed(await run('execute if entity @e[type=minecraft:item_display,tag=rig_p_torso,nbt={Glowing:1b}]')));
await sleep(800);
check('the flash ends', !passed(await run('execute if entity @e[type=minecraft:item_display,tag=rig_p_torso,nbt={Glowing:1b}]')));

// ---- enrage at half health (the existing phase2 trigger)
await run(`data modify entity ${CORE} Health set value 95f`);
await sleep(400);
check('half health triggers phase 2 (unchanged)', passed(await run('execute if entity @e[tag=arena_final,tag=arena_p2]')));
check('phase 2 plays the enrage animation', (await score(CORE, 'rig_state')) === 3, `rig_state ${await score(CORE, 'rig_state')}`);
const rot1 = await run('data get entity @e[type=minecraft:item_display,tag=rig_p_arm_l,limit=1] transformation.left_rotation');
await sleep(700);
const rot2 = await run('data get entity @e[type=minecraft:item_display,tag=rig_p_arm_l,limit=1] transformation.left_rotation');
check('the enrage keyframes move the arms', rot1 !== rot2 || /-0\.9|0\.9/.test(rot2), rot2.split(':').pop().trim().slice(0, 50));
await run('kill @e[type=minecraft:zombie,tag=arena_mob,tag=!arena_final]'); // the 3 adds

// ---- death: animation, then the existing win and Document 01
await run(`kill ${CORE}`);
await sleep(400);
check('death: a marker plays the death animation', (await count('@e[type=minecraft:marker,tag=rig_dead]')) === 1);
check('death: the parts are kept for the animation', (await count('@e[type=minecraft:item_display,tag=rig_dying]')) === 10);
await sleep(3500);
check('death: the parts and the marker are gone afterwards', (await count(PART)) === 0 && (await count('@e[type=minecraft:marker,tag=rig_dead]')) === 0);
check('the win still triggers', (await score('#won', 'arena')) === 1);
check('Document 01 still drops for the human', passed(await run('execute if items entity Walker container.* minecraft:written_book')));
await sleep(4000); // let the scheduled podium run

// ---- one rigged boss at a time: a Director boss holds the rig, the final boss takes it over
await run('function arena:match/reset');
await sleep(1000);
await run('scoreboard players set #map arena 1');
await run('scoreboard players set #state arena 1');
await run('scoreboard players set #wave arena 2');
await run('function arena:boss/spawn');
await sleep(600);
check('a Director boss is CRUSHER with its own model (8 parts)', passed(await run('execute if entity @e[type=minecraft:zombie,tag=arena_boss,tag=!arena_final,tag=rig_core,tag=rig_crusher]')) && (await count('@e[type=minecraft:item_display,tag=rig_of_crusher]')) === 8);
check('Crusher keeps its numbers (100 health, fire resistance)', (await num('data get entity @e[tag=rig_crusher,limit=1] Health')) === 100 && passed(await run('execute if entity @e[tag=rig_crusher,nbt={active_effects:[{id:"minecraft:fire_resistance"}]}]')));
check('Crusher growths are full bright', passed(await run('execute if entity @e[type=minecraft:item_display,tag=rig_p_back_glow,nbt={brightness:{sky:15,block:15}}]')));
await run('function arena:boss/spawn');
await sleep(600);
check('a second Director boss is refused: one boss at a time', (await count('@e[type=minecraft:zombie,tag=arena_boss]')) === 1 && (await count(PART)) === 8);
await run('function arena:boss/final');
await sleep(800);
check('the final boss takes the rig over (Crusher parts gone, Rotgut parts on)', passed(await run('execute if entity @e[type=minecraft:zombie,tag=arena_final,tag=rig_core,tag=rig_rotgut]')) && (await count('@e[type=minecraft:zombie,tag=rig_core]')) === 1 && (await count('@e[type=minecraft:item_display,tag=rig_of_crusher]')) === 0 && (await count('@e[type=minecraft:item_display,tag=rig_of_rotgut]')) === 10);
check('Crusher leaves when the final boss arrives: only one boss', (await count('@e[type=minecraft:zombie,tag=arena_boss]')) === 1);
await run('function arena:match/reset');
await sleep(800);
await run('scoreboard players set #map arena 1');
await run('scoreboard players set #state arena 1');
await run('scoreboard players set #wave arena 1');
await run('function arena:boss/spawn');
await sleep(400);
check('no Crusher in wave 1', (await count('@e[type=minecraft:zombie,tag=arena_boss]')) === 0);

// ---- plain map: the final boss near a player
await run('function arena:match/reset');
await sleep(1000);
await run('scoreboard players set #map arena 0');
await run('scoreboard players set #state arena 1');
// the plain map is in the overworld; the reset sent everyone to the main lobby (another dimension)
await run('tp @a 5000.5 200 4986.5');
await sleep(1500);
await run('execute as @r[tag=!companion] at @s run function arena:boss/final');
await sleep(800);
check('plain map: the final boss is rigged near the player', passed(await run('execute if entity @e[type=minecraft:zombie,tag=arena_final,tag=rig_core]')) && (await count(PART)) === 10);

// ---- Crusher on its own: phase 2 is not used for it, but the shared enrage entry must play its own animation
await run('function arena:match/reset');
await sleep(1000);
await run('scoreboard players set #map arena 1');
await run('scoreboard players set #state arena 1');
await run('scoreboard players set #wave arena 2');
await run('function arena:boss/spawn');
await sleep(500);
await run('execute as @e[tag=rig_crusher,limit=1] run function arena:rig/enrage');
await sleep(150);
check('Crusher plays its own enrage through the shared entry', (await score('@e[tag=rig_crusher,limit=1]', 'rig_state')) === 3);
await run('kill @e[tag=rig_crusher]');
await sleep(400);
check('Crusher death: its parts play the death animation', (await count('@e[type=minecraft:item_display,tag=rig_of_crusher,tag=rig_dying]')) === 8);
await sleep(3500);
check('Crusher death: its parts are removed afterwards', (await count('@e[type=minecraft:item_display,tag=rig_of_crusher]')) === 0);

// ---- the Overseer runs on the same rig code (Part 5 is not built, so it is attached to a test zombie here)
await run('function arena:match/reset');
await sleep(1000);
await run('summon zombie 5200.5 200 5000.5 {Tags:["overseer_probe","arena_mob"],PersistenceRequired:1b,attributes:[{id:"minecraft:scale",base:2}]}');
await run('execute as @e[tag=overseer_probe,limit=1] at @s run function arena:rig/overseer/attach');
await sleep(400);
check('the Overseer attaches on the same rig code (7 parts, full-bright core)', (await count('@e[type=minecraft:item_display,tag=rig_of_overseer]')) === 7 && passed(await run('execute if entity @e[type=minecraft:item_display,tag=rig_p_core,nbt={brightness:{sky:15,block:15}}]')));
await run('kill @e[tag=overseer_probe]');
await sleep(4000);
check('the Overseer death removes its parts', (await count('@e[type=minecraft:item_display,tag=rig_of_overseer]')) === 0);

// ---- master reset leaves nothing behind
await run('function arena:match/reset');
await sleep(2500);
check('reset: no rig parts, no death markers, no rigged cores', (await count(PART)) === 0 && (await count('@e[type=minecraft:marker,tag=rig_dead]')) === 0 && (await count('@e[tag=rig_core]')) === 0);

await run('whitelist remove Walker');
walker.quit();
rcon.close();
const failed = results.filter((x) => !x).length;
console.log(`\n${results.length - failed}/${results.length} checks passed`);
process.exit(failed ? 1 : 0);
