import test from 'node:test';
import assert from 'node:assert/strict';
import { Trail, pointBehind, formationTarget, StuckTracker, shouldRescue, chooseTarget, GAP, FAR_LIMIT } from '../follow.mjs';

const line = (n) => Array.from({ length: n + 1 }, (_, i) => ({ x: i, y: 64, z: 0 }));

test('trail: keeps spacing and a size cap', () => {
  const t = new Trail(5, 0.8);
  for (let i = 0; i < 40; i++) t.push({ x: i * 0.1, y: 64, z: 0 }); // 4 blocks of tiny steps
  assert.ok(t.points.length <= 5 && t.points.length >= 4);
  const gaps = t.points.slice(1).map((p, i) => p.x - t.points[i].x);
  assert.ok(gaps.every((g) => g >= 0.79));
  for (let i = 0; i < 100; i++) t.push({ x: 100 + i, y: 64, z: 0 });
  assert.equal(t.points.length, 5);
});

test('pointBehind: stands the gap behind the player on a straight path', () => {
  const { pos, dir } = pointBehind(line(10), { x: 10, y: 64, z: 0 }, 3);
  assert.ok(Math.abs(pos.x - 7) < 1e-6);
  assert.deepEqual([Math.round(dir.x), Math.round(dir.z)], [1, 0]);
});

test('pointBehind: follows a corner (the trail, not a straight line to the player)', () => {
  const pts = [...line(5), { x: 5, y: 64, z: 1 }, { x: 5, y: 64, z: 2 }, { x: 5, y: 64, z: 3 }, { x: 5, y: 64, z: 4 }, { x: 5, y: 64, z: 5 }];
  const { pos } = pointBehind(pts, { x: 5, y: 64, z: 6 }, 3);
  assert.ok(Math.abs(pos.x - 5) < 1e-6 && Math.abs(pos.z - 3) < 1e-6); // 3 blocks back along the leg, not cut across
  const { pos: far } = pointBehind(pts, { x: 5, y: 64, z: 6 }, 8);
  assert.ok(far.z < 1.5 && far.x < 5); // 8 blocks back is around the corner
});

test('pointBehind: short trail stands at its start', () => {
  const { pos } = pointBehind([{ x: 0, y: 64, z: 0 }], { x: 1, y: 64, z: 0 }, 3);
  assert.deepEqual([pos.x, pos.z], [0, 0]);
  assert.doesNotThrow(() => pointBehind([], { x: 1, y: 64, z: 0 }, 3));
});

test('formation: sideways by the offset, on opposite sides for two companions', () => {
  const pts = line(10);
  const a = formationTarget(pts, { x: 10, y: 64, z: 0 }, GAP, 1.6);
  const b = formationTarget(pts, { x: 10, y: 64, z: 0 }, GAP, -1.6);
  assert.ok(Math.abs(a.x - b.x) < 1e-6);
  assert.ok(Math.abs(Math.abs(a.z - b.z) - 3.2) < 1e-6);
  assert.ok(a.z * b.z < 0);
  // never in front of or on the player: at least the gap behind along the path
  assert.ok(10 - a.x >= GAP - 1e-6);
});

test('stuck tracker: only counts time spent trying to move without moving', () => {
  const s = new StuckTracker();
  s.reset(0);
  s.update({ x: 0, y: 64, z: 0 }, true, 0);
  s.update({ x: 0.05, y: 64, z: 0 }, true, 2000);
  assert.equal(s.stuckMs(2500), 2500);
  s.update({ x: 3, y: 64, z: 0 }, true, 2600); // moved
  assert.equal(s.stuckMs(3000), 400);
  s.update({ x: 3, y: 64, z: 0 }, false, 9000); // not trying to move: not stuck
  assert.equal(s.stuckMs(9000), 0);
});

test('rescue: far or stuck, with a cooldown', () => {
  assert.equal(shouldRescue({ distToHuman: FAR_LIMIT + 1, stuckMs: 0, sinceRescueMs: 10000 }), true);
  assert.equal(shouldRescue({ distToHuman: 5, stuckMs: 3000, sinceRescueMs: 10000 }), true);
  assert.equal(shouldRescue({ distToHuman: 5, stuckMs: 2900, sinceRescueMs: 10000 }), false);
  assert.equal(shouldRescue({ distToHuman: 50, stuckMs: 9000, sinceRescueMs: 1000 }), false);
});

test('target: only the player\'s target, a guard duty, or self-defence. Never a fight of its own', () => {
  const human = { x: 0, y: 64, z: 0 };
  const self = { x: -3, y: 64, z: 0 };
  const e = (id, x) => ({ id, pos: { x, y: 64, z: 0 } });
  const enemies = [e(1, 3), e(2, 9), e(3, 12)];
  // what the player is hitting comes first
  assert.equal(chooseTarget({ stance: 'hunt_nearest', enemies, human, self, playerTargetId: 2 }).id, 2);
  // enemies near the player, but the player is not fighting and not hurt: stay in formation
  for (const stance of ['stick_with_player', 'hunt_nearest', 'focus_boss']) assert.equal(chooseTarget({ stance, enemies, human, self }), null);
  // the player is hurt: hit the nearest enemy to the player
  assert.equal(chooseTarget({ stance: 'stick_with_player', enemies, human, self, defendActive: true }).id, 1);
  assert.equal(chooseTarget({ stance: 'stick_with_player', enemies: [e(2, 9)], human, self, defendActive: true }), null); // too far to guard
  // self-defence: an enemy right beside the companion
  assert.equal(chooseTarget({ stance: 'stick_with_player', enemies: [e(7, -4.5)], human, self }).id, 7);
  // healing companions fight nothing
  assert.equal(chooseTarget({ stance: 'retreat_heal', enemies, human, self, playerTargetId: 1, defendActive: true }), null);
});

// ---- squad orders
import { orderMove, ORDERS, ORDER_STANCE, ATTACK_RANGE } from '../follow.mjs';
const P = (x, z) => ({ x, y: 64, z });
const E = (id, x, z, boss = false) => ({ id, pos: P(x, z), boss });

test('orders: a fixed list, each with a stance the dashboard knows', () => {
  assert.deepEqual(ORDERS, ['attack', 'defend', 'retreat', 'boss', 'hold', 'follow', 'come']);
  for (const o of ['attack', 'defend', 'retreat', 'boss', 'hold']) assert.ok(['stick_with_player', 'hunt_nearest', 'focus_boss', 'retreat_heal'].includes(ORDER_STANCE[o]), o);
});

test('attack: charges the enemy nearest the companion, inside the range from the player', () => {
  const o = orderMove({ order: 'attack', human: P(0, 0), self: P(2, 0), enemies: [E(1, 12, 0), E(2, 6, 0), E(3, ATTACK_RANGE + 5, 0)] });
  assert.equal(o.target.id, 2);
  assert.deepEqual(o.moveTo, P(6, 0));
  assert.equal(orderMove({ order: 'attack', human: P(0, 0), self: P(0, 0), enemies: [E(3, 40, 0)] }).target, null);
});

test('defend: only hits enemies close to the player, else keeps formation', () => {
  assert.equal(orderMove({ order: 'defend', human: P(0, 0), self: P(2, 0), enemies: [E(1, 3, 3), E(2, 1, 0)] }).target.id, 2);
  const far = orderMove({ order: 'defend', human: P(0, 0), self: P(2, 0), enemies: [E(1, 12, 0)] });
  assert.equal(far.target, null);
  assert.equal(far.moveTo, null);
});

test('retreat: never fights, runs to the far side of the player, away from the enemies', () => {
  const o = orderMove({ order: 'retreat', human: P(0, 0), self: P(3, 0), enemies: [E(1, 8, 0), E(2, 8, 2)] });
  assert.equal(o.target, null);
  assert.ok(o.moveTo.x < -3, `flees to x ${o.moveTo.x}`);
  assert.equal(orderMove({ order: 'retreat', human: P(0, 0), self: P(3, 0), enemies: [] }).moveTo, null);
});

test('boss: goes for the boss even when other enemies are nearer', () => {
  assert.equal(orderMove({ order: 'boss', human: P(0, 0), self: P(0, 0), enemies: [E(1, 1, 0), E(9, 15, 0, true)] }).target.id, 9);
});

test('hold: stays on the held spot and only hits what comes close to it', () => {
  const back = orderMove({ order: 'hold', human: P(20, 0), self: P(5, 0), holdPos: P(0, 0), enemies: [E(1, 10, 0)] });
  assert.equal(back.target, null);
  assert.deepEqual(back.moveTo, P(0, 0));
  assert.equal(orderMove({ order: 'hold', human: P(20, 0), self: P(0, 0), holdPos: P(0, 0), enemies: [E(1, 2, 1)] }).target.id, 1);
});
