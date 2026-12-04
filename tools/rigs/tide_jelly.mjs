// THE TIDE JELLY: a floating cube with a crying face and a skirt of tentacles, like a ghast of the deep.
// Reference: the user's ghast picture. Worn by boss 4, Tidebreaker (it floats over the arena).
const box = (from, to, tile) => ({ from, to, tile });
const t = (len) => [box([7, 16 - len, 7], [9, 16, 9], 'body')];
const rest = { body: [0, 0, 0], t1: [8, 0, 4], t2: [-6, 0, 2], t3: [10, 0, -4], t4: [-8, 0, -6], t5: [4, 0, 8], t6: [-4, 0, -8] };
const sway = { ...rest, t1: [-10, 0, 8], t2: [10, 0, -4], t3: [-8, 0, 6], t4: [12, 0, 4], t5: [-6, 0, -8], t6: [8, 0, 10] };
export default {
  name: 'tide_jelly', shape: 'floater', signature: 'body',
  title: 'THE TIDE JELLY', use: 'boss 4 (Tidebreaker): beam lanes and a pushback pulse', scale: 2.2,
  combat: { reach: 6, hitAt: 9, forward: 2.5, radius: 4, damage: 8, ambient: ['minecraft:entity.ghast.ambient', 0.6], hurt: ['minecraft:entity.ghast.hurt', 0.6], bossbar: false, nameY: 4.6 },
  palette: { body: [226, 236, 238], bodyDark: [170, 190, 196], crack: [150, 170, 180], glow: [70, 230, 255], mouth: [40, 60, 80] },
  tiles: { body: [0, 0], bodyDark: [1, 0], crack: [2, 0], glow: [3, 0], mouth: [0, 1] },
  parts: {
    body: { parent: null, pivot: [0, 26, 0], elements: [box([0, 0, 0], [16, 16, 16], 'body'), box([3, 12, 16], [9, 13, 16.3], 'crack'), box([10, 4, 16], [11, 10, 16.3], 'crack'), box([16, 6, 3], [16.3, 12, 4], 'crack'), box([0, 0, 0], [16, 1, 16], 'bodyDark')] },
    face: { parent: 'body', pivot: [0, 0, 0], glow: true, elements: [box([3, 8, 16.1], [6, 10, 16.5], 'glow'), box([10, 8, 16.1], [13, 10, 16.5], 'glow'), box([7, 3, 16.1], [9, 6, 16.5], 'glow')] },
    t1: { parent: 'body', pivot: [-5, -8, 5], elements: t(14) },
    t2: { parent: 'body', pivot: [0, -8, 5], elements: t(18) },
    t3: { parent: 'body', pivot: [5, -8, 5], elements: t(12) },
    t4: { parent: 'body', pivot: [-5, -8, -5], elements: t(16) },
    t5: { parent: 'body', pivot: [0, -8, -5], elements: t(13) },
    t6: { parent: 'body', pivot: [5, -8, -5], elements: t(17) },
  },
  states: {
    idle: { id: 0, length: 40, loop: true, frames: [{ at: 0, dur: 20, pose: rest }, { at: 20, dur: 20, root: 1.5, pose: sway }] },
    walk: { id: 1, length: 16, loop: true, frames: [{ at: 0, dur: 8, pose: { ...sway, body: [10, 0, 0] } }, { at: 8, dur: 8, pose: { ...rest, body: [10, 0, 0], t1: [30, 0, 0], t2: [30, 0, 0], t3: [30, 0, 0], t4: [30, 0, 0], t5: [30, 0, 0], t6: [30, 0, 0] } }] },
    attack: { id: 2, length: 22, loop: false, frames: [
      { at: 0, dur: 8, pose: { ...rest, body: [-14, 0, 0] } },
      { at: 9, dur: 3, pose: { ...rest, body: [16, 0, 0], t1: [-40, 0, 0], t2: [-40, 0, 0], t3: [-40, 0, 0] }, cmds: ['playsound minecraft:entity.ghast.shoot hostile @a ~ ~ ~ 1.6 0.6', 'particle minecraft:splash ^ ^1 ^2.5 1 0.6 1 0 80'] },
      { at: 15, dur: 7, pose: rest }] },
    enrage: { id: 3, length: 40, loop: false, frames: [
      { at: 0, dur: 6, pose: { ...rest, body: [-20, 0, 0], t1: [40, 0, 30], t2: [40, 0, 0], t3: [40, 0, -30], t4: [-40, 0, 30], t5: [-40, 0, 0], t6: [-40, 0, -30] }, cmds: ['playsound minecraft:entity.ghast.scream hostile @a ~ ~ ~ 2 0.6', 'particle minecraft:bubble_pop ~ ~3 ~ 1.5 1.5 1.5 0.05 120'] },
      { at: 30, dur: 10, pose: rest }] },
    death: { id: 4, length: 50, loop: false, frames: [
      { at: 0, dur: 14, pose: { ...rest, body: [0, 0, 20] }, cmds: ['playsound minecraft:entity.ghast.death hostile @a ~ ~ ~ 2 0.6'] },
      { at: 14, dur: 30, root: -20, pose: { ...rest, body: [0, 0, 80] }, cmds: ['particle minecraft:splash ~ ~1 ~ 1.5 1 1.5 0 200'] }] },
  },
};
