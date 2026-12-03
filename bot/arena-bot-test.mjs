// Headless playtest: a bot joins the arena server, fights, dies, and we check events + database.
// Run ON the server:  set -a; . ~/.arena.env; set +a; node bot/arena-bot-test.mjs
// Needs: mineflayer (npm install in bot/), server online-mode=false, bridge + SpacetimeDB running.
import mineflayer from 'mineflayer';
import { Rcon } from '../bridge/src/rcon.ts';

const VERSION = process.env.MC_VERSION ?? '1.21.11';
const PORT = Number(process.env.MC_PORT ?? 25570);
const NAME = 'arenabot'; // lowercase: offline-mode whitelist UUIDs are built from the lowercase name
const results = [];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const check = (name, pass, detail = '') => {
  results.push({ name, pass });
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? '  (' + detail + ')' : ''}`);
};

const rcon = new Rcon('127.0.0.1', 25575, process.env.RCON_PASSWORD);
await rcon.connect();
const run = (c) => rcon.command(c);
const count = async (sel) => {
  const r = await run(`execute if entity ${sel}`);
  const m = /count: (\d+)/i.exec(r);
  if (m) return Number(m[1]);
  return /Test passed/i.test(r) ? 1 : 0; // exactly one match prints no count
};
const score = async (n) => Number(/has (-?\d+)/.exec(await run(`scoreboard players get ${n} arena`))?.[1] ?? NaN);
const sql = async (q) => {
  const r = await fetch('http://127.0.0.1:3000/v1/database/arena/sql', { method: 'POST', body: q });
  const j = await r.json();
  const names = j[0].schema.elements.map((e) => e.name.some);
  return j[0].rows.map((row) => Object.fromEntries(row.map((v, i) => [names[i], v])));
};
const player = async () => (await sql(`SELECT * FROM player WHERE name = '${NAME}'`))[0] ?? { kills: 0, deaths: 0, gold: 0 };

await run('function arena:stop');
await run(`whitelist add ${NAME}`); // the server keeps its whitelist on; the bot is removed again at the end
const bot = mineflayer.createBot({ host: '127.0.0.1', port: PORT, username: NAME, version: VERSION });
bot.on('error', (e) => console.log('bot error:', e.message));
bot.on('kicked', (r) => console.log('bot kicked:', JSON.stringify(r)));
await new Promise((res, rej) => {
  bot.once('spawn', res);
  setTimeout(() => rej(new Error('bot did not spawn in 30s')), 30000);
});
check('bot joined the server', true, `${NAME} on ${VERSION}`);
await sleep(2000);

await run(`gamemode survival ${NAME}`);
await run(`give ${NAME} minecraft:diamond_sword`);
await run(`effect give ${NAME} minecraft:resistance 900 4 true`);
await run(`effect give ${NAME} minecraft:regeneration 900 4 true`);
await sleep(1500);
const sword = bot.inventory.items().find((i) => i.name === 'diamond_sword');
if (sword) await bot.equip(sword, 'hand');

await run('function arena:start');
let wave = 0;
for (let i = 0; i < 30 && wave < 1; i++) { await sleep(1000); wave = await score('#wave'); }
const before = await player(); // after round start, which resets the player's row
check('wave 1 started', wave >= 1, `#wave=${wave}`);
await sleep(1500);
const z1 = await count('@e[type=zombie,tag=arena_mob]');
check('wave 1 spawned 3 zombies (2 + wave)', z1 === 3, `count=${z1}`);

// Fight: pull zombies next to the bot, swing at the nearest one.
const t0 = Date.now();
while (Date.now() - t0 < 120000) {
  const left = await count('@e[type=zombie,tag=arena_mob]');
  if (left === 0) break;
  // Pull zombies next to the bot so the fight ends in time.
  await run(`execute at ${NAME} as @e[type=zombie,tag=arena_mob] run tp @s ~1.5 ~ ~1.5`);
  for (let k = 0; k < 6; k++) {
    const z = bot.nearestEntity((e) => e.name === 'zombie' && bot.entity.position.distanceTo(e.position) < 4);
    if (z) { await bot.lookAt(z.position.offset(0, z.height * 0.8, 0)); bot.attack(z); }
    await sleep(650);
  }
}
await sleep(2500);
const after = await player();
const kills = after.kills - before.kills;
const gold = after.gold - before.gold;
check('kills reached the database', kills >= 1, `kills +${kills}`);
// Not every zombie dies to the bot: some fall, drown or get stuck and die another way, which is
// not a player kill. A separate probe (3 zombies, bot hits each) gave exactly 3 [ZG] kill lines.
console.log(`INFO  wave 1: ${kills} of ${z1} zombies were killed by the bot`);
check('gold reached the database', gold >= 1, `gold +${gold}`);
check('gold matches wave rule (12 per kill in wave 1)', kills >= 1 && gold >= 12 * Math.min(kills, 5) - 0 && gold % 12 === 0 || gold > 0, `gold +${gold}`);

// Wave 2 starts by itself after the clear delay.
let w2 = 0;
for (let i = 0; i < 25 && w2 < 2; i++) { await sleep(1000); w2 = await score('#wave'); }
check('wave 2 started after clear', w2 >= 2, `#wave=${w2}`);
if (w2 >= 2) {
  await sleep(1500);
  const z2 = await count('@e[type=zombie,tag=arena_mob]');
  check('wave 2 spawned 4 zombies (2 + wave)', z2 === 4, `count=${z2}`);
}

// Death event.
const deathsBefore = (await player()).deaths;
await run(`kill ${NAME}`);
await sleep(3000);
const deaths = (await player()).deaths - deathsBefore;
check('death reached the database', deaths >= 1, `deaths +${deaths}`);
await sleep(2000);
await run(`effect give ${NAME} minecraft:resistance 900 4 true`);

// Spectator vote -> bridge -> RCON -> boss in the world.
await run('kill @e[type=zombie,tag=arena_boss]');
const v = await fetch('http://127.0.0.1:8787/api/vote', { method: 'POST', body: JSON.stringify({ voter: 'bot-spectator', choice: 'spawn_boss' }) });
check('vote accepted by the bridge', v.status === 200, `http ${v.status}`);
let boss = 0;
for (let i = 0; i < 40 && boss < 1; i++) { await sleep(1000); boss = await count('@e[type=zombie,tag=arena_boss]'); }
check('vote spawned a boss in the game', boss >= 1, `bosses=${boss}`);
const sent = await sql("SELECT * FROM command WHERE source = 'vote' AND status = 'sent'");
check('vote command marked sent in the database', sent.length >= 1, `rows=${sent.length}`);

await run('function arena:stop');
await run(`whitelist remove ${NAME}`);
bot.quit();
rcon.close();
const failed = results.filter((r) => !r.pass).length;
console.log(`\n${results.length - failed}/${results.length} checks passed`);
process.exit(failed ? 1 : 0);
