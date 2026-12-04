// Test the spectator ring, fireworks, podium banners, and the AI companion panel data, with a stand-in human ("Walker").
// Run ON the server with arena-agents running, online-mode=false, Walker whitelisted with his offline id:
//   set -a; . ~/.arena.env; set +a; node bot/ring-fx-agents-test.mjs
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
// the main lobby (dimension arena:hub): in front of the game panel
const inHub = async (n) => /passed/i.test(await run(`execute in arena:hub if entity @a[name=${n},x=86,y=74,z=86,dx=26,dy=14,dz=16]`));
const passed = (r) => /passed/i.test(r);
const block = async (x, y, z, b) => passed(await run(`execute if block ${x} ${y} ${z} ${b}`));
const near = async (name, x, y, z, r) => passed(await run(`execute if entity @a[name=${name},x=${x - r},y=${y - r},z=${z - r},dx=${2 * r},dy=${2 * r},dz=${2 * r}]`));
const BRIDGE = process.env.BRIDGE_URL ?? 'http://127.0.0.1:8787';

await run('function arena:match/reset');
await sleep(1500);

// ---- the AI companion panel: what the bridge holds and what the database holds
await sleep(4000);
const state = await (await fetch(`${BRIDGE}/api/state`)).json();
const STANCES = ['stick_with_player', 'hunt_nearest', 'focus_boss', 'retreat_heal'];
const DOING = ['idle', 'following', 'fighting', 'healing', 'shopping', 'holding', 'rescuing'];
for (const n of ['Mira', 'Brannock']) {
  const a = state.agents?.[n];
  check(`${n} reports to the dashboard`, !!a && STANCES.includes(a.stance) && DOING.includes(a.doing) && a.hp >= 0 && a.hp <= 40, JSON.stringify(a));
}
const sql = await (await fetch('http://127.0.0.1:3000/v1/database/arena/sql', { method: 'POST', body: 'SELECT * FROM agent' })).json();
check('the database has both companions', sql[0].rows.length === 2, `${sql[0].rows.length} rows`);
const post = async (body, token = process.env.AGENT_TOKEN ?? '') => (await fetch(`${BRIDGE}/api/agent`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-agent-token': token }, body: JSON.stringify(body) })).status;
check('a bad stance is rejected', (await post({ name: 'Mira', stance: '/op @a', doing: 'idle', hp: 10, gold: 1, source: 'rule' })) === 400);
check('an unknown name is rejected', (await post({ name: '<b>Eve</b>', stance: 'hunt_nearest', doing: 'idle', hp: 10, gold: 1, source: 'rule' })) === 400);
if (process.env.AGENT_TOKEN) check('a wrong token is rejected', (await post({ name: 'Mira', stance: 'hunt_nearest', doing: 'idle', hp: 10, gold: 1, source: 'rule' }, 'nope')) === 403);

// ---- fireworks and banners
await run('function arena:fx/podium');
await sleep(600);
check('fireworks fly over the podium', passed(await run('execute if entity @e[type=minecraft:firework_rocket]')));
check('gold banners stand on the winning platform', await block(5394, 203, 4999, 'minecraft:yellow_banner'));
check('silver banners stand on the second platform', await block(5384, 202, 4999, 'minecraft:light_gray_banner'));

// ---- the spectator ring
const walker = mineflayer.createBot({ host: '127.0.0.1', port: Number(process.env.MC_PORT ?? 25570), username: 'Walker', version: process.env.MC_VERSION ?? '1.21.11' });
walker.on('error', (e) => console.log('walker error', e.message));
await new Promise((res, rej) => { walker.once('spawn', res); setTimeout(() => rej(new Error('walker did not spawn')), 30000); });
await sleep(1500);
await run('function arena:lobby/enter');
await sleep(2000);
check('the ring floor is solid across its width', await block(5200, 208, 4967, 'minecraft:smooth_sandstone') && await block(5200, 208, 4969, 'minecraft:smooth_sandstone') && await block(5200, 208, 4971, 'minecraft:smooth_sandstone'));
check('the ring has a sandstone wall railing on the inner edge', await block(5200, 209, 4971, 'minecraft:sandstone_wall'));
walker.chat('/trigger spectate set 1');
await sleep(1500);
check('/trigger spectate set 1 puts the player on the ring', await near('Walker', 5200, 209, 4969, 4));
check('the spectator is in adventure mode', passed(await run('execute if entity @a[name=Walker,gamemode=adventure]')));
walker.chat('/trigger spectate set 2');
await sleep(1500);
check('/trigger spectate set 2 returns the player to the lobby, in survival', (await inHub('Walker')) && passed(await run('execute if entity @a[name=Walker,gamemode=survival]')));

await run('function arena:match/reset');
await run('whitelist remove Walker');
walker.quit();
rcon.close();
const failed = results.filter((x) => !x).length;
console.log(`\n${results.length - failed}/${results.length} checks passed`);
process.exit(failed ? 1 : 0);
