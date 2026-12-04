// ROTGUT the Gravedigger, v2: the final boss of Part 1. Undead-king direction.
// Silhouette: heavy pauldrons are the widest point, the head sits low between them, arms reach the knees, legs short.
// Signature: a grave shovel 1.5x the body length. Back piece: a big broken tombstone. Focal point: one red eye and
// faint red cracks in the torso (full bright). The tattered apron is kept from v1.
// Units: model units (16 = 1 block before `scale`). Origin: the boss's feet, +y up, +z forward. Pivots in parent frame.

const box = (from, to, tile) => ({ from, to, tile });
const idlePose = { torso: [5, 0, 0], head: [-6, 0, 0], arm_l: [-6, 0, 8], arm_r: [-40, 0, -6], shovel: [-48, 0, 0] };

export default {
  name: 'rotgut',
  signature: 'shovel',
  title: 'ROTGUT THE GRAVEDIGGER',
  use: 'final boss of Part 1 (boss/final)',
  scale: 1.5,
  // Fight and sound. The shovel sweep reaches far: a wide arc in front. Rotgut's health bar is arena:boss (boss/final).
  combat: {
    reach: 6, hitAt: 9, forward: 3, radius: 4, damage: 6,
    ambient: ['minecraft:entity.warden.ambient', 0.7], hurt: ['minecraft:entity.zombie_villager.hurt', 0.5],
    bossbar: false, nameY: 5.6,
  },
  palette: {
    skin: [104, 118, 92], skinDark: [70, 82, 62], cloth: [58, 48, 52], clothDark: [38, 32, 36], apron: [122, 104, 78],
    metal: [92, 96, 108], metalDark: [56, 58, 68], stone: [124, 124, 128], stoneDark: [86, 86, 92], moss: [70, 104, 56],
    wood: [96, 66, 40], woodDark: [64, 44, 28], iron: [150, 152, 158], rust: [128, 70, 40], bone: [206, 198, 172],
    dirt: [80, 60, 44], glowRed: [255, 48, 36],
  },
  tiles: {
    skin: [0, 0], skinDark: [1, 0], cloth: [2, 0], clothDark: [3, 0], apron: [0, 1], metal: [1, 1], metalDark: [2, 1], stone: [3, 1],
    stoneDark: [0, 2], moss: [1, 2], wood: [2, 2], woodDark: [3, 2], iron: [0, 3], rust: [1, 3], bone: [2, 3], glowRed: [3, 3],
  },
  parts: {
    torso: {
      parent: null, pivot: [0, 18, 0],
      elements: [
        box([-2, 8, 1], [18, 20, 15], 'cloth'), // belly
        box([-6, 18, 0], [22, 32, 16], 'cloth'), // chest: 28 wide, twice the head
        box([-4, 29, 1], [20, 32, 15], 'clothDark'), // collar
        box([0, -6, 15], [7, 18, 16.5], 'apron'), // tattered apron, two strips with a gap
        box([9, -2, 15], [16, 18, 16.5], 'apron'),
        box([-3, 7, 0], [19, 10, 16.2], 'metalDark'), // belt
      ],
    },
    cracks: { // faint red cracks in the chest, full bright
      parent: 'torso', pivot: [0, 0, 0], glow: true,
      elements: [box([3, 20, 16], [4, 30, 16.4], 'glowRed'), box([4, 24, 16], [9, 25, 16.4], 'glowRed'), box([12, 21, 16], [13, 29, 16.4], 'glowRed'), box([9, 27, 16], [12, 28, 16.4], 'glowRed')],
    },
    stone: { // the big broken tombstone on the back
      parent: 'torso', pivot: [0, 8, -4],
      elements: [
        box([-6, 6, 4], [22, 30, 9], 'stone'),
        box([-6, 30, 4], [10, 32, 9], 'stone'), // the left half still stands taller: it is broken
        box([12, 26, 4], [22, 29, 9], 'stoneDark'),
        box([6, 12, 3.6], [10, 26, 4], 'stoneDark'), box([2, 20, 3.6], [14, 22, 4], 'stoneDark'), // carved cross
        box([-6, 6, 3.6], [4, 10, 4], 'moss'),
      ],
    },
    head: {
      parent: 'torso', pivot: [0, 20, 4],
      elements: [
        box([2, 6, 2], [14, 17, 14], 'skin'), // 12 wide
        box([2, 15, 2], [14, 18, 14], 'skinDark'), // brow
        box([3, 4, 9], [13, 7, 15], 'bone'), // jaw and teeth
        box([4, 11, 14], [7, 13, 14.2], 'clothDark'), // the empty socket
      ],
    },
    eye: { parent: 'head', pivot: [0, 0, 0], glow: true, elements: [box([9, 11, 14], [12, 13, 14.6], 'glowRed')] },
    arm_l: {
      parent: 'torso', pivot: [17, 20, 0], scale: 1.25,
      elements: [
        box([3, -12, 3], [13, 6, 13], 'skin'), box([2, -16, 2], [14, -12, 14], 'skinDark'), // thick, to the knees
        box([1, 1, 1], [15, 10, 15], 'metal'), box([3, 10, 3], [6, 14, 6], 'metalDark'), box([10, 10, 10], [13, 14, 13], 'metalDark'), // pauldron, spikes
      ],
    },
    arm_r: {
      parent: 'torso', pivot: [-17, 20, 0], scale: 1.25,
      elements: [box([3, -12, 3], [13, 6, 13], 'skin'), box([2, -16, 2], [14, -12, 14], 'skinDark'), box([1, 1, 1], [15, 10, 15], 'metal'), box([10, 10, 3], [13, 14, 6], 'metalDark')],
    },
    shovel: { // pivot at the grip (top of its model), the shaft runs 48 units down from the hand
      parent: 'arm_r', pivot: [0, -26, 0], origin: [8, 30, 8], scale: 1.4,
      elements: [
        box([7, -10, 7], [9, 32, 9], 'wood'), box([4, 28, 6], [12, 31, 10], 'woodDark'), // shaft and cross grip
        box([2, -16, 6], [14, -4, 9.5], 'iron'), box([2, -16, 6], [14, -14, 9.5], 'rust'), box([5, -5, 6.5], [11, -2, 9], 'rust'),
      ],
    },
    leg_l: { parent: null, pivot: [6, 18, 0], elements: [box([3, -8, 3], [13, 8, 13], 'clothDark'), box([2, -10, 2], [14, -6, 15], 'woodDark')] },
    leg_r: { parent: null, pivot: [-6, 18, 0], elements: [box([3, -8, 3], [13, 8, 13], 'clothDark'), box([2, -10, 2], [14, -6, 15], 'woodDark')] },
  },
  states: {
    idle: {
      id: 0, length: 40, loop: true,
      frames: [
        { at: 0, dur: 20, pose: idlePose },
        { at: 20, dur: 20, pose: { ...idlePose, torso: [9, 0, 0], head: [-2, 0, 0], arm_l: [-10, 0, 6] } },
      ],
    },
    walk: {
      id: 1, length: 24, loop: true,
      frames: [
        { at: 0, dur: 12, pose: { ...idlePose, torso: [10, 0, 2], leg_l: [-26, 0, 0], leg_r: [26, 0, 0], arm_l: [22, 0, 8], arm_r: [-46, 0, -6], shovel: [-44, 0, 0] } },
        { at: 12, dur: 12, pose: { ...idlePose, torso: [10, 0, -2], leg_l: [26, 0, 0], leg_r: [-26, 0, 0], arm_l: [-22, 0, 8], arm_r: [-42, 0, -6], shovel: [-48, 0, 0] } },
      ],
    },
    attack: {
      id: 2, length: 22, loop: false,
      frames: [
        { at: 0, dur: 8, pose: { ...idlePose, torso: [-14, 0, 0], head: [-14, 0, 0], arm_r: [-175, 0, -6], shovel: [10, 0, 0], arm_l: [-40, 0, 12] } },
        {
          at: 9, dur: 3, pose: { ...idlePose, torso: [28, 0, 0], head: [10, 0, 0], arm_r: [-80, 0, -4], shovel: [-10, 0, 0], arm_l: [-20, 0, 10] },
          cmds: ['playsound minecraft:entity.zombie.attack_iron_door hostile @a ~ ~ ~ 1.6 0.5', 'particle minecraft:block{block_state:"minecraft:dirt"} ^ ^0.3 ^4 0.8 0.1 0.8 0.1 40'],
        },
        { at: 15, dur: 7, pose: idlePose },
      ],
    },
    enrage: {
      id: 3, length: 40, loop: false,
      frames: [
        { at: 0, dur: 6, pose: { ...idlePose, torso: [-18, 0, 0], head: [-34, 0, 0], arm_l: [-165, 0, 28], arm_r: [-165, 0, -28], shovel: [0, 0, 0] }, cmds: ['playsound minecraft:entity.ravager.roar hostile @a ~ ~ ~ 2 0.6', 'particle minecraft:dust{color:[1.0,0.1,0.1],scale:2} ~ ~3 ~ 1 1 1 0 40'] },
        { at: 10, dur: 2, pose: { ...idlePose, torso: [-18, 0, 6], head: [-34, 0, -6], arm_l: [-165, 0, 34], arm_r: [-165, 0, -22], shovel: [0, 0, 0] } },
        { at: 12, dur: 2, pose: { ...idlePose, torso: [-18, 0, -6], head: [-34, 0, 6], arm_l: [-165, 0, 22], arm_r: [-165, 0, -34], shovel: [0, 0, 0] } },
        { at: 14, dur: 2, pose: { ...idlePose, torso: [-18, 0, 6], head: [-34, 0, -6], arm_l: [-165, 0, 34], arm_r: [-165, 0, -22], shovel: [0, 0, 0] } },
        { at: 16, dur: 2, pose: { ...idlePose, torso: [-18, 0, -6], head: [-34, 0, 6], arm_l: [-165, 0, 22], arm_r: [-165, 0, -34], shovel: [0, 0, 0] } },
        { at: 30, dur: 10, pose: idlePose },
      ],
    },
    death: {
      id: 4, length: 50, loop: false,
      frames: [
        { at: 0, dur: 10, pose: { ...idlePose, torso: [26, 0, 10], head: [36, 0, 0], arm_l: [-70, 0, 24], arm_r: [-90, 0, -24], leg_l: [10, 0, 0], leg_r: [6, 0, 0] }, cmds: ['playsound minecraft:entity.zombie.death hostile @a ~ ~ ~ 2 0.4'] },
        { at: 10, dur: 16, root: -14, pose: { ...idlePose, torso: [84, 0, 12], head: [20, 0, 0], arm_l: [-165, 0, 40], arm_r: [-165, 0, -40], shovel: [60, 0, 0], leg_l: [70, 0, 0], leg_r: [70, 0, 0] }, cmds: ['particle minecraft:block{block_state:"minecraft:dirt"} ~ ~0.4 ~ 1.4 0.2 1.4 0.1 70'] },
        { at: 30, dur: 18, root: -70, pose: { ...idlePose, torso: [84, 0, 12], head: [20, 0, 0], arm_l: [-165, 0, 40], arm_r: [-165, 0, -40], shovel: [60, 0, 0], leg_l: [70, 0, 0], leg_r: [70, 0, 0] } },
      ],
    },
  },
};
