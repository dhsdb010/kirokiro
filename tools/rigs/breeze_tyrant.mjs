// THE BREEZE TYRANT: boss 7: wind knockback. Made with the shared body of tools/rig-kit.mjs.
import { humanoid } from '../rig-kit.mjs';

export default humanoid({
  name: 'breeze_tyrant', title: 'THE BREEZE TYRANT', use: 'boss 7: wind knockback',
  head: 'fins', eyes: 2, main: 'hammer', off: 'plain', wings: 'gust', glowAt: 'chest',
  palette: {'wing': [170, 230, 255], 'body': [180, 200, 230], 'bodyDark': [110, 130, 180], 'accent': [140, 220, 255], 'plate': [220, 230, 245], 'plateDark': [80, 100, 150], 'metal': [200, 210, 230], 'eye': [90, 240, 255], 'bone': [230, 240, 250], 'glow': [150, 255, 255]},
  sounds: {'ambient': 'minecraft:entity.breeze.idle_ground', 'hurt': 'minecraft:entity.breeze.hurt', 'roar': 'minecraft:entity.breeze.charge', 'death': 'minecraft:entity.breeze.death', 'hit': 'minecraft:entity.breeze.wind_burst'},
  particle: 'minecraft:gust', hitParticle: 'minecraft:gust',
});
