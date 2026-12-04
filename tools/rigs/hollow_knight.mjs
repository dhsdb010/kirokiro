// THE HOLLOW KNIGHT: boss 9: wither aura. Made with the shared body of tools/rig-kit.mjs.
import { humanoid } from '../rig-kit.mjs';

export default humanoid({
  name: 'hollow_knight', title: 'THE HOLLOW KNIGHT', use: 'boss 9: wither aura',
  head: 'horns', eyes: 2, main: 'blade', off: 'shield', glowAt: 'chest',
  palette: {'body': [40, 40, 46], 'bodyDark': [24, 24, 28], 'accent': [90, 90, 100], 'plate': [60, 60, 66], 'plateDark': [20, 20, 24], 'metal': [110, 110, 120], 'eye': [240, 240, 255], 'bone': [200, 200, 210], 'glow': [200, 200, 255]},
  sounds: {'ambient': 'minecraft:entity.wither_skeleton.ambient', 'hurt': 'minecraft:entity.wither_skeleton.hurt', 'roar': 'minecraft:entity.wither.ambient', 'death': 'minecraft:entity.wither_skeleton.death', 'hit': 'minecraft:entity.wither.shoot'},
  particle: 'minecraft:smoke', hitParticle: 'minecraft:squid_ink',
});
