// Generic boss rig. One data file per boss (tools/rigs/*.mjs) becomes:
//   resourcepack/assets/afterfall/...           item models (one per part), a texture atlas, item definitions
//   datapack/data/arena/function/rig/<name>/... attach, animation frames, tick driver, death, hurt flash, enrage
//   datapack/data/arena/function/rig/tick       the dispatcher for all rigs, and orphan cleanup
//   web/rig/<name>.json                         model + poses for the browser preview (web/boss.html)
//   dist/afterfall-resourcepack.zip             the pack the server sends to players
// Run: node tools/build-rig.mjs
//
// How the rig works in game: the boss is an invisible zombie (the "core": AI, health, hitbox, tags, bossbar unchanged).
// Each model part is an item_display. Every tick the parts are teleported to the core and turned with it
// (teleport_duration smooths it on the client). The pose of each part is its display transformation, set at each
// keyframe with interpolation, so the client animates between keyframes. Parent and child parts (torso -> head, arms)
// are solved here by forward kinematics, so every keyframe is already in the rig's own frame.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const MAX_PARTS = 12;
export const NS = 'afterfall';

// ---------------------------------------------------------------- math
const rad = (d) => (d * Math.PI) / 180;
export function quatFromEuler([x, y, z]) {
  // X first, then Y, then Z (q = qz * qy * qx)
  const qx = [Math.sin(rad(x) / 2), 0, 0, Math.cos(rad(x) / 2)];
  const qy = [0, Math.sin(rad(y) / 2), 0, Math.cos(rad(y) / 2)];
  const qz = [0, 0, Math.sin(rad(z) / 2), Math.cos(rad(z) / 2)];
  return qmul(qz, qmul(qy, qx));
}
export function qmul(a, b) {
  const [ax, ay, az, aw] = a, [bx, by, bz, bw] = b;
  return [aw * bx + ax * bw + ay * bz - az * by, aw * by - ax * bz + ay * bw + az * bx, aw * bz + ax * by - ay * bx + az * bw, aw * bw - ax * bx - ay * by - az * bz];
}
export function qrot(q, v) {
  const [x, y, z, w] = q;
  const [vx, vy, vz] = v;
  const tx = 2 * (y * vz - z * vy), ty = 2 * (z * vx - x * vz), tz = 2 * (x * vy - y * vx);
  return [vx + w * tx + (y * tz - z * ty), vy + w * ty + (z * tx - x * tz), vz + w * tz + (x * ty - y * tx)];
}

// The game client turns every item_display model 180 degrees around Y at the model's centre before drawing it.
// right_rotation is applied to the model first, so a 180 degree turn there cancels it, and the model's +z is the
// boss's front. (The browser preview applies neither turn, which is the same result.)
export const FLIP = [0, 1, 0, 0];

// Forward kinematics: a pose (part -> euler degrees, plus root offset) -> per part { pos (model units, rig frame), quat }
export function solvePose(rig, frame) {
  const out = {};
  const order = Object.keys(rig.parts).sort((a, b) => (rig.parts[a].parent ? 1 : 0) - (rig.parts[b].parent ? 1 : 0));
  for (const name of order) {
    const p = rig.parts[name];
    const local = quatFromEuler(frame.pose?.[name] ?? [0, 0, 0]);
    if (!p.parent) {
      out[name] = { pos: [p.pivot[0], p.pivot[1] + (frame.root ?? 0), p.pivot[2]], quat: local };
    } else {
      const par = out[p.parent];
      const off = qrot(par.quat, p.pivot);
      out[name] = { pos: [par.pos[0] + off[0], par.pos[1] + off[1], par.pos[2] + off[2]], quat: qmul(par.quat, local) };
    }
  }
  return out;
}

const f = (n) => `${Number(n.toFixed(4))}f`;
// A part may set `scale` (its size against the rig, default 1) and `origin` (where its pivot is in its own model,
// default the model centre [8, 8, 8]). An origin off the centre lets a long weapon reach the full 48 model units
// on one side of the hand.
export function transformationOf(rig, solved, part = {}) {
  const s = rig.scale * (part.scale ?? 1);
  const o = (part.origin ?? [8, 8, 8]).map((v) => ((v - 8) * s) / 16);
  const shift = qrot(solved.quat, o);
  return {
    translation: solved.pos.map((v, i) => (v * rig.scale) / 16 - shift[i]),
    left_rotation: solved.quat,
    scale: [s, s, s],
  };
}

// World boxes of every element of every part, in blocks, for a frame. Used by the proportion tests.
export function partBoxes(rig, frame) {
  const solved = solvePose(rig, frame);
  const out = {};
  for (const [name, part] of Object.entries(rig.parts)) {
    const t = transformationOf(rig, solved[name], part);
    let lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity], vol = 0;
    for (const e of part.elements) {
      const [x0, y0, z0] = e.from.map((v) => (v - 8) / 16), [x1, y1, z1] = e.to.map((v) => (v - 8) / 16);
      vol += (x1 - x0) * (y1 - y0) * (z1 - z0) * t.scale[0] ** 3;
      for (const c of [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]]) {
        const w = qrot(t.left_rotation, c.map((v, i) => v * t.scale[i])).map((v, i) => v + t.translation[i]);
        lo = lo.map((v, i) => Math.min(v, w[i]));
        hi = hi.map((v, i) => Math.max(v, w[i]));
      }
    }
    out[name] = { lo, hi, vol };
  }
  return out;
}

// ---------------------------------------------------------------- texture (PNG, no dependencies)
function crc32(buf) {
  let c, crc = 0xffffffff;
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function png(w, h, rgba) {
  const chunk = (type, data) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type), data]);
    const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
    return Buffer.concat([len, td, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4); }
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
function atlas(rig) {
  const W = 32, H = 32, buf = Buffer.alloc(W * H * 4);
  let seed = 7;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296);
  for (const [tile, [c, r]] of Object.entries(rig.tiles)) {
    const base = rig.palette[tile];
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      const n = (rnd() - 0.5) * 26;
      const i = ((r * 8 + y) * W + (c * 8 + x)) * 4;
      buf[i] = Math.max(0, Math.min(255, base[0] + n));
      buf[i + 1] = Math.max(0, Math.min(255, base[1] + n));
      buf[i + 2] = Math.max(0, Math.min(255, base[2] + n));
      buf[i + 3] = 255;
    }
  }
  return png(W, H, buf);
}

// ---------------------------------------------------------------- zip (store only, no dependencies)
function zip(files) {
  const parts = [], central = [];
  let offset = 0;
  for (const [name, data] of files) {
    const nameBuf = Buffer.from(name);
    const crc = crc32(data);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4); local.writeUInt16LE(0, 6); local.writeUInt16LE(0, 8);
    local.writeUInt16LE(0, 10); local.writeUInt16LE(0x21, 12); local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(data.length, 18); local.writeUInt32LE(data.length, 22); local.writeUInt16LE(nameBuf.length, 26); local.writeUInt16LE(0, 28);
    parts.push(local, nameBuf, data);
    const c = Buffer.alloc(46);
    c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); c.writeUInt16LE(20, 6); c.writeUInt16LE(0, 8); c.writeUInt16LE(0, 10);
    c.writeUInt16LE(0, 12); c.writeUInt16LE(0x21, 14); c.writeUInt32LE(crc, 16); c.writeUInt32LE(data.length, 20); c.writeUInt32LE(data.length, 24);
    c.writeUInt16LE(nameBuf.length, 28); c.writeUInt16LE(0, 30); c.writeUInt16LE(0, 32); c.writeUInt16LE(0, 34); c.writeUInt16LE(0, 36);
    c.writeUInt32LE(0, 38); c.writeUInt32LE(offset, 42);
    central.push(c, nameBuf);
    offset += 30 + nameBuf.length + data.length;
  }
  const cd = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(offset, 16);
  return Buffer.concat([...parts, cd, end]);
}

// ---------------------------------------------------------------- models
const FACES = ['north', 'south', 'east', 'west', 'up', 'down'];
function modelOf(rig, part) {
  return {
    textures: { 0: `${NS}:item/${rig.name}`, particle: `${NS}:item/${rig.name}` },
    elements: part.elements.map((e) => {
      const [c, r] = rig.tiles[e.tile];
      const uv = [c * 4, r * 4, c * 4 + 4, r * 4 + 4];
      return { from: e.from, to: e.to, faces: Object.fromEntries(FACES.map((fc) => [fc, { uv, texture: '#0' }])) };
    }),
  };
}

// ---------------------------------------------------------------- datapack functions
function rigFunctions(rig) {
  const fn = {};
  const N = rig.name, sel = (p) => `@e[type=minecraft:item_display,tag=rig_p_${p},tag=rig_of_${N},limit=1]`;
  const all = `@e[type=minecraft:item_display,tag=rig_of_${N}]`;
  const partNames = Object.keys(rig.parts);
  const idle = rig.states.idle;
  // attach: runs as the core zombie, at it
  const a = ['# Generated by tools/build-rig.mjs. Runs as the boss core zombie: make it invisible and attach the model parts.',
    `tag @s add rig_core`, `tag @s add rig_${N}`,
    'effect give @s minecraft:invisibility infinite 0 true',
    'scoreboard players set @s rig_state 0', 'scoreboard players set @s rig_t 0', 'scoreboard players set @s rig_cd 40',
    'scoreboard players set @s rig_still 0', 'scoreboard players set @s rig_hurt 0',
    'execute store result score @s rig_px run data get entity @s Pos[0] 20', 'execute store result score @s rig_pz run data get entity @s Pos[2] 20'];
  const rest = solvePose(rig, idle.frames[0]);
  for (const p of partNames) {
    const t = transformationOf(rig, rest[p], rig.parts[p]);
    const glow = rig.parts[p].glow ? 'brightness:{sky:15,block:15},' : '';
    a.push(`execute rotated ~ 0 run summon minecraft:item_display ~ ~ ~ {Tags:["rig_part","rig_of_${N}","rig_p_${p}"],teleport_duration:1,interpolation_duration:0,view_range:2.0f,item_display:"none",${glow}` +
      `item:{id:"minecraft:paper",count:1,components:{"minecraft:item_model":"${NS}:${N}_${p}"}},` +
      `transformation:{translation:[${t.translation.map(f)}],left_rotation:[${t.left_rotation.map(f)}],scale:[${t.scale.map(f)}],right_rotation:[${FLIP.map(f)}]}}`);
  }
  const c = rig.combat;
  // the core is silent: the rig's own sounds replace the zombie's. A name plate floats over the model.
  a.push('data merge entity @s {Silent:1b}');
  a.push(`summon minecraft:text_display ~ ~ ~ {Tags:["rig_name","rig_name_${N}"],billboard:"center",view_range:2.0f,` +
    `text:{text:"${rig.title}",color:"red",bold:true},background:1073741824,` +
    `transformation:{translation:[0f,${f(c.nameY)},0f],left_rotation:[0f,0f,0f,1f],scale:[1.4f,1.4f,1.4f],right_rotation:[0f,0f,0f,1f]}}`);
  if (c.bossbar) {
    // a health bar at the top of the screen (bossbar add fails harmlessly if it already exists)
    // bar colors and text colors differ: a purple bar has light_purple text
    const tc = { purple: 'light_purple', pink: 'light_purple' }[c.bossbar] ?? c.bossbar;
    a.push(`bossbar add arena:rig_${N} {text:"${rig.title}",color:"${tc}"}`, `bossbar set arena:rig_${N} color ${c.bossbar}`,
      `bossbar set arena:rig_${N} style notched_10`, `execute store result bossbar arena:rig_${N} max run attribute @s minecraft:max_health get`,
      `execute store result bossbar arena:rig_${N} value run data get entity @s Health`, `bossbar set arena:rig_${N} players @a`, `bossbar set arena:rig_${N} visible true`);
  }
  fn.attach = a;
  // one function per keyframe
  const play = ['# Generated. Runs as the core (or the death marker). Plays the keyframe that starts at this tick.'];
  for (const [state, s] of Object.entries(rig.states)) {
    s.frames.forEach((fr, i) => {
      const solved = solvePose(rig, fr);
      const lines = [`# ${state}, keyframe ${i}: at tick ${fr.at}, over ${fr.dur} ticks`];
      for (const p of partNames) {
        const t = transformationOf(rig, solved[p], rig.parts[p]);
        lines.push(`data merge entity ${sel(p)} {start_interpolation:0,interpolation_duration:${fr.dur},transformation:{translation:[${t.translation.map(f)}],left_rotation:[${t.left_rotation.map(f)}],scale:[${t.scale.map(f)}],right_rotation:[${FLIP.map(f)}]}}`);
      }
      for (const c of fr.cmds ?? []) lines.push(c);
      if (state === 'attack' && fr.at === rig.combat.hitAt) {
        const k = rig.combat;
        lines.push(`# the hit: everyone within ${k.radius} blocks of a point ${k.forward} blocks ahead takes ${k.damage} (splash, with knockback from the boss)`);
        lines.push(`execute positioned ^ ^ ^${k.forward} as @a[gamemode=!spectator,distance=..${k.radius}] run damage @s ${k.damage} minecraft:mob_attack by @e[tag=rig_core,tag=rig_${N},sort=nearest,limit=1]`);
        lines.push(`particle minecraft:sweep_attack ^ ^1 ^${k.forward} ${k.radius / 2} 0.2 ${k.radius / 2} 0 8`);
      }
      fn[`f_${state}_${i}`] = lines;
      play.push(`execute if score @s rig_state matches ${s.id} if score @s rig_t matches ${fr.at} run function arena:rig/${N}/f_${state}_${i}`);
    });
  }
  fn.play = play;
  // tick: runs as the core zombie, at it
  const ids = Object.fromEntries(Object.entries(rig.states).map(([k, v]) => [k, v.id]));
  const t = ['# Generated. Runs every tick as the core zombie, at it.',
    '# follow: the parts stand where the core stands and face where it faces',
    `execute rotated ~ 0 run tp ${all} ~ ~ ~ ~ 0`,
    `tp @e[type=minecraft:text_display,tag=rig_name_${N}] ~ ~ ~`,
    ...(rig.combat.bossbar ? [`execute store result bossbar arena:rig_${N} value run data get entity @s Health`] : []),
    '# a growl now and then (about every 4 seconds)',
    `execute if predicate {condition:"minecraft:random_chance",chance:0.012} run playsound ${rig.combat.ambient[0]} hostile @a ~ ~ ~ 2 ${rig.combat.ambient[1]}`,
    '# hurt flash: a red glow for 6 ticks',
    `execute if data entity @s {HurtTime:10s} run function arena:rig/${N}/hurt_on`,
    `execute if score @s rig_hurt matches 1 as ${all} run data merge entity @s {Glowing:0b}`,
    'scoreboard players remove @s[scores={rig_hurt=1..}] rig_hurt 1',
    '# walking or standing: compare the position with the last tick (1/20 block units)',
    'execute store result score @s rig_x run data get entity @s Pos[0] 20',
    'execute store result score @s rig_z run data get entity @s Pos[2] 20',
    'scoreboard players operation @s rig_dx = @s rig_x', 'scoreboard players operation @s rig_dx -= @s rig_px',
    'scoreboard players operation @s rig_dz = @s rig_z', 'scoreboard players operation @s rig_dz -= @s rig_pz',
    'scoreboard players operation @s rig_dx *= @s rig_dx', 'scoreboard players operation @s rig_dz *= @s rig_dz',
    'scoreboard players operation @s rig_dx += @s rig_dz',
    'scoreboard players operation @s rig_px = @s rig_x', 'scoreboard players operation @s rig_pz = @s rig_z',
    'execute if score @s rig_dx matches 2.. run scoreboard players set @s rig_still 0',
    'execute if score @s rig_dx matches ..1 run scoreboard players add @s rig_still 1',
    `execute if score @s rig_state matches ${ids.idle} if score @s rig_still matches 0 run function arena:rig/${N}/to_walk`,
    `execute if score @s rig_state matches ${ids.walk} if score @s rig_still matches 8.. run function arena:rig/${N}/to_idle`,
    '# attack: a player within reach, when the swing is ready',
    `execute if score @s rig_state matches ${ids.idle}..${ids.walk} if score @s rig_cd matches ..0 if entity @a[gamemode=!spectator,distance=..${rig.combat.reach}] run function arena:rig/${N}/to_attack`,
    'scoreboard players remove @s[scores={rig_cd=1..}] rig_cd 1',
    `function arena:rig/${N}/play`,
    'scoreboard players add @s rig_t 1'];
  for (const [state, s] of Object.entries(rig.states)) {
    if (state === 'death') continue;
    if (s.loop) t.push(`execute if score @s rig_state matches ${s.id} if score @s rig_t matches ${s.length}.. run scoreboard players set @s rig_t 0`);
    else t.push(`execute if score @s rig_state matches ${s.id} if score @s rig_t matches ${s.length}.. run function arena:rig/${N}/to_idle`);
  }
  fn.tick = t;
  for (const [state, s] of Object.entries(rig.states)) {
    if (state === 'death') continue;
    fn[`to_${state}`] = [`scoreboard players set @s rig_state ${s.id}`, 'scoreboard players set @s rig_t 0', ...(state === 'attack' ? ['scoreboard players set @s rig_cd 40'] : [])];
  }
  // enrage: called by boss/phase2 (as the boss)
  fn.enrage = [`execute if entity @s[tag=rig_core,tag=rig_${N}] run function arena:rig/${N}/to_enrage`];
  fn.hurt_on = [`execute as ${all} run data merge entity @s {Glowing:1b,glow_color_override:16723245}`, 'scoreboard players set @s rig_hurt 6',
    `playsound ${rig.combat.hurt[0]} hostile @a ~ ~ ~ 1.6 ${rig.combat.hurt[1]}`];
  // die: runs as the anchor part (the first root part), at it, once its core is gone. A dead mob is not found by
  // entity selectors, so death is seen from the parts' side. A marker plays the death animation, then removes them.
  fn.die = [`tag ${all} add rig_dying`, `execute as ${all} run data merge entity @s {Glowing:0b}`,
    `execute rotated ~ 0 run summon minecraft:marker ~ ~ ~ {Tags:["rig_dead","rig_dead_${N}"]}`,
    `scoreboard players set @e[type=minecraft:marker,tag=rig_dead_${N},sort=nearest,limit=1] rig_state ${rig.states.death.id}`,
    `scoreboard players set @e[type=minecraft:marker,tag=rig_dead_${N},sort=nearest,limit=1] rig_t 0`,
    `kill @e[type=minecraft:text_display,tag=rig_name_${N}]`,
    ...(rig.combat.bossbar ? [`bossbar set arena:rig_${N} visible false`] : [])];
  fn.dead_tick = ['# Generated. Runs every tick as the death marker, at it.', `function arena:rig/${N}/play`, 'scoreboard players add @s rig_t 1',
    `execute if score @s rig_t matches ${rig.states.death.length}.. run kill ${all}`, `execute if score @s rig_t matches ${rig.states.death.length}.. run kill @s`];
  return fn;
}

export function loadRigs() {
  const dir = path.join(ROOT, 'tools/rigs');
  return Promise.all(fs.readdirSync(dir).filter((n) => n.endsWith('.mjs')).sort().map(async (n) => (await import(path.join(dir, n))).default));
}

export function validateRig(rig) {
  const errs = [];
  const names = Object.keys(rig.parts);
  if (names.length > MAX_PARTS) errs.push(`${rig.name}: ${names.length} parts, the cap is ${MAX_PARTS}`);
  for (const [n, p] of Object.entries(rig.parts)) {
    if (p.parent && !rig.parts[p.parent]) errs.push(`${n}: unknown parent ${p.parent}`);
    for (const e of p.elements) {
      for (const v of [...e.from, ...e.to]) if (v < -16 || v > 32) errs.push(`${n}: element outside -16..32: ${JSON.stringify(e)}`);
      for (let i = 0; i < 3; i++) if (e.from[i] > e.to[i]) errs.push(`${n}: from > to`);
      if (!rig.tiles[e.tile]) errs.push(`${n}: unknown tile ${e.tile}`);
    }
  }
  const c = rig.combat;
  if (!c) errs.push(`${rig.name}: missing combat`);
  else {
    if (!(rig.states.attack?.frames ?? []).some((fr) => fr.at === c.hitAt)) errs.push(`${rig.name}: combat.hitAt ${c.hitAt} is not an attack keyframe`);
    for (const k of ['reach', 'forward', 'radius', 'damage', 'nameY']) if (!(typeof c[k] === 'number' && c[k] > 0)) errs.push(`${rig.name}: combat.${k}`);
    for (const k of ['ambient', 'hurt']) if (!/^minecraft:[a-z0-9_.]+$/.test(c[k]?.[0] ?? '')) errs.push(`${rig.name}: combat.${k} sound`);
  }
  for (const req of ['idle', 'walk', 'attack', 'enrage', 'death']) if (!rig.states[req]) errs.push(`${rig.name}: missing state ${req}`);
  for (const [sn, s] of Object.entries(rig.states)) {
    for (const fr of s.frames) {
      if (fr.at < 0 || fr.at >= s.length) errs.push(`${sn}: frame at ${fr.at} outside 0..${s.length - 1}`);
      if (fr.at + fr.dur > s.length) errs.push(`${sn}: frame at ${fr.at} runs past the end`);
      for (const p of Object.keys(fr.pose ?? {})) if (!rig.parts[p]) errs.push(`${sn}: unknown part ${p}`);
    }
  }
  return errs;
}

export function buildRig(rig) {
  const files = {};
  for (const [p, part] of Object.entries(rig.parts)) {
    files[`assets/${NS}/models/item/${rig.name}/${p}.json`] = JSON.stringify(modelOf(rig, part), null, 1);
    files[`assets/${NS}/items/${rig.name}_${p}.json`] = JSON.stringify({ model: { type: 'minecraft:model', model: `${NS}:item/${rig.name}/${p}` } }, null, 1);
  }
  files[`assets/${NS}/textures/item/${rig.name}.png`] = atlas(rig);
  const preview = {
    name: rig.name, scale: rig.scale, palette: rig.palette, tiles: rig.tiles,
    title: rig.title ?? rig.name,
    parts: Object.fromEntries(Object.entries(rig.parts).map(([n, p]) => [n, { elements: p.elements, glow: !!p.glow }])),
    states: Object.fromEntries(Object.entries(rig.states).map(([n, s]) => [n, { length: s.length, loop: s.loop, frames: s.frames.map((fr) => ({ at: fr.at, dur: fr.dur, parts: Object.fromEntries(Object.entries(solvePose(rig, fr)).map(([pn, v]) => [pn, transformationOf(rig, v, rig.parts[pn])])) })) }])),
  };
  return { files, functions: rigFunctions(rig), preview };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const rigs = await loadRigs();
  const rp = path.join(ROOT, 'resourcepack');
  const packFiles = [];
  const mcmeta = JSON.stringify({ pack: { description: 'AFTERFALL boss models', min_format: 75, max_format: 97 } }, null, 1);
  fs.mkdirSync(rp, { recursive: true });
  fs.writeFileSync(path.join(rp, 'pack.mcmeta'), mcmeta);
  packFiles.push(['pack.mcmeta', Buffer.from(mcmeta)]);
  const dispatch = ['# Generated by tools/build-rig.mjs. Every rig: drive the living core, play the death marker, remove stray parts.'];
  const clear = ['# Generated. Removes every rig part and death marker, and turns rigged cores back into plain zombies. Called by stop and reset.',
    'kill @e[type=minecraft:item_display,tag=rig_part]', 'kill @e[type=minecraft:marker,tag=rig_dead]',
    'kill @e[type=minecraft:text_display,tag=rig_name]',
    'effect clear @e[tag=rig_core] minecraft:invisibility',
    'execute as @e[tag=rig_core] run data merge entity @s {Silent:0b}', 'tag @e[tag=rig_core] remove rig_core'];
  for (const rig of rigs) {
    const errs = validateRig(rig);
    if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
    const { files, functions, preview } = buildRig(rig);
    if (rig.combat.bossbar) clear.push(`bossbar set arena:rig_${rig.name} visible false`);
    for (const [name, data] of Object.entries(files)) {
      const out = path.join(rp, name);
      fs.mkdirSync(path.dirname(out), { recursive: true });
      fs.writeFileSync(out, data);
      packFiles.push([name, Buffer.isBuffer(data) ? data : Buffer.from(data)]);
    }
    const fdir = path.join(ROOT, 'datapack/data/arena/function/rig', rig.name);
    fs.rmSync(fdir, { recursive: true, force: true });
    fs.mkdirSync(fdir, { recursive: true });
    for (const [name, lines] of Object.entries(functions)) fs.writeFileSync(path.join(fdir, `${name}.mcfunction`), lines.join('\n') + '\n');
    fs.mkdirSync(path.join(ROOT, 'web/rig'), { recursive: true });
    fs.writeFileSync(path.join(ROOT, 'web/rig', `${rig.name}.json`), JSON.stringify(preview));
    dispatch.push(`execute as @e[tag=rig_core,tag=rig_${rig.name}] at @s run function arena:rig/${rig.name}/tick`);
    dispatch.push(`execute as @e[type=minecraft:marker,tag=rig_dead_${rig.name}] at @s run function arena:rig/${rig.name}/dead_tick`);
    const anchor = Object.keys(rig.parts).find((p) => !rig.parts[p].parent);
    dispatch.push(`# the core died (or was removed without rig/clear): the parts play the death animation where they stand`);
    dispatch.push(`execute as @e[type=minecraft:item_display,tag=rig_p_${anchor},tag=rig_of_${rig.name},tag=!rig_dying] at @s unless entity @e[tag=rig_core,tag=rig_${rig.name},distance=..2] run function arena:rig/${rig.name}/die`);
    console.log(`${rig.name}: ${Object.keys(rig.parts).length} parts, ${Object.keys(functions).length} functions, ${Object.keys(files).length} pack files`);
  }
  dispatch.push('# any other part with no core and no death animation is removed: no orphans');
  dispatch.push('execute as @e[type=minecraft:text_display,tag=rig_name] at @s unless entity @e[tag=rig_core,distance=..2] run kill @s');
  dispatch.push('execute as @e[type=minecraft:item_display,tag=rig_part,tag=!rig_dying] at @s unless entity @e[tag=rig_core,distance=..2] run kill @s');
  const rdir = path.join(ROOT, 'datapack/data/arena/function/rig');
  // shared entry points for the boss attack patterns (boss_ai): swing or roar, whichever rig the boss carries
  fs.writeFileSync(path.join(rdir, 'anim_attack.mcfunction'), ['# Generated. Runs as a boss: play its model\'s attack swing.', ...rigs.map((r) => `execute if entity @s[tag=rig_${r.name}] run function arena:rig/${r.name}/to_attack`)].join('\n') + '\n');
  fs.writeFileSync(path.join(rdir, 'anim_roar.mcfunction'), ['# Generated. Runs as a boss: play its model\'s roar (the enrage animation, no damage).', ...rigs.map((r) => `execute if entity @s[tag=rig_${r.name}] run function arena:rig/${r.name}/to_enrage`)].join('\n') + '\n');
  fs.writeFileSync(path.join(rdir, 'enrage.mcfunction'), ['# Generated. Called by boss/phase2 as the boss: plays the enrage animation of whatever rig the boss carries.', ...rigs.map((r) => `function arena:rig/${r.name}/enrage`)].join('\n') + '\n');
  fs.writeFileSync(path.join(ROOT, 'web/rig/list.json'), JSON.stringify(rigs.map((r) => ({ name: r.name, title: r.title ?? r.name, use: r.use ?? '' }))));
  fs.writeFileSync(path.join(rdir, 'tick.mcfunction'), dispatch.join('\n') + '\n');
  fs.writeFileSync(path.join(rdir, 'clear.mcfunction'), clear.join('\n') + '\n');
  fs.mkdirSync(path.join(ROOT, 'dist'), { recursive: true });
  const z = zip(packFiles);
  fs.writeFileSync(path.join(ROOT, 'dist/afterfall-resourcepack.zip'), z);
  const sha1 = (await import('node:crypto')).createHash('sha1').update(z).digest('hex');
  fs.writeFileSync(path.join(ROOT, 'dist/afterfall-resourcepack.sha1'), sha1 + '\n');
  console.log(`resource pack: ${packFiles.length} files, ${z.length} bytes, sha1 ${sha1}`);
}
