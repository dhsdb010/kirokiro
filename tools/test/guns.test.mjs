import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { GUNS, BUYABLE, buildGuns, SHOP_BASE, SHOP_UPGRADE, SHOP_AMMO } from '../build-guns.mjs';

const f = buildGuns();
const byKey = Object.fromEntries(GUNS.map((g) => [g.key, g]));
const sps = (g) => (20 / g.cd) * g.burst;

test('guns: the 9 main guns match the table (damage base / star, shots per second)', () => {
  const rows = [['pistol', 6, 6, 2], ['rifle', 6, 8, 5], ['flamethrower', 2, 2, 10], ['blowdart', 10, 12, 2], ['sniper', 30, 45, 1], ['elder', 2, 3, 1.1], ['zapper', 12, 16, 2]];
  for (const [k, d, ds, s] of rows) {
    assert.equal(byKey[k].dmg, d, k);
    assert.equal(byKey[`${k}_star`].dmg, ds, `${k} star`);
    assert.ok(Math.abs(sps(byKey[k]) - s) < 0.15, `${k} ${sps(byKey[k])}/s`);
  }
  assert.equal(byKey.pistol_star.burst, 2, 'the pistol star fires a second shot');
  assert.ok(Math.abs(sps(byKey.blowdart_star) - 3.3) < 0.1);
  assert.deepEqual([1, 2, 3, 4, 5, 6].map((l) => byKey[`digger_${l}`].gold), [2, 4, 6, 8, 10, 12]);
  assert.ok(Math.abs(sps(byKey.digger_1) - 2) < 0.01 && Math.abs(sps(byKey.digger_6) - 4) < 0.01);
  assert.deepEqual([1, 2, 3, 4].map((l) => byKey[`rail_${l}`].dmg), [50, 75, 100, 130]);
  assert.ok(Math.abs(sps(byKey.rail_4) - 1.7) < 0.05);
  for (const k of ['sniper', 'rail_1']) assert.equal(byKey[k].sp, 'pierce');
});

test('guns: every gun has fire, reload and ammo; ids are unique; the shop sells 9 and upgrades the rest', () => {
  assert.equal(new Set(GUNS.map((g) => g.id)).size, GUNS.length);
  for (const g of GUNS) for (const n of [`fire_${g.id}`, `rl_${g.id}`, `done_${g.id}`]) assert.ok(f[n], n);
  assert.equal(BUYABLE.length, 9);
  assert.equal(SHOP_UPGRADE, SHOP_BASE + 9);
  assert.equal(SHOP_AMMO, SHOP_UPGRADE + 1);
  for (const g of GUNS.filter((x) => x.from)) assert.ok(f[`up_${g.id}`], `upgrade to ${g.name}`);
  assert.ok(f.harm.includes('function arena:gun/hurt with storage arena:gun'));
  assert.ok(f.hurt.includes('$damage @s $(d) arena:gun by @a[tag=gun_shooter,limit=1]'));
  const tag = JSON.parse(fs.readFileSync(new URL('../../datapack/data/minecraft/tags/damage_type/bypasses_cooldown.json', import.meta.url), 'utf8'));
  assert.ok(tag.values.includes('arena:gun') && tag.replace === false, 'gun hits skip the hurt cooldown');
  assert.ok(f.ray.includes('unless block ~ ~ ~ #arena:gun_pass'));
  assert.ok(f.drop_check.includes('execute on origin store success score #gb arena run function arena:gun/give_back'));
});

test('guns: generated files are up to date and wired into the game', () => {
  for (const [n, t] of Object.entries(f)) {
    const disk = fs.readFileSync(new URL(`../../datapack/data/arena/function/gun/${n}.mcfunction`, import.meta.url), 'utf8');
    assert.ok(disk.endsWith(t), `${n} is stale: run npm run guns`);
  }
  const tick = fs.readFileSync(new URL('../../datapack/data/arena/function/tick.mcfunction', import.meta.url), 'utf8');
  assert.ok(tick.indexOf('function arena:gun/tick') < tick.indexOf('function arena:world/no_items'), 'Q-reload runs before the item sweep');
  const handle = fs.readFileSync(new URL('../../datapack/data/arena/function/shop/handle.mcfunction', import.meta.url), 'utf8');
  assert.ok(handle.includes('buy matches 11..21 run function arena:gun/handle'));
});
