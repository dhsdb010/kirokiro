// THE EMBER CHOIR: boss 6: fire rain. Made with the shared body of tools/rig-kit.mjs.
import { humanoid } from '../rig-kit.mjs';

export default humanoid({
  name: 'ember_choir', title: 'THE EMBER CHOIR', use: 'boss 6: fire rain',
  head: 'crown', eyes: 4, main: 'staff', off: 'plain', wings: 'fire', glowAt: 'chest',
  palette: {'wing': [255, 140, 30], 'body': [200, 90, 30], 'bodyDark': [120, 40, 20], 'accent': [255, 180, 40], 'plate': [90, 50, 30], 'plateDark': [50, 30, 20], 'metal': [230, 170, 60], 'eye': [255, 240, 120], 'bone': [240, 200, 120], 'glow': [255, 200, 60]},
  sounds: {'ambient': 'minecraft:entity.blaze.ambient', 'hurt': 'minecraft:entity.blaze.hurt', 'roar': 'minecraft:entity.blaze.shoot', 'death': 'minecraft:entity.blaze.death', 'hit': 'minecraft:item.firecharge.use'},
  particle: 'minecraft:flame', hitParticle: 'minecraft:flame',
});
