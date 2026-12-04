// Companion follow logic: breadcrumb trail, formation offset, stuck and rescue rules.
// Pure functions, no Minecraft. The companion walks the path the player already walked,
// so it never plans its own route and never cuts across the player's line of sight.

export const GAP = 3.2; // blocks behind the player, measured along the trail
export const SIDE = { Mira: 1.6, Brannock: -1.6 }; // blocks to the left (+) or right (-) of the trail
export const FAR_LIMIT = 20; // blocks from the player before a teleport
export const STUCK_MS = 3000; // time without moving before a teleport
export const RESCUE_COOLDOWN_MS = 6000;

const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const dist3 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

export class Trail {
  constructor(max = 90, spacing = 0.8) {
    this.max = max;
    this.spacing = spacing;
    this.points = [];
  }
  push(p) {
    const last = this.points[this.points.length - 1];
    if (!last || dist3(last, p) >= this.spacing) {
      this.points.push({ x: p.x, y: p.y, z: p.z });
      if (this.points.length > this.max) this.points.shift();
    }
  }
  clear() {
    this.points = [];
  }
}

// Walk back along the trail from the player's position until `gap` blocks of path are covered.
// Returns the spot on the trail and the direction the player was travelling there.
export function pointBehind(points, head, gap) {
  let cursor = { x: head.x, y: head.y, z: head.z };
  let acc = 0;
  for (let i = points.length - 1; i >= 0; i--) {
    const p = points[i];
    const seg = dist3(cursor, p);
    if (seg > 0 && acc + seg >= gap) {
      const t = (gap - acc) / seg;
      const pos = { x: cursor.x + (p.x - cursor.x) * t, y: cursor.y + (p.y - cursor.y) * t, z: cursor.z + (p.z - cursor.z) * t };
      const len = Math.hypot(cursor.x - p.x, cursor.z - p.z) || 1;
      return { pos, dir: { x: (cursor.x - p.x) / len, z: (cursor.z - p.z) / len } };
    }
    acc += seg;
    cursor = p;
  }
  // Trail shorter than the gap: stand at its start, facing the way it leads.
  const first = points[0] ?? head;
  const len = Math.hypot(head.x - first.x, head.z - first.z) || 1;
  return { pos: { x: first.x, y: first.y, z: first.z }, dir: { x: (head.x - first.x) / len, z: (head.z - first.z) / len } };
}

// The spot a companion should stand: on the trail, `gap` behind the player, shifted sideways.
export function formationTarget(points, head, gap, lateral) {
  const { pos, dir } = pointBehind(points, head, gap);
  const d = dir.x === 0 && dir.z === 0 ? { x: 0, z: 1 } : dir;
  return { x: pos.x + -d.z * lateral, y: pos.y, z: pos.z + d.x * lateral };
}

// Tracks whether a companion that wants to move is actually moving.
export class StuckTracker {
  constructor() {
    this.reset(Date.now());
  }
  reset(now) {
    this.pos = null;
    this.movedAt = now;
  }
  update(pos, wantMove, now) {
    if (!wantMove || !this.pos || dist3(this.pos, pos) > 0.25) {
      this.pos = { x: pos.x, y: pos.y, z: pos.z };
      this.movedAt = now;
    }
  }
  stuckMs(now) {
    return now - this.movedAt;
  }
}

export function shouldRescue({ distToHuman, stuckMs, sinceRescueMs }) {
  if (sinceRescueMs < RESCUE_COOLDOWN_MS) return false;
  return distToHuman > FAR_LIMIT || stuckMs >= STUCK_MS;
}

// Companions never start a fight on their own. They hit what the player is hitting, and they guard the player
// when the player is hurt. The only other case is self-defence: an enemy right next to the companion.
// `enemies` need { id, pos }. `human` and `self` are positions. Returns an enemy or null.
export const SELF_DEFENCE = 2.5;

// Squad orders. The human gives one with /trigger order (or the G key dialog); the datapack sends the companions a
// fixed [ZG] line. An order holds until the next order, "follow" or a new run. Never read from player chat.
export const ORDERS = ['attack', 'defend', 'retreat', 'boss', 'hold', 'follow', 'come'];
// The stance the dashboard shows for each order (the bridge accepts only the four stances)
export const ORDER_STANCE = { attack: 'hunt_nearest', defend: 'stick_with_player', retreat: 'retreat_heal', boss: 'focus_boss', hold: 'stick_with_player' };
export const ATTACK_RANGE = 24; // how far from the player an attack order hunts
export const DEFEND_RANGE = 6; // how close to the player an enemy must be for a defend order to hit it
export const HOLD_RANGE = 4; // how far from the held spot a hold order reaches
export const FLEE_DIST = 4; // a retreat order stands this far past the player, away from the enemies

// What a companion does under an order. Returns { target (an enemy or null), moveTo (a point or null: null means
// keep the usual formation spot) }. `enemies` need { id, pos, boss }.
export function orderMove({ order, enemies, human, self, holdPos }) {
  const byDist = (from) => (a, b) => dist3(a.pos, from) - dist3(b.pos, from);
  const within = (r, from) => enemies.filter((e) => dist3(e.pos, from) < r).sort(byDist(from));
  if (order === 'attack') {
    const t = within(ATTACK_RANGE, human ?? self).sort(byDist(self))[0] ?? null;
    return { target: t, moveTo: t ? t.pos : null };
  }
  if (order === 'boss') {
    const t = enemies.find((e) => e.boss) ?? within(SELF_DEFENCE, self)[0] ?? null;
    return { target: t, moveTo: t ? t.pos : null };
  }
  if (order === 'defend') {
    const t = human ? within(DEFEND_RANGE, human)[0] ?? null : within(SELF_DEFENCE, self)[0] ?? null;
    return { target: t, moveTo: t ? t.pos : null };
  }
  if (order === 'hold') {
    const at = holdPos ?? self;
    const t = within(HOLD_RANGE, at)[0] ?? null;
    if (t) return { target: t, moveTo: t.pos };
    return { target: null, moveTo: flat(self, at) > 1.2 ? at : self };
  }
  if (order === 'retreat') {
    // run to the far side of the player, away from the enemies near us; never stop to fight
    const near = within(12, self);
    if (!near.length || !human) return { target: null, moveTo: null };
    const c = near.reduce((a, e) => ({ x: a.x + e.pos.x / near.length, z: a.z + e.pos.z / near.length }), { x: 0, z: 0 });
    const dx = human.x - c.x, dz = human.z - c.z, len = Math.hypot(dx, dz) || 1;
    return { target: null, moveTo: { x: human.x + (dx / len) * FLEE_DIST, y: human.y, z: human.z + (dz / len) * FLEE_DIST } };
  }
  return { target: null, moveTo: null };
}

export function chooseTarget({ stance, enemies, human, self, playerTargetId, defendActive }) {
  if (stance === 'retreat_heal') return null;
  const near = (e, r, from) => dist3(e.pos, from) < r;
  const hit = enemies.find((e) => e.id === playerTargetId && near(e, 16, human));
  if (hit) return hit;
  if (defendActive) {
    const attacker = enemies.filter((e) => near(e, 6, human)).sort((a, b) => dist3(a.pos, human) - dist3(b.pos, human))[0];
    if (attacker) return attacker;
  }
  if (self) {
    const adjacent = enemies.filter((e) => near(e, SELF_DEFENCE, self)).sort((a, b) => dist3(a.pos, self) - dist3(b.pos, self))[0];
    if (adjacent) return adjacent;
  }
  return null;
}
