// THE LICH LORD: a tall skull-faced caster in a black robe with gold trim, a horned black cowl, red eyes, a long
// split cape, and two hovering blood-red cubes for hands. Reference: the user's dark caster picture.
// Worn by boss 9, the Hollow Knight (one of its two looks; boss10/kind_9 picks one per spawn). It floats and flies.
const box = (from, to, tile) => ({ from, to, tile });
const sleeve = [box([4, -10, 4], [12, 8, 12], 'robe'), box([3.6, -10, 3.6], [5, 8, 12.4], 'gold'), box([3, -12, 3], [13, -8, 13], 'robeDark')];
const cube = [box([1, 1, 1], [15, 15, 15], 'blood'), box([5, 5, 0.6], [11, 11, 15.4], 'bloodDark')];
const rest = { robe: [0, 0, 0], torso: [2, 0, 0], head: [-4, 0, 0], arm_r: [-40, 0, 46], arm_l: [-40, 0, -46], cape: [10, 0, 0] };
export default {
  name: 'lich_lord', shape: 'floater', signature: 'robe',
  title: 'THE LICH LORD', use: 'boss 9 (the Hollow Knight), second look: dashes, raises the dead, flies', scale: 1.5,
  combat: { reach: 6, hitAt: 9, forward: 2.5, radius: 4, damage: 10, ambient: ['minecraft:entity.wither_skeleton.ambient', 0.6], hurt: ['minecraft:entity.wither_skeleton.hurt', 0.6], bossbar: false, nameY: 5.4 },
  palette: { robe: [34, 32, 30], robeDark: [18, 16, 16], gold: [230, 196, 80], skull: [150, 150, 150], cowl: [24, 22, 24], blood: [214, 40, 40], bloodDark: [150, 20, 24], eye: [255, 40, 30] },
  tiles: { robe: [0, 0], robeDark: [1, 0], gold: [2, 0], skull: [3, 0], cowl: [0, 1], blood: [1, 1], bloodDark: [2, 1], eye: [3, 1] },
  parts: {
    robe: { parent: null, pivot: [0, 12, 0], elements: [box([-4, -4, -2], [20, 20, 18], 'robe'), box([-4.4, -4, 15], [20.4, -1, 18.4], 'gold'), box([6, -4, 17.6], [10, 20, 18.6], 'gold'), box([-4.6, -4, 15], [-3, 20, 18.6], 'gold'), box([19, -4, 15], [20.6, 20, 18.6], 'gold')] },
    torso: { parent: 'robe', pivot: [0, 18, 0], elements: [box([-2, -6, 0], [18, 8, 16], 'robe'), box([2, -2, 15.6], [14, 6, 16.4], 'gold'), box([-4, 4, -1], [20, 9, 17], 'robeDark')] },
    head: { parent: 'torso', pivot: [0, 13, 2], elements: [box([3, 0, 3], [13, 10, 13], 'skull'), box([2, 2, 2], [14, 12, 6], 'cowl'), box([2, 9, 2], [14, 12, 14], 'cowl'), box([0, 8, 6], [3, 18, 9], 'cowl'), box([13, 8, 6], [16, 18, 9], 'cowl'), box([5, 1, 12.6], [11, 3, 13.2], 'robeDark')] },
    core: { parent: 'head', pivot: [0, 0, 0], glow: true, elements: [box([4, 5, 13], [6.5, 7, 13.4], 'eye'), box([9.5, 5, 13], [12, 7, 13.4], 'eye')] },
    arm_r: { parent: 'torso', pivot: [15, 4, 2], elements: sleeve },
    arm_l: { parent: 'torso', pivot: [-15, 4, 2], elements: sleeve },
    hand_r: { parent: 'arm_r', pivot: [0, -20, 0], scale: 1.1, elements: cube },
    hand_l: { parent: 'arm_l', pivot: [0, -20, 0], scale: 1.1, elements: cube },
    cape: { parent: 'torso', pivot: [0, -6, -10], elements: [box([-2, -12, 6], [7, 20, 8], 'robeDark'), box([9, -12, 6], [18, 20, 8], 'robeDark'), box([-2, -12, 8], [18, -10, 8.4], 'gold')] },
  },
  states: {
    idle: { id: 0, length: 40, loop: true, frames: [{ at: 0, dur: 20, pose: rest }, { at: 20, dur: 20, root: 1.5, pose: { ...rest, arm_r: [-56, 0, 52], arm_l: [-56, 0, -52], hand_r: [0, 45, 0], hand_l: [0, -45, 0], cape: [16, 0, 0] } }] },
    walk: { id: 1, length: 24, loop: true, frames: [
      { at: 0, dur: 12, pose: { ...rest, robe: [12, 0, 0], cape: [30, 0, 0], hand_r: [0, 45, 0] } },
      { at: 12, dur: 12, root: 1, pose: { ...rest, robe: [12, 0, 0], cape: [40, 0, 0], hand_l: [0, -45, 0] } }] },
    attack: { id: 2, length: 22, loop: false, frames: [
      { at: 0, dur: 8, pose: { ...rest, torso: [-10, 0, 0], arm_r: [-170, 0, 30], arm_l: [-170, 0, -30], hand_r: [45, 45, 0], hand_l: [45, -45, 0] } },
      { at: 9, dur: 3, pose: { ...rest, torso: [20, 0, 0], arm_r: [-80, 0, 6], arm_l: [-80, 0, -6] }, cmds: ['playsound minecraft:entity.wither.shoot hostile @a ~ ~ ~ 1.6 0.8', 'particle minecraft:dust{color:[0.85,0.1,0.1],scale:2} ^ ^1.5 ^2.5 0.8 0.6 0.8 0 40'] },
      { at: 15, dur: 7, pose: rest }] },
    enrage: { id: 3, length: 40, loop: false, frames: [
      { at: 0, dur: 6, root: 4, pose: { ...rest, torso: [-16, 0, 0], head: [-30, 0, 0], arm_r: [-170, 0, 50], arm_l: [-170, 0, -50], cape: [50, 0, 0] }, cmds: ['playsound minecraft:entity.wither.ambient hostile @a ~ ~ ~ 2 0.6', 'particle minecraft:soul_fire_flame ~ ~3 ~ 1.5 1 1.5 0.02 80'] },
      { at: 10, dur: 4, root: 4, pose: { ...rest, torso: [-16, 0, 0], head: [-30, 0, 0], arm_r: [-170, 0, 50], arm_l: [-170, 0, -50], hand_r: [90, 90, 0], hand_l: [90, -90, 0], cape: [50, 0, 0] } },
      { at: 30, dur: 10, pose: rest }] },
    death: { id: 4, length: 50, loop: false, frames: [
      { at: 0, dur: 12, root: 4, pose: { ...rest, torso: [-24, 0, 0], head: [-40, 0, 0], arm_r: [-160, 0, 60], arm_l: [-160, 0, -60] }, cmds: ['playsound minecraft:entity.wither.death hostile @a ~ ~ ~ 1.4 0.8'] },
      { at: 12, dur: 20, root: -12, pose: { ...rest, robe: [70, 0, 0], arm_r: [-20, 0, 60], arm_l: [-20, 0, -60] }, cmds: ['particle minecraft:soul ~ ~1 ~ 1.5 0.5 1.5 0.02 80'] },
      { at: 34, dur: 14, root: -60, pose: { ...rest, robe: [80, 0, 0] } }] },
  },
};
