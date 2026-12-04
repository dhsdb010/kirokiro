// Live test of the enhancement workshop, Scrap and Mutagen, Echoes, the loadout shop, and Echo restore on join.
// Run ON the server with arena-bridge running, online-mode=false, Walker whitelisted with his offline id:
//   set -a; . ~/.arena.env; set +a; node bot/workshop-test.mjs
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
const passed = (r) => /passed/i.test(r);
const score = async (who, obj) => Number(/has (-?\d+)/.exec(await run(`scoreboard players get ${who} ${obj}`))?.[1] ?? NaN);
const found = async (pred) => Number(/Found (\d+)/.exec(await run(`clear Walker ${pred} 0`))?.[1] ?? 0);
const SCRAP = 'minecraft:iron_nugget[minecraft:custom_data~{af_mat:"scrap"}]';
const MUT = 'minecraft:slime_ball[minecraft:custom_data~{af_mat:"mutagen"}]';
const damage = async () => Number(/is (-?[\d.]+)/.exec(await run('attribute Walker minecraft:attack_damage get'))?.[1] ?? NaN);
const tier = async () => { await run('execute as Walker run function arena:workshop/read'); return score('Walker', 'af_tier'); };
const sql = async (q) => {
  const r = await fetch('http://127.0.0.1:3000/v1/database/arena/sql', { method: 'POST', body: q });
  const j = await r.json();
  const names = j[0].schema.elements.map((e) => e.name.some);
  return j[0].rows.map((row) => Object.fromEntries(row.map((v, i) => [names[i], v])));
};
let seen = [];
const saw = (re) => seen.some((m) => re.test(m));

function join() {
  const b = mineflayer.createBot({ host: '127.0.0.1', port: Number(process.env.MC_PORT ?? 25570), username: 'Walker', version: process.env.MC_VERSION ?? '1.21.11' });
  b.on('error', (e) => console.log('walker error', e.message));
  b.on('messagestr', (m) => seen.push(m));
  return new Promise((res, rej) => { b.once('spawn', () => res(b)); setTimeout(() => rej(new Error('walker did not spawn')), 30000); });
}

await run('function arena:match/reset');
await sleep(1500);
let walker = await join();
await sleep(1500);
await run('gamemode survival Walker');
await run('function arena:lobby/enter');
await sleep(1500);
await run('clear Walker');
await run('scoreboard players set Walker af_pv 0');
await run('scoreboard players set Walker af_echo 0');
await run('item replace entity Walker weapon.mainhand with minecraft:stone_sword');
await run('tp Walker 4987.5 200 5014.5 180 0');
await sleep(1200);

async function press(x) {
  const btn = walker.blockAt(new Vec3(x, 202, 5016));
  if (btn?.name === 'polished_blackstone_button') await walker.activateBlock(btn);
  await sleep(700);
  return btn?.name;
}
// wait until the button pops back out, so the next press is a new press
const unpress = () => sleep(1300);

// ---- the workshop: preview first, then pay
seen = [];
check('the ENHANCE button exists', (await press(4989)) === 'polished_blackstone_button');
check('ENHANCE without a preview does nothing and says so', (await tier()) === 0 && saw(/Press PREVIEW first/));
await unpress();
seen = [];
check('the PREVIEW button exists', (await press(4985)) === 'polished_blackstone_button');
check('PREVIEW shows tier, damage before and after, and the cost', saw(/Tier \+0 -> \+1\s+damage 5\.0 -> 6\.2/) && saw(/Cost: 4 Scrap, 0 Mutagen/), seen.filter((m) => /Workshop/.test(m)).join(' | '));
check('one press gives one preview (the button stays powered for a second)', seen.filter((m) => /Cost:/.test(m)).length === 1);
await unpress();
seen = [];
await press(4989);
check('ENHANCE with no Scrap is refused', (await tier()) === 0 && saw(/Not enough Scrap/));
await unpress();
for (let i = 0; i < 4; i++) await run('execute as Walker run function arena:loot/scrap');
check('4 Scrap in the inventory', (await found(SCRAP)) === 4);
seen = [];
await press(4989);
await sleep(500);
check('ENHANCE pays 4 Scrap and makes the sword +1', (await tier()) === 1 && (await found(SCRAP)) === 0 && saw(/Enhanced to \+1/));
check('the +1 sword hits for 6.2 (5.0 + 1.2)', Math.abs((await damage()) - 6.2) < 0.01, String(await damage()));
check('the +1 sword is marked af_keep and glints', passed(await run('execute if items entity Walker weapon.mainhand minecraft:stone_sword[minecraft:custom_data~{af_tier:1,af_keep:1b},minecraft:enchantment_glint_override=true]')));
check('the enhance event line is printed', saw(/\[ZG\] enhance p=Walker n=1/));
await unpress();

// ---- by trigger, and the Mutagen gate at tier 3
for (let i = 0; i < 8; i++) await run('execute as Walker run function arena:loot/scrap');
seen = [];
walker.chat('/trigger enhance set 1');
await sleep(800);
walker.chat('/trigger enhance set 2');
await sleep(800);
check('/trigger enhance 1 then 2 makes it +2 (8 Scrap)', (await tier()) === 2 && (await found(SCRAP)) === 0 && Math.abs((await damage()) - 7.4) < 0.01, String(await damage()));
for (let i = 0; i < 12; i++) await run('execute as Walker run function arena:loot/scrap');
seen = [];
walker.chat('/trigger enhance set 1');
await sleep(800);
walker.chat('/trigger enhance set 2');
await sleep(800);
check('tier 3 needs 1 Mutagen: refused without it', (await tier()) === 2 && saw(/Cost: 12 Scrap, 1 Mutagen/) && saw(/Not enough Mutagen/));
await run('execute as Walker run function arena:loot/boss_kill');
check('a boss kill gives every human 1 Mutagen', (await found(MUT)) === 1);
walker.chat('/trigger enhance set 2');
await sleep(800);
check('with the Mutagen it becomes +3, materials used up', (await tier()) === 3 && (await found(SCRAP)) === 0 && (await found(MUT)) === 0);
walker.chat('/trigger enhance set 2');
await sleep(800);
check('changing nothing, a second ENHANCE needs a new preview', (await tier()) === 3);

// ---- the workshop is lobby-only
await run('scoreboard players set #in_match arena 1');
seen = [];
walker.chat('/trigger enhance set 1');
await sleep(800);
await run('scoreboard players set #in_match arena 0');
check('outside the lobby the workshop refuses', saw(/The workshop is in the lobby/) && !saw(/Cost:/));

// ---- Scrap from a real arena kill, Mutagen from a real boss kill
// The zombie wears a helmet so the sun cannot kill it first (a burn death is not a player kill).
async function killOne(tags) {
  await run('tp Walker 4990.5 200 4990.5 0 0');
  await sleep(800);
  await run(`summon minecraft:zombie 4990.5 200 4992.5 {Tags:[${tags}],NoAI:1b,Health:1f,PersistenceRequired:1b,equipment:{head:{id:"minecraft:leather_helmet",count:1}}}`);
  let hit = false;
  // the client may not know the zombie yet: look for it and swing until it is gone (at most 5 tries)
  for (let i = 0; i < 5; i++) {
    await sleep(700);
    const z = Object.values(walker.entities).find((e) => e.name === 'zombie' && e.isValid && e.position.distanceTo(walker.entity.position) < 5);
    if (!z) { if (hit) break; continue; }
    await walker.lookAt(z.position.offset(0, 1.4, 0));
    await sleep(300);
    walker.attack(z);
    hit = true;
  }
  await sleep(800);
  await run('kill @e[type=minecraft:zombie,x=4980,y=195,z=4980,dx=20,dy=10,dz=20]');
  return hit;
}
await killOne('"arena_mob"');
check('an arena zombie kill gives 1 Scrap', (await found(SCRAP)) === 1);
await killOne('"arena_mob","arena_boss"');
check('a boss kill (advancement) gives 1 Mutagen', (await found(MUT)) === 1);

// ---- Echoes and the loadout shop
seen = [];
await run('execute as Walker run function arena:echo/add {a:20,why:"test"}');
await sleep(1500);
check('Echoes are earned and printed for the bridge', (await score('Walker', 'af_echo')) === 20 && saw(/\[ZG\] echo p=Walker a=20/));
let row = (await sql("SELECT * FROM profile WHERE name = 'Walker'"))[0];
check('the bridge stored the balance in SpacetimeDB (profile)', row && Number(row.echoes) === 20, JSON.stringify(row));
check('the best tier reached is stored too', row && Number(row.best_tier ?? row.bestTier) >= 3);
walker.chat('/trigger loadout set 1');
await sleep(800);
check('the loadout shop sells an iron sword for 15 Echoes', (await score('Walker', 'af_echo')) === 5 && passed(await run('execute if items entity Walker container.* minecraft:iron_sword[minecraft:custom_data~{af_keep:1b}]')));
seen = [];
walker.chat('/trigger loadout set 1');
await sleep(800);
check('it refuses when the balance is too low', (await score('Walker', 'af_echo')) === 5 && saw(/costs 15 Echoes/));
await sleep(1200);
row = (await sql("SELECT * FROM profile WHERE name = 'Walker'"))[0];
check('the spend is stored too', row && Number(row.echoes) === 5, JSON.stringify(row));

// ---- the start of a run keeps af_keep items and clears the rest
await run('give Walker minecraft:dirt 5');
await run('execute as Walker run function arena:player/loadout');
await sleep(300);
check('run start keeps the +3 sword', passed(await run('execute if items entity Walker container.* minecraft:stone_sword[minecraft:custom_data~{af_tier:3}]')));
check('run start keeps loadout gear and materials', passed(await run('execute if items entity Walker container.* minecraft:iron_sword[minecraft:custom_data~{af_keep:1b}]')) && (await found(SCRAP)) === 2 && (await found(MUT)) === 1); // 2 Scrap: the boss is an arena zombie too
check('run start clears plain items and adds no spare stone sword', (await found('minecraft:dirt')) === 0 && (await found('minecraft:stone_sword')) === 1);
check('run start still gives the kit (armor, food, a Pistol)', passed(await run('execute if items entity Walker armor.chest minecraft:leather_chestplate')) && (await found('minecraft:cooked_beef')) === 12 && (await found('minecraft:bread')) === 8 && (await found('minecraft:carrot_on_a_stick[minecraft:custom_data~{gun:1}]')) === 1);

// ---- restore on join from SpacetimeDB
walker.quit();
await sleep(1500);
await run('scoreboard players set Walker af_echo 0');
seen = [];
walker = await join();
await sleep(4500);
check('on join the bridge restores the saved balance (5)', (await score('Walker', 'af_echo')) === 5);
await run('scoreboard players set Walker af_echo 9');
walker.quit();
await sleep(1500);
walker = await join();
await sleep(4500);
check('restore never lowers a higher balance', (await score('Walker', 'af_echo')) === 9);

// clean up
await run('clear Walker');
await run('function arena:match/reset');
walker.quit();
const ok = results.filter(Boolean).length;
console.log(`\n${ok}/${results.length} passed`);
await sleep(500);
process.exit(ok === results.length ? 0 : 1);
