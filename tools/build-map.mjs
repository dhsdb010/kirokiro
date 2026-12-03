// Map as code. Writes datapack/data/arena/function/map/*.mcfunction (fill and setblock commands).
// Run:  node tools/build-map.mjs        Output is committed, so the server does not need Node to build the map.
// All three zones float at F = 200 over the world, so natural terrain never gets in the way.
// Players stand at y = F. Floors have their top block at y = F - 1.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const F = 200;
export const TEAMS = ['red', 'blue', 'green', 'yellow'];
export const LOBBY = { cx: 5000, cz: 5000 };
export const COLO = { cx: 5200, cz: 5000 };
export const OVER = { cx: 5400, cz: 5000 };
// Panathenaic stadium: a straight track (west to east) closed by a half circle at the east end.
// Track x from cx-50 to cx+50, 30 wide. 4 lanes, 3 wide each, a one-block post between lanes.
export const STAD = { cx: 5600, cz: 5000 };
export const LANE_W = 3;
export const LANE_PITCH = 4;
export const laneZ = (k) => STAD.cz - 8 + LANE_PITCH * k; // first block of lane k (3 blocks: laneZ .. laneZ + 2)
export const GATE_X = STAD.cx - 46; // closed with iron bars until GO
export const FINISH_X = STAD.cx + 30; // the finish arch
// forceload boxes: every fill must stay inside one of these
export const BOUNDS = {
  lobby: { x1: 4960, z1: 4960, x2: 5040, z2: 5040 },
  colosseum: { x1: 5140, z1: 4950, x2: 5260, z2: 5050 },
  gameover: { x1: 5360, z1: 4960, x2: 5440, z2: 5040 },
  stadium: { x1: 5540, z1: 4960, x2: 5660, z2: 5040 },
};
// Every opening a player or companion must walk through. Rule: at least 3 wide and 3 tall.
export const MIN_OPENING = { w: 3, h: 3 };
export const OPENINGS = [];
const opening = (name, w, h) => OPENINGS.push({ name, w, h });

const COLOR = { red: 'red', blue: 'blue', green: 'lime', yellow: 'yellow' };
export const ROOMS = {
  red: [COLO.cx - 18, COLO.cz - 42],
  blue: [COLO.cx + 18, COLO.cz - 42],
  green: [COLO.cx - 18, COLO.cz + 42],
  yellow: [COLO.cx + 18, COLO.cz + 42],
};
export const PENS = { N: [COLO.cx, COLO.cz - 41], S: [COLO.cx, COLO.cz + 41], W: [COLO.cx - 51, COLO.cz], E: [COLO.cx + 51, COLO.cz] };
export const PODIUM_X = { 1: OVER.cx - 5, 2: OVER.cx - 15, 3: OVER.cx + 5, 4: OVER.cx + 15 }; // rank -> x
export const MAX_FILL = 32768;

class Out {
  constructor(name, zone) {
    this.name = name;
    this.zone = zone;
    this.lines = [];
    this.fills = [];
  }
  cmd(s) { this.lines.push(s); }
  fill(x1, y1, z1, x2, y2, z2, block, mode) {
    const [ax, bx] = [Math.min(x1, x2), Math.max(x1, x2)];
    const [ay, by] = [Math.min(y1, y2), Math.max(y1, y2)];
    const [az, bz] = [Math.min(z1, z2), Math.max(z1, z2)];
    this.fills.push({ x1: ax, y1: ay, z1: az, x2: bx, y2: by, z2: bz, vol: (bx - ax + 1) * (by - ay + 1) * (bz - az + 1) });
    this.lines.push(`fill ${ax} ${ay} ${az} ${bx} ${by} ${bz} ${block}${mode ? ' ' + mode : ''}`);
  }
  set(x, y, z, block) {
    this.fills.push({ x1: x, y1: y, z1: z, x2: x, y2: y, z2: z, vol: 1 });
    this.lines.push(`setblock ${x} ${y} ${z} ${block}`);
  }
  text() { return this.lines.join('\n') + '\n'; }
}

// Half-width of an ellipse (radii a along x, b along z) at row z. -1 if the row is outside.
const ext = (a, b, z) => {
  const t = 1 - (z * z) / (b * b);
  return t < 0 ? -1 : Math.floor(a * Math.sqrt(t) + 1e-9);
};
function ellipse(o, cx, cz, a, b, y1, y2, block) {
  for (let z = -b; z <= b; z++) {
    const e = ext(a, b, z);
    if (e >= 0) o.fill(cx - e, y1, cz + z, cx + e, y2, cz + z, block);
  }
}
// The band inside ellipse (a2,b2) and outside ellipse (a1,b1).
function ring(o, cx, cz, a1, b1, a2, b2, y1, y2, block) {
  for (let z = -b2; z <= b2; z++) {
    const e2 = ext(a2, b2, z);
    if (e2 < 0) continue;
    const e1 = Math.abs(z) <= b1 ? ext(a1, b1, z) : -1;
    if (e1 < 0) o.fill(cx - e2, y1, cz + z, cx + e2, y2, cz + z, block);
    else if (e2 > e1) {
      o.fill(cx - e2, y1, cz + z, cx - e1 - 1, y2, cz + z, block);
      o.fill(cx + e1 + 1, y1, cz + z, cx + e2, y2, cz + z, block);
    }
  }
}
function clearBox(o, b, y1, y2) {
  for (let z = b.z1; z <= b.z2; z++) o.fill(b.x1, y1, z, b.x2, y2, z, 'minecraft:air');
}
const sign = (o, x, y, z, yaw, text, scale = 1.2, tag = 'arena_sign') => {
  const t = text.replace(/"/g, "'");
  o.cmd(
    `summon text_display ${x} ${y} ${z} {Tags:["${tag}"],text:{text:"${t.replace(/\n/g, '\\n')}"},billboard:"fixed",Rotation:[${yaw}f,0f],` +
      `background:-1073741824,line_width:260,transformation:{left_rotation:[0f,0f,0f,1f],right_rotation:[0f,0f,0f,1f],translation:[0f,0f,0f],scale:[${scale}f,${scale}f,${scale}f]}}`,
  );
};

// half circle that opens toward -x (the straight part of the track attaches on its flat side)
function halfDisk(o, cx0, cz, r, y1, y2, block) {
  for (let z = -r; z <= r; z++) o.fill(cx0, y1, cz + z, cx0 + Math.floor(Math.sqrt(r * r - z * z) + 1e-9), y2, cz + z, block);
}
function halfRing(o, cx0, cz, r1, r2, y1, y2, block) {
  for (let z = -r2; z <= r2; z++) {
    const e2 = Math.floor(Math.sqrt(r2 * r2 - z * z) + 1e-9);
    const e1 = Math.abs(z) <= r1 ? Math.floor(Math.sqrt(r1 * r1 - z * z) + 1e-9) : -1;
    if (e1 < 0) o.fill(cx0, y1, cz + z, cx0 + e2, y2, cz + z, block);
    else if (e2 > e1) o.fill(cx0 + e1 + 1, y1, cz + z, cx0 + e2, y2, cz + z, block);
  }
}

// ---------------------------------------------------------------- stadium
function stadium() {
  const o = new Out('stadium', 'stadium');
  const { cx, cz } = STAD;
  const x0 = cx - 56, x1 = cx + 35, R = 15; // 6 extra blocks behind the gates: the team and companions line up here
  clearBox(o, BOUNDS.stadium, F - 3, F + 16);
  o.cmd('kill @e[type=text_display,tag=arena_sign,x=5540,y=190,z=4960,dx=120,dy=40,dz=80]');
  o.fill(x0, F - 3, cz - R, x1, F - 2, cz + R, 'minecraft:stone_bricks');
  halfDisk(o, x1, cz, R, F - 3, F - 2, 'minecraft:stone_bricks');
  o.fill(x0, F - 1, cz - R, x1, F - 1, cz + R, 'minecraft:quartz_block');
  halfDisk(o, x1, cz, R, F - 1, F - 1, 'minecraft:quartz_block');
  // lanes: one team color each, from just behind the start gate to the finish arch
  TEAMS.forEach((t, k) => o.fill(cx - 54, F - 1, laneZ(k), FINISH_X + 1, F - 1, laneZ(k) + 2, `minecraft:${COLOR[t]}_concrete`));
  // white start line and finish line across all four lanes
  o.fill(cx - 45, F - 1, laneZ(0), cx - 45, F - 1, laneZ(3) + 2, 'minecraft:white_concrete');
  o.fill(FINISH_X, F - 1, laneZ(0), FINISH_X, F - 1, laneZ(3) + 2, 'minecraft:white_concrete');
  // start gates (iron bars while closed) and the finish arch: posts between lanes, a beam on top
  for (const gx of [GATE_X, FINISH_X]) {
    for (let i = 0; i <= 4; i++) o.fill(gx, F, laneZ(0) - 1 + LANE_PITCH * i, gx, F + 5, laneZ(0) - 1 + LANE_PITCH * i, 'minecraft:quartz_pillar');
    o.fill(gx, F + 6, laneZ(0) - 1, gx, F + 6, laneZ(3) + 3, gx === FINISH_X ? 'minecraft:gold_block' : 'minecraft:quartz_slab');
  }
  for (let k = 0; k < 4; k++) { opening(`start gate lane ${k + 1}`, LANE_W, 6); opening(`finish arch lane ${k + 1}`, LANE_W, 6); }
  // marble seating on both sides of the straight (6 tiers), and around the curved end
  for (let t = 1; t <= 6; t++) {
    const block = t % 2 ? 'minecraft:quartz_block' : 'minecraft:smooth_quartz';
    o.fill(x0, F - 1, cz - R - t, x1, F - 1 + t, cz - R - t, block);
    o.fill(x0, F - 1, cz + R + t, x1, F - 1 + t, cz + R + t, block);
    halfRing(o, x1, cz, R + t - 1, R + t, F - 1, F - 1 + t, block);
  }
  sign(o, FINISH_X + 0.5, F + 8.5, cz + 0.5, 90, 'PANATHENAIC STADIUM\nFINISH', 2, 'arena_sign');
  sign(o, GATE_X + 0.5, F + 8.5, cz + 0.5, -90, 'START\nteam race: 4 lanes', 2, 'arena_sign');
  TEAMS.forEach((t, k) => sign(o, cx - 47.4, F + 2, laneZ(k) + 1.5, -90, `LANE ${k + 1}\n${t.toUpperCase()}`, 0.9, 'arena_sign'));
  return o;
}

function gates(closed) {
  const o = new Out(closed ? 'gates_close' : 'gates_open', 'stadium');
  for (let k = 0; k < 4; k++) o.fill(GATE_X, F, laneZ(k), GATE_X, F + 3, laneZ(k) + 2, closed ? 'minecraft:iron_bars' : 'minecraft:air');
  return o;
}

// where each team starts: the human in the middle of the lane, the companions behind
function racePlace() {
  const o = new Out('race_place', 'stadium');
  TEAMS.forEach((t, k) => {
    const z = laneZ(k) + 1.5;
    o.cmd(`tp @a[team=${t},tag=!companion] ${STAD.cx - 47.5} ${F} ${z} -90 0`);
    o.cmd(`tp @a[team=${t},name=Mira] ${STAD.cx - 49.5} ${F} ${z} -90 0`);
    o.cmd(`tp @a[team=${t},name=Brannock] ${STAD.cx - 51.5} ${F} ${z} -90 0`);
  });
  return o;
}

// ---------------------------------------------------------------- lobby
function lobby() {
  const o = new Out('lobby', 'lobby');
  const { cx, cz } = LOBBY;
  const x0 = cx - 30, x1 = cx + 30, z0 = cz - 30, z1 = cz + 30;
  o.cmd('kill @e[type=text_display,tag=arena_sign]');
  clearBox(o, BOUNDS.lobby, F - 3, F + 14);
  o.fill(x0, F - 3, z0, x1, F - 2, z1, 'minecraft:stone_bricks');
  o.fill(x0, F - 1, z0, x1, F - 1, z1, 'minecraft:polished_andesite');
  // low wall around the plaza (3 high). The portal cuts through it on the east side.
  o.fill(x0, F, z0, x1, F + 2, z0, 'minecraft:quartz_bricks');
  o.fill(x0, F, z1, x1, F + 2, z1, 'minecraft:quartz_bricks');
  o.fill(x0, F, z0, x0, F + 2, z1, 'minecraft:quartz_bricks');
  o.fill(x1, F, z0, x1, F + 2, z1, 'minecraft:quartz_bricks');
  // Greek-temple columns on a ring, with a slab beam on top
  for (let i = 0; i <= 5; i++) {
    const p = cx - 25 + i * 10;
    for (const [x, z] of [[p, cz - 25], [p, cz + 25], [cx - 25, p], [cx + 25, p]]) o.fill(x, F, z, x, F + 7, z, 'minecraft:quartz_pillar');
  }
  o.fill(cx - 25, F + 8, cz - 25, cx + 25, F + 8, cz - 25, 'minecraft:quartz_slab');
  o.fill(cx - 25, F + 8, cz + 25, cx + 25, F + 8, cz + 25, 'minecraft:quartz_slab');
  o.fill(cx - 25, F + 8, cz - 25, cx - 25, F + 8, cz + 25, 'minecraft:quartz_slab');
  o.fill(cx + 25, F + 8, cz - 25, cx + 25, F + 8, cz + 25, 'minecraft:quartz_slab');
  // spawn pads: gold for the player, lapis on each side for the two companions. 10 apart, 5 pads.
  for (let i = 0; i < 5; i++) {
    const px = cx - 20 + i * 10, pz = cz - 17;
    for (const [dx, block] of [[0, 'minecraft:gold_block'], [-3, 'minecraft:lapis_block'], [3, 'minecraft:lapis_block']]) {
      o.fill(px + dx - 1, F - 1, pz - 1, px + dx + 1, F - 1, pz + 1, 'minecraft:smooth_quartz');
      o.set(px + dx, F - 1, pz, block);
    }
  }
  // team zones: 7 x 7 colored floor with a carpet on top. Stepping on a carpet joins the team.
  TEAMS.forEach((t, i) => {
    const tx = cx - 18 + i * 12, tz = cz - 2;
    o.fill(tx - 3, F - 1, tz - 3, tx + 3, F - 1, tz + 3, `minecraft:${COLOR[t]}_concrete`);
    o.fill(tx - 3, F, tz - 3, tx + 3, F, tz + 3, `minecraft:${COLOR[t]}_carpet`);
    sign(o, tx + 0.5, F + 2.5, tz + 0.5, 0, `TEAM ${t.toUpperCase()}\nstep on the carpet`, 1.2, 'arena_sign');
  });
  // rules boards on a black wall along the north side
  o.fill(cx - 24, F + 1, cz - 29, cx + 24, F + 6, cz - 29, 'minecraft:black_concrete');
  const boards = [
    'GAME RULES\nYou and 2 AI companions\nsurvive 5 waves, then\nkill the final boss.\n12 team deaths lose.\nPick a team, press START.',
    'WAVE SYSTEM\nWaves 1-4: more zombies,\nbetter gear each wave\n(leather, iron, diamond).\nWave 5: the final boss.\nSupply drop every wave.',
    'SPECTATOR VOTING\nWatchers open the web\ndashboard and vote:\nspawn boss, drop loot,\nor heal everyone.\nThe Director adds more.',
    'YOUR COMPANIONS\nMira and Brannock walk\nyour trail, beside you.\nThey hit what you hit and\nguard you when hurt.\nLost? They teleport to you.',
  ];
  boards.forEach((b, i) => sign(o, cx - 18 + i * 12 + 0.5, F + 3.5, cz - 28.4, 0, b, 1.1));
  // shop board on the west wall
  o.fill(cx - 29, F + 1, cz - 9, cx - 29, F + 6, cz + 9, 'minecraft:black_concrete');
  sign(o, cx - 28.4, F + 3.5, cz + 0.5, -90, 'SHOP (in a run)\n/trigger buy set 1  medkit 80\n/trigger buy set 2  shield 120\n/trigger buy set 3  sharp sword 200\n/trigger buy set 4  speed 100\nKills pay gold.', 1.1);
  // START: lime panel, big button, and a sign. Poll block: START_BUTTON
  o.fill(cx - 3, F + 1, cz + 29, cx + 3, F + 4, cz + 29, 'minecraft:lime_concrete');
  o.set(cx, F + 2, cz + 28, 'minecraft:polished_blackstone_button[face=wall,facing=north]');
  sign(o, cx + 0.5, F + 3.7, cz + 28.4, 180, 'START\npress the button\nor walk into the portal', 1.6);
  // RACE: cyan panel and button for the team race in the stadium. Poll block: RACE_BUTTON
  o.fill(cx + 7, F + 1, cz + 29, cx + 13, F + 4, cz + 29, 'minecraft:cyan_concrete');
  o.set(cx + 10, F + 2, cz + 28, 'minecraft:polished_blackstone_button[face=wall,facing=north]');
  sign(o, cx + 10.5, F + 3.7, cz + 28.4, 180, 'RACE\nteam race in the\nPanathenaic stadium', 1.2);
  // dimensional portal on the east side: 7 wide, 8 tall, frame of crying obsidian
  const px = cx + 30;
  o.fill(px - 1, F, cz - 4, px, F + 8, cz + 4, 'minecraft:crying_obsidian');
  o.fill(px - 1, F, cz - 3, px, F + 7, cz + 3, 'minecraft:air');
  o.fill(px, F, cz - 3, px, F + 7, cz + 3, 'minecraft:purple_stained_glass');
  opening('lobby portal', 7, 8);
  sign(o, px - 1.6, F + 9.5, cz + 0.5, -90, 'DIMENSIONAL PORTAL\nteam + companions go through', 1.3);
  // backup button beside the portal. Poll block: PORTAL_BUTTON
  o.set(px, F + 2, cz + 8, 'minecraft:quartz_bricks');
  o.set(px - 1, F + 2, cz + 8, 'minecraft:polished_blackstone_button[face=wall,facing=west]');
  sign(o, px - 1.6, F + 3.4, cz + 8.5, -90, 'backup portal button', 0.8);
  o.cmd(`setworldspawn ${cx} ${F} ${cz - 14}`);
  return o;
}

// ---------------------------------------------------------------- colosseum
function colosseum() {
  const o = new Out('colosseum', 'colosseum');
  const { cx, cz } = COLO;
  clearBox(o, BOUNDS.colosseum, F - 3, F + 28);
  ellipse(o, cx, cz, 46, 36, F - 3, F - 2, 'minecraft:stone_bricks');
  ellipse(o, cx, cz, 34, 24, F - 1, F - 1, 'minecraft:sand');
  // 6 tiers of seating, each one block higher than the one inside it
  for (let t = 1; t <= 6; t++) ring(o, cx, cz, 34 + t - 1, 24 + t - 1, 34 + t, 24 + t, F - 1, F - 1 + t, t % 2 ? 'minecraft:sandstone' : 'minecraft:stone_bricks');
  ring(o, cx, cz, 40, 30, 43, 33, F - 1, F + 5, 'minecraft:stone_bricks'); // promenade behind the top tier
  ring(o, cx, cz, 43, 33, 44, 34, F - 1, F + 13, 'minecraft:stone_bricks'); // outer wall
  // glass dome: stepped shells, so no gaps between layers
  const dome = (k) => ({ a: Math.floor(44 * Math.sqrt(1 - (k / 10) ** 2)), b: Math.floor(34 * Math.sqrt(1 - (k / 10) ** 2)) });
  for (let k = 0; k <= 8; k++) ring(o, cx, cz, dome(k + 1).a, dome(k + 1).b, dome(k).a, dome(k).b, F + 14 + k, F + 14 + k, 'minecraft:glass');
  ellipse(o, cx, cz, dome(9).a, dome(9).b, F + 23, F + 23, 'minecraft:glass');
  // 4 team spawn rooms outside the wall, each with a 5-wide tunnel to the arena floor
  for (const t of TEAMS) {
    const [rx, rz] = ROOMS[t];
    const north = rz < cz;
    o.fill(rx - 5, F - 1, rz - 5, rx + 5, F + 5, rz + 5, 'minecraft:stone_bricks', 'hollow');
    o.fill(rx - 4, F - 1, rz - 4, rx + 4, F - 1, rz + 4, `minecraft:${COLOR[t]}_concrete`);
    o.set(rx, F + 4, rz, 'minecraft:sea_lantern');
    if (north) o.fill(rx - 2, F, rz + 5, rx + 2, F + 3, cz - 19, 'minecraft:air');
    else o.fill(rx - 2, F, cz + 19, rx + 2, F + 3, rz - 5, 'minecraft:air');
    opening(`${t} room tunnel`, 5, 4);
    sign(o, rx + 0.5, F + 3, rz + (north ? 4.4 : -4.4), north ? 180 : 0, `TEAM ${t.toUpperCase()}\nspawn room`, 1.2);
  }
  // 4 monster gates (N, S, W, E) with wave holding pens behind them
  const pen = (x1, z1, x2, z2, lx, lz) => {
    o.fill(x1, F - 1, z1, x2, F + 5, z2, 'minecraft:stone_bricks', 'hollow');
    o.set(lx, F + 4, lz, 'minecraft:sea_lantern');
  };
  pen(cx - 5, cz - 46, cx + 5, cz - 36, cx, cz - 41);
  pen(cx - 5, cz + 36, cx + 5, cz + 46, cx, cz + 41);
  pen(cx - 56, cz - 5, cx - 46, cz + 5, cx - 51, cz);
  pen(cx + 46, cz - 5, cx + 56, cz + 5, cx + 51, cz);
  o.fill(cx - 2, F, cz - 36, cx + 2, F + 3, cz - 23, 'minecraft:air');
  o.fill(cx - 2, F, cz + 23, cx + 2, F + 3, cz + 36, 'minecraft:air');
  o.fill(cx - 46, F, cz - 2, cx - 33, F + 3, cz + 2, 'minecraft:air');
  o.fill(cx + 33, F, cz - 2, cx + 46, F + 3, cz + 2, 'minecraft:air');
  for (const g of ['north', 'south', 'west', 'east']) opening(`${g} monster gate`, 5, 4);
  return o;
}

// ---------------------------------------------------------------- game over zone
function gameover() {
  const o = new Out('gameover', 'gameover');
  const { cx, cz } = OVER;
  clearBox(o, BOUNDS.gameover, F - 3, F + 14);
  o.fill(cx - 25, F - 3, cz - 20, cx + 25, F - 2, cz + 20, 'minecraft:stone_bricks');
  o.fill(cx - 25, F - 1, cz - 20, cx + 25, F - 1, cz + 20, 'minecraft:polished_blackstone');
  o.fill(cx - 25, F, cz - 20, cx + 25, F + 2, cz - 20, 'minecraft:glass');
  o.fill(cx - 25, F, cz + 20, cx + 25, F + 2, cz + 20, 'minecraft:glass');
  o.fill(cx - 25, F, cz - 20, cx - 25, F + 2, cz + 20, 'minecraft:glass');
  o.fill(cx + 25, F, cz - 20, cx + 25, F + 2, cz + 20, 'minecraft:glass');
  // podium: rank 1 is the tallest. Players stand at y = F + 4 - rank. Pedestals for companions at x +- 3.
  const block = { 1: 'gold_block', 2: 'iron_block', 3: 'copper_block', 4: 'stone' };
  for (let r = 1; r <= 3; r++) {
    const px = PODIUM_X[r];
    o.fill(px - 4, F, cz - 2, px + 4, F + 3 - r, cz + 2, `minecraft:${block[r]}`);
  }
  const p4 = PODIUM_X[4];
  o.fill(p4 - 4, F - 1, cz - 2, p4 + 4, F - 1, cz + 2, 'minecraft:stone');
  const place = ['1ST', '2ND', '3RD', '4TH'];
  for (let r = 1; r <= 4; r++) sign(o, PODIUM_X[r] + 0.5, F + 8, cz + 0.5, 0, `${place[r - 1]} PLACE`, 1.6, 'arena_sign');
  sign(o, cx + 0.5, F + 11, cz - 10, 0, 'GAME OVER', 3, 'arena_sign');
  // RETURN TO LOBBY button. Poll block: RETURN_BUTTON
  o.fill(cx - 3, F + 1, cz + 19, cx + 3, F + 4, cz + 19, 'minecraft:red_concrete');
  o.set(cx, F + 2, cz + 18, 'minecraft:polished_blackstone_button[face=wall,facing=north]');
  sign(o, cx + 0.5, F + 3.7, cz + 18.4, 180, 'RETURN TO LOBBY\nresets the whole game', 1.3);
  return o;
}

// ---------------------------------------------------------------- podium function (4 teams x 4 ranks)
function podium() {
  const o = new Out('podium', 'gameover');
  const z = OVER.cz + 0.5;
  for (const t of TEAMS) {
    for (let r = 1; r <= 4; r++) {
      const x = PODIUM_X[r] + 0.5, y = F + 4 - r;
      o.cmd(`execute if score #rk_${t} arena matches ${r} run tp @a[team=${t},tag=!companion] ${x} ${y} ${z} 0 0`);
      o.cmd(`execute if score #rk_${t} arena matches ${r} run tp @a[team=${t},name=Mira] ${x - 3} ${y} ${z} 0 0`);
      o.cmd(`execute if score #rk_${t} arena matches ${r} run tp @a[team=${t},name=Brannock] ${x + 3} ${y} ${z} 0 0`);
    }
  }
  return o;
}

// ---------------------------------------------------------------- team placement in the arena
function placement() {
  const o = new Out('place', 'colosseum');
  for (const t of TEAMS) {
    const [rx, rz] = ROOMS[t];
    const yaw = rz < COLO.cz ? 0 : 180;
    o.cmd(`tp @a[team=${t},tag=!companion] ${rx + 0.5} ${F} ${rz + 0.5} ${yaw} 0`);
    o.cmd(`tp @a[team=${t},name=Mira] ${rx - 1.5} ${F} ${rz + 0.5} ${yaw} 0`);
    o.cmd(`tp @a[team=${t},name=Brannock] ${rx + 2.5} ${F} ${rz + 0.5} ${yaw} 0`);
    o.cmd(`spawnpoint @a[team=${t}] ${rx} ${F} ${rz}`);
  }
  return o;
}

export function buildAll() {
  const forceload = new Out('forceload', 'all');
  for (const b of Object.values(BOUNDS)) forceload.cmd(`forceload add ${b.x1} ${b.z1} ${b.x2} ${b.z2}`);
  return [forceload, lobby(), colosseum(), gameover(), stadium(), gates(true), gates(false), podium(), placement(), racePlace()];
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../datapack/data/arena/function/map');
  fs.mkdirSync(dir, { recursive: true });
  for (const o of buildAll()) {
    fs.writeFileSync(path.join(dir, `${o.name}.mcfunction`), `# Generated by tools/build-map.mjs. Do not edit by hand.\n${o.text()}`);
    console.log(`${o.name}: ${o.lines.length} commands`);
  }
}
