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

test('armory: items 6..10 cost coins, humans upgrade by buying, the NPC menu runs the buy trigger', () => {
  const h = F('shop/handle');
  for (const [n, f] of [[6, 'iron_sword'], [7, 'diamond_sword'], [8, 'iron_armor'], [9, 'diamond_armor'], [10, 'bow']]) {
    assert.match(h, new RegExp(`buy matches ${n} run function arena:shop/${f}`));
    assert.match(F(`shop/${f}`), /scoreboard players remove @s arena_gold \d+/);
    assert.match(F(`shop/${f}`), new RegExp(`say \\[ZG\\] buy p=@s n=${n}`));
  }
  const menu = F('shop/menu');
  for (let n = 1; n <= 10; n++) assert.ok(menu.includes(`"command":"/trigger buy set ${n}"`), `menu line ${n}`);
  assert.match(F('shop/npc'), /summon minecraft:interaction/);
  assert.match(F('shop/clicked'), /interaction on target run function arena:shop\/open/);
  assert.match(F('shop/clicked'), /attack on attacker run function arena:shop\/open/);
  assert.match(F('shop/open'), /function arena:shop\/menu/);
  const supply = F('player/supply');
  assert.match(supply, /@s\[tag=companion\] if score #wave arena matches 2 run function arena:player\/tier_iron/);
  assert.doesNotMatch(supply, /^execute if score #wave arena matches 2 run function arena:player\/tier_iron$/m);
  assert.match(F('match/begin'), /function arena:shop\/npc/);
  assert.match(F('match/reset'), /function arena:shop\/clear/);
});

test('waves: count 10 -> 128, gear tiers every 13 waves, extra mobs from wave 8 capped at 30 %, downed wake on clear', () => {
  // the same arithmetic as wave/next, checked against the table
  const count = (w) => Math.min(128, w <= 9 ? Math.floor(((w - 1) * 10) / 9) + 10 : Math.floor(((w - 10) * 6) / 5) + 20);
  for (const [w, n] of [[1, 10], [10, 20], [25, 38], [50, 68], [75, 98], [100, 128]]) assert.equal(count(w), n, `wave ${w}`);
  const next = F('wave/next');
  assert.match(next, /matches \.\.9 run scoreboard players operation #to_spawn arena \*= #ten arena/);
  assert.match(next, /matches 10\.\. run scoreboard players operation #to_spawn arena \*= #six arena/);
  for (const [w, t] of [[14, 1], [27, 2], [40, 3], [53, 4], [66, 5], [78, 6], [90, 7]]) assert.match(next, new RegExp(`#wave arena matches ${w}\\.\\. run scoreboard players set #gtier arena ${t}`));
  assert.match(next, /#extra_pct arena matches 31\.\. run scoreboard players set #extra_pct arena 30/);
  assert.match(next, /execute as @a\[tag=downed\] run function arena:wave\/wake/);
  assert.equal((F('wave/mob_core').match(/run summon/g) || []).length, 10);
  assert.equal((F('wave/mob_extra').match(/run summon/g) || []).length, 21);
  assert.match(F('wave/tick'), /if score #delay arena matches 60 run title/);
  assert.match(F('wave/gear'), /netherite_sword\[enchantments=\{sharpness:2,knockback:1\}\]/);
  assert.match(F('wave/gear'), /bow\[enchantments=\{power:5,punch:1\}\]/);
});

test('arena bosses: 10 kinds, each arena its own length and boss waves', () => {
  for (let k = 1; k <= 10; k++) assert.ok(F(`boss10/kind_${k}`).length > 0, `kind ${k}`);
  for (let k = 1; k <= 10; k++) assert.match(F('boss10/tick'), new RegExp(`bs_kind matches ${k} run function arena:boss10/a${k}`));
  const plan = F('boss10/plan');
  const ends = { 1: 10, 2: 35, 3: 50, 4: 77 };
  // Arena 1, the Colosseum, is the short one (for a demo): 7 waves, Rotgut on the last
  assert.match(plan, /unless score #arena_sel arena matches 2\.\.6 if score #wave arena matches 7 run scoreboard players set #fin arena 1/);
  assert.match(plan, /unless score #arena_sel arena matches 2\.\.6 if score #wave arena matches 7 run scoreboard players set #bk arena 1/);
  assert.doesNotMatch(plan, /unless score #arena_sel arena matches 2\.\.6 if score #wave arena matches 10 /);
  for (const [a, w] of Object.entries(ends).slice(1)) assert.match(plan, new RegExp(`#arena_sel arena matches ${a} if score #wave arena matches ${w} run scoreboard players set #fin arena 1`));
  assert.match(plan, /matches 5\.\.6 if score #wave arena matches 100 run scoreboard players set #fin arena 1/);
  assert.match(plan, /matches 2 if score #wave arena matches 14 run scoreboard players set #bk arena 1/);
  assert.match(plan, /matches 4 if score #wave arena matches 77 run scoreboard players set #bk arena 7/);
  assert.match(F('wave/next'), /function arena:boss10\/plan/);
  assert.match(F('boss10/kind_8'), /IsImmuneToZombification:1b/);
});

test('five bosses have two looks, one picked at random per spawn', () => {
  const pairs = { 2: ['pale_matron', 'hex_witch'], 3: ['sandcaller', 'sand_colossus'], 5: ['ironclad', 'quill_beast'], 8: ['brute_king', 'nine_tail'], 9: ['void_wraith', 'lich_lord'] };
  for (const [k, [a, b]] of Object.entries(pairs)) {
    const f = F(`boss10/kind_${k}`);
    assert.match(f, /random value 0\.\.1/);
    assert.match(f, new RegExp(`#look arena matches 0 as .* function arena:rig/${a}/attach`));
    assert.match(f, new RegExp(`#look arena matches 1 as .* function arena:rig/${b}/attach`));
    assert.ok(F(`rig/${b}/attach`).length > 0, b);
  }
});

test('flying bosses: three of them circle and swoop', () => {

  for (const k of [2, 6, 7]) assert.match(F(`boss10/kind_${k}`), /add bs_fly/);

  assert.match(F('boss10/tick'), /@s\[tag=bs_fly\] run function arena:boss10\/fly/);

  assert.match(F('boss10/fly'), /NoGravity:1b/);

  assert.match(F('boss10/fly'), /positioned \^ \^5 \^8/);

});

test('squad orders: humans only, a fixed list sent only to the companions, a G key dialog', () => {
  const J = (p) => JSON.parse(fs.readFileSync(new URL(`../../datapack/data/${p}.json`, import.meta.url), 'utf8'));
  assert.match(F('setup'), /scoreboard objectives add order trigger/);
  assert.match(F('tick'), /enable @a\[tag=!companion\] order/);
  assert.match(F('tick'), /execute as @a\[tag=!companion,scores=\{order=1\.\.\}\] run function arena:order\/handle/);
  const h = F('order/handle');
  for (const [n, o] of [[11, 'attack'], [12, 'defend'], [13, 'retreat'], [14, 'boss'], [15, 'hold'], [16, 'follow']]) assert.match(h, new RegExp(`order matches ${n} run function arena:order/give \\{o:"${o}"`));
  assert.match(h, /order matches 17 run function arena:order\/come/);
  assert.match(F('order/give'), /^\$tellraw @a\[tag=companion\] \{"text":"\[ZG\] order o=\$\(o\)"\}$/m);
  const d = J('arena/dialog/orders');
  const cmds = d.actions.map((a) => a.action.command).sort();
  assert.deepEqual(cmds, [11, 12, 13, 14, 15, 16, 17].map((n) => `/trigger order set ${n}`));
  assert.deepEqual(J('minecraft/tags/dialog/quick_actions').values, ['arena:orders']);
});

test('AI camera: a spectator rides in a companion head, is never on a team, and never counts as downed', () => {
  assert.match(F('setup'), /scoreboard objectives add cam trigger/);
  assert.match(F('tick'), /execute as @a\[tag=!companion,scores=\{cam=1\.\.\}\] run function arena:cam\/handle/);
  const h = F('cam/handle');
  assert.match(h, /cam matches 1\.\.2 run team leave @s/);
  assert.match(h, /cam matches 1\.\.2 run gamemode spectator @s/);
  assert.doesNotMatch(h, /tag @s add downed/);
  assert.match(F('cam/follow'), /run spectate Mira @s/);
  assert.match(F('cam/follow'), /run spectate Brannock @s/);
  for (const c of ['red', 'blue', 'green', 'yellow']) assert.match(F('lobby/tick'), new RegExp(`@a\\[tag=!companion,gamemode=!spectator,team=!${c}\\]`));
});

test('a wave past 2 minutes makes its mobs glow; the podium never has a monster', () => {
  assert.match(F('wave/next'), /scoreboard players set #wtime arena 0/);
  const t = F('wave/tick');
  assert.match(t, /if score #left arena matches 1\.\. run scoreboard players add #wtime arena 1/);
  assert.match(t, /#wtime arena matches 2400\.\. as @e\[tag=arena_mob,tag=!arena_boss,tag=!rig_core,tag=!af_glow\] run function arena:wave\/glow/);
  assert.match(F('wave/glow'), /data merge entity @s \{Glowing:1b\}/);
  const m = F('lobby/no_mobs');
  assert.match(m, /in minecraft:overworld as @e\[type=#arena:hostile,x=5355,y=180,z=4955,dx=90,dy=70,dz=90\] run function arena:lobby\/remove_mob/);
  assert.match(m, /in minecraft:overworld as @e\[tag=arena_mob,x=5355,y=180,z=4955,dx=90,dy=70,dz=90\] run function arena:lobby\/remove_mob/);
  // the whole main lobby world, not a box: stray mobs there piled into a 5 MB chunk that froze every autosave
  assert.match(m, /execute in arena:hub as @e\[type=#arena:hostile,tag=!arena_mob\] run function arena:lobby\/remove_mob/);
  assert.match(m, /execute in arena:hub run kill @e\[type=minecraft:experience_orb\]/);
});

test('Crusher comes at most once every 3 minutes during a run', () => {
  const s = F('boss/spawn');
  assert.match(s, /#state arena matches 1 if score #since arena matches 0\.\.3599 run return run tellraw/);
  assert.match(s, /scoreboard players operation #crush_at arena = #now arena/);
  assert.ok(s.indexOf('#crush_at arena = #now') < s.indexOf('summon zombie'), 'the clock is set before he spawns');
});
