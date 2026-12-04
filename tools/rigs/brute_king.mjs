// THE BRUTE KING: boss 8: rages when his guard dies. Made with the shared body of tools/rig-kit.mjs.
import { humanoid } from '../rig-kit.mjs';

export default humanoid({
  name: 'brute_king', title: 'THE BRUTE KING', use: 'boss 8: rages when his guard dies',
  head: 'tusks', eyes: 2, main: 'hammer', off: 'chain', glowAt: 'head',
  palette: {'body': [200, 140, 110], 'bodyDark': [110, 70, 50], 'accent': [240, 200, 60], 'plate': [60, 50, 40], 'plateDark': [40, 30, 25], 'metal': [240, 200, 60], 'eye': [255, 60, 40], 'bone': [240, 230, 210], 'glow': [255, 210, 60]},
  sounds: {'ambient': 'minecraft:entity.piglin_brute.ambient', 'hurt': 'minecraft:entity.piglin_brute.hurt', 'roar': 'minecraft:entity.piglin_brute.angry', 'death': 'minecraft:entity.piglin_brute.death', 'hit': 'minecraft:entity.zoglin.attack'},
  particle: 'minecraft:angry_villager', hitParticle: 'minecraft:crit',
});
