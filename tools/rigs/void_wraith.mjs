// THE VOID WRAITH: a tall shadow of the void that floats, four long tentacle arms, a glowing grin.
// Reference: the user's ender wraith picture. Worn by boss 9, the Hollow Knight (it flies and teleports).
const box = (from, to, tile) => ({ from, to, tile });
// four tentacles, each a long thin arm from the body: origin at its root, so the arm reaches 2 blocks out
const tentacle = (side) => (side > 0
  ? [box([0, 6, 6], [30, 10, 10], 'body'), box([24, 5, 5.5], [32, 11, 10.5], 'bodyDark'), box([10, 7, 9.6], [12, 9, 10.2], 'speck'), box([20, 7, 5.8], [22, 9, 6.4], 'speck')]
  : [box([-14, 6, 6], [16, 10, 10], 'body'), box([-16, 5, 5.5], [-8, 11, 10.5], 'bodyDark'), box([4, 7, 9.6], [6, 9, 10.2], 'speck'), box([-6, 7, 5.8], [-4, 9, 6.4], 'speck')]);
const rest = { body: [6, 0, 0], head: [-8, 0, 0], arm_ul: [0, 0, 20], arm_ur: [0, 0, -20], arm_ll: [0, 0, -10], arm_lr: [0, 0, 10], tail: [10, 0, 0] };
const sway = { ...rest, arm_ul: [0, 10, 32], arm_ur: [0, -10, -32], arm_ll: [0, 12, -2], arm_lr: [0, -12, 2], tail: [24, 0, 6] };
export default {
  name: 'void_wraith', shape: 'floater', signature: 'arm_ul',
  title: 'THE VOID WRAITH', use: 'boss 9 (the Hollow Knight): it floats, wither aura, steps behind you', scale: 1.4,
  combat: { reach: 6, hitAt: 9, forward: 2.5, radius: 4, damage: 8, ambient: ['minecraft:entity.enderman.ambient', 0.5], hurt: ['minecraft:entity.enderman.hurt', 0.6], bossbar: false, nameY: 5.4 },
  palette: { body: [22, 14, 30], bodyDark: [12, 8, 18], speck: [190, 110, 220], glow: [255, 90, 255] },
  tiles: { body: [0, 0], bodyDark: [1, 0], speck: [2, 0], glow: [3, 0] },
  parts: {
    body: { parent: null, pivot: [0, 33, 0], elements: [box([1, -8, 2], [15, 24, 14], 'body'), box([3, 16, 1.6], [5, 18, 2.2], 'speck'), box([10, 2, 13.8], [12, 4, 14.4], 'speck'), box([12, 12, 1.6], [14, 14, 2.2], 'speck')] },
    head: { parent: 'body', pivot: [0, 24, 2], elements: [box([0, 0, 0], [16, 13, 16], 'bodyDark'), box([2, 10, 15.8], [4, 12, 16.4], 'speck'), box([12, 2, -0.4], [14, 4, 0.2], 'speck')] },
    eyes: { parent: 'head', pivot: [0, 0, 0], glow: true, elements: [box([2, 6, 16], [6, 8, 16.5], 'glow'), box([10, 6, 16], [14, 8, 16.5], 'glow'), box([4, 2, 16], [12, 3, 16.5], 'glow'), box([3, 3, 16], [4, 4, 16.5], 'glow'), box([12, 3, 16], [13, 4, 16.5], 'glow')] },
    arm_ul: { parent: 'body', pivot: [7, 16, 0], origin: [0, 8, 8], elements: tentacle(1) },
    arm_ur: { parent: 'body', pivot: [-7, 16, 0], origin: [16, 8, 8], elements: tentacle(-1) },
    arm_ll: { parent: 'body', pivot: [7, 6, 0], origin: [0, 8, 8], elements: tentacle(1) },
    arm_lr: { parent: 'body', pivot: [-7, 6, 0], origin: [16, 8, 8], elements: tentacle(-1) },
    tail: { parent: 'body', pivot: [0, -10, 0], elements: [box([5, -8, 5], [11, 8, 11], 'bodyDark'), box([6, -16, 6], [10, -8, 10], 'body')] },
  },
  states: {
    idle: { id: 0, length: 40, loop: true, frames: [{ at: 0, dur: 20, pose: rest }, { at: 20, dur: 20, root: 1.2, pose: sway }] },
    walk: { id: 1, length: 20, loop: true, frames: [{ at: 0, dur: 10, pose: { ...rest, body: [18, 0, 0], arm_ul: [0, 40, 10], arm_ur: [0, -40, -10], arm_ll: [0, 50, -6], arm_lr: [0, -50, 6], tail: [40, 0, 0] } }, { at: 10, dur: 10, pose: { ...sway, body: [18, 0, 0], arm_ul: [0, 30, 26], arm_ur: [0, -30, -26], tail: [30, 0, -8] } }] },
    attack: { id: 2, length: 22, loop: false, frames: [
      { at: 0, dur: 8, pose: { ...rest, body: [-10, 0, 0], arm_ul: [0, 60, 50], arm_ur: [0, -60, -50], arm_ll: [0, 60, 20], arm_lr: [0, -60, -20] } },
      { at: 9, dur: 3, pose: { ...rest, body: [20, 0, 0], arm_ul: [0, -70, 0], arm_ur: [0, 70, 0], arm_ll: [0, -60, -10], arm_lr: [0, 60, 10] }, cmds: ['playsound minecraft:entity.enderman.scream hostile @a ~ ~ ~ 1.6 0.6', 'particle minecraft:portal ^ ^1 ^2.5 1 0.6 1 0.5 60'] },
      { at: 15, dur: 7, pose: rest }] },
    enrage: { id: 3, length: 40, loop: false, frames: [
      { at: 0, dur: 6, pose: { ...rest, head: [-30, 0, 0], arm_ul: [0, 0, 70], arm_ur: [0, 0, -70], arm_ll: [0, 0, 40], arm_lr: [0, 0, -40] }, cmds: ['playsound minecraft:entity.enderman.stare hostile @a ~ ~ ~ 2 0.5', 'particle minecraft:reverse_portal ~ ~3 ~ 1.5 1.5 1.5 0.05 120'] },
      { at: 30, dur: 10, pose: rest }] },
    death: { id: 4, length: 50, loop: false, frames: [
      { at: 0, dur: 14, pose: { ...rest, head: [-40, 0, 0], arm_ul: [0, 0, 80], arm_ur: [0, 0, -80], arm_ll: [0, 0, 60], arm_lr: [0, 0, -60] }, cmds: ['playsound minecraft:entity.enderman.death hostile @a ~ ~ ~ 2 0.5'] },
      { at: 14, dur: 30, root: -40, pose: { ...rest, body: [70, 0, 0] }, cmds: ['particle minecraft:portal ~ ~1 ~ 1 1.5 1 1 160'] }] },
  },
};
