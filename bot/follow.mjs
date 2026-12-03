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
