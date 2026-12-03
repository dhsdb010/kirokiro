// Rotgut the Gravedigger: model and animation data for the generic boss rig (tools/build-rig.mjs).
// Units: model units, 16 = 1 block. Origin: the boss's feet, +y up, +z forward (the way the boss faces).
// Every part model is authored with its pivot at the model centre (8, 8, 8).
// A second boss (the Part 5 alien overseer) is another file like this one, with no new code.

const T = { skin: [0, 0], skinDark: [1, 0], cloth: [2, 0], clothDark: [3, 0], stone: [0, 1], stoneDark: [1, 1], wood: [2, 1], iron: [3, 1], eye: [0, 2], moss: [1, 2], dirt: [2, 2], bone: [3, 2] };

const box = (from, to, tile, faces) => ({ from, to, tile, faces });

export default {
  name: 'rotgut',
  scale: 1.15, // about 4 blocks tall
  // tiles of the 4 x 4 texture atlas (each tile 8 x 8 pixels): base colour and noise
  palette: {
    skin: [96, 122, 74], skinDark: [70, 92, 56], cloth: [74, 58, 44], clothDark: [52, 40, 31],
    stone: [128, 128, 132], stoneDark: [92, 92, 98], wood: [110, 78, 44], iron: [170, 172, 176],
    eye: [235, 40, 30], moss: [72, 110, 52], dirt: [90, 66, 46], bone: [214, 206, 180],
  },
  tiles: T,
  // part name -> { parent, pivot (in the parent's frame), elements }
  parts: {
    torso: {
      parent: null,
      pivot: [0, 24, 0],
      elements: [
        box([-1, 8, 3], [17, 30, 13], 'cloth'),
        box([1, 26, 2], [15, 31, 14], 'clothDark'), // shoulders
        box([3, 9, 13], [13, 12, 13.6], 'clothDark'), // belt
        // the gravestone on the back
        box([1, 14, -2], [15, 32, 3], 'stone'),
        box([3, 28, -2.6], [13, 32, -2], 'stoneDark'),
        box([7, 18, -2.4], [9, 26, -2], 'stoneDark'), // a carved cross
        box([5, 22, -2.4], [11, 24, -2], 'stoneDark'),
        box([1, 14, -2.4], [6, 16, -2], 'moss'),
      ],
    },
    head: {
      parent: 'torso',
      pivot: [0, 22, 0],
      elements: [
        box([2, 8, 2], [14, 20, 14], 'skin'),
        box([2, 18, 2], [14, 21, 14], 'skinDark'), // brow and scalp
        box([4, 13, 14], [7, 15, 14.4], 'eye'),
        box([9, 13, 14], [12, 15, 14.4], 'eye'),
        box([5, 9, 14], [11, 11, 14.6], 'bone'), // teeth
      ],
    },
    arm_l: {
      parent: 'torso',
      pivot: [12, 19, 0],
      elements: [box([5, -12, 5], [11, 8, 11], 'skin'), box([4, 2, 4], [12, 8, 12], 'clothDark'), box([5, -14, 5], [11, -12, 11], 'skinDark')],
    },
    arm_r: {
      parent: 'torso',
      pivot: [-12, 19, 0],
      elements: [
        box([5, -12, 5], [11, 8, 11], 'skin'),
        box([4, 2, 4], [12, 8, 12], 'clothDark'),
        box([5, -14, 5], [11, -12, 11], 'skinDark'),
        // the shovel, held forward from the hand
        box([7, -13, 9], [9, -11, 30], 'wood'),
        box([4, -15, 26], [12, -9, 32], 'iron'),
      ],
    },
    leg_l: { parent: null, pivot: [5, 24, 0], elements: [box([5, -16, 5], [11, 8, 11], 'clothDark'), box([4, -16, 4], [12, -12, 13], 'dirt')] },
    leg_r: { parent: null, pivot: [-5, 24, 0], elements: [box([5, -16, 5], [11, 8, 11], 'clothDark'), box([4, -16, 4], [12, -12, 13], 'dirt')] },
  },
  // states: loop (repeats) or once. Frames: at tick `at`, move to `pose` over `dur` ticks. Pose: part -> [x, y, z] degrees.
  // `root` is a vertical offset of the whole rig, in model units. `cmds` run once at that frame.
  states: {
    idle: {
      id: 0, length: 40, loop: true,
      frames: [
        { at: 0, dur: 20, pose: { torso: [4, 0, 0], head: [-4, 0, 0], arm_l: [-6, 0, 6], arm_r: [-6, 0, -6] } },
        { at: 20, dur: 20, root: -0.6, pose: { torso: [8, 0, 0], head: [0, 0, 0], arm_l: [-10, 0, 4], arm_r: [-10, 0, -4] } },
      ],
    },
    walk: {
      id: 1, length: 20, loop: true,
      frames: [
        { at: 0, dur: 10, pose: { torso: [10, 0, 0], head: [-6, 0, 0], leg_l: [-28, 0, 0], leg_r: [28, 0, 0], arm_l: [24, 0, 6], arm_r: [-24, 0, -6] } },
        { at: 10, dur: 10, root: -0.8, pose: { torso: [10, 0, 0], head: [-6, 0, 0], leg_l: [28, 0, 0], leg_r: [-28, 0, 0], arm_l: [-24, 0, 6], arm_r: [24, 0, -6] } },
      ],
    },
    attack: {
      id: 2, length: 18, loop: false,
      frames: [
        { at: 0, dur: 6, pose: { torso: [-12, 0, 0], head: [-14, 0, 0], arm_r: [-165, 0, -8], arm_l: [-50, 0, 10] } },
        {
          at: 7, dur: 3, pose: { torso: [26, 0, 0], head: [12, 0, 0], arm_r: [-15, 0, -4], arm_l: [-20, 0, 8] },
          cmds: ['playsound minecraft:entity.zombie.attack_iron_door hostile @a ~ ~ ~ 1.4 0.6', 'particle minecraft:block{block_state:"minecraft:dirt"} ^ ^0.3 ^2.4 0.6 0.1 0.6 0.1 30'],
        },
        { at: 13, dur: 5, pose: { torso: [4, 0, 0], head: [-4, 0, 0], arm_l: [-6, 0, 6], arm_r: [-6, 0, -6] } },
      ],
    },
    enrage: {
      id: 3, length: 40, loop: false,
      frames: [
        { at: 0, dur: 6, pose: { torso: [-18, 0, 0], head: [-32, 0, 0], arm_l: [-170, 0, 30], arm_r: [-170, 0, -30] }, cmds: ['playsound minecraft:entity.ravager.roar hostile @a ~ ~ ~ 2 0.7', 'particle minecraft:angry_villager ~ ~4 ~ 0.6 0.4 0.6 0 12'] },
        { at: 10, dur: 2, pose: { torso: [-18, 0, 6], head: [-32, 0, -6], arm_l: [-170, 0, 36], arm_r: [-170, 0, -24] } },
        { at: 12, dur: 2, pose: { torso: [-18, 0, -6], head: [-32, 0, 6], arm_l: [-170, 0, 24], arm_r: [-170, 0, -36] } },
        { at: 14, dur: 2, pose: { torso: [-18, 0, 6], head: [-32, 0, -6], arm_l: [-170, 0, 36], arm_r: [-170, 0, -24] } },
        { at: 16, dur: 2, pose: { torso: [-18, 0, -6], head: [-32, 0, 6], arm_l: [-170, 0, 24], arm_r: [-170, 0, -36] } },
        { at: 18, dur: 6, pose: { torso: [-14, 0, 0], head: [-24, 0, 0], arm_l: [-150, 0, 24], arm_r: [-150, 0, -24] } },
        { at: 32, dur: 8, pose: { torso: [4, 0, 0], head: [-4, 0, 0], arm_l: [-6, 0, 6], arm_r: [-6, 0, -6] } },
      ],
    },
    death: {
      id: 4, length: 46, loop: false,
      frames: [
        { at: 0, dur: 10, pose: { torso: [30, 0, 8], head: [40, 0, 0], arm_l: [-80, 0, 20], arm_r: [-80, 0, -20], leg_l: [10, 0, 0], leg_r: [6, 0, 0] }, cmds: ['playsound minecraft:entity.zombie.death hostile @a ~ ~ ~ 2 0.5'] },
        { at: 10, dur: 16, root: -14, pose: { torso: [86, 0, 10], head: [20, 0, 0], arm_l: [-170, 0, 40], arm_r: [-170, 0, -40], leg_l: [70, 0, 0], leg_r: [70, 0, 0] }, cmds: ['particle minecraft:block{block_state:"minecraft:dirt"} ~ ~0.4 ~ 1.2 0.2 1.2 0.1 60'] },
        { at: 28, dur: 16, root: -60, pose: { torso: [86, 0, 10], head: [20, 0, 0], arm_l: [-170, 0, 40], arm_r: [-170, 0, -40], leg_l: [70, 0, 0], leg_r: [70, 0, 0] } },
      ],
    },
  },
};
