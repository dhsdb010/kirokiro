// THE HEX WITCH: a skull-faced witch in a violet patterned robe, a long boxy skirt instead of legs, a wide-brimmed
// pointed hat with a pale feather, and a hooked nose. Reference: the user's witch picture.
// Worn by boss 2, the Pale Matron (one of its two looks; boss10/kind_2 picks one per spawn). It floats and flies.
const box = (from, to, tile) => ({ from, to, tile });
const arm = [box([4, -12, 4], [12, 6, 12], 'skin'), box([2, 0, 2], [14, 8, 14], 'robe'), box([3, -2, 3], [13, 0, 13], 'trim')];
const rest = { skirt: [0, 0, 0], torso: [4, 0, 0], head: [-6, 0, 0], hat: [-4, 0, 4], arm_r: [-30, 0, 10], arm_l: [-16, 0, -6] };
export default {
  name: 'hex_witch', shape: 'floater', signature: 'hat',
  title: 'THE HEX WITCH', use: 'boss 2 (the Pale Matron), second look: splits into decoys, flies', scale: 1.4,
  combat: { reach: 6, hitAt: 9, forward: 2.5, radius: 4, damage: 7, ambient: ['minecraft:entity.witch.ambient', 0.7], hurt: ['minecraft:entity.witch.hurt', 0.7], bossbar: false, nameY: 5.6 },
  palette: { robe: [92, 74, 170], robeDark: [36, 28, 64], trim: [150, 140, 236], skin: [222, 222, 228], skull: [236, 236, 240], hat: [28, 24, 40], band: [110, 80, 200], feather: [190, 190, 255], nose: [120, 70, 60], eye: [190, 120, 255] },
  tiles: { robe: [0, 0], robeDark: [1, 0], trim: [2, 0], skin: [3, 0], skull: [0, 1], hat: [1, 1], band: [2, 1], feather: [3, 1], nose: [0, 2], eye: [1, 2] },
  parts: {
    skirt: { parent: null, pivot: [0, 17, 0], elements: [box([-2, -8, -2], [18, 8, 18], 'robeDark'), box([-1, -6, -2.4], [17, 6, 18.4], 'robe'), box([-2, -9, -2], [18, -7, 18], 'skin')] },
    torso: { parent: 'skirt', pivot: [0, 10, 0], elements: [box([0, -4, 2], [16, 8, 14], 'robe'), box([-2, 4, 1], [18, 8, 15], 'robeDark'), box([5, -4, 13.6], [11, 6, 14.4], 'trim')] },
    head: { parent: 'torso', pivot: [0, 13, 1], elements: [box([3, 0, 3], [13, 10, 13], 'skull'), box([3, 4, 12.6], [13, 5, 13.2], 'robeDark'), box([6, 1, 13], [10, 4, 16], 'nose')] },
    core: { parent: 'head', pivot: [0, 0, 0], glow: true, elements: [box([4, 6, 13], [6, 7.5, 13.4], 'eye'), box([10, 6, 13], [12, 7.5, 13.4], 'eye')] },
    hat: { parent: 'head', pivot: [0, 11, 0], scale: 1.3, elements: [
      box([-5, -1, -5], [21, 1, 21], 'hat'), box([2, 1, 2], [14, 7, 14], 'hat'), box([1.6, 1, 1.6], [14.4, 3, 14.4], 'band'),
      box([4, 7, 5], [12, 12, 13], 'hat'), box([6, 12, 8], [10, 16, 12], 'hat'), box([-3, 1, 10], [4, 5, 14], 'feather')] },
    arm_r: { parent: 'torso', pivot: [11, 4, 1], elements: arm },
    arm_l: { parent: 'torso', pivot: [-11, 4, 1], elements: arm },
  },
  states: {
    idle: { id: 0, length: 40, loop: true, frames: [{ at: 0, dur: 20, pose: rest }, { at: 20, dur: 20, root: 1.2, pose: { ...rest, torso: [2, 0, 0], arm_r: [-50, 0, 14], hat: [-2, 0, -2] } }] },
    walk: { id: 1, length: 24, loop: true, frames: [
      { at: 0, dur: 12, pose: { ...rest, skirt: [10, 0, 0], arm_r: [-60, 0, 10], arm_l: [-40, 0, -6] } },
      { at: 12, dur: 12, root: 1, pose: { ...rest, skirt: [10, 0, 0], arm_r: [-50, 0, 10], arm_l: [-30, 0, -6], hat: [-8, 0, 2] } }] },
    attack: { id: 2, length: 22, loop: false, frames: [
      { at: 0, dur: 8, pose: { ...rest, torso: [-8, 0, 0], arm_r: [-170, 0, 20], arm_l: [-170, 0, -20] } },
      { at: 9, dur: 3, pose: { ...rest, torso: [18, 0, 0], arm_r: [-80, 0, 4], arm_l: [-80, 0, -4] }, cmds: ['playsound minecraft:entity.evoker.cast_spell hostile @a ~ ~ ~ 1.6 1.2', 'particle minecraft:witch ^ ^1 ^2.5 0.8 0.6 0.8 0 40'] },
      { at: 15, dur: 7, pose: rest }] },
    enrage: { id: 3, length: 40, loop: false, frames: [
      { at: 0, dur: 6, root: 4, pose: { ...rest, torso: [-14, 0, 0], head: [-26, 0, 0], arm_r: [-160, 0, 40], arm_l: [-160, 0, -40], hat: [-14, 0, 0] }, cmds: ['playsound minecraft:entity.witch.celebrate hostile @a ~ ~ ~ 2 0.7', 'particle minecraft:witch ~ ~3 ~ 1.5 1 1.5 0 80'] },
      { at: 10, dur: 4, root: 4, pose: { ...rest, torso: [-14, 0, 8], head: [-26, 0, -8], arm_r: [-160, 0, 46], arm_l: [-160, 0, -34] } },
      { at: 30, dur: 10, pose: rest }] },
    death: { id: 4, length: 50, loop: false, frames: [
      { at: 0, dur: 12, root: 4, pose: { ...rest, torso: [-24, 0, 0], head: [-40, 0, 0], arm_r: [-160, 0, 50], arm_l: [-160, 0, -50], hat: [-30, 0, 20] }, cmds: ['playsound minecraft:entity.witch.death hostile @a ~ ~ ~ 2 0.7'] },
      { at: 12, dur: 20, root: -10, pose: { ...rest, skirt: [0, 0, 70], hat: [60, 0, 40] }, cmds: ['particle minecraft:witch ~ ~1 ~ 1.5 0.5 1.5 0 100'] },
      { at: 34, dur: 14, root: -50, pose: { ...rest, skirt: [0, 0, 80], hat: [60, 0, 40] } }] },
  },
};
