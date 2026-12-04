// CRUSHER, the Mutant Brute: the mid boss (spawn_boss from the Director and spectator votes).
// Radiation-mutant enforcer, Redstone Monstrosity proportions: a tiny head buried in a huge hunched back.
// One arm massively overgrown (slams); the other a normal arm with a rusted blade. Torn hazard suit.
// Focal point: green glowing mutation growths on the big arm and the back (full bright).

const box = (from, to, tile) => ({ from, to, tile });
const idlePose = { torso: [14, 0, 0], head: [-10, 0, 0], arm_big: [-24, 0, 12], arm_r: [-12, 0, -8] };

export default {
  name: 'crusher',
  signature: 'arm_big',
  title: 'CRUSHER, THE MUTANT BRUTE',
  use: 'mid boss (boss/spawn: Director and spectator votes)',
  scale: 1.6,
  // Fight and sound. reach: distance that starts a swing. The hit lands at tick hitAt of the attack: everyone within
  // radius of a point forward blocks in front takes damage (a ground slam). The core zombie is silent; these replace it.
  combat: {
    reach: 5.5, hitAt: 10, forward: 2.5, radius: 3.5, damage: 5,
    ambient: ['minecraft:entity.ravager.ambient', 0.7], hurt: ['minecraft:entity.ravager.hurt', 0.7],
    bossbar: 'green', nameY: 5.4,
  },
  palette: {
    hazard: [214, 172, 38], hazardDark: [40, 36, 30], suit: [150, 120, 40], suitTorn: [92, 76, 40], mutant: [150, 108, 104],
    mutantDark: [110, 74, 72], skin: [176, 140, 120], metal: [96, 100, 104], rust: [134, 72, 40], rustDark: [90, 48, 30],
    glowGreen: [110, 255, 90], boot: [44, 40, 36],
  },
  tiles: {
    hazard: [0, 0], hazardDark: [1, 0], suit: [2, 0], suitTorn: [3, 0], mutant: [0, 1], mutantDark: [1, 1], skin: [2, 1], metal: [3, 1],
    rust: [0, 2], rustDark: [1, 2], glowGreen: [2, 2], boot: [3, 2],
  },
  parts: {
    torso: {
      parent: null, pivot: [0, 16, 0],
      elements: [
        box([-2, 8, 0], [18, 20, 16], 'suit'), // gut
        box([-8, 18, -2], [24, 32, 18], 'suit'), // the hump: 32 wide, four times the head
        box([-8, 22, 18], [24, 24, 18.4], 'hazardDark'), box([-8, 26, 18], [24, 28, 18.4], 'hazardDark'), // hazard stripes
        box([10, 14, 16], [17, 22, 16.4], 'suitTorn'), box([-6, 24, -2.4], [6, 30, -2], 'suitTorn'), // torn patches
        box([-3, 7, 0], [19, 10, 16.4], 'hazard'),
      ],
    },
    back_glow: { // mutation growths bursting out of the back
      parent: 'torso', pivot: [0, 0, 0], glow: true,
      elements: [box([0, 24, -5], [6, 31, -1], 'glowGreen'), box([10, 27, -4], [16, 32, -1], 'glowGreen'), box([18, 20, -4], [22, 26, -1], 'glowGreen'), box([-6, 19, -3], [-2, 23, 0], 'glowGreen')],
    },
    head: { // tiny, buried in the shoulders, a respirator over the face
      parent: 'torso', pivot: [0, 17, 9],
      elements: [box([4, 4, 4], [12, 11, 12], 'skin'), box([5, 3, 11], [11, 8, 13.6], 'metal'), box([6, 4, 13.6], [10, 7, 14.4], 'hazardDark')],
    },
    arm_big: { // the overgrown left arm: knuckles to the ground
      parent: 'torso', pivot: [21, 18, 2], scale: 1.4,
      elements: [
        box([2, -6, 2], [14, 6, 14], 'mutant'), box([0, -12, 0], [16, -5, 16], 'mutantDark'), // forearm and fist
        box([1, 0, 1], [15, 10, 15], 'suitTorn'), // the torn sleeve stuck on the shoulder
      ],
    },
    arm_big_glow: {
      parent: 'arm_big', pivot: [0, 0, 0], scale: 1.4, glow: true,
      elements: [box([13.5, -4, 4], [16, 1, 9], 'glowGreen'), box([12, 1, 9], [15, 5, 13], 'glowGreen'), box([4, -11, 15.5], [9, -7, 17], 'glowGreen')],
    },
    arm_r: { // the normal right arm with a rusted blade
      parent: 'torso', pivot: [-17, 20, 2], scale: 1.1,
      elements: [
        box([4, -12, 4], [12, 6, 12], 'suit'), box([3, -16, 3], [13, -12, 13], 'boot'), // sleeve and glove
        box([7, -15, 12], [9, -13, 31], 'rust'), box([6, -16, 18], [10, -12, 32], 'rustDark'), // the blade forward from the fist
      ],
    },
    leg_l: { parent: null, pivot: [7, 16, 0], elements: [box([2, -6, 2], [14, 8, 14], 'suit'), box([1, -8, 1], [15, -4, 16], 'boot')] },
    leg_r: { parent: null, pivot: [-7, 16, 0], elements: [box([2, -6, 2], [14, 8, 14], 'suit'), box([1, -8, 1], [15, -4, 16], 'boot')] },
  },
  states: {
    idle: {
      id: 0, length: 36, loop: true,
      frames: [
        { at: 0, dur: 18, pose: idlePose },
        { at: 18, dur: 18, pose: { ...idlePose, torso: [18, 0, 0], arm_big: [-4, 0, 8] } },
      ],
    },
    walk: {
      id: 1, length: 24, loop: true,
      frames: [
        { at: 0, dur: 12, pose: { ...idlePose, torso: [16, 0, 4], leg_l: [-24, 0, 0], leg_r: [24, 0, 0], arm_big: [-36, 0, 12], arm_r: [-4, 0, -8] } },
        { at: 12, dur: 12, pose: { ...idlePose, torso: [16, 0, -4], leg_l: [24, 0, 0], leg_r: [-24, 0, 0], arm_big: [-14, 0, 12], arm_r: [-30, 0, -8] } },
      ],
    },
    attack: { // the big arm comes over the top and slams the ground
      id: 2, length: 24, loop: false,
      frames: [
        { at: 0, dur: 9, pose: { ...idlePose, torso: [-12, 0, -8], head: [-16, 0, 0], arm_big: [-170, 0, 16], arm_r: [-30, 0, -14] } },
        {
          at: 10, dur: 3, pose: { ...idlePose, torso: [34, 0, 4], head: [6, 0, 0], arm_big: [-40, 0, 6], arm_r: [-10, 0, -10] },
          cmds: ['playsound minecraft:entity.iron_golem.attack hostile @a ~ ~ ~ 1.8 0.5', 'playsound minecraft:block.anvil.land hostile @a ~ ~ ~ 0.8 0.6', 'particle minecraft:explosion ^1 ^0.2 ^2.5 0.4 0.1 0.4 0 3', 'particle minecraft:block{block_state:"minecraft:dirt"} ^1 ^0.2 ^2.5 1 0.1 1 0.1 50'],
        },
        { at: 17, dur: 7, pose: idlePose },
      ],
    },
    enrage: {
      id: 3, length: 40, loop: false,
      frames: [
        { at: 0, dur: 6, pose: { ...idlePose, torso: [-20, 0, 0], head: [-30, 0, 0], arm_big: [-150, 0, 40], arm_r: [-150, 0, -40] }, cmds: ['playsound minecraft:entity.ravager.roar hostile @a ~ ~ ~ 2 0.8', 'particle minecraft:dust{color:[0.4,1.0,0.3],scale:2} ~ ~3 ~ 1.2 1 1.2 0 50'] },
        { at: 10, dur: 2, pose: { ...idlePose, torso: [-20, 0, 7], head: [-30, 0, -8], arm_big: [-150, 0, 46], arm_r: [-150, 0, -34] } },
        { at: 12, dur: 2, pose: { ...idlePose, torso: [-20, 0, -7], head: [-30, 0, 8], arm_big: [-150, 0, 34], arm_r: [-150, 0, -46] } },
        { at: 14, dur: 2, pose: { ...idlePose, torso: [-20, 0, 7], head: [-30, 0, -8], arm_big: [-150, 0, 46], arm_r: [-150, 0, -34] } },
        { at: 16, dur: 2, pose: { ...idlePose, torso: [-20, 0, -7], head: [-30, 0, 8], arm_big: [-150, 0, 34], arm_r: [-150, 0, -46] } },
        { at: 30, dur: 10, pose: idlePose },
      ],
    },
    death: {
      id: 4, length: 50, loop: false,
      frames: [
        { at: 0, dur: 10, pose: { ...idlePose, torso: [30, 0, -14], arm_big: [-60, 0, 30], arm_r: [-40, 0, -30], leg_l: [12, 0, 0] }, cmds: ['playsound minecraft:entity.ravager.death hostile @a ~ ~ ~ 2 0.6'] },
        { at: 10, dur: 16, root: -10, pose: { ...idlePose, torso: [80, 0, -20], head: [30, 0, 0], arm_big: [-140, 0, 50], arm_r: [-150, 0, -50], leg_l: [70, 0, 0], leg_r: [70, 0, 0] }, cmds: ['particle minecraft:block{block_state:"minecraft:dirt"} ~ ~0.4 ~ 1.4 0.2 1.4 0.1 70'] },
        { at: 30, dur: 18, root: -60, pose: { ...idlePose, torso: [80, 0, -20], head: [30, 0, 0], arm_big: [-140, 0, 50], arm_r: [-150, 0, -50], leg_l: [70, 0, 0], leg_r: [70, 0, 0] } },
      ],
    },
  },
};
