// SANDCALLER: boss 3: charges across the yard. Made with the shared body of tools/rig-kit.mjs.
import { humanoid } from '../rig-kit.mjs';

export default humanoid({
  name: 'sandcaller', title: 'SANDCALLER', use: 'boss 3: charges across the yard',
  head: 'helm', eyes: 2, main: 'blade', off: 'shield', glowAt: 'chest',
  palette: {'body': [200, 170, 110], 'bodyDark': [150, 110, 60], 'accent': [230, 190, 90], 'plate': [220, 200, 150], 'plateDark': [120, 90, 50], 'metal': [190, 160, 90], 'eye': [255, 220, 90], 'bone': [240, 230, 200], 'glow': [255, 210, 80]},
  sounds: {'ambient': 'minecraft:entity.husk.ambient', 'hurt': 'minecraft:entity.husk.hurt', 'roar': 'minecraft:entity.camel.dash', 'death': 'minecraft:entity.husk.death', 'hit': 'minecraft:item.trident.hit'},
  particle: 'minecraft:falling_dust{block_state:"minecraft:sand"}', hitParticle: 'minecraft:sweep_attack',
});
