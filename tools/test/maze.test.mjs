import test from 'node:test';
import assert from 'node:assert/strict';
import { MAZE, MAZE_N, MAZE_EXIT, bfs, gateRegion, PIT_DEPTH, F } from '../build-map.mjs';

const exit = `${MAZE_EXIT[0]},${MAZE_EXIT[1]}`;
const edge = (g) => [`${g.a}|${g.b}`, `${g.b}|${g.a}`];
const starts = Object.values(MAZE.starts);
const reach = (from, blockedGates) => bfs(MAZE.adj, from, new Set(blockedGates.flatMap(edge))).dist;

test('maze: a perfect maze. Every cell is connected and there are no loops', () => {
  assert.equal(MAZE.adj.size, MAZE_N * MAZE_N);
  const passages = [...MAZE.adj.values()].reduce((n, s) => n + s.size, 0) / 2;
  assert.equal(passages, MAZE_N * MAZE_N - 1);
  assert.equal(bfs(MAZE.adj, '0,0').dist.size, MAZE_N * MAZE_N);
});

test('maze: every team start reaches the exit', () => {
  for (const s of starts) assert.ok(reach(s, []).has(exit));
});

test('maze: each of the 4 gates blocks every team from the exit', () => {
  assert.equal(MAZE.gates.length, 4);
  for (const g of MAZE.gates) for (const s of starts) assert.ok(!reach(s, [g]).has(exit), `gate ${g.a}->${g.b} can be bypassed`);
  assert.deepEqual(MAZE.gates.map((g) => g.timed), [false, false, true, true]);
});

test('maze: each lever can be reached before its gate (earlier gates open, this and later gates closed)', () => {
  MAZE.gates.forEach((g, k) => {
    for (const s of starts) assert.ok(reach(s, MAZE.gates.slice(k)).has(g.lever), `lever ${k + 1} is out of reach for ${s}`);
    // timed gates: the lever is close to the gate, so a 30 second window is enough
    if (g.timed) assert.ok(bfs(MAZE.adj, g.a, new Set(MAZE.gates.flatMap(edge))).dist.get(g.lever) <= 7);
  });
});

test('maze: 12 key chests, 3 per team, in distinct dead ends, all reachable once the gates are open', () => {
  assert.equal(MAZE.keys.length, 12);
  for (const t of ['red', 'blue', 'green', 'yellow']) assert.equal(MAZE.keys.filter((k) => k.team === t).length, 3);
  const cells = MAZE.keys.map((k) => k.cell);
  assert.equal(new Set(cells).size, 12);
  for (const c of cells) {
    assert.equal(MAZE.adj.get(c).size, 1, `${c} is not a dead end`);
    for (const s of starts) assert.ok(reach(s, []).has(c));
  }
});

test('maze: levers, chests, traps and starts never share a cell', () => {
  const all = [...MAZE.gates.map((g) => g.lever), ...MAZE.keys.map((k) => k.cell), ...MAZE.traps.map((t) => t.cell), ...starts, exit];
  assert.equal(new Set(all).size, all.length);
});

test('maze: 6 traps in straight corridors, at most 3 deep, with one-block steps both ways', () => {
  assert.equal(MAZE.traps.length, 6);
  assert.ok(MAZE.traps.some((t) => t.kind === 'pit') && MAZE.traps.some((t) => t.kind === 'arrow'));
  for (const t of MAZE.traps) assert.equal(MAZE.adj.get(t.cell).size, 2);
  const profile = [0, ...PIT_DEPTH, 0]; // normal floor, the dip, normal floor
  assert.ok(Math.max(...PIT_DEPTH) <= 3);
  for (let i = 1; i < profile.length; i++) assert.ok(Math.abs(profile[i] - profile[i - 1]) <= 1, 'a step is more than one block');
});

test('maze: every gate is 3 wide and 4 tall', () => {
  for (const g of MAZE.gates) {
    const [x1, y1, z1, x2, y2, z2] = gateRegion(g);
    assert.equal(y2 - y1 + 1, 4);
    assert.equal(y1, F);
    assert.equal(Math.max(x2 - x1 + 1, z2 - z1 + 1), 3);
  }
});
