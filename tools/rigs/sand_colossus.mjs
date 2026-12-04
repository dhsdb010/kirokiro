// THE SAND COLOSSUS: a hunched sandstone golem with a toothed maw and one gold eye, long arms ending in heavy
// fists bound with gold cuffs, a gold belt and shackled ankles. Reference: the user's sandstone golem picture.
// Worn by boss 3, Sandcaller (one of its two looks; boss10/kind_3 picks one per spawn).
const box = (from, to, tile) => ({ from, to, tile });
const arm = [box([2, -14, 2], [14, 8, 14], 'stone'), box([0, -16, 0], [16, -8, 16], 'stoneDark'), box([-0.5, -9, -0.5], [16.5, -6, 16.5], 'gold'), box([7, -16, 15], [9, -12, 17], 'chain')];
const leg = (dx) => [box([3, -6, 3], [13, 8, 13], 'stone'), box([2, -8, 1], [14, -4, 15], 'stoneDark'), box([2, -3, 2], [14, 0, 14], 'gold'), box([dx, -2, 7.5], [dx + 6, -1, 8.5], 'chain')];
const rest = { torso: [10, 0, 0], head: [-8, 0, 0], arm_r: [-12, 0, 6], arm_l: [-8, 0, -6] };
export default {
  name: 'sand_colossus', shape: 'giant', signature: 'arm_r',
  title: 'THE SAND COLOSSUS', use: 'boss 3 (Sandcaller), second look: charges across the yard', scale: 1.5,
  combat: { reach: 6, hitAt: 9, forward: 2.5, radius: 4.5, damage: 9, ambient: ['minecraft:entity.iron_golem.step', 0.7], hurt: ['minecraft:block.sand.break', 0.6], bossbar: false, nameY: 5.4 },
  palette: { stone: [214, 196, 150], stoneDark: [170, 150, 106], gold: [236, 188, 52], chain: [200, 160, 50], bone: [240, 232, 206], mouth: [40, 30, 22], eye: [255, 214, 60] },
  tiles: { stone: [0, 0], stoneDark: [1, 0], gold: [2, 0], chain: [3, 0], bone: [0, 1], mouth: [1, 1], eye: [2, 1] },
  parts: {
    torso: { parent: null, pivot: [0, 20, 0], elements: [
      box([1, -6, 2], [15, 4, 14], 'stoneDark'), box([0, -2, 1], [16, 1, 15], 'gold'),
      box([-6, 4, -1], [22, 20, 15], 'stone'), box([-10, 12, -2], [0, 24, 14], 'stoneDark'), box([16, 12, -2], [26, 24, 14], 'stoneDark'),
      box([-4, 2, 14], [20, 5, 15.5], 'stoneDark')] },
    head: { parent: 'torso', pivot: [0, 14, 5], elements: [box([2, 0, 2], [14, 11, 14], 'stone'), box([1, 9, 1], [15, 13, 15], 'stoneDark'), box([3, 1, 13.5], [13, 5, 14.2], 'mouth'), box([3, 4, 13.6], [13, 5.5, 14.8], 'bone'), box([4, 0.5, 13.6], [12, 2, 14.8], 'bone')] },
    core: { parent: 'head', pivot: [0, 0, 0], glow: true, elements: [box([7, 7, 13.8], [9.5, 9.5, 14.5], 'eye')] },
    arm_r: { parent: 'torso', pivot: [19, 12, 2], scale: 1.25, elements: arm },
    arm_l: { parent: 'torso', pivot: [-19, 12, 2], elements: arm },
    leg_l: { parent: null, pivot: [6, 16, 0], elements: leg(-4) },
    leg_r: { parent: null, pivot: [-6, 16, 0], elements: leg(14) },
  },
  states: {
    idle: { id: 0, length: 40, loop: true, frames: [{ at: 0, dur: 20, pose: rest }, { at: 20, dur: 20, root: 0.6, pose: { ...rest, torso: [6, 0, 0], arm_r: [-16, 0, 8], arm_l: [-12, 0, -8] } }] },
    walk: { id: 1, length: 24, loop: true, frames: [
      { at: 0, dur: 12, pose: { ...rest, leg_l: [-16, 0, 0], leg_r: [16, 0, 0], arm_r: [-30, 0, 6], arm_l: [8, 0, -6], torso: [12, 0, 3] } },
      { at: 12, dur: 12, pose: { ...rest, leg_l: [16, 0, 0], leg_r: [-16, 0, 0], arm_r: [8, 0, 6], arm_l: [-30, 0, -6], torso: [12, 0, -3] } }] },
    attack: { id: 2, length: 22, loop: false, frames: [
      { at: 0, dur: 8, pose: { ...rest, torso: [-8, 0, 0], head: [-16, 0, 0], arm_r: [-165, 0, 8], arm_l: [-165, 0, -8] } },
      { at: 9, dur: 3, pose: { ...rest, torso: [26, 0, 0], arm_r: [-40, 0, 4], arm_l: [-40, 0, -4] }, cmds: ['playsound minecraft:entity.iron_golem.attack hostile @a ~ ~ ~ 1.8 0.6', 'particle minecraft:falling_dust{block_state:"minecraft:sandstone"} ^ ^0.5 ^3 1 0.3 1 0 40'] },
      { at: 15, dur: 7, pose: rest }] },
    enrage: { id: 3, length: 40, loop: false, frames: [
      { at: 0, dur: 6, pose: { ...rest, torso: [-14, 0, 0], head: [-30, 0, 0], arm_r: [-150, 0, 40], arm_l: [-150, 0, -40] }, cmds: ['playsound minecraft:entity.ravager.roar hostile @a ~ ~ ~ 2 0.6', 'particle minecraft:falling_dust{block_state:"minecraft:sand"} ~ ~3 ~ 1.5 1 1.5 0 80'] },
      { at: 10, dur: 2, pose: { ...rest, torso: [-14, 0, 6], head: [-30, 0, -6], arm_r: [-150, 0, 46], arm_l: [-150, 0, -34] } },
      { at: 12, dur: 2, pose: { ...rest, torso: [-14, 0, -6], head: [-30, 0, 6], arm_r: [-150, 0, 34], arm_l: [-150, 0, -46] } },
      { at: 30, dur: 10, pose: rest }] },
    death: { id: 4, length: 50, loop: false, frames: [
      { at: 0, dur: 12, pose: { ...rest, torso: [-20, 0, 10], head: [-30, 0, 0], arm_r: [-90, 0, 40], arm_l: [-90, 0, -40] }, cmds: ['playsound minecraft:entity.iron_golem.death hostile @a ~ ~ ~ 2 0.5'] },
      { at: 12, dur: 18, root: -10, pose: { ...rest, torso: [80, 0, 0], head: [20, 0, 0], arm_r: [-150, 0, 40], arm_l: [-150, 0, -40], leg_l: [70, 0, 0], leg_r: [70, 0, 0] }, cmds: ['particle minecraft:falling_dust{block_state:"minecraft:sandstone"} ~ ~1 ~ 1.5 0.5 1.5 0 100'] },
      { at: 32, dur: 16, root: -60, pose: { ...rest, torso: [80, 0, 0], head: [20, 0, 0], arm_r: [-150, 0, 40], arm_l: [-150, 0, -40], leg_l: [70, 0, 0], leg_r: [70, 0, 0] } }] },
  },
};
