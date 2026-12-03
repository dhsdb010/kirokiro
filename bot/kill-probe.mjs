// Probe: the bot kills 3 arena zombies and 2 normal zombies. Expect exactly 3 [ZG] kill lines.
// Run ON the server (online-mode=false):  set -a; . ~/.arena.env; set +a; node bot/kill-probe.mjs
import fs from 'node:fs';
import mineflayer from 'mineflayer';
import { Rcon } from '../bridge/src/rcon.ts';

const LOG = `${process.env.HOME}/arena-mc/logs/latest.log`;
const NAME = 'arenabot';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const killLines = () => (fs.readFileSync(LOG, 'utf8').match(/\[ZG\] kill p=/g) ?? []).length;

const r = new Rcon('127.0.0.1', 25575, process.env.RCON_PASSWORD);
await r.connect();
const run = (c) => r.command(c);
await run('function arena:stop');
await run(`whitelist add ${NAME}`);
const bot = mineflayer.createBot({ host: '127.0.0.1', port: Number(process.env.MC_PORT ?? 25570), username: NAME, version: '1.21.11' });
await new Promise((res) => bot.once('spawn', res));
await sleep(1500);
await run(`gamemode survival ${NAME}`);
await run(`give ${NAME} minecraft:netherite_sword`);
await run(`effect give ${NAME} minecraft:resistance 300 4 true`);
await sleep(1000);
const s = bot.inventory.items().find((i) => i.name.endsWith('_sword'));
if (s) await bot.equip(s, 'hand');

const before = killLines();
const z = (x, tags) => run(`execute at ${NAME} run summon zombie ^${x} ^ ^1.5 {NoAI:1b,Health:1f,PersistenceRequired:1b,Tags:[${tags}]}`);
await z(0, '"arena_mob","probe"');
await z(0.6, '"arena_mob","probe"');
await z(-0.6, '"arena_mob","probe"');
await z(1.2, '"probe"');
await z(-1.2, '"probe"');
await sleep(800);
for (let i = 0; i < 20; i++) {
  const t = bot.nearestEntity((e) => e.name === 'zombie');
  if (!t) break;
  await bot.lookAt(t.position.offset(0, 1.5, 0));
  bot.attack(t);
  await sleep(600);
}
await sleep(1500);
const left = await run('execute if entity @e[tag=probe]');
const got = killLines() - before;
console.log(`probe zombies left: ${left}`);
console.log(`${got === 3 ? 'PASS' : 'FAIL'}  arena-only kill lines: ${got} (want 3: 3 arena + 2 normal zombies killed)`);
await run('kill @e[tag=probe]');
await run(`whitelist remove ${NAME}`);
bot.quit();
r.close();
process.exit(got === 3 ? 0 : 1);
