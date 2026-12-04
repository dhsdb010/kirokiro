// THE BREACH BEAST: a heavy four-legged beast of dark stone, its legs armored pillars that rise above its back,
// a molten saddle-core, a horned head that rams. Reference: the user's armored ravager picture.
// Worn by boss 10, the Heart of the Breach (base mob: a ravager).
const box = (from, to, tile) => ({ from, to, tile });
const pillar = [box([3, -16, 3], [13, 22, 13], 'stone'), box([2, -10, 2], [14, -7, 14], 'band'), box([2, 6, 2], [14, 9, 14], 'band'), box([1, 22, 1], [15, 28, 15], 'band'), box([3, 28, 3], [13, 29, 13], 'cap')];
const rest = { body: [0, 0, 0], head: [10, 0, 0], leg_fl: [0, 0, 0], leg_fr: [0, 0, 0], leg_bl: [0, 0, 0], leg_br: [0, 0, 0] };
export default {
  name: 'breach_beast', shape: 'beast', signature: 'body',
  title: 'THE BREACH BEAST', use: 'boss 10 (the Heart of the Breach): three phases', scale: 1.5,
  combat: { reach: 6, hitAt: 9, forward: 3, radius: 4, damage: 9, ambient: ['minecraft:entity.ravager.ambient', 0.6], hurt: ['minecraft:entity.ravager.hurt', 0.6], bossbar: false, nameY: 4.6 },
  palette: { stone: [74, 68, 66], stoneDark: [48, 44, 44], band: [120, 156, 160], cap: [150, 186, 186], molten: [236, 110, 40], horn: [96, 104, 96], eye: [210, 230, 210] },
  tiles: { stone: [0, 0], stoneDark: [1, 0], band: [2, 0], cap: [3, 0], molten: [0, 1], horn: [1, 1], eye: [2, 1] },
  parts: {
    body: { parent: null, pivot: [0, 25, 0], elements: [box([-6, -6, -14], [22, 14, 30], 'stoneDark'), box([-7, 12, -10], [23, 15, 26], 'stone'), box([-6, -7, 4], [22, -5, 8], 'band')] },
    core: { parent: 'body', pivot: [0, 0, 0], glow: true, elements: [box([1, 14.5, 2], [15, 16, 14], 'molten')] },
    head: { parent: 'body', pivot: [0, 2, 22], elements: [box([0, -10, 0], [16, 8, 16], 'stone'), box([2, -12, 14], [6, -4, 18], 'stoneDark'), box([-6, 2, 4], [0, 5, 8], 'horn'), box([16, 2, 4], [22, 5, 8], 'horn'), box([2, -2, 15.6], [5, 0, 16.2], 'eye'), box([11, -2, 15.6], [14, 0, 16.2], 'eye'), box([0, -4, 15.5], [16, -3, 16.3], 'stoneDark')] },
    leg_fl: { parent: 'body', pivot: [12, -2, 16], elements: pillar },
    leg_fr: { parent: 'body', pivot: [-12, -2, 16], elements: pillar },
    leg_bl: { parent: 'body', pivot: [12, -2, -10], elements: pillar },
    leg_br: { parent: 'body', pivot: [-12, -2, -10], elements: pillar },
  },
  states: {
    idle: { id: 0, length: 40, loop: true, frames: [{ at: 0, dur: 20, pose: rest }, { at: 20, dur: 20, root: 0.4, pose: { ...rest, head: [16, 0, 0] } }] },
    walk: { id: 1, length: 20, loop: true, frames: [
      { at: 0, dur: 10, pose: { ...rest, leg_fl: [-20, 0, 0], leg_br: [-20, 0, 0], leg_fr: [20, 0, 0], leg_bl: [20, 0, 0] } },
      { at: 10, dur: 10, pose: { ...rest, leg_fl: [20, 0, 0], leg_br: [20, 0, 0], leg_fr: [-20, 0, 0], leg_bl: [-20, 0, 0] } }] },
    attack: { id: 2, length: 22, loop: false, frames: [
      { at: 0, dur: 8, pose: { ...rest, head: [-30, 0, 0], body: [-8, 0, 0] } },
      { at: 9, dur: 3, pose: { ...rest, head: [40, 0, 0], body: [8, 0, 0] }, cmds: ['playsound minecraft:entity.ravager.attack hostile @a ~ ~ ~ 1.8 0.6', 'particle minecraft:explosion ^ ^0.5 ^3 0.6 0.2 0.6 0 3'] },
      { at: 15, dur: 7, pose: rest }] },
    enrage: { id: 3, length: 40, loop: false, frames: [
      { at: 0, dur: 8, root: 6, pose: { ...rest, body: [-24, 0, 0], head: [-30, 0, 0], leg_fl: [-40, 0, 0], leg_fr: [-40, 0, 0] }, cmds: ['playsound minecraft:entity.ravager.roar hostile @a ~ ~ ~ 2 0.5', 'particle minecraft:lava ~ ~3 ~ 1.5 1 1.5 0 60'] },
      { at: 16, dur: 4, pose: { ...rest, head: [30, 0, 0] }, cmds: ['particle minecraft:explosion_emitter ~ ~ ~ 0 0 0 0 1'] },
      { at: 30, dur: 10, pose: rest }] },
    death: { id: 4, length: 50, loop: false, frames: [
      { at: 0, dur: 14, pose: { ...rest, body: [0, 0, 20], head: [40, 0, 0] }, cmds: ['playsound minecraft:entity.ravager.death hostile @a ~ ~ ~ 2 0.5'] },
      { at: 14, dur: 30, root: -14, pose: { ...rest, body: [0, 0, 80], head: [40, 0, 0] }, cmds: ['particle minecraft:lava ~ ~1 ~ 1.5 0.5 1.5 0 80'] }] },
  },
};
