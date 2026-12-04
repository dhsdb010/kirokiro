// THE NINE-TAIL: a white spirit fox-wolf with red markings, red paws, tall ears, glowing red eye marks and a huge
// fan of nine red-tipped tails that spread wide when it rages. Reference: the user's nine-tailed fox picture.
// Worn by boss 8, the Brute King (one of its two looks; boss10/kind_8 picks one per spawn).
const box = (from, to, tile) => ({ from, to, tile });
const leg = [box([4, -6, 4], [12, 14, 12], 'fur'), box([3.6, -6, 3.6], [12.4, 2, 12.4], 'red')];
// three tails per part: a white tail with a red band and tip
const tails = (spread) => [-1, 0, 1].map((k) => k * spread).flatMap((x) => [box([5 + x, 0, 4], [11 + x, 22, 10], 'fur'), box([4.6 + x, 8, 3.6], [11.4 + x, 11, 10.4], 'red'), box([5 + x, 22, 4], [11 + x, 28, 10], 'red')]);
const rest = { body: [0, 0, 0], head: [6, 0, 0], tail_c: [-30, 0, 0], tail_l: [-30, 0, 30], tail_r: [-30, 0, -30] };
const fan = { ...rest, tail_c: [-14, 0, 0], tail_l: [-14, 0, 55], tail_r: [-14, 0, -55] };
export default {
  name: 'nine_tail', shape: 'beast', signature: 'tail_c',
  title: 'THE NINE-TAIL', use: 'boss 8 (the Brute King), second look: leaps and calls its guard', scale: 1.5,
  combat: { reach: 6, hitAt: 9, forward: 3, radius: 4, damage: 10, ambient: ['minecraft:entity.wolf.growl', 0.7], hurt: ['minecraft:entity.wolf.hurt', 0.6], bossbar: false, nameY: 4.6 },
  palette: { fur: [236, 236, 236], furDark: [196, 196, 200], red: [196, 40, 40], nose: [30, 30, 30], eye: [255, 60, 50] },
  tiles: { fur: [0, 0], furDark: [1, 0], red: [2, 0], nose: [3, 0], eye: [0, 1] },
  parts: {
    body: { parent: null, pivot: [0, 20, 0], elements: [box([0, -6, -12], [16, 8, 22], 'fur'), box([-1, -2, 10], [17, 10, 22], 'furDark'), box([4, 8, -6], [12, 9, 6], 'red'), box([-0.4, 0, 0], [0.2, 6, 4], 'red'), box([15.8, 0, 0], [16.4, 6, 4], 'red')] },
    head: { parent: 'body', pivot: [0, 6, 22], elements: [box([2, -4, 0], [14, 8, 10], 'fur'), box([4, -4, 9], [12, 2, 18], 'fur'), box([6, 0, 17.6], [10, 2, 18.6], 'nose'), box([4, -5, 9], [12, -3, 17], 'red'), box([2, 8, 2], [6, 14, 5], 'fur'), box([10, 8, 2], [14, 14, 5], 'fur'), box([3, 8, 2.6], [5, 12, 5.4], 'red'), box([11, 8, 2.6], [13, 12, 5.4], 'red')] },
    core: { parent: 'head', pivot: [0, 0, 0], glow: true, elements: [box([3, 4, 9.6], [6, 5.5, 10.2], 'eye'), box([10, 4, 9.6], [13, 5.5, 10.2], 'eye')] },
    tail_c: { parent: 'body', pivot: [0, 4, -12], scale: 1.2, elements: tails(6) },
    tail_l: { parent: 'body', pivot: [3, 4, -12], scale: 1.1, elements: tails(6) },
    tail_r: { parent: 'body', pivot: [-3, 4, -12], scale: 1.1, elements: tails(6) },
    leg_fl: { parent: 'body', pivot: [5, -6, 16], elements: leg },
    leg_fr: { parent: 'body', pivot: [-5, -6, 16], elements: leg },
    leg_bl: { parent: 'body', pivot: [5, -6, -8], elements: leg },
    leg_br: { parent: 'body', pivot: [-5, -6, -8], elements: leg },
  },
  states: {
    idle: { id: 0, length: 40, loop: true, frames: [{ at: 0, dur: 20, pose: rest }, { at: 20, dur: 20, root: 0.5, pose: { ...rest, head: [0, 10, 0], tail_c: [-34, 8, 0], tail_l: [-34, 8, 36], tail_r: [-34, 8, -36] } }] },
    walk: { id: 1, length: 16, loop: true, frames: [
      { at: 0, dur: 8, pose: { ...rest, leg_fl: [-20, 0, 0], leg_br: [-20, 0, 0], leg_fr: [20, 0, 0], leg_bl: [20, 0, 0], tail_c: [-24, 10, 0] } },
      { at: 8, dur: 8, pose: { ...rest, leg_fl: [20, 0, 0], leg_br: [20, 0, 0], leg_fr: [-20, 0, 0], leg_bl: [-20, 0, 0], tail_c: [-24, -10, 0] } }] },
    attack: { id: 2, length: 22, loop: false, frames: [
      { at: 0, dur: 8, root: 2, pose: { ...rest, body: [-14, 0, 0], head: [-20, 0, 0], leg_fl: [-50, 0, 0], leg_fr: [-50, 0, 0] } },
      { at: 9, dur: 3, pose: { ...rest, body: [10, 0, 0], head: [30, 0, 0], leg_fl: [-30, 0, 0], leg_fr: [-30, 0, 0] }, cmds: ['playsound minecraft:entity.wolf.big_growl hostile @a ~ ~ ~ 1.8 0.7', 'playsound minecraft:entity.player.attack.sweep hostile @a ~ ~ ~ 1.4 0.7', 'particle minecraft:flame ^ ^0.8 ^3 0.8 0.3 0.8 0.02 30'] },
      { at: 15, dur: 7, pose: rest }] },
    enrage: { id: 3, length: 40, loop: false, frames: [
      { at: 0, dur: 6, pose: { ...fan, head: [-30, 0, 0] }, cmds: ['playsound minecraft:entity.wolf.howl hostile @a ~ ~ ~ 2 0.7', 'particle minecraft:flame ~ ~2.5 ~ 1.5 1 1.5 0.03 80'] },
      { at: 10, dur: 4, pose: { ...fan, head: [-30, 0, 0], tail_l: [-14, 0, 65], tail_r: [-14, 0, -65] } },
      { at: 30, dur: 10, pose: rest }] },
    death: { id: 4, length: 50, loop: false, frames: [
      { at: 0, dur: 14, pose: { ...rest, body: [0, 0, 20], head: [30, 0, 0] }, cmds: ['playsound minecraft:entity.wolf.death hostile @a ~ ~ ~ 2 0.6'] },
      { at: 14, dur: 30, root: -12, pose: { ...rest, body: [0, 0, 80], head: [30, 0, 0], tail_c: [0, 0, 0], tail_l: [0, 0, 20], tail_r: [0, 0, -20] }, cmds: ['particle minecraft:flame ~ ~1 ~ 1.5 0.5 1.5 0.02 60'] }] },
  },
};
