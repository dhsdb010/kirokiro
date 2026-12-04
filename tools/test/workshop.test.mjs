// Static checks of the workshop, Echoes and loadout functions (the live test is bot/workshop-test.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const F = (p) => fs.readFileSync(new URL(`../../datapack/data/arena/function/${p}.mcfunction`, import.meta.url), 'utf8');

test('workshop: cost table is 4/0, 8/0, 12/1, 16/2, 24/4', () => {
  const s = F('workshop/cost');
  const want = { 1: [4, 0], 2: [8, 0], 3: [12, 1], 4: [16, 2], 5: [24, 4] };
  for (const [tier, [scrap, mut]] of Object.entries(want)) {
    assert.match(s, new RegExp(`af_next matches ${tier} run scoreboard players set @s af_cscrap ${scrap}\\b`));
    if (mut) assert.match(s, new RegExp(`af_next matches ${tier} run scoreboard players set @s af_cmut ${mut}\\b`));
  }
});

test('workshop: ENHANCE refuses without a preview of the same tier, and pays before it applies', () => {
  const s = F('workshop/confirm');
  const lines = s.split('\n');
  const guard = lines.findIndex((l) => l.includes('unless score @s af_pv matches 1 run return'));
  const pay = lines.findIndex((l) => l.includes('workshop/pay'));
  const apply = lines.findIndex((l) => l.includes('workshop/apply'));
  assert.ok(guard > 0 && guard < pay && pay < apply);
  assert.match(s, /unless score @s af_pvt = @s af_tier run scoreboard players set @s af_pv 0/);
  assert.match(F('workshop/preview'), /scoreboard players set @s af_pv 1/);
});

test('workshop: an enhanced sword gets +1.2 damage, its tier, and af_keep', () => {
  const s = F('workshop/apply');
  assert.match(s, /amount:1\.2/);
  assert.match(s, /af_tier:\$\(n\),af_keep:1b/);
});

test('loadout: the run start clears only items without af_keep', () => {
  const s = F('player/loadout');
  assert.match(s, /^clear @s \*\[!minecraft:custom_data~\{af_keep:1b\}\]$/m);
  assert.doesNotMatch(s, /^clear @s$/m);
  for (const p of ['loot/scrap', 'loot/mutagen', 'loadout/buy']) assert.match(F(p), /af_keep:1b/, p);
});

test('echoes: every award prints the balance for the bridge', () => {
  assert.match(F('echo/add'), /function arena:echo\/report/);
  assert.match(F('echo/say'), /^\$say \[ZG\] echo p=@s a=\$\(b\)$/m);
  for (const p of ['win', 'chase/escaped', 'story/document', 'echo/placement', 'maze/exit_red', 'loadout/buy']) assert.match(F(p), /echo\/(add|report)/, p);
});

test('arena mobs drop nothing: every arena mob and hound is marked once', () => {
  const t = F('tick');
  assert.match(t, /execute as @e\[tag=arena_mob,tag=!arena_noloot\] run function arena:wave\/no_loot/);
  assert.match(t, /execute as @e\[tag=chase_hound,tag=!arena_noloot\] run function arena:wave\/no_loot/);
  const n = F('wave/no_loot');
  assert.match(n, /DeathLootTable:"minecraft:empty"/);
  assert.match(n, /CanPickUpLoot:0b/);
  for (const s of ['head', 'chest', 'legs', 'feet', 'mainhand', 'offhand']) assert.match(n, new RegExp(`${s}:0f`));
});

test('lobby is a safe zone: hostile mobs there are removed every tick, with no drops', () => {
  assert.match(F('tick'), /^function arena:lobby\/no_mobs$/m);
  const n = F('lobby/no_mobs');
  assert.match(n, /type=#arena:hostile,tag=!arena_mob,tag=!rig_core,x=4978,y=185,z=4978,dx=44,dy=50,dz=44/);
  const r = F('lobby/remove_mob');
  assert.match(r, /DeathLootTable:"minecraft:empty"/);
  const tag = JSON.parse(fs.readFileSync(new URL('../../datapack/data/arena/tags/entity_type/hostile.json', import.meta.url), 'utf8'));
  for (const m of ['minecraft:zombie', 'minecraft:skeleton', 'minecraft:creeper', 'minecraft:spider', 'minecraft:phantom']) assert.ok(tag.values.includes(m), m);
});

test('boss patterns: 5 at random, never twice in a row, combos up to 3, every hit knocks back', () => {
  const pick = F('boss_ai/pick');
  assert.match(pick, /random value 1\.\.5/);
  assert.match(pick, /bs_last/);
  const core = F('boss_ai/core');
  for (let n = 1; n <= 5; n++) assert.match(core, new RegExp(`bs_pat matches ${n} run function arena:boss_ai/p${n}_`));
  const done = F('boss_ai/done');
  assert.match(done, /bs_combo matches \.\.2 if score #roll arena <= #chance arena run return run function arena:boss_ai\/combo/);
  assert.match(done, /tag=arena_p2\] run scoreboard players set #chance arena 65/);
  for (const p of ['p1_slam', 'wave', 'orb_boom', 'charge_step']) {
    const s = F(`boss_ai/${p}`);
    assert.match(s, /run damage @s \d+/, p);
    assert.match(s, /function arena:boss_ai\/knock/, p);
  }
  assert.match(F('boss_ai/erupt_boom'), /run damage @s 6/);
  assert.match(F('boss_ai/knock'), /summon minecraft:wind_charge/);
  for (const p of ['p1_slam', 'p2_shockwave', 'p3_orbs', 'p5_eruption', 'charge_end']) assert.match(F(`boss_ai/${p}`), /function arena:boss_ai\/done/, p);
  assert.match(F('tick'), /^function arena:boss_ai\/tick$/m);
  assert.match(F('setup'), /scoreboard objectives add bs_pat dummy/);
});
