// THE OVERSEER: the alien final boss of Part 5. Data only for now: Part 5 is not built, so nothing spawns it yet.
// It proves the rig format fits a third boss with no new rig code (see bot/boss-test.mjs: it attaches and dies).
// Direction: Devourer and mech references. A horned crown, four eyes, a glowing chest core (the focal point),
// one claw arm and one smooth cannon arm, dark stone armour plates over a purple-teal body.

const box = (from, to, tile) => ({ from, to, tile });
const idlePose = { torso: [4, 0, 0], head: [-6, 0, 0], arm_claw: [-14, 0, 10], arm_cannon: [-40, 0, -4] };

export default {
  name: 'overseer',
  signature: 'arm_claw',
  title: 'THE OVERSEER',
  use: 'final boss of Part 5 (not spawned yet: Part 5 is not built)',
  scale: 1.4,
  // Fight and sound (Part 5 is not built; this is ready for it).
  combat: {
    reach: 6, hitAt: 9, forward: 2.5, radius: 4, damage: 7,
    ambient: ['minecraft:entity.elder_guardian.ambient', 0.6], hurt: ['minecraft:entity.warden.hurt', 0.8],
    bossbar: 'purple', nameY: 5.8,
  },
  palette: {
    body: [96, 70, 132], bodyDark: [62, 44, 92], teal: [60, 150, 150], stone: [64, 62, 72], stoneDark: [40, 38, 48],
    metal: [120, 126, 140], eye: [120, 255, 230], bone: [214, 210, 196], glowTeal: [90, 255, 236],
  },
  tiles: { body: [0, 0], bodyDark: [1, 0], teal: [2, 0], stone: [3, 0], stoneDark: [0, 1], metal: [1, 1], eye: [2, 1], bone: [3, 1], glowTeal: [0, 2] },
  parts: {
    torso: {
      parent: null, pivot: [0, 18, 0],
      elements: [
        box([0, 8, 1], [16, 20, 14], 'body'), // waist
        box([-6, 18, 0], [22, 32, 15], 'bodyDark'), // chest: 28 wide
        box([-7, 26, -1], [23, 32, 16], 'stone'), // the upper armour plate
        box([-4, 18, -1], [4, 26, 15.6], 'stoneDark'), box([12, 18, -1], [20, 26, 15.6], 'stoneDark'), // side plates leave the core open
        box([4, 17, 14.5], [12, 25, 15], 'teal'), // the frame of the core
        box([1, 9, 13.6], [15, 12, 14.4], 'teal'),
      ],
    },
    core: { parent: 'torso', pivot: [0, 0, 0], glow: true, elements: [box([5, 18, 15], [11, 24, 17], 'glowTeal')] },
    head: {
      parent: 'torso', pivot: [0, 15, 3],
      elements: [
        box([3, 5, 3], [13, 14, 13], 'body'), // 10 wide
        box([4, 13, 4], [12, 16, 12], 'stone'), // the crown
        box([1, 13, 6], [3, 22, 8], 'stoneDark'), box([13, 13, 6], [15, 22, 8], 'stoneDark'), box([7, 15, 5], [9, 24, 7], 'stoneDark'), // three horns
        box([4, 10, 13], [6, 12, 13.4], 'eye'), box([10, 10, 13], [12, 12, 13.4], 'eye'), box([5, 7, 13], [7, 9, 13.4], 'eye'), box([9, 7, 13], [11, 9, 13.4], 'eye'), // four eyes
      ],
    },
    arm_claw: {
      parent: 'torso', pivot: [18, 21, 1], scale: 1.55,
      elements: [
        box([3, -12, 3], [13, 6, 13], 'body'), box([1, 0, 1], [15, 10, 15], 'stoneDark'), // arm and shoulder plate
        box([3, -16, 9], [5, -9, 18], 'bone'), box([7, -16, 10], [9, -8, 20], 'bone'), box([11, -16, 9], [13, -9, 18], 'bone'), // claws
      ],
    },
    arm_cannon: {
      parent: 'torso', pivot: [-17, 21, 1], scale: 1.25,
      elements: [
        box([4, -16, 4], [12, 6, 12], 'metal'), box([5, -16, 5], [11, -14, 11], 'stoneDark'), // the smooth cannon and its bore
        box([3, -6, 3], [13, -4, 13], 'teal'), box([3, 2, 3], [13, 4, 13], 'teal'), box([2, 4, 2], [14, 10, 14], 'stone'),
      ],
    },
    leg_l: { parent: null, pivot: [7, 18, 0], elements: [box([3, -8, 3], [13, 8, 13], 'bodyDark'), box([2, -2, 10], [14, 6, 14.5], 'stone'), box([2, -10, 1], [14, -6, 15], 'stoneDark')] },
    leg_r: { parent: null, pivot: [-7, 18, 0], elements: [box([3, -8, 3], [13, 8, 13], 'bodyDark'), box([2, -2, 10], [14, 6, 14.5], 'stone'), box([2, -10, 1], [14, -6, 15], 'stoneDark')] },
  },
  states: {
    idle: {
      id: 0, length: 40, loop: true,
      frames: [
        { at: 0, dur: 20, pose: idlePose },
        { at: 20, dur: 20, root: 0.8, pose: { ...idlePose, torso: [1, 0, 0], head: [-10, 0, 0], arm_claw: [-18, 0, 12] } }, // it hovers up, not down
      ],
    },
    walk: {
      id: 1, length: 24, loop: true,
      frames: [
        { at: 0, dur: 12, pose: { ...idlePose, leg_l: [-22, 0, 0], leg_r: [22, 0, 0], arm_claw: [10, 0, 10] } },
        { at: 12, dur: 12, pose: { ...idlePose, leg_l: [22, 0, 0], leg_r: [-22, 0, 0], arm_claw: [-30, 0, 10] } },
      ],
    },
    attack: {
      id: 2, length: 22, loop: false,
      frames: [
        { at: 0, dur: 8, pose: { ...idlePose, torso: [-10, 0, 10], arm_claw: [-170, 0, 20], head: [-12, 0, 0] } },
        {
          at: 9, dur: 3, pose: { ...idlePose, torso: [24, 0, -6], arm_claw: [-30, 0, 4] },
          cmds: ['playsound minecraft:entity.warden.attack_impact hostile @a ~ ~ ~ 1.6 0.8', 'particle minecraft:sonic_boom ^1 ^1 ^2.5 0 0 0 0 1'],
        },
        { at: 15, dur: 7, pose: idlePose },
      ],
    },
    enrage: {
      id: 3, length: 40, loop: false,
      frames: [
        { at: 0, dur: 6, pose: { ...idlePose, torso: [-20, 0, 0], head: [-36, 0, 0], arm_claw: [-160, 0, 40], arm_cannon: [-160, 0, -40] }, cmds: ['playsound minecraft:entity.warden.roar hostile @a ~ ~ ~ 2 0.8', 'particle minecraft:end_rod ~ ~3 ~ 1 1 1 0.05 60'] },
        { at: 10, dur: 2, pose: { ...idlePose, torso: [-20, 0, 6], head: [-36, 0, -6], arm_claw: [-160, 0, 46], arm_cannon: [-160, 0, -34] } },
        { at: 12, dur: 2, pose: { ...idlePose, torso: [-20, 0, -6], head: [-36, 0, 6], arm_claw: [-160, 0, 34], arm_cannon: [-160, 0, -46] } },
        { at: 14, dur: 2, pose: { ...idlePose, torso: [-20, 0, 6], head: [-36, 0, -6], arm_claw: [-160, 0, 46], arm_cannon: [-160, 0, -34] } },
        { at: 16, dur: 2, pose: { ...idlePose, torso: [-20, 0, -6], head: [-36, 0, 6], arm_claw: [-160, 0, 34], arm_cannon: [-160, 0, -46] } },
        { at: 30, dur: 10, pose: idlePose },
      ],
    },
    death: {
      id: 4, length: 50, loop: false,
      frames: [
        { at: 0, dur: 10, pose: { ...idlePose, torso: [-24, 0, 8], head: [-40, 0, 0], arm_claw: [-120, 0, 40], arm_cannon: [-120, 0, -40] }, cmds: ['playsound minecraft:entity.warden.death hostile @a ~ ~ ~ 2 0.7'] },
        { at: 10, dur: 16, root: -12, pose: { ...idlePose, torso: [80, 0, 0], head: [30, 0, 0], arm_claw: [-160, 0, 50], arm_cannon: [-160, 0, -50], leg_l: [70, 0, 0], leg_r: [70, 0, 0] }, cmds: ['particle minecraft:end_rod ~ ~1 ~ 1.5 0.5 1.5 0.05 80'] },
        { at: 30, dur: 18, root: -64, pose: { ...idlePose, torso: [80, 0, 0], head: [30, 0, 0], arm_claw: [-160, 0, 50], arm_cannon: [-160, 0, -50], leg_l: [70, 0, 0], leg_r: [70, 0, 0] } },
      ],
    },
  },
};
