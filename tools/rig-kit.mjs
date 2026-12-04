// A kit for arena boss models: one heavy-shouldered body (the shared proportion rules hold for every boss made
// with it), dressed differently per boss: colors, a head piece, eyes, a signature main arm and an off arm.
// The rigs in tools/rigs/*.mjs call humanoid({...}). Seven parts, two animation joints per arm.
const box = (from, to, tile) => ({ from, to, tile });

const HEADS = {
  horns: [box([4, 13, 4], [12, 16, 12], 'plate'), box([1, 13, 6], [3, 22, 8], 'plateDark'), box([13, 13, 6], [15, 22, 8], 'plateDark'), box([7, 15, 5], [9, 24, 7], 'plateDark')],
  crown: [box([3, 13, 3], [13, 15, 13], 'metal'), box([3, 15, 3], [5, 19, 5], 'metal'), box([11, 15, 3], [13, 19, 5], 'metal'), box([3, 15, 11], [5, 19, 13], 'metal'), box([11, 15, 11], [13, 19, 13], 'metal'), box([7, 15, 3], [9, 20, 5], 'accent')],
  hood: [box([2, 4, 2], [14, 17, 6], 'bodyDark'), box([2, 13, 2], [14, 18, 14], 'bodyDark'), box([4, 18, 4], [12, 21, 12], 'bodyDark')],
  helm: [box([2, 4, 2], [14, 15, 14], 'plate'), box([2, 9, 13], [14, 10, 14.6], 'plateDark'), box([7, 15, 3], [9, 22, 12], 'accent')],
  fins: [box([4, 13, 4], [12, 15, 12], 'accent'), box([2, 8, 6], [3, 18, 8], 'accent'), box([13, 8, 6], [14, 18, 8], 'accent'), box([7, 14, 2], [9, 23, 12], 'plate')],
  tusks: [box([3, 4, 12], [13, 9, 17], 'body'), box([3, 9, 15], [5, 15, 17], 'bone'), box([11, 9, 15], [13, 15, 17], 'bone'), box([4, 13, 4], [12, 20, 12], 'plateDark'), box([6, 20, 6], [10, 23, 10], 'metal')],
};
const EYES = {
  1: [box([7, 9, 13], [9, 11, 13.4], 'eye')],
  2: [box([4, 9, 13], [6, 11, 13.4], 'eye'), box([10, 9, 13], [12, 11, 13.4], 'eye')],
  4: [box([4, 10, 13], [6, 12, 13.4], 'eye'), box([10, 10, 13], [12, 12, 13.4], 'eye'), box([5, 7, 13], [7, 9, 13.4], 'eye'), box([9, 7, 13], [11, 9, 13.4], 'eye')],
};
// the main (signature) arm, drawn at scale 1.55: an arm, a shoulder plate, and the weapon in the hand
const MAIN = {
  // weapons are held upright beside the fist, so no pose pushes them into the ground
  blade: [box([3, -12, 3], [13, 6, 13], 'body'), box([1, 0, 1], [15, 10, 15], 'plateDark'), box([12, -16, 5], [16, -12, 11], 'plateDark'), box([13, -12, 6], [16, 16, 10], 'metal')],
  hammer: [box([3, -12, 3], [13, 6, 13], 'body'), box([1, 0, 1], [15, 10, 15], 'plateDark'), box([13, -16, 7], [16, 8, 9], 'bone'), box([10, 8, 2], [16, 16, 14], 'metal')],
  staff: [box([3, -12, 3], [13, 6, 13], 'body'), box([1, 0, 1], [15, 10, 15], 'plateDark'), box([13, -16, 7], [16, 12, 9], 'bone'), box([12, 12, 5], [16, 17, 11], 'accent')],
  claw: [box([3, -12, 3], [13, 6, 13], 'body'), box([1, 0, 1], [15, 10, 15], 'plateDark'), box([3, -16, 9], [5, -9, 18], 'bone'), box([7, -16, 10], [9, -8, 20], 'bone'), box([11, -16, 9], [13, -9, 18], 'bone')],
  trident: [box([3, -12, 3], [13, 6, 13], 'body'), box([1, 0, 1], [15, 10, 15], 'plateDark'), box([13, -16, 7], [16, 8, 9], 'metal'), box([13, 8, 3], [16, 10, 13], 'metal'), box([13, 10, 3], [16, 13, 5], 'metal'), box([13, 10, 11], [16, 13, 13], 'metal'), box([13, 10, 7], [16, 14, 9], 'metal')],
  gauntlet: [box([2, -14, 2], [14, 6, 14], 'metal'), box([0, 0, 0], [16, 12, 16], 'plate'), box([1, -16, 1], [15, -10, 15], 'plateDark')],
};
// the off arm, drawn at scale 1.25
const OFF = {
  shield: [box([4, -16, 4], [12, 6, 12], 'body'), box([2, 2, 2], [14, 10, 14], 'plate'), box([12, -14, -2], [14, 4, 18], 'metal'), box([12.5, -8, 6], [14.5, -2, 10], 'accent')],
  plain: [box([4, -16, 4], [12, 6, 12], 'body'), box([3, -6, 3], [13, -4, 13], 'accent'), box([2, 4, 2], [14, 10, 14], 'plate')],
  cannon: [box([4, -16, 4], [12, 6, 12], 'metal'), box([5, -16, 5], [11, -14, 11], 'plateDark'), box([3, -6, 3], [13, -4, 13], 'accent'), box([2, 4, 2], [14, 10, 14], 'plate')],
  chain: [box([4, -16, 4], [12, 6, 12], 'body'), box([2, 4, 2], [14, 10, 14], 'plate'), box([7, -16, 7], [9, -10, 9], 'metal'), box([5, -16, 12], [11, -12, 14], 'metal')],
};

// wings for flying bosses, drawn on the back (left wing; the right one is mirrored)
const WINGS = {
  feather: [box([8, 4, 7], [26, 18, 8], 'wing'), box([20, 0, 7], [28, 14, 8], 'wing'), box([10, 14, 6.5], [24, 18, 8.5], 'plate')],
  fire: [box([8, 2, 7], [24, 20, 8], 'wing'), box([18, 6, 7], [30, 22, 8], 'wing'), box([9, 16, 6.5], [22, 19, 8.5], 'accent')],
  gust: [box([8, 8, 7], [30, 11, 8], 'wing'), box([8, 3, 7], [26, 6, 8], 'wing'), box([8, 13, 7], [24, 16, 8], 'wing')],
};
const mirror = (els) => els.map((e) => ({ ...e, from: [16 - e.to[0], e.from[1], e.from[2]], to: [16 - e.from[0], e.to[1], e.to[2]] }));

// opts: name, title, use, palette {body, bodyDark, accent, plate, plateDark, metal, eye, bone, glow} (RGB),
// head (HEADS key), eyes (1, 2, 4), main (MAIN key), off (OFF key), glowAt ('chest' | 'head' | 'back'), wings (WINGS key: a flying boss; legs tuck up),
// sounds {ambient, hurt, roar, death, hit}, particle (enrage particle), hitParticle
export function humanoid(o) {
  const glowBox = { chest: box([5, 18, 15], [11, 24, 17], 'glow'), head: box([6, 22, 6], [10, 26, 10], 'glow'), back: box([5, 20, -2], [11, 28, 0], 'glow') }[o.glowAt ?? 'chest'];
  const fly = !!o.wings;
  // a flyer hangs in the air: legs tucked back, wings half open
  const idlePose = { torso: [4, 0, 0], head: [-6, 0, 0], arm_main: [-14, 0, 10], arm_off: [-40, 0, -4], ...(fly ? { leg_l: [40, 0, 0], leg_r: [30, 0, 0], wing_l: [0, -20, 0], wing_r: [0, 20, 0] } : {}) };
  const flapUp = fly ? { wing_l: [0, 25, 0], wing_r: [0, -25, 0] } : {};
  const s = o.sounds;
  return {
    name: o.name,
    signature: 'arm_main',
    title: o.title,
    use: o.use,
    scale: 1.4,
    combat: { reach: 6, hitAt: 9, forward: 2.5, radius: 4, damage: o.damage ?? 7, ambient: [s.ambient, 0.7], hurt: [s.hurt, 0.8], bossbar: false, nameY: 5.8 },
    palette: { wing: o.palette.accent, ...o.palette },
    tiles: { body: [0, 0], bodyDark: [1, 0], accent: [2, 0], plate: [3, 0], plateDark: [0, 1], metal: [1, 1], eye: [2, 1], bone: [3, 1], glow: [0, 2], wing: [1, 2] },
    parts: {
      torso: {
        parent: null, pivot: [0, 18, 0],
        elements: [
          box([0, 8, 1], [16, 20, 14], 'body'),
          box([-6, 18, 0], [22, 32, 15], 'bodyDark'),
          box([-7, 26, -1], [23, 32, 16], 'plate'),
          box([-4, 18, -1], [4, 26, 15.6], 'plateDark'), box([12, 18, -1], [20, 26, 15.6], 'plateDark'),
          box([4, 17, 14.5], [12, 25, 15], 'accent'),
          box([1, 9, 13.6], [15, 12, 14.4], 'accent'),
        ],
      },
      core: { parent: 'torso', pivot: [0, 0, 0], glow: true, elements: [glowBox] },
      head: { parent: 'torso', pivot: [0, 15, 3], elements: [box([3, 5, 3], [13, 14, 13], 'body'), ...HEADS[o.head], ...EYES[o.eyes ?? 2]] },
      arm_main: { parent: 'torso', pivot: [18, 21, 1], scale: 1.55, elements: MAIN[o.main] },
      arm_off: { parent: 'torso', pivot: [-17, 21, 1], scale: 1.25, elements: OFF[o.off] },
      leg_l: { parent: null, pivot: [7, 18, 0], elements: [box([3, -8, 3], [13, 8, 13], 'bodyDark'), box([2, -2, 10], [14, 6, 14.5], 'plate'), box([2, -10, 1], [14, -6, 15], 'plateDark')] },
      leg_r: { parent: null, pivot: [-7, 18, 0], elements: [box([3, -8, 3], [13, 8, 13], 'bodyDark'), box([2, -2, 10], [14, 6, 14.5], 'plate'), box([2, -10, 1], [14, -6, 15], 'plateDark')] },
      ...(fly ? {
        wing_l: { parent: 'torso', pivot: [9, 14, -9], scale: 1.7, elements: WINGS[o.wings] },
        wing_r: { parent: 'torso', pivot: [-9, 14, -9], scale: 1.7, elements: mirror(WINGS[o.wings]) },
      } : {}),
    },
    states: {
      idle: { id: 0, length: 40, loop: true, frames: [{ at: 0, dur: 20, pose: idlePose }, { at: 20, dur: 20, root: 0.8, pose: { ...idlePose, ...flapUp, torso: [1, 0, 0], head: [-10, 0, 0], arm_main: [-18, 0, 12] } }] },
      walk: { id: 1, length: 24, loop: true, frames: fly
        ? [{ at: 0, dur: 6, pose: { ...idlePose, torso: [14, 0, 0], arm_main: [-30, 0, 10] } }, { at: 6, dur: 6, pose: { ...idlePose, ...flapUp, torso: [14, 0, 0], arm_main: [-30, 0, 10] } }, { at: 12, dur: 6, pose: { ...idlePose, torso: [14, 0, 0], arm_main: [-30, 0, 10] } }, { at: 18, dur: 6, pose: { ...idlePose, ...flapUp, torso: [14, 0, 0], arm_main: [-30, 0, 10] } }]
        : [{ at: 0, dur: 12, pose: { ...idlePose, leg_l: [-22, 0, 0], leg_r: [22, 0, 0], arm_main: [10, 0, 10] } }, { at: 12, dur: 12, pose: { ...idlePose, leg_l: [22, 0, 0], leg_r: [-22, 0, 0], arm_main: [-30, 0, 10] } }] },
      attack: {
        id: 2, length: 22, loop: false,
        frames: [
          { at: 0, dur: 8, pose: { ...idlePose, torso: [-10, 0, 10], arm_main: [-170, 0, 20], head: [-12, 0, 0] } },
          { at: 9, dur: 3, pose: { ...idlePose, torso: [24, 0, -6], arm_main: [-30, 0, 4] }, cmds: [`playsound ${s.hit} hostile @a ~ ~ ~ 1.6 0.8`, `particle ${o.hitParticle ?? 'minecraft:sweep_attack'} ^1 ^1 ^2.5 0.5 0.3 0.5 0 4`] },
          { at: 15, dur: 7, pose: idlePose },
        ],
      },
      enrage: {
        id: 3, length: 40, loop: false,
        frames: [
          { at: 0, dur: 6, pose: { ...idlePose, torso: [-20, 0, 0], head: [-36, 0, 0], arm_main: [-160, 0, 40], arm_off: [-160, 0, -40] }, cmds: [`playsound ${s.roar} hostile @a ~ ~ ~ 2 0.8`, `particle ${o.particle} ~ ~3 ~ 1 1 1 0.05 60`] },
          { at: 10, dur: 2, pose: { ...idlePose, torso: [-20, 0, 6], head: [-36, 0, -6], arm_main: [-160, 0, 46], arm_off: [-160, 0, -34] } },
          { at: 12, dur: 2, pose: { ...idlePose, torso: [-20, 0, -6], head: [-36, 0, 6], arm_main: [-160, 0, 34], arm_off: [-160, 0, -46] } },
          { at: 30, dur: 10, pose: idlePose },
        ],
      },
      death: {
        id: 4, length: 50, loop: false,
        frames: [
          { at: 0, dur: 10, pose: { ...idlePose, torso: [-24, 0, 8], head: [-40, 0, 0], arm_main: [-120, 0, 40], arm_off: [-120, 0, -40] }, cmds: [`playsound ${s.death} hostile @a ~ ~ ~ 2 0.7`] },
          { at: 10, dur: 16, root: -12, pose: { ...idlePose, torso: [80, 0, 0], head: [30, 0, 0], arm_main: [-160, 0, 50], arm_off: [-160, 0, -50], leg_l: [70, 0, 0], leg_r: [70, 0, 0] }, cmds: [`particle ${o.particle} ~ ~1 ~ 1.5 0.5 1.5 0.05 80`] },
          { at: 30, dur: 18, root: -64, pose: { ...idlePose, torso: [80, 0, 0], head: [30, 0, 0], arm_main: [-160, 0, 50], arm_off: [-160, 0, -50], leg_l: [70, 0, 0], leg_r: [70, 0, 0] } },
        ],
      },
    },
  };
}
