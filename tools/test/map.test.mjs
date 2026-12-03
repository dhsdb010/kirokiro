import test from 'node:test';
import assert from 'node:assert/strict';
import { buildAll, BOUNDS, OPENINGS, MIN_OPENING, MAX_FILL, ROOMS, PENS, COLO, STAD, LANE_W, laneZ, TEAMS, F } from '../build-map.mjs';

const outs = buildAll();
const byName = Object.fromEntries(outs.map((o) => [o.name, o]));

test('map: every opening is at least 3 wide and 3 tall', () => {
  assert.ok(OPENINGS.length >= 9);
  for (const o of OPENINGS) {
    assert.ok(o.w >= MIN_OPENING.w && o.h >= MIN_OPENING.h, `${o.name} is ${o.w}x${o.h}`);
  }
});

test('map: every fill is inside its forceloaded box and under the size limit', () => {
  for (const o of outs) {
    if (o.zone === 'all') continue;
    const b = BOUNDS[o.zone];
    for (const f of o.fills) {
      assert.ok(f.vol <= MAX_FILL, `${o.name} fill too big: ${f.vol}`);
      assert.ok(f.x1 >= b.x1 && f.x2 <= b.x2 && f.z1 >= b.z1 && f.z2 <= b.z2, `${o.name} outside its box: ${JSON.stringify(f)}`);
      assert.ok(f.y1 >= F - 4 && f.y2 <= F + 30, `${o.name} height out of range`);
    }
  }
});

test('map: command lists are plain, non-empty and fit one function run', () => {
  for (const o of outs) {
    assert.ok(o.lines.length > 0);
    assert.ok(o.lines.length < 10000, `${o.name} has ${o.lines.length} commands`);
    for (const l of o.lines) assert.ok(!l.startsWith('/') && !/undefined|NaN/.test(l), `bad line in ${o.name}: ${l}`);
  }
});

test('stadium: every race start spot is on the track floor (nobody starts over the void)', () => {
  const floorStart = STAD.cx - 56;
  for (const l of byName.race_place.lines) {
    const x = Number(l.split(' ').at(-5));
    assert.ok(x >= floorStart + 2, `start spot x=${x} is too close to the edge: ${l}`);
  }
});

test('stadium: 4 lanes, each 3 wide, with a post between lanes and room for a player and companions', () => {
  assert.equal(LANE_W, 3);
  for (let k = 0; k < 3; k++) assert.equal(laneZ(k + 1) - (laneZ(k) + LANE_W - 1), 2); // one post block between lanes
  assert.ok(OPENINGS.filter((o) => o.name.startsWith('start gate')).length === 4);
  assert.ok(OPENINGS.filter((o) => o.name.startsWith('finish arch')).length === 4);
  // the whole track fits the 30 wide stadium floor
  assert.ok(laneZ(3) + LANE_W - 1 <= STAD.cz + 15 && laneZ(0) >= STAD.cz - 15);
  // closing the gates leaves them 3 wide and 4 tall in the other state, and opening restores air
  assert.ok(byName.gates_close.lines.every((l) => l.includes('iron_bars')) && byName.gates_open.lines.every((l) => l.includes('minecraft:air')));
  assert.equal(byName.gates_close.lines.length, 4);
  assert.equal(byName.race_place.lines.length, 12);
});

test('map: team rooms and pens do not overlap each other', () => {
  const boxes = [];
  for (const t of TEAMS) boxes.push({ n: t, x1: ROOMS[t][0] - 5, x2: ROOMS[t][0] + 5, z1: ROOMS[t][1] - 5, z2: ROOMS[t][1] + 5 });
  for (const [k, [x, z]] of Object.entries(PENS)) boxes.push({ n: k, x1: x - 5, x2: x + 5, z1: z - 5, z2: z + 5 });
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const a = boxes[i], b = boxes[j];
    const overlap = a.x1 <= b.x2 && b.x1 <= a.x2 && a.z1 <= b.z2 && b.z1 <= a.z2;
    assert.ok(!overlap, `${a.n} overlaps ${b.n}`);
  }
});

test('map: the datapack spawn points are inside their pens', () => {
  // wave/spawn_one_map spawns at these coordinates
  const spawns = { N: [COLO.cx, COLO.cz - 40], S: [COLO.cx, COLO.cz + 40], W: [COLO.cx - 50, COLO.cz], E: [COLO.cx + 50, COLO.cz] };
  for (const [k, [x, z]] of Object.entries(spawns)) {
    const [px, pz] = PENS[k];
    assert.ok(Math.abs(x - px) <= 4 && Math.abs(z - pz) <= 4, `${k} spawn is outside its pen`);
  }
});

test('map: podium puts every team in every rank, companions beside the player', () => {
  assert.equal(byName.podium.lines.length, TEAMS.length * 4 * 3);
  assert.ok(byName.podium.lines.some((l) => l.includes('name=Mira')) && byName.podium.lines.some((l) => l.includes('name=Brannock')));
});
