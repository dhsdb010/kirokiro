// TIDEBREAKER: boss 4: beam lanes. Made with the shared body of tools/rig-kit.mjs.
import { humanoid } from '../rig-kit.mjs';

export default humanoid({
  name: 'tidebreaker', title: 'TIDEBREAKER', use: 'boss 4: beam lanes',
  head: 'fins', eyes: 1, main: 'trident', off: 'shield', glowAt: 'chest',
  palette: {'body': [70, 140, 130], 'bodyDark': [40, 90, 96], 'accent': [120, 220, 200], 'plate': [150, 170, 160], 'plateDark': [40, 60, 70], 'metal': [140, 200, 200], 'eye': [255, 200, 90], 'bone': [200, 230, 220], 'glow': [120, 255, 230]},
  sounds: {'ambient': 'minecraft:entity.elder_guardian.ambient', 'hurt': 'minecraft:entity.elder_guardian.hurt', 'roar': 'minecraft:entity.elder_guardian.curse', 'death': 'minecraft:entity.elder_guardian.death', 'hit': 'minecraft:item.trident.thunder'},
  particle: 'minecraft:bubble_pop', hitParticle: 'minecraft:splash',
});
