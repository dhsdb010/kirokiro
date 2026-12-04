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
  maze: { x1: 5750, z1: 4960, x2: 5860, z2: 5040 },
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
// team start spots on the arena floor (inside the sand ellipse 34 x 24, away from the 4 monster gates)
export const START = {
  red: [COLO.cx - 14, COLO.cz - 10],
  blue: [COLO.cx + 14, COLO.cz - 10],
  green: [COLO.cx - 14, COLO.cz + 10],
  yellow: [COLO.cx + 14, COLO.cz + 10],
};
export const PENS = { N: [COLO.cx, COLO.cz - 41], S: [COLO.cx, COLO.cz + 41], W: [COLO.cx - 51, COLO.cz], E: [COLO.cx + 51, COLO.cz] };
export const PODIUM_X = { 1: OVER.cx - 5, 2: OVER.cx - 15, 3: OVER.cx + 5, 4: OVER.cx + 15 }; // rank -> x
export const LOBBY_R = 18; // lobby wall at cx +- 18, cz +- 18
// south-wall buttons (x; all at y F + 2, z LOBBY.cz + LOBBY_R - 2) and team carpet offsets
export const LOBBY_BUTTONS = { preview: 4985, enhance: 4989, maze: 4994, start: 5000, race: 5006, chase: 5012 };
export const TEAM_PAD_DX = [-11, -4, 4, 11];
export const BOARD_SLOTS = 9;
export const BOARD_Z = OVER.cz + 11;
export const boardX = (n) => OVER.cx - 20 + 5 * n;
export const MAX_FILL = 32768;

class Out {
  constructor(name, zone, dir = 'map') {
    this.name = name;
    this.zone = zone;
    this.dir = dir; // function folder: map (builders) or maze (game logic)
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

// chase: the runner team (tag chase_run) starts past the gates in its own lane, its companions just behind it,
// still past the gates. Everyone else uses race_place (behind the closed gates). Hounds start behind the gates.
export const CHASE_HOUNDS = 3;
export const HOUND_SPEED = 0.36;
function chasePlace() {
  const o = new Out('chase_place', 'stadium');
  TEAMS.forEach((t, k) => {
    const z = laneZ(k) + 1.5;
    o.cmd(`tp @a[team=${t},tag=chase_run,tag=!companion] ${GATE_X + 5.5} ${F} ${z} -90 0`);
    o.cmd(`tp @a[team=${t},tag=chase_run,name=Mira] ${GATE_X + 3.5} ${F} ${z} -90 0`);
    o.cmd(`tp @a[team=${t},tag=chase_run,name=Brannock] ${GATE_X + 1.5} ${F} ${z} -90 0`);
  });
  return o;
}
function chaseHounds() {
  return TEAMS.map((t, k) => {
    const o = new Out(`chase_hounds_${t}`, 'stadium');
    for (let i = 0; i < CHASE_HOUNDS; i++) {
      o.cmd(`summon minecraft:husk ${GATE_X - 5.5 - i} ${F} ${laneZ(k) + 0.5 + i} {Tags:["chase_hound"],PersistenceRequired:1b,CustomName:"Hound",` +
        `attributes:[{id:"minecraft:movement_speed",base:${HOUND_SPEED}},{id:"minecraft:follow_range",base:100},{id:"minecraft:attack_damage",base:1}]}`);
    }
    o.cmd('effect give @e[type=minecraft:husk,tag=chase_hound] minecraft:fire_resistance infinite 0 true');
    return o;
  });
}

// ---------------------------------------------------------------- lobby
function lobby() {
  const o = new Out('lobby', 'lobby');
  const { cx, cz } = LOBBY;
  // Compact plaza: 35 x 35 inside the wall. Everything is a few steps from the spawn.
  const R = LOBBY_R, x0 = cx - R, x1 = cx + R, z0 = cz - R, z1 = cz + R;
  o.cmd('kill @e[type=text_display,tag=arena_sign]');
  clearBox(o, BOUNDS.lobby, F - 3, F + 14);
  o.fill(x0, F - 3, z0, x1, F - 2, z1, 'minecraft:stone_bricks');
  o.fill(x0, F - 1, z0, x1, F - 1, z1, 'minecraft:polished_andesite');
  // lights in the floor every 6 blocks: no dark spots, so no night zombies spawn in the lobby
  for (let x = cx - 15; x <= cx + 15; x += 6) for (let z = cz - 15; z <= cz + 15; z += 6) o.set(x, F - 1, z, 'minecraft:sea_lantern');
  // low wall around the plaza (3 high). The portal cuts through it on the east side.
  o.fill(x0, F, z0, x1, F + 2, z0, 'minecraft:quartz_bricks');
  o.fill(x0, F, z1, x1, F + 2, z1, 'minecraft:quartz_bricks');
  o.fill(x0, F, z0, x0, F + 2, z1, 'minecraft:quartz_bricks');
  o.fill(x1, F, z0, x1, F + 2, z1, 'minecraft:quartz_bricks');
  // Greek-temple columns, 3 blocks in from the wall (a 3-wide walk behind them), with a slab beam on top.
  // None stand in front of the south wall buttons.
  const C = R - 4;
  const cols = [[-C, -C], [C, -C], [-C, C], [C, C], [-5, -C], [5, -C], [-C, -5], [-C, 5], [C, -5], [C, 5]];
  for (const [dx, dz] of cols) o.fill(cx + dx, F, cz + dz, cx + dx, F + 7, cz + dz, 'minecraft:quartz_pillar');
  o.fill(cx - C, F + 8, cz - C, cx + C, F + 8, cz - C, 'minecraft:quartz_slab');
  o.fill(cx - C, F + 8, cz + C, cx + C, F + 8, cz + C, 'minecraft:quartz_slab');
  o.fill(cx - C, F + 8, cz - C, cx - C, F + 8, cz + C, 'minecraft:quartz_slab');
  o.fill(cx + C, F + 8, cz - C, cx + C, F + 8, cz + C, 'minecraft:quartz_slab');
  // warm light: shroomlight column caps, soul lanterns hanging from the beam, lanterns on the wall top,
  // and every other floor light a shroomlight
  for (const [dx, dz] of cols) o.set(cx + dx, F + 7, cz + dz, 'minecraft:shroomlight');
  const isCol = (dx, dz) => cols.some(([a, b]) => a === dx && b === dz);
  for (let d = -C + 2; d <= C - 2; d += 4) {
    for (const [dx, dz] of [[d, -C], [d, C], [-C, d], [C, d]]) if (!isCol(dx, dz)) o.set(cx + dx, F + 7, cz + dz, 'minecraft:soul_lantern[hanging=true]');
  }
  for (let k = 0, d = -R + 2; d <= R - 2; k++, d += 5) {
    const l = k % 2 === 0 ? 'minecraft:lantern' : 'minecraft:soul_lantern';
    o.set(cx + d, F + 3, z0, l);
    o.set(cx + d, F + 3, z1, l);
    o.set(x0, F + 3, cz + d, l);
    if (Math.abs(d) > 5) o.set(x1, F + 3, cz + d, l); // not on top of the portal
  }
  for (let x = cx - 12; x <= cx + 12; x += 6) for (let z = cz - 12; z <= cz + 12; z += 6) o.set(x, F - 1, z, 'minecraft:shroomlight');
  // spawn pad (LOBBY_SPAWN): gold for the player, lapis on each side for the two companions
  for (const [dx, block] of [[0, 'minecraft:gold_block'], [-3, 'minecraft:lapis_block'], [3, 'minecraft:lapis_block']]) {
    o.fill(cx + dx - 1, F - 1, cz - 15, cx + dx + 1, F - 1, cz - 13, 'minecraft:smooth_quartz');
    o.set(cx + dx, F - 1, cz - 14, block);
  }
  // team zones: 5 x 5 colored floor with a carpet on top. Stepping on a carpet joins the team.
  TEAMS.forEach((t, i) => {
    const tx = cx + TEAM_PAD_DX[i], tz = cz - 3;
    o.fill(tx - 2, F - 1, tz - 2, tx + 2, F - 1, tz + 2, `minecraft:${COLOR[t]}_concrete`);
    o.fill(tx - 2, F, tz - 2, tx + 2, F, tz + 2, `minecraft:${COLOR[t]}_carpet`);
    sign(o, tx + 0.5, F + 2.3, tz + 0.5, 0, `TEAM ${t.toUpperCase()}\nstep on the carpet`, 0.9, 'arena_sign');
  });
  // rules boards on a black wall along the north side
  o.fill(cx - 16, F + 1, z0 + 1, cx + 16, F + 6, z0 + 1, 'minecraft:black_concrete');
  const boards = [
    'GAME RULES\nYou and 2 AI companions\nclear wave after wave.\nDowned? You wake up when\nthe wave is cleared. All\ndowned at once = you lose.',
    'WAVE SYSTEM\n10 mobs on wave 1, up to 128.\nNew kinds join as you go.\nGear: leather to netherite.\nCrusher every 10th wave.\nBuy upgrades at the ARMORY.',
    'SPECTATOR VOTING\nWatchers open the web\ndashboard and vote:\nspawn boss, drop loot,\nor heal everyone.\nWatch: /trigger spectate set 1',
    'YOUR COMPANIONS\nMira and Brannock walk\nyour trail, beside you.\nThey hit what you hit and\nguard you when hurt.\nLost? They teleport to you.',
  ];
  boards.forEach((b, i) => sign(o, cx - 12 + i * 8 + 0.5, F + 3.5, z0 + 1.6, 0, b, 0.8));
  // west wall: the shop board (north half) and the loadout shop board (south half)
  o.fill(x0 + 1, F + 1, cz - 14, x0 + 1, F + 6, cz - 2, 'minecraft:black_concrete');
  sign(o, x0 + 1.6, F + 3.5, cz - 7.5, -90, 'SHOP (in a run)\n/trigger buy set 1  medkit 80\n/trigger buy set 2  shield 120\n/trigger buy set 3  sharp sword 200\n/trigger buy set 4  speed 100\n/trigger buy set 5  heat shield 90\nThe desert burns: buy heat.', 0.85);
  o.fill(x0 + 1, F + 1, cz + 2, x0 + 1, F + 6, cz + 14, 'minecraft:black_concrete');
  sign(o, x0 + 1.6, F + 3.5, cz + 8.5, -90, 'LOADOUT SHOP (Echoes)\n/trigger loadout set 1  iron sword 15\n/trigger loadout set 2  chainmail 10\n/trigger loadout set 3  3 golden apples 6\nEchoes stay between sessions.\nEarn them: win, place, maze, chase.', 0.85);
  // south wall: one row of panels, each with its button. Poll blocks: see LOBBY_BUTTONS (x, F + 2, z1 - 2)
  const bz = z1 - 2, pz = z1 - 1;
  const panel = (x, w, color, title, scale) => {
    o.fill(x - w, F + 1, pz, x + w, F + 4, pz, `minecraft:${color}_concrete`);
    sign(o, x + 0.5, F + 3.7, bz + 0.4, 180, title, scale);
  };
  const button = (x) => o.set(x, F + 2, bz, 'minecraft:polished_blackstone_button[face=wall,facing=north]');
  const B = LOBBY_BUTTONS;
  panel(B.start, 2, 'lime', 'START\npress or walk\ninto the portal', 0.9); button(B.start);
  sign(o, B.start + 0.5, F + 6.2, bz + 0.4, 180, 'PICK THE ARENA: /trigger pick set 1..6\n1 Colosseum  2 Shrine  3 Versatile\n4 Cave  5 Winter  6 PvP\nTravel: /trigger go set 1 main lobby, 2 AFK', 0.8);
  panel(B.maze, 2, 'orange', 'MAZE\nfind 3 keys', 0.9); button(B.maze);
  panel(B.race, 2, 'cyan', 'RACE\nteam race', 0.9); button(B.race);
  panel(B.chase, 2, 'purple', 'CHASE\ncarry the relic', 0.9); button(B.chase);
  // WORKSHOP: one wider gray panel with PREVIEW and ENHANCE buttons and a smithing table between them
  const wx = (B.preview + B.enhance) / 2;
  panel(wx, 3, 'gray', 'WORKSHOP\nhold a sword\n+1.2 damage a tier', 0.8);
  button(B.preview); button(B.enhance);
  o.set(wx, F, bz, 'minecraft:smithing_table');
  sign(o, B.preview + 0.5, F + 2.6, bz + 0.4, 180, 'PREVIEW', 0.55);
  sign(o, B.enhance + 0.5, F + 2.6, bz + 0.4, 180, 'ENHANCE', 0.55);
  // dimensional portal on the east side: 7 wide, 8 tall, frame of crying obsidian
  const px = x1;
  o.fill(px - 1, F, cz - 4, px, F + 8, cz + 4, 'minecraft:crying_obsidian');
  o.fill(px - 1, F, cz - 3, px, F + 7, cz + 3, 'minecraft:air');
  o.fill(px, F, cz - 3, px, F + 7, cz + 3, 'minecraft:purple_stained_glass');
  opening('lobby portal', 7, 8);
  sign(o, px - 1.6, F + 9.5, cz + 0.5, -90, 'DIMENSIONAL PORTAL\nteam + companions go through', 1.1);
  // backup button beside the portal. Poll block: PORTAL_BUTTON
  o.set(px, F + 2, cz + 8, 'minecraft:quartz_bricks');
  o.set(px - 1, F + 2, cz + 8, 'minecraft:polished_blackstone_button[face=wall,facing=west]');
  sign(o, px - 1.6, F + 3.4, cz + 8.5, -90, 'backup portal button', 0.7);
  o.cmd(`setworldspawn ${cx} ${F} ${cz - 14}`);
  // a rebuild knocks the old lanterns loose: remove the dropped items it leaves
  o.cmd(`kill @e[type=minecraft:item,x=${cx - 30},y=${F - 5},z=${cz - 30},dx=60,dy=25,dz=60]`);
  return o;
}

// ---------------------------------------------------------------- colosseum
function colosseum() {
  const o = new Out('colosseum', 'colosseum');
  const { cx, cz } = COLO;
  clearBox(o, BOUNDS.colosseum, F - 3, F + 28);
  ellipse(o, cx, cz, 46, 36, F - 3, F - 2, 'minecraft:red_sandstone');
  ellipse(o, cx, cz, 34, 24, F - 1, F - 1, 'minecraft:sand');
  // desert floor: a red sand ring and a red sand centre, so the floor is not one flat colour
  ring(o, cx, cz, 26, 16, 30, 20, F - 1, F - 1, 'minecraft:red_sand');
  ellipse(o, cx, cz, 8, 6, F - 1, F - 1, 'minecraft:red_sand');
  // 6 tiers of seating, each one block higher than the one inside it
  for (let t = 1; t <= 6; t++) ring(o, cx, cz, 34 + t - 1, 24 + t - 1, 34 + t, 24 + t, F - 1, F - 1 + t, t % 2 ? 'minecraft:sandstone' : 'minecraft:red_sandstone');
  // a half-block curb of red sandstone slabs between the floor and the first tier
  ring(o, cx, cz, 33, 23, 34, 24, F, F, 'minecraft:red_sandstone_slab[type=bottom]');
  ring(o, cx, cz, 40, 30, 43, 33, F - 1, F + 5, 'minecraft:red_sandstone'); // promenade behind the top tier
  ring(o, cx, cz, 43, 33, 44, 34, F - 1, F + 13, 'minecraft:red_sandstone'); // outer wall
  ring(o, cx, cz, 43, 33, 44, 34, F + 7, F + 7, 'minecraft:sandstone'); // a pale band around the wall
  ring(o, cx, cz, 43, 33, 44, 34, F + 13, F + 13, 'minecraft:cut_red_sandstone');
  // glass dome: stepped shells, so no gaps between layers
  const dome = (k) => ({ a: Math.floor(44 * Math.sqrt(1 - (k / 10) ** 2)), b: Math.floor(34 * Math.sqrt(1 - (k / 10) ** 2)) });
  for (let k = 0; k <= 8; k++) ring(o, cx, cz, dome(k + 1).a, dome(k + 1).b, dome(k).a, dome(k).b, F + 14 + k, F + 14 + k, 'minecraft:glass');
  ellipse(o, cx, cz, dome(9).a, dome(9).b, F + 23, F + 23, 'minecraft:glass');
  // spectator ring under the dome: a raised band, 5 wide, on top of the top seats. A glass railing on the inner edge.
  // Reached with /trigger spectate set 1. RING_SPOT 5200.5 209 4969.5 (north side of the ring)
  ring(o, cx, cz, 38, 28, 43, 33, F + 5, F + 8, 'minecraft:smooth_sandstone');
  ring(o, cx, cz, 38, 28, 39, 29, F + 9, F + 9, 'minecraft:sandstone_wall'); // railing
  opening('spectator ring', 4, 10);
  sign(o, cx + 0.5, F + 12, cz - 31.6, 0, 'SPECTATOR RING\nfor voters and eliminated players\n/trigger spectate set 2 = leave', 1.4, 'arena_sign');
  // 4 team spawn rooms outside the wall, each with a 5-wide tunnel to the arena floor
  for (const t of TEAMS) {
    const [rx, rz] = ROOMS[t];
    const north = rz < cz;
    o.fill(rx - 5, F - 1, rz - 5, rx + 5, F + 5, rz + 5, 'minecraft:sandstone', 'hollow');
    o.fill(rx - 4, F - 1, rz - 4, rx + 4, F - 1, rz + 4, `minecraft:${COLOR[t]}_concrete`);
    o.set(rx, F + 4, rz, 'minecraft:sea_lantern');
    if (north) o.fill(rx - 2, F - 1, rz + 5, rx + 2, F - 1, cz - 19, 'minecraft:smooth_sandstone');
    else o.fill(rx - 2, F - 1, cz + 19, rx + 2, F - 1, rz - 5, 'minecraft:smooth_sandstone');
    if (north) o.fill(rx - 2, F, rz + 5, rx + 2, F + 3, cz - 19, 'minecraft:air');
    else o.fill(rx - 2, F, cz + 19, rx + 2, F + 3, rz - 5, 'minecraft:air');
    opening(`${t} room tunnel`, 5, 4);
    sign(o, rx + 0.5, F + 3, rz + (north ? 4.4 : -4.4), north ? 180 : 0, `TEAM ${t.toUpperCase()}\nspawn room`, 1.2);
  }
  // 4 monster gates (N, S, W, E) with wave holding pens behind them
  const pen = (x1, z1, x2, z2, lx, lz) => {
    o.fill(x1, F - 1, z1, x2, F + 5, z2, 'minecraft:red_sandstone', 'hollow');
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
  // podium: a small 3 x 3 block per rank, rank 1 the tallest. The player stands in the middle at y = F + 4 - rank.
  // The two companions stand on 1 x 1 pedestals one block lower, 2 blocks to each side.
  const block = { 1: 'gold_block', 2: 'iron_block', 3: 'copper_block', 4: 'stone' };
  for (let r = 1; r <= 3; r++) {
    const px = PODIUM_X[r];
    o.fill(px - 1, F, cz - 1, px + 1, F + 3 - r, cz + 1, `minecraft:${block[r]}`);
    if (r < 3) for (const dx of [-2, 2]) o.fill(px + dx, F, cz, px + dx, F + 2 - r, cz, `minecraft:${block[r]}`);
  }
  const p4 = PODIUM_X[4];
  o.fill(p4 - 1, F - 1, cz - 1, p4 + 1, F - 1, cz + 1, 'minecraft:stone');
  // banners on the back (north) corners of the top 3 blocks (gold, silver, bronze). Players face south, to the boards
  const banner = { 1: 'yellow', 2: 'light_gray', 3: 'orange' };
  for (let r = 1; r <= 3; r++) for (const dx of [-1, 1]) o.set(PODIUM_X[r] + dx, F + 4 - r, cz - 1, `minecraft:${banner[r]}_banner[rotation=0]`);
  const place = ['1ST', '2ND', '3RD', '4TH'];
  for (let r = 1; r <= 4; r++) sign(o, PODIUM_X[r] + 0.5, F + 6, cz + 0.5, 0, `${place[r - 1]} PLACE`, 1.2, 'arena_sign');
  sign(o, cx + 0.5, F + 11, cz - 10, 0, 'GAME OVER', 3, 'arena_sign');
  // score board row between the podium and the RETURN button: one pedestal per player (humans first, then companions).
  // The boards themselves are text displays placed by arena:score/boards. BOARD_SLOT n: x = 5380 + 5n, z 5011
  for (let n = 0; n < BOARD_SLOTS; n++) {
    const bx = boardX(n);
    o.set(bx, F, BOARD_Z, 'minecraft:quartz_pillar');
    o.set(bx, F + 1, BOARD_Z, 'minecraft:smooth_quartz_slab');
  }
  sign(o, cx + 0.5, F + 5.2, BOARD_Z + 0.5, 180, 'SCORES', 1.4, 'arena_sign');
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
      const cy = r < 3 ? y - 1 : F; // companion pedestals are one block lower (rank 3 and 4: the floor)
      o.cmd(`execute if score #rk_${t} arena matches ${r} run tp @a[team=${t},tag=!companion] ${x} ${y} ${z} 0 0`);
      o.cmd(`execute if score #rk_${t} arena matches ${r} run tp @a[team=${t},name=Mira] ${x - 2} ${cy} ${z} 0 0`);
      o.cmd(`execute if score #rk_${t} arena matches ${r} run tp @a[team=${t},name=Brannock] ${x + 2} ${cy} ${z} 0 0`);
      // a player still on the death screen cannot be moved: they respawn on their podium block instead
      o.cmd(`execute if score #rk_${t} arena matches ${r} run spawnpoint @a[team=${t},tag=!companion] ${PODIUM_X[r]} ${y} ${OVER.cz}`);
    }
  }
  return o;
}

// ---------------------------------------------------------------- team placement in the arena
function placement() {
  const o = new Out('place', 'colosseum');
  // Straight onto the arena floor (the sand, inside the curb), one corner per team, facing the centre.
  // Respawns land there too, so nobody has to find a way in.
  for (const t of TEAMS) {
    const [x, z] = START[t];
    const yaw = z < COLO.cz ? 0 : 180;
    o.cmd(`tp @a[team=${t},tag=!companion] ${x + 0.5} ${F} ${z + 0.5} ${yaw} 0`);
    o.cmd(`tp @a[team=${t},name=Mira] ${x - 1.5} ${F} ${z + 0.5} ${yaw} 0`);
    o.cmd(`tp @a[team=${t},name=Brannock] ${x + 2.5} ${F} ${z + 0.5} ${yaw} 0`);
    o.cmd(`spawnpoint @a[team=${t}] ${x} ${F} ${z}`);
  }
  return o;
}

// ================================================================ the giant maze
// 17 x 17 cells. A cell is 3 x 3 floor, a wall is 1 thick, so every corridor is 3 wide. Walls are 4 high.
// The maze is a perfect maze made from a fixed seed, so it is the same every time and can be tested.
export const MZ = { cx: 5800, cz: 5000 };
export const MAZE_N = 17;
export const PITCH = 4;
const mx0 = MZ.cx - 34, mz0 = MZ.cz - 34; // x of the first wall line, z of the first wall line
export const cellX = (i) => mx0 + 1 + PITCH * i; // first of the 3 floor blocks of cell column i
export const cellZ = (j) => mz0 + 1 + PITCH * j;
const key = (i, j) => `${i},${j}`;
const parse = (k) => k.split(',').map(Number);
export const MAZE_STARTS = { red: [0, 2], blue: [0, 6], green: [0, 10], yellow: [0, 14] };
export const MAZE_EXIT = [16, 8];
export const HALL_X0 = mx0 + 69; // first x block of the exit hall, just east of the maze
export const DOOR_X = HALL_X0 + 8; // x of the 4 team doors
export const doorZ = (k) => MZ.cz - 9 + 6 * k; // center z of door k
const GATE_TICKS = 600; // timed gates close again after 30 seconds
export const KEY_REFILL_TICKS = 1200; // a taken key is back in its chest after 60 seconds
const DIRS = { E: [1, 0], W: [-1, 0], S: [0, 1], N: [0, -1] };
const FACE = { E: 'east', W: 'west', S: 'south', N: 'north' };

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function genMaze(seed) {
  const r = rng(seed);
  const adj = new Map();
  const vis = new Set([key(0, 0)]);
  const link = (a, b) => {
    if (!adj.has(a)) adj.set(a, new Set());
    if (!adj.has(b)) adj.set(b, new Set());
    adj.get(a).add(b);
    adj.get(b).add(a);
  };
  const stack = [[0, 0]];
  while (stack.length) {
    const [i, j] = stack.at(-1);
    const nb = Object.values(DIRS).map(([di, dj]) => [i + di, j + dj]).filter(([a, b]) => a >= 0 && b >= 0 && a < MAZE_N && b < MAZE_N && !vis.has(key(a, b)));
    if (!nb.length) { stack.pop(); continue; }
    const [a, b] = nb[Math.floor(r() * nb.length)];
    vis.add(key(a, b));
    link(key(i, j), key(a, b));
    stack.push([a, b]);
  }
  return adj;
}
// breadth first search. `blocked` is a set of "a|b" edges that cannot be crossed.
export function bfs(adj, from, blocked = new Set()) {
  const dist = new Map([[from, 0]]);
  const prev = new Map();
  const q = [from];
  while (q.length) {
    const c = q.shift();
    for (const n of [...adj.get(c)].sort()) {
      if (dist.has(n) || blocked.has(`${c}|${n}`) || blocked.has(`${n}|${c}`)) continue;
      dist.set(n, dist.get(c) + 1);
      prev.set(n, c);
      q.push(n);
    }
  }
  return { dist, prev };
}
const pathTo = (prev, to) => { const p = [to]; while (prev.has(p[0])) p.unshift(prev.get(p[0])); return p; };
const dirOf = (a, b) => { const [i, j] = parse(a), [k, l] = parse(b); return Object.entries(DIRS).find(([, d]) => d[0] === k - i && d[1] === l - j)[0]; };

function buildMazeData() {
  const exit = key(...MAZE_EXIT);
  const starts = Object.fromEntries(Object.entries(MAZE_STARTS).map(([t, c]) => [t, key(...c)]));
  for (let seed = 1; seed < 2000; seed++) {
    const adj = genMaze(seed);
    const fromExit = bfs(adj, exit);
    const paths = Object.values(starts).map((s) => pathTo(bfs(adj, s).prev, exit));
    // the stretch every team shares on the way to the exit
    let shared = 0;
    while (shared < paths[0].length && paths.every((p) => p.at(-1 - shared) === paths[0].at(-1 - shared))) shared++;
    const deadEnds = [...adj.keys()].filter((c) => adj.get(c).size === 1);
    if (shared < 16 || deadEnds.length < 26) continue;
    const suffix = paths[0].slice(paths[0].length - shared); // from the merge point to the exit
    const idx = [0.15, 0.35, 0.55, 0.75].map((f) => Math.floor(f * (suffix.length - 1)));
    if (new Set(idx).size < 4) continue;
    const gates = idx.map((n, g) => ({ a: suffix[n], b: suffix[n + 1], timed: g >= 2 }));
    const gateEdges = new Set(gates.flatMap((g) => [`${g.a}|${g.b}`, `${g.b}|${g.a}`]));
    const special = new Set([exit, ...Object.values(starts)]);
    const used = new Set();
    // a lever for each gate: a dead end close to the gate on the side the teams come from
    for (const g of gates) {
      const { dist } = bfs(adj, g.a, gateEdges);
      const options = [...dist.entries()].filter(([c, d]) => d >= 2 && d <= 7 && adj.get(c).size === 1 && !special.has(c) && !used.has(c)).sort((x, y) => x[1] - y[1] || (x[0] < y[0] ? -1 : 1));
      if (!options.length) { g.lever = null; break; }
      g.lever = options[0][0];
      used.add(g.lever);
    }
    if (gates.some((g) => !g.lever)) continue;
    for (const g of gates) { // the lever sits on a wall that is closed, facing into the cell
      const open = dirOf(g.lever, [...adj.get(g.lever)][0]);
      g.leverSide = { E: 'W', W: 'E', N: 'S', S: 'N' }[open]; // the wall opposite the opening
    }
    // 12 key chests (3 per team) in other dead ends, spread from far to near
    const keyCells = deadEnds.filter((c) => !special.has(c) && !used.has(c)).sort((x, y) => fromExit.dist.get(y) - fromExit.dist.get(x) || (x < y ? -1 : 1));
    if (keyCells.length < 12) continue;
    const keys = Array.from({ length: 12 }, (_, n) => ({ cell: keyCells[Math.floor((n * keyCells.length) / 12)], team: ['red', 'blue', 'green', 'yellow'][n % 4] }));
    keys.forEach((k) => used.add(k.cell));
    // 6 traps in straight corridor cells
    const straight = [...adj.keys()].filter((c) => {
      const n = [...adj.get(c)];
      if (n.length !== 2 || special.has(c) || used.has(c)) return false;
      const [d1, d2] = n.map((x) => dirOf(c, x));
      return (d1 === 'E' && d2 === 'W') || (d1 === 'W' && d2 === 'E') || (d1 === 'N' && d2 === 'S') || (d1 === 'S' && d2 === 'N');
    }).sort((x, y) => fromExit.dist.get(y) - fromExit.dist.get(x) || (x < y ? -1 : 1));
    if (straight.length < 12) continue;
    const traps = Array.from({ length: 6 }, (_, n) => {
      const cell = straight[Math.floor(((n + 0.5) * straight.length) / 6)];
      const axis = ['E', 'W'].includes(dirOf(cell, [...adj.get(cell)][0])) ? 'x' : 'z';
      return { cell, axis, kind: n % 2 === 0 ? 'pit' : 'arrow' };
    });
    return { seed, adj, exit, starts, gates, keys, traps, shared };
  }
  throw new Error('no maze found');
}
export const MAZE = buildMazeData();
export const PIT_DEPTH = [1, 2, 1]; // how many blocks the floor drops along the corridor: a dip, never more than 3 deep, one block per step
const teamKeyItem = (t) => `minecraft:tripwire_hook[custom_name={text:"${t[0].toUpperCase()}${t.slice(1)} key",color:"${t === 'green' ? 'green' : t}"},custom_data={key:"${t}"}]`;
export const cell3 = (c) => { const [i, j] = parse(c); return { x: cellX(i), z: cellZ(j), cx: cellX(i) + 1, cz: cellZ(j) + 1 }; };
export function gateRegion(g) {
  const [i, j] = parse(g.a), [k, l] = parse(g.b);
  if (j === l) { const x = cellX(Math.min(i, k)) + 3; return [x, F, cellZ(j), x, F + 3, cellZ(j) + 2]; }
  const z = cellZ(Math.min(j, l)) + 3; return [cellX(i), F, z, cellX(i) + 2, F + 3, z];
}
export function leverSpot(g) {
  const c = cell3(g.lever);
  return { N: [c.cx, F + 1, c.z, 'south'], S: [c.cx, F + 1, c.z + 2, 'north'], W: [c.x, F + 1, c.cz, 'east'], E: [c.x + 2, F + 1, c.cz, 'west'] }[g.leverSide];
}

function mazeBuild() {
  const o = new Out('maze', 'maze');
  const B = BOUNDS.maze;
  clearBox(o, B, F - 3, F + 8);
  o.cmd('kill @e[type=text_display,tag=arena_sign,x=5750,y=190,z=4960,dx=110,dy=40,dz=80]');
  o.fill(mx0, F - 3, mz0, mx0 + 68, F - 2, mz0 + 68, 'minecraft:sandstone');
  o.fill(mx0, F - 1, mz0, mx0 + 68, F - 1, mz0 + 68, 'minecraft:smooth_sandstone');
  o.fill(mx0, F, mz0, mx0 + 68, F + 3, mz0 + 68, 'minecraft:cut_sandstone'); // solid block of wall, then carve
  for (let i = 0; i < MAZE_N; i++) for (let j = 0; j < MAZE_N; j++) o.fill(cellX(i), F, cellZ(j), cellX(i) + 2, F + 3, cellZ(j) + 2, 'minecraft:air');
  const done = new Set();
  for (const [a, set] of MAZE.adj) for (const b of set) {
    if (done.has(`${b}|${a}`)) continue;
    done.add(`${a}|${b}`);
    const [i, j] = parse(a), [k, l] = parse(b);
    if (j === l) o.fill(cellX(Math.min(i, k)) + 3, F, cellZ(j), cellX(Math.min(i, k)) + 3, F + 3, cellZ(j) + 2, 'minecraft:air');
    else o.fill(cellX(i), F, cellZ(Math.min(j, l)) + 3, cellX(i) + 2, F + 3, cellZ(Math.min(j, l)) + 3, 'minecraft:air');
    opening('maze passage', 3, 4);
  }
  // team start cells: a colored floor
  for (const t of TEAMS) { const c = cell3(MAZE.starts[t]); o.fill(c.x, F - 1, c.z, c.x + 2, F - 1, c.z + 2, `minecraft:${COLOR[t]}_concrete`); sign(o, c.cx + 0.5, F + 2.4, c.cz + 0.5, -90, `TEAM ${t.toUpperCase()}\nstart`, 1, 'arena_sign'); }
  // the exit cell opens east into the hall
  const ex = cell3(MAZE.exit);
  o.fill(ex.x + 3, F, ex.z, ex.x + 3, F + 3, ex.z + 2, 'minecraft:air');
  opening('maze exit', 3, 4);
  // gates (closed walls), levers, key chests, traps
  MAZE.gates.forEach((g) => {
    o.fill(...gateRegion(g), 'minecraft:polished_blackstone_bricks');
    const [lx, ly, lz, face] = leverSpot(g);
    o.set(lx, ly, lz, `minecraft:lever[face=wall,facing=${face},powered=false]`);
    opening('maze gate', 3, 4);
  });
  MAZE.keys.forEach((k, n) => {
    const c = cell3(k.cell);
    o.fill(c.x, F - 1, c.z, c.x + 2, F - 1, c.z + 2, `minecraft:${COLOR[k.team]}_concrete`);
    const open = dirOf(k.cell, [...MAZE.adj.get(k.cell)][0]);
    o.set(c.cx, F, c.cz, `minecraft:chest[facing=${FACE[open]}]`);
  });
  MAZE.traps.forEach((t) => {
    const c = cell3(t.cell);
    o.set(c.cx, F, c.cz, 'minecraft:stone_pressure_plate');
    if (t.kind === 'arrow') {
      if (t.axis === 'x') { o.set(c.cx, F + 1, c.z - 1, 'minecraft:dispenser[facing=south]'); o.set(c.cx, F + 1, c.z + 3, 'minecraft:dispenser[facing=north]'); }
      else { o.set(c.x - 1, F + 1, c.cz, 'minecraft:dispenser[facing=east]'); o.set(c.x + 3, F + 1, c.cz, 'minecraft:dispenser[facing=west]'); }
    }
  });
  // exit hall with 4 team doors, and a portal room behind each door
  const zc = MZ.cz;
  o.fill(HALL_X0 - 1, F - 3, zc - 12, DOOR_X + 8, F - 2, zc + 12, 'minecraft:sandstone');
  o.fill(HALL_X0 - 1, F - 1, zc - 12, DOOR_X + 8, F - 1, zc + 12, 'minecraft:smooth_sandstone');
  o.fill(HALL_X0, F, zc - 11, DOOR_X, F + 4, zc - 11, 'minecraft:cut_sandstone');
  o.fill(HALL_X0, F, zc + 11, DOOR_X, F + 4, zc + 11, 'minecraft:cut_sandstone');
  o.fill(HALL_X0, F, zc - 10, DOOR_X, F + 4, zc + 10, 'minecraft:air');
  o.fill(DOOR_X, F, zc - 10, DOOR_X, F + 4, zc + 10, 'minecraft:cut_sandstone');
  o.fill(HALL_X0 - 1, F, zc - 1, HALL_X0 - 1, F + 3, zc + 1, 'minecraft:air'); // the opening from the maze exit cell into the hall
  TEAMS.forEach((t, k) => {
    const z = doorZ(k);
    o.fill(DOOR_X, F - 1, z - 2, DOOR_X + 7, F + 5, z + 2, 'minecraft:cut_sandstone', 'hollow');
    o.fill(DOOR_X + 1, F, z - 1, DOOR_X + 6, F + 4, z + 1, 'minecraft:air');
    o.fill(DOOR_X + 3, F - 1, z - 1, DOOR_X + 5, F - 1, z + 1, 'minecraft:amethyst_block'); // portal pad
    o.fill(DOOR_X, F, z - 1, DOOR_X, F + 3, z + 1, `minecraft:${COLOR[t]}_concrete`); // the door
    sign(o, DOOR_X - 0.6, F + 4.6, z + 0.5, 90, `${t.toUpperCase()} DOOR\n3 ${t} keys`, 1, 'arena_sign');
    opening(`${t} maze door`, 3, 4);
  });
  sign(o, HALL_X0 + 3.5, F + 3.4, zc + 0.5, -90, 'EXIT HALL\nbring your 3 team keys\nto your color door', 1.4, 'arena_sign');
  sign(o, cellX(0) + 1.5, F + 4.5, MZ.cz + 0.5, -90, 'THE GIANT MAZE\nfind 3 keys of your color\nlevers open gates, floors give way', 1.4, 'arena_sign');
  return o;
}

function mazeMakers() {
  const outs = [];
  const mk = (name, dir = 'maze') => { const o = new Out(name, 'maze', dir); outs.push(o); return o; };
  const place = mk('maze_place', 'map');
  TEAMS.forEach((t) => {
    const c = cell3(MAZE.starts[t]);
    place.cmd(`tp @a[team=${t},tag=!companion] ${c.cx + 0.5} ${F} ${c.cz + 0.5} -90 0`);
    place.cmd(`tp @a[team=${t},name=Mira] ${c.x + 0.5} ${F} ${c.cz + 0.5} -90 0`);
    place.cmd(`tp @a[team=${t},name=Brannock] ${c.x + 2.5} ${F} ${c.cz + 0.5} -90 0`);
    place.cmd(`spawnpoint @a[team=${t}] ${c.cx} ${F} ${c.cz}`);
  });
  const reset = mk('reset');
  const tick = mk('tick');
  tick.cmd('# Runs every tick while #maze is 1. Generated by tools/build-map.mjs. Do not edit by hand.');
  tick.cmd('scoreboard players add #maze_t arena 1');
  tick.cmd('execute if score #maze_t arena matches 18000.. run return run function arena:match/reset');
  // keys
  MAZE.keys.forEach((k, n) => {
    const c = cell3(k.cell), N = n + 1;
    reset.cmd(`item replace block ${c.cx} ${F} ${c.cz} container.13 with ${teamKeyItem(k.team)}`);
    reset.cmd(`scoreboard players set #kc${N} arena 0`);
    tick.cmd(`execute unless data block ${c.cx} ${F} ${c.cz} Items[{Slot:13b}] if score #kc${N} arena matches 0 run scoreboard players set #kc${N} arena ${KEY_REFILL_TICKS + 1}`);
    tick.cmd(`execute if score #kc${N} arena matches 2.. run scoreboard players remove #kc${N} arena 1`);
    tick.cmd(`execute if score #kc${N} arena matches 1 run item replace block ${c.cx} ${F} ${c.cz} container.13 with ${teamKeyItem(k.team)}`);
    tick.cmd(`execute if score #kc${N} arena matches 1 run scoreboard players set #kc${N} arena 0`);
  });
  // gates: a lever opens one. The first two stay open. The last two close again after 30 seconds.
  MAZE.gates.forEach((g, n) => {
    const N = n + 1, region = gateRegion(g), [lx, ly, lz, face] = leverSpot(g);
    const [x1, y1, z1, x2, y2, z2] = region;
    reset.cmd(`fill ${x1} ${y1} ${z1} ${x2} ${y2} ${z2} minecraft:polished_blackstone_bricks`);
    reset.cmd(`setblock ${lx} ${ly} ${lz} minecraft:lever[face=wall,facing=${face},powered=false]`);
    reset.cmd(`scoreboard players set #gt${N} arena 0`);
    const open = mk(`gate_${N}_open`);
    open.cmd(`fill ${x1} ${y1} ${z1} ${x2} ${y2} ${z2} minecraft:air`);
    open.cmd(`playsound minecraft:block.piston.extend master @a ${x1} ${y1} ${z1} 1 1`);
    open.cmd(`scoreboard players set #gt${N} arena ${g.timed ? GATE_TICKS + 1 : -1}`);
    open.cmd(`tellraw @a[x=5750,y=190,z=4960,dx=110,dy=40,dz=80] {"text":"A gate grinds open${g.timed ? ' (it closes again in 30 seconds)' : ''}.","color":"gray"}`);
    tick.cmd(`execute if score #gt${N} arena matches 0 if block ${lx} ${ly} ${lz} minecraft:lever[powered=true] run function arena:maze/gate_${N}_open`);
    if (g.timed) {
      const close = mk(`gate_${N}_close`);
      // never close a gate on someone standing in it
      close.cmd(`execute if entity @a[x=${x1 - 1},y=${F},z=${z1 - 1},dx=${x2 - x1 + 2},dy=4,dz=${z2 - z1 + 2}] run return run scoreboard players set #gt${N} arena 21`);
      close.cmd(`fill ${x1} ${y1} ${z1} ${x2} ${y2} ${z2} minecraft:polished_blackstone_bricks`);
      close.cmd(`setblock ${lx} ${ly} ${lz} minecraft:lever[face=wall,facing=${face},powered=false]`);
      close.cmd(`scoreboard players set #gt${N} arena 0`);
      tick.cmd(`execute if score #gt${N} arena matches 2.. run scoreboard players remove #gt${N} arena 1`);
      tick.cmd(`execute if score #gt${N} arena matches 1 run function arena:maze/gate_${N}_close`);
    }
  });
  // traps: a pressure plate in a corridor. Pits are a dip at most 3 deep with one-block steps. Arrows fly from two dispensers.
  MAZE.traps.forEach((t, n) => {
    const N = n + 1, c = cell3(t.cell), fire = mk(`trap_${N}`);
    reset.cmd(`fill ${c.x} ${F - 3} ${c.z} ${c.x + 2} ${F - 1} ${c.z + 2} minecraft:smooth_sandstone`);
    reset.cmd(`setblock ${c.cx} ${F} ${c.cz} minecraft:stone_pressure_plate`);
    reset.cmd(`scoreboard players set #tr${N} arena 0`);
    if (t.kind === 'pit') {
      fire.cmd(`setblock ${c.cx} ${F} ${c.cz} minecraft:air`);
      for (let d = 0; d < 3; d++) {
        const layers = PIT_DEPTH[d];
        if (t.axis === 'x') fire.cmd(`fill ${c.x + d} ${F - layers} ${c.z} ${c.x + d} ${F - 1} ${c.z + 2} minecraft:air`);
        else fire.cmd(`fill ${c.x} ${F - layers} ${c.z + d} ${c.x + 2} ${F - 1} ${c.z + d} minecraft:air`);
      }
      fire.cmd(`setblock ${c.cx} ${F - 2} ${c.cz} minecraft:cobweb`);
      fire.cmd(`playsound minecraft:block.gravel.break master @a ${c.cx} ${F} ${c.cz} 1 0.7`);
      fire.cmd(`scoreboard players set #tr${N} arena -1`);
      tick.cmd(`execute if score #tr${N} arena matches 0 if block ${c.cx} ${F} ${c.cz} minecraft:stone_pressure_plate[powered=true] run function arena:maze/trap_${N}`);
    } else {
      for (let s = -1; s <= 1; s++) {
        if (t.axis === 'x') {
          fire.cmd(`summon arrow ${c.cx + s + 0.5} ${F + 1.4} ${c.z + 0.3} {Motion:[0.0d,0.0d,0.9d],pickup:0b,damage:1.0d}`);
          fire.cmd(`summon arrow ${c.cx + s + 0.5} ${F + 1.4} ${c.z + 2.7} {Motion:[0.0d,0.0d,-0.9d],pickup:0b,damage:1.0d}`);
        } else {
          fire.cmd(`summon arrow ${c.x + 0.3} ${F + 1.4} ${c.cz + s + 0.5} {Motion:[0.9d,0.0d,0.0d],pickup:0b,damage:1.0d}`);
          fire.cmd(`summon arrow ${c.x + 2.7} ${F + 1.4} ${c.cz + s + 0.5} {Motion:[-0.9d,0.0d,0.0d],pickup:0b,damage:1.0d}`);
        }
      }
      fire.cmd(`playsound minecraft:block.dispenser.launch master @a ${c.cx} ${F} ${c.cz} 1 1`);
      fire.cmd(`scoreboard players set #tr${N} arena 201`);
      tick.cmd(`execute if score #tr${N} arena matches 0 if block ${c.cx} ${F} ${c.cz} minecraft:stone_pressure_plate[powered=true] run function arena:maze/trap_${N}`);
      tick.cmd(`execute if score #tr${N} arena matches 2.. run scoreboard players remove #tr${N} arena 1`);
      tick.cmd(`execute if score #tr${N} arena matches 1 run scoreboard players set #tr${N} arena 0`);
    }
  });
  // team doors and exit portals
  const hall = `x=${HALL_X0},y=${F - 5},z=${MZ.cz - 11},dx=${DOOR_X - HALL_X0},dy=12,dz=23`;
  TEAMS.forEach((t, k) => {
    const z = doorZ(k);
    reset.cmd(`fill ${DOOR_X} ${F} ${z - 1} ${DOOR_X} ${F + 3} ${z + 1} minecraft:${COLOR[t]}_concrete`);
    reset.cmd(`scoreboard players set #door_${t} arena 0`);
    const keyTest = `minecraft:tripwire_hook[minecraft:custom_data~{key:"${t}"}]`;
    tick.cmd(`execute if score #door_${t} arena matches 0 run scoreboard players set #k arena 0`);
    tick.cmd(`execute if score #door_${t} arena matches 0 as @a[team=${t},tag=!companion,${hall}] store result score #k arena run clear @s ${keyTest} 0`);
    tick.cmd(`execute if score #door_${t} arena matches 0 if score #k arena matches 3.. run function arena:maze/door_${t}_open`);
    const open = mk(`door_${t}_open`);
    open.cmd(`execute as @a[team=${t},tag=!companion,${hall}] run clear @s ${keyTest} 3`);
    open.cmd(`fill ${DOOR_X} ${F} ${z - 1} ${DOOR_X} ${F + 3} ${z + 1} minecraft:air`);
    open.cmd(`scoreboard players set #door_${t} arena 1`);
    open.cmd(`playsound minecraft:block.iron_door.open master @a ${DOOR_X} ${F} ${z} 1 1`);
    open.cmd(`tellraw @a {"text":"The ${t.toUpperCase()} door opens. Step on the glowing pad.","color":"${t === 'green' ? 'green' : t}"}`);
    tick.cmd(`execute as @a[team=${t},tag=!companion,tag=!escaped,x=${DOOR_X + 3},y=${F - 2},z=${z - 1},dx=2,dy=6,dz=2] run function arena:maze/exit_${t}`);
    const ex = mk(`exit_${t}`);
    ex.cmd('tag @s add escaped');
    ex.cmd('scoreboard players add #maze_place arena 1');
    ex.cmd('scoreboard players operation #sec arena = #maze_t arena');
    ex.cmd('scoreboard players operation #sec arena /= #twenty arena');
    ex.cmd(`tellraw @a [{"text":"Team ${t.toUpperCase()} escaped the maze: place ","color":"${t === 'green' ? 'green' : t}"},{"score":{"name":"#maze_place","objective":"arena"}},{"text":", "},{"score":{"name":"#sec","objective":"arena"}},{"text":" s"}]`);
    ex.cmd(`execute as @a[team=${t},tag=!companion] run function arena:echo/add {a:5,why:"maze escape"}`);
    ex.cmd(`tp @a[team=${t},tag=!companion] ${OVER.cx + 0.5} ${F} ${OVER.cz - 7.5} 180 0`);
    ex.cmd(`tp @a[team=${t},name=Mira] ${OVER.cx - 2.5} ${F} ${OVER.cz - 7.5} 180 0`);
    ex.cmd(`tp @a[team=${t},name=Brannock] ${OVER.cx + 3.5} ${F} ${OVER.cz - 7.5} 180 0`);
    ex.cmd('scoreboard players set #in_match arena 2');
    ex.cmd('function arena:fx/podium');
    ex.cmd('function arena:score/boards');
  });
  reset.cmd('tag @a remove escaped');
  reset.cmd('scoreboard players set #maze_place arena 0');
  reset.cmd('scoreboard players set #maze_t arena 0');
  return outs;
}

// ---------------------------------------------------------------- the main lobby (dimension arena:hub)
// The imported main lobby is where everyone gathers, so the game lobby's controls are built into it: team carpets,
// a panel with WORKSHOP PREVIEW / ENHANCE, MAZE, START, RACE, CHASE buttons, and the boards. It sits on the open
// ground floor south of the hub spawn (x 89..107, z 92..98, floor y 78). Run with: execute in arena:hub run ...
// HUB_SPAWN 98.5 79 94.5 (facing the panel). The old game lobby in the overworld keeps working too.
export const HUB = { floor: 78, z: 92, panelZ: 98 };
export const HUB_SPAWN = [98.5, 79, 94.5];
export const HUB_BUTTONS = { preview: 90, enhance: 93, maze: 96, start: 99, race: 102, chase: 105 };
export const HUB_PAD_X = [91, 96, 101, 106];
function hubPads() {
  const o = new Out('hub_pads', 'all');
  const y = HUB.floor + 1, pz = HUB.panelZ, bz = pz - 1;
  o.cmd('kill @e[type=minecraft:text_display,tag=hub_sign]');
  // a clean floor and headroom over the whole strip
  o.fill(88, HUB.floor, 91, 108, HUB.floor, pz, 'minecraft:smooth_quartz');
  o.fill(88, y, 91, 108, y + 4, bz, 'minecraft:air');
  // team carpets, 3 x 3 on colored concrete
  TEAMS.forEach((t, i) => {
    const x = HUB_PAD_X[i];
    o.fill(x - 1, HUB.floor, HUB.z, x + 1, HUB.floor, HUB.z + 2, `minecraft:${COLOR[t]}_concrete`);
    o.fill(x - 1, y, HUB.z, x + 1, y, HUB.z + 2, `minecraft:${COLOR[t]}_carpet`);
    sign(o, x + 0.5, y + 1.6, HUB.z + 1.5, 0, `TEAM ${t.toUpperCase()}`, 0.7, 'hub_sign');
  });
  // the panel: one colored block behind each button, a button on its north face, a label above
  const B = HUB_BUTTONS;
  const panel = [['preview', 'gray', 'PREVIEW'], ['enhance', 'gray', 'ENHANCE'], ['maze', 'orange', 'MAZE'], ['start', 'lime', 'START'], ['race', 'cyan', 'RACE'], ['chase', 'purple', 'CHASE']];
  o.fill(88, y, pz, 108, y + 3, pz, 'minecraft:black_concrete');
  for (const [k, color, label] of panel) {
    o.fill(B[k] - 1, y, pz, B[k] + 1, y + 2, pz, `minecraft:${color}_concrete`);
    o.set(B[k], y + 1, bz, 'minecraft:polished_blackstone_button[face=wall,facing=north]');
    sign(o, B[k] + 0.5, y + 2.4, bz + 0.4, 180, label, 0.8, 'hub_sign');
  }
  o.set((B.preview + B.enhance) / 2 | 0, y, bz, 'minecraft:smithing_table');
  sign(o, 98.5, y + 4.4, bz + 0.4, 180, 'AFTERFALL\nteam carpet, then START\npick the arena: /trigger pick set 1..6\n1 Colosseum (10 waves) 2 Shrine (35) 3 Versatile (50)\n4 Cave (77) 5 Winter, 6 PvP (ULTIMATE: 100 waves, 10 bosses)\nworkshop: hold a sword, PREVIEW then ENHANCE\nloadout: /trigger loadout set 1..3 (Echoes)   AFK: /trigger go set 2', 0.75, 'hub_sign');
  // lights so the strip is bright at night (no mobs: the hub is a safe zone)
  for (const x of [88, 98, 108]) o.set(x, y + 4, pz, 'minecraft:shroomlight');
  return o;
}

export function buildAll() {
  const forceload = new Out('forceload', 'all');
  for (const b of Object.values(BOUNDS)) forceload.cmd(`forceload add ${b.x1} ${b.z1} ${b.x2} ${b.z2}`);
  return [forceload, hubPads(), lobby(), colosseum(), gameover(), stadium(), gates(true), gates(false), podium(), placement(), racePlace(), chasePlace(), ...chaseHounds(), mazeBuild(), ...mazeMakers()];
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const base = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../datapack/data/arena/function');
  for (const o of buildAll()) {
    const dir = path.join(base, o.dir);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, `${o.name}.mcfunction`), `# Generated by tools/build-map.mjs. Do not edit by hand.\n${o.text()}`);
    console.log(`${o.dir}/${o.name}: ${o.lines.length} commands`);
  }
}
