import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadRigs, validateRig, buildRig, solvePose, quatFromEuler, qrot, MAX_PARTS, NS } from '../build-rig.mjs';

const rigs = await loadRigs();
const rotgut = rigs.find((r) => r.name === 'rotgut');

test('rig: every rig file is valid (parts, bounds, states, keyframes)', () => {
  assert.ok(rigs.length >= 1);
  for (const r of rigs) assert.deepEqual(validateRig(r), [], r.name);
});

test('rig: at most 12 display parts per boss', () => {
  for (const r of rigs) assert.ok(Object.keys(r.parts).length <= MAX_PARTS);
});

test('rig: the five required animation states exist, with sensible lengths', () => {
  for (const s of ['idle', 'walk', 'attack', 'enrage', 'death']) assert.ok(rotgut.states[s] && rotgut.states[s].length > 0, s);
  assert.equal(rotgut.states.idle.loop, true);
  assert.equal(rotgut.states.walk.loop, true);
  assert.equal(rotgut.states.attack.loop, false);
  const ids = Object.values(rotgut.states).map((s) => s.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('rig maths: quaternions are unit length and rotate as expected', () => {
  for (const e of [[0, 0, 0], [30, 0, 0], [-165, 0, -8], [86, 0, 10], [10, 20, 30]]) {
    const q = quatFromEuler(e);
    assert.ok(Math.abs(Math.hypot(...q) - 1) < 1e-9);
  }
  // +90 degrees about X turns "up" toward "forward" (+z): a torso leans forward
  const up = qrot(quatFromEuler([90, 0, 0]), [0, 1, 0]);
  assert.ok(Math.abs(up[2] - 1) < 1e-9 && Math.abs(up[1]) < 1e-9);
});

test('rig pose: standing, the feet touch the ground and the head is on top, about 4 blocks tall', () => {
  const p = solvePose(rotgut, rotgut.states.idle.frames[0]);
  // leg pivot 24 units up, leg goes 24 units down from its pivot: the foot is at 0
  const foot = p.leg_l.pos[1] - 24;
  assert.ok(Math.abs(foot) < 1e-6);
  assert.ok(p.head.pos[1] > p.torso.pos[1] + 20);
  const top = (p.head.pos[1] + 12) * rotgut.scale / 16;
  assert.ok(top > 3.5 && top < 4.6, `top at ${top} blocks`);
});

test('rig pose: children follow their parent (a torso lean moves the head forward)', () => {
  const stand = solvePose(rotgut, { pose: {} });
  const lean = solvePose(rotgut, { pose: { torso: [30, 0, 0] } });
  assert.ok(lean.head.pos[2] > stand.head.pos[2] + 5);
  assert.ok(lean.head.pos[1] < stand.head.pos[1]);
  assert.deepEqual(lean.leg_l.pos, stand.leg_l.pos); // legs hang from the root, not the torso
});

test('rig build: a model, an item definition and the texture for every part', () => {
  const { files, functions } = buildRig(rotgut);
  for (const p of Object.keys(rotgut.parts)) {
    const m = JSON.parse(files[`assets/${NS}/models/item/rotgut/${p}.json`]);
    assert.ok(m.elements.length > 0);
    const item = JSON.parse(files[`assets/${NS}/items/rotgut_${p}.json`]);
    assert.equal(item.model.model, `${NS}:item/rotgut/${p}`);
  }
  assert.ok(Buffer.isBuffer(files[`assets/${NS}/textures/item/rotgut.png`]));
  // one function per keyframe, plus the driver
  const frames = Object.values(rotgut.states).reduce((n, s) => n + s.frames.length, 0);
  assert.equal(Object.keys(functions).filter((k) => k.startsWith('f_')).length, frames);
  for (const k of ['attach', 'tick', 'play', 'die', 'dead_tick', 'enrage', 'hurt_on']) assert.ok(functions[k], k);
  // the attach function summons exactly one display per part
  assert.equal(functions.attach.filter((l) => l.includes('summon minecraft:item_display')).length, Object.keys(rotgut.parts).length);
  // the death animation removes the parts and its marker at the end
  assert.ok(functions.dead_tick.some((l) => l.includes('kill @e[type=minecraft:item_display,tag=rig_of_rotgut]')));
});

test('rig build: commands that take one entity get a one-entity selector (otherwise the function fails to load)', () => {
  const { functions } = buildRig(rotgut);
  for (const [name, lines] of Object.entries(functions)) for (const l of lines) {
    const m = /data merge entity (@e\[[^\]]*\])/.exec(l);
    if (m) assert.ok(m[1].includes('limit=1'), `${name}: ${l.slice(0, 90)}`);
  }
});

test('rig build: the generated files on disk are up to date', () => {
  const { functions } = buildRig(rotgut);
  for (const [name, lines] of Object.entries(functions)) {
    const disk = fs.readFileSync(new URL(`../../datapack/data/arena/function/rig/rotgut/${name}.mcfunction`, import.meta.url), 'utf8');
    assert.equal(disk, lines.join('\n') + '\n', `${name} is stale: run npm run rig`);
  }
});
