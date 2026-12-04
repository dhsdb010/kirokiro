// IRONCLAD: boss 5: armor phases. Made with the shared body of tools/rig-kit.mjs.
import { humanoid } from '../rig-kit.mjs';

export default humanoid({
  name: 'ironclad', title: 'IRONCLAD', use: 'boss 5: armor phases',
  head: 'helm', eyes: 1, main: 'gauntlet', off: 'shield', glowAt: 'back',
  palette: {'body': [150, 150, 156], 'bodyDark': [100, 100, 108], 'accent': [200, 90, 60], 'plate': [200, 200, 206], 'plateDark': [70, 70, 78], 'metal': [220, 220, 226], 'eye': [255, 90, 60], 'bone': [180, 180, 186], 'glow': [255, 120, 60]},
  sounds: {'ambient': 'minecraft:entity.iron_golem.step', 'hurt': 'minecraft:entity.iron_golem.hurt', 'roar': 'minecraft:block.anvil.land', 'death': 'minecraft:entity.iron_golem.death', 'hit': 'minecraft:entity.iron_golem.attack'},
  particle: 'minecraft:wax_on', hitParticle: 'minecraft:crit',
});
