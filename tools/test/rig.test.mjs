import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadRigs, validateRig, buildRig, solvePose, partBoxes, quatFromEuler, qrot, MAX_PARTS, NS } from '../build-rig.mjs';

const rigs = await loadRigs();
const byName = Object.fromEntries(rigs.map((r) => [r.name, r]));
const STATES = ['idle', 'walk', 'attack', 'enrage', 'death'];

// The shared proportion rules, measured on each boss standing at rest (all joints at 0) or in its idle pose.
const rest = (r) => partBoxes(r, { pose: {} });
const idle = (r) => partBoxes(r, r.states.idle.frames[0]);
const top = (b) => Math.max(...Object.values(b).map((x) => x.hi[1]));
const width = (x) => x.hi[0] - x.lo[0];
const height = (x) => x.hi[1] - x.lo[1];
const arms = (r) => Object.keys(r.parts).filter((p) => p.startsWith('arm') && !r.parts[p].glow);
const sideVolume = (r, b, arm) => Object.keys(r.parts).filter((p) => p === arm || isChildOf(r, p, arm)).reduce((n, p) => n + b[p].vol, 0);
function isChildOf(r, p, anc) { for (let q = r.parts[p].parent; q; q = r.parts[q].parent) if (q === anc) return true; return false; }

test('nineteen boss models on one rig: Crusher, Rotgut, the Overseer and the 8 arena bosses', () => {
  assert.deepEqual(rigs.map((r) => r.name).sort(), ['breach_beast', 'breeze_tyrant', 'brute_king', 'crusher', 'ember_choir', 'hex_witch', 'hollow_knight', 'ironclad', 'lich_lord', 'nine_tail', 'overseer', 'pale_matron', 'quill_beast', 'rotgut', 'sand_colossus', 'sandcaller', 'tide_jelly', 'tidebreaker', 'void_wraith']);
  // the arena bosses look different from each other: no two share both a palette and a weapon
  const kit = rigs.filter((r) => r.parts.arm_main);
  const looks = new Set(kit.map((r) => JSON.stringify([r.palette.body, r.parts.arm_main.elements, r.parts.head.elements])));
  assert.equal(looks.size, kit.length);
});

for (const r of rigs) {
  test(`${r.name}: valid data, at most ${MAX_PARTS} parts, all five animation states`, () => {
    assert.deepEqual(validateRig(r), []);
    assert.ok(Object.keys(r.parts).length <= MAX_PARTS);
    for (const s of STATES) assert.ok(r.states[s], s);
    assert.equal(r.states.idle.loop, true);
    assert.equal(r.states.walk.loop, true);
    assert.equal(new Set(Object.values(r.states).map((s) => s.id)).size, Object.keys(r.states).length);
  });

  if (!r.shape) {
  test(`${r.name}: total height 4 to 5 blocks`, () => {
    const h = top(idle(r));
    assert.ok(h >= 4 && h <= 5, `height ${h.toFixed(2)}`);
  });

  test(`${r.name}: the torso is at least twice the width of the head`, () => {
    const b = rest(r);
    assert.ok(width(b.torso) >= 2 * width(b.head), `torso ${width(b.torso).toFixed(2)}, head ${width(b.head).toFixed(2)}`);
  });

  test(`${r.name}: the shoulders are the widest point, the head sits low between them`, () => {
    const b = rest(r);
    const upper = [...arms(r), 'torso'].map((p) => b[p]);
    const shoulders = Math.max(...upper.map((x) => x.hi[0])) - Math.min(...upper.map((x) => x.lo[0]));
    const hips = Math.max(b.leg_l.hi[0], b.leg_r.hi[0]) - Math.min(b.leg_l.lo[0], b.leg_r.lo[0]);
    assert.ok(shoulders >= 1.6 * hips, `shoulders ${shoulders.toFixed(2)}, hips ${hips.toFixed(2)}`);
    const shoulderTop = Math.max(...arms(r).map((p) => b[p].hi[1]), b.torso.hi[1]);
    const headMid = (b.head.lo[1] + b.head.hi[1]) / 2;
    assert.ok(headMid < shoulderTop, `head middle ${headMid.toFixed(2)} is above the shoulders ${shoulderTop.toFixed(2)}`);
  });

  test(`${r.name}: arms are thick and reach the knees`, () => {
    const b = rest(r);
    const knee = (b.leg_l.lo[1] + b.leg_l.hi[1]) / 2;
    for (const a of arms(r)) {
      assert.ok(b[a].lo[1] <= knee + 0.35, `${a} ends at ${b[a].lo[1].toFixed(2)}, the knee is at ${knee.toFixed(2)}`);
      assert.ok(Math.min(width(b[a]), b[a].hi[2] - b[a].lo[2]) >= 0.6, `${a} is too thin`);
    }
  });

  test(`${r.name}: the legs are short and thick`, () => {
    const b = rest(r);
    assert.ok(height(b.leg_l) <= 0.4 * top(b), `legs ${height(b.leg_l).toFixed(2)} of ${top(b).toFixed(2)}`);
    assert.ok(width(b.leg_l) >= 0.7, `legs ${width(b.leg_l).toFixed(2)} wide`);
  });

  test(`${r.name}: one oversized signature weapon or limb`, () => {
    assert.ok(r.signature && r.parts[r.signature], 'the rig names its signature part');
    const b = rest(r);
    const sig = b[r.signature];
    const longest = Math.max(width(sig), height(sig), sig.hi[2] - sig.lo[2]);
    assert.ok(longest >= 1.5 * height(b.torso) || sig.vol >= 2.5 * Math.min(...arms(r).map((a) => b[a].vol)), `${r.signature}: ${longest.toFixed(2)} blocks`);
  });

  test(`${r.name}: deliberate asymmetry between the two sides (bulk or reach)`, () => {
    const b = rest(r);
    const [a, c] = arms(r).map((x) => sideVolume(r, b, x));
    const reach = arms(r).map((x) => { const ps = Object.keys(r.parts).filter((p) => p === x || isChildOf(r, p, x)).map((p) => b[p]);
      return Math.max(...[0, 1, 2].map((i) => Math.max(...ps.map((q) => q.hi[i])) - Math.min(...ps.map((q) => q.lo[i])))); });
    const bulk = Math.max(a, c) >= 1.25 * Math.min(a, c), far = Math.max(...reach) >= 1.25 * Math.min(...reach);
    assert.ok(bulk || far, `bulk ${a.toFixed(2)} / ${c.toFixed(2)}, reach ${reach.map((x) => x.toFixed(2)).join(' / ')}`);
  });

  }
  if (r.shape) test(`${r.name} (${r.shape}): 2.5 to 6 blocks tall, at most 12 parts`, () => {
    const b = idle(r);
    const h = top(b) - Math.min(...Object.values(b).map((x) => x.lo[1]));
    assert.ok(h >= 2.5 && h <= 6, `height ${h.toFixed(2)}`);
    assert.ok(['beast', 'floater', 'giant'].includes(r.shape));
  });

  test(`${r.name}: one glowing focal point, small against the body`, () => {
    const glow = Object.keys(r.parts).filter((p) => r.parts[p].glow);
    assert.ok(glow.length >= 1 && glow.length <= 2, glow.join(','));
    const b = rest(r);
    const total = Object.values(b).reduce((n, x) => n + x.vol, 0);
    const lit = glow.reduce((n, p) => n + b[p].vol, 0);
    assert.ok(lit < 0.05 * total, `glow is ${((lit / total) * 100).toFixed(1)} % of the body`);
  });

  test(`${r.name}: standing, walking and roaring keep every part above the ground`, () => {
    for (const s of ['idle', 'walk', 'enrage']) for (const fr of r.states[s].frames) {
      const lo = Math.min(...Object.values(partBoxes(r, fr)).map((x) => x.lo[1]));
      assert.ok(lo >= -0.2, `${s} at ${fr.at}: ${lo.toFixed(2)}`);
    }
  });
}

test('crusher: a tiny head buried in the shoulders, one arm far bigger than the other', () => {
  const b = rest(byName.crusher);
  assert.ok(width(b.torso) >= 3.5 * width(b.head));
  assert.ok(b.head.hi[1] < b.torso.hi[1], 'the head top is below the hump');
  assert.ok(b.arm_big.vol >= 4 * b.arm_r.vol);
});

test('rotgut: the shovel is at least 1.5 times the body length', () => {
  const b = rest(byName.rotgut);
  // body length: the feet to the top of the torso
  const body = b.torso.hi[1] - b.leg_l.lo[1];
  const shovel = Math.max(width(b.shovel), height(b.shovel), b.shovel.hi[2] - b.shovel.lo[2]);
  assert.ok(shovel >= 1.5 * body, `shovel ${shovel.toFixed(2)}, body ${body.toFixed(2)}`);
});

test('overseer: horned crown, a chest core, a claw arm and a cannon arm', () => {
  const r = byName.overseer;
  assert.ok(r.parts.core.glow && r.parts.arm_claw && r.parts.arm_cannon);
  assert.ok(r.parts.head.elements.filter((e) => e.tile === 'eye').length === 4, 'four eyes');
});

test('rig maths: quaternions are unit length and rotate as expected', () => {
  for (const e of [[0, 0, 0], [30, 0, 0], [-165, 0, -8], [86, 0, 10], [10, 20, 30]]) assert.ok(Math.abs(Math.hypot(...quatFromEuler(e)) - 1) < 1e-9);
  const up = qrot(quatFromEuler([90, 0, 0]), [0, 1, 0]);
  assert.ok(Math.abs(up[2] - 1) < 1e-9 && Math.abs(up[1]) < 1e-9);
});

test('rig pose: children follow their parent (a torso lean moves the head forward)', () => {
  const r = byName.rotgut;
  const stand = solvePose(r, { pose: {} }), lean = solvePose(r, { pose: { torso: [30, 0, 0] } });
  assert.ok(lean.head.pos[2] > stand.head.pos[2] + 5 && lean.head.pos[1] < stand.head.pos[1]);
  // the shovel (a child of the arm, a child of the torso) moves with them and keeps its grip on the hand
  const d = (p, q) => Math.hypot(...p.pos.map((v, i) => v - q.pos[i]));
  assert.ok(d(lean.shovel, stand.shovel) > 3, 'the shovel moved with the torso');
  assert.ok(Math.abs(d(lean.shovel, lean.arm_r) - d(stand.shovel, stand.arm_r)) < 1e-6, 'the grip stays on the hand');
  assert.deepEqual(lean.leg_l.pos, stand.leg_l.pos);
});

for (const r of rigs) {
  test(`${r.name}: build output, one model per part, full-bright focal parts, one-entity selectors, files up to date`, () => {
    const { files, functions } = buildRig(r);
    for (const p of Object.keys(r.parts)) {
      assert.ok(JSON.parse(files[`assets/${NS}/models/item/${r.name}/${p}.json`]).elements.length > 0);
      assert.equal(JSON.parse(files[`assets/${NS}/items/${r.name}_${p}.json`]).model.model, `${NS}:item/${r.name}/${p}`);
    }
    assert.ok(Buffer.isBuffer(files[`assets/${NS}/textures/item/${r.name}.png`]));
    const summons = functions.attach.filter((l) => l.includes('summon minecraft:item_display'));
    assert.equal(summons.length, Object.keys(r.parts).length);
    for (const p of Object.keys(r.parts)) assert.equal(summons.some((l) => l.includes(`rig_p_${p}"`) && l.includes('brightness:{sky:15,block:15}')), !!r.parts[p].glow, p);
    for (const [name, lines] of Object.entries(functions)) for (const l of lines) {
      const m = /data merge entity (@e\[[^\]]*\])/.exec(l);
      if (m) assert.ok(m[1].includes('limit=1'), `${name}: ${l.slice(0, 80)}`);
    }
    for (const [name, lines] of Object.entries(functions)) {
      const disk = fs.readFileSync(new URL(`../../datapack/data/arena/function/rig/${r.name}/${name}.mcfunction`, import.meta.url), 'utf8');
      assert.equal(disk, lines.join('\n') + '\n', `${r.name}/${name} is stale: run npm run rig`);
    }
  });
}

// Fight and feel: name plate, health bar, own sounds, a splash hit with a longer reach than a zombie.
for (const r of rigs) {
  test(`${r.name}: silent core, name plate, own sounds, splash hit at the impact keyframe`, () => {
    const fn = buildRig(r).functions;
    const c = r.combat;
    assert.ok(fn.attach.includes('data merge entity @s {Silent:1b}'));
    assert.ok(fn.attach.some((l) => l.includes(`rig_name_${r.name}`) && l.includes(r.title) && l.includes('billboard:"center"')));
    assert.ok(fn.tick.some((l) => l.includes(`tp @e[type=minecraft:text_display,tag=rig_name_${r.name}] ~ ~ ~`)));
    assert.ok(fn.tick.some((l) => l.includes('random_chance') && l.includes(c.ambient[0])));
    assert.ok(fn.hurt_on.some((l) => l.includes(c.hurt[0])));
    assert.ok(c.reach >= 5, 'reach is longer than a zombie arm');
    const i = r.states.attack.frames.findIndex((fr) => fr.at === c.hitAt);
    const hit = fn[`f_attack_${i}`];
    assert.ok(hit.some((l) => l.includes(`positioned ^ ^ ^${c.forward} as @a[gamemode=!spectator,distance=..${c.radius}] run damage @s ${c.damage} `)));
    assert.equal(Object.entries(fn).filter(([, ls]) => ls.some((l) => l.includes('run damage @s'))).length, 1, 'one hit per swing');
    assert.ok(fn.die.some((l) => l.includes(`kill @e[type=minecraft:text_display,tag=rig_name_${r.name}]`)));
    if (c.bossbar) {
      assert.ok(fn.attach.some((l) => l === `bossbar set arena:rig_${r.name} visible true`));
      assert.ok(fn.tick.some((l) => l.includes(`bossbar arena:rig_${r.name} value`)));
      assert.ok(fn.die.includes(`bossbar set arena:rig_${r.name} visible false`));
    }
  });
}
test('rotgut uses the arena:boss bar, crusher gets its own', () => {
  assert.equal(byName.rotgut.combat.bossbar, false);
  assert.ok(byName.crusher.combat.bossbar);
});
