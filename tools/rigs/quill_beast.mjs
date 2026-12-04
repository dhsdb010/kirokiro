// THE QUILLBACK: a huge armored armadillo-boar, its back a mane of layered spines that bristle when it rages, a
// banded snout, plated tail and stubby armored legs. Reference: the user's giant armadillo pictures.
// Worn by boss 5, Ironclad (one of its two looks; boss10/kind_5 picks one per spawn).
const box = (from, to, tile) => ({ from, to, tile });
const leg = [box([3, -2, 3], [13, 12, 13], 'skin'), box([2, -4, 1], [14, 0, 15], 'shell')];
const spines = (z0) => [box([-6, 0, z0], [22, 10, z0 + 4], 'quill'), box([-4, 8, z0 + 1], [20, 16, z0 + 4], 'quillLight'), box([0, 14, z0 + 2], [16, 20, z0 + 4], 'quill'), box([-8, -2, z0], [-4, 6, z0 + 4], 'quillLight'), box([20, -2, z0], [24, 6, z0 + 4], 'quillLight')];
const rest = { body: [0, 0, 0], head: [16, 0, 0], tail: [10, 0, 0], spines_f: [-10, 0, 0], spines_b: [-14, 0, 0] };
const bristle = { ...rest, spines_f: [-30, 0, 0], spines_b: [-34, 0, 0] };
export default {
  name: 'quill_beast', shape: 'beast', signature: 'spines_f',
  title: 'THE QUILLBACK', use: 'boss 5 (Ironclad), second look: armor stages and a ground slam', scale: 1.5,
  combat: { reach: 6, hitAt: 9, forward: 3, radius: 4.5, damage: 10, ambient: ['minecraft:entity.armadillo.ambient', 0.5], hurt: ['minecraft:entity.armadillo.hurt', 0.5], bossbar: false, nameY: 4.4 },
  palette: { skin: [222, 170, 160], shell: [170, 104, 96], shellDark: [110, 60, 60], quill: [206, 120, 110], quillLight: [236, 170, 156], eye: [30, 36, 60], glow: [255, 120, 90] },
  tiles: { skin: [0, 0], shell: [1, 0], shellDark: [2, 0], quill: [3, 0], quillLight: [0, 1], eye: [1, 1], glow: [2, 1] },
  parts: {
    body: { parent: null, pivot: [0, 18, 0], elements: [box([-4, -6, -14], [20, 10, 30], 'skin'), box([-5, 2, -15], [21, 12, 31], 'shell'), box([-5.4, 2, 6], [21.4, 4, 10], 'shellDark')] },
    spines_f: { parent: 'body', pivot: [0, 12, 8], scale: 1.1, elements: spines(-2) },
    spines_b: { parent: 'body', pivot: [0, 12, -8], scale: 1.1, elements: spines(4) },
    head: { parent: 'body', pivot: [0, 4, 26], elements: [box([1, -6, 0], [15, 6, 14], 'shell'), box([3, -8, 12], [13, -2, 22], 'skin'), box([3.6, -5, 14], [12.4, -4, 22.4], 'shellDark'), box([2, 4, 2], [6, 12, 6], 'quillLight'), box([10, 4, 2], [14, 12, 6], 'quillLight')] },
    core: { parent: 'head', pivot: [0, 0, 0], glow: true, elements: [box([0.6, 0, 9], [1, 2, 11], 'glow'), box([15, 0, 9], [15.4, 2, 11], 'glow')] },
    tail: { parent: 'body', pivot: [0, -2, -16], elements: [box([4, -6, -14], [12, 2, 4], 'shell'), box([2, -8, -16], [14, 4, -10], 'shellDark')] },
    leg_fl: { parent: 'body', pivot: [10, -6, 18], elements: leg },
    leg_fr: { parent: 'body', pivot: [-10, -6, 18], elements: leg },
    leg_bl: { parent: 'body', pivot: [10, -6, -8], elements: leg },
    leg_br: { parent: 'body', pivot: [-10, -6, -8], elements: leg },
  },
  states: {
    idle: { id: 0, length: 40, loop: true, frames: [{ at: 0, dur: 20, pose: rest }, { at: 20, dur: 20, root: 0.4, pose: { ...rest, head: [22, 0, 0], tail: [14, 10, 0] } }] },
    walk: { id: 1, length: 20, loop: true, frames: [
      { at: 0, dur: 10, pose: { ...rest, leg_fl: [-18, 0, 0], leg_br: [-18, 0, 0], leg_fr: [18, 0, 0], leg_bl: [18, 0, 0], tail: [10, 12, 0] } },
      { at: 10, dur: 10, pose: { ...rest, leg_fl: [18, 0, 0], leg_br: [18, 0, 0], leg_fr: [-18, 0, 0], leg_bl: [-18, 0, 0], tail: [10, -12, 0] } }] },
    attack: { id: 2, length: 22, loop: false, frames: [
      { at: 0, dur: 8, pose: { ...bristle, head: [-20, 0, 0], body: [-8, 0, 0] } },
      { at: 9, dur: 3, pose: { ...bristle, head: [36, 0, 0], body: [8, 0, 0] }, cmds: ['playsound minecraft:entity.armadillo.brush hostile @a ~ ~ ~ 1.8 0.5', 'playsound minecraft:entity.ravager.attack hostile @a ~ ~ ~ 1.4 0.8', 'particle minecraft:crit ^ ^0.6 ^3 0.8 0.3 0.8 0.2 30'] },
      { at: 15, dur: 7, pose: rest }] },
    enrage: { id: 3, length: 40, loop: false, frames: [
      { at: 0, dur: 6, pose: { ...bristle, head: [-20, 0, 0] }, cmds: ['playsound minecraft:entity.armadillo.roll hostile @a ~ ~ ~ 2 0.5', 'playsound minecraft:entity.ravager.roar hostile @a ~ ~ ~ 1.6 0.8', 'particle minecraft:crit ~ ~2.5 ~ 1.5 1 1.5 0.3 80'] },
      { at: 10, dur: 2, pose: { ...bristle, spines_f: [-24, 0, 6], spines_b: [-28, 0, -6] } },
      { at: 12, dur: 2, pose: { ...bristle, spines_f: [-24, 0, -6], spines_b: [-28, 0, 6] } },
      { at: 30, dur: 10, pose: rest }] },
    death: { id: 4, length: 50, loop: false, frames: [
      { at: 0, dur: 14, pose: { ...rest, body: [0, 0, 20], head: [40, 0, 0] }, cmds: ['playsound minecraft:entity.armadillo.death hostile @a ~ ~ ~ 2 0.5'] },
      { at: 14, dur: 30, root: -12, pose: { ...rest, body: [0, 0, 80], head: [40, 0, 0] }, cmds: ['particle minecraft:poof ~ ~1 ~ 1.5 0.5 1.5 0 60'] }] },
  },
};
