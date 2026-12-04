// THE PALE MATRON: boss 2: clones and blindness. Made with the shared body of tools/rig-kit.mjs.
import { humanoid } from '../rig-kit.mjs';

export default humanoid({
  name: 'pale_matron', title: 'THE PALE MATRON', use: 'boss 2: clones and blindness',
  head: 'hood', eyes: 1, main: 'staff', off: 'plain', wings: 'feather', glowAt: 'head',
  palette: {'wing': [240, 236, 250], 'body': [214, 210, 226], 'bodyDark': [120, 96, 150], 'accent': [170, 120, 220], 'plate': [236, 232, 240], 'plateDark': [90, 70, 120], 'metal': [190, 190, 210], 'eye': [255, 255, 255], 'bone': [230, 226, 240], 'glow': [200, 140, 255]},
  sounds: {'ambient': 'minecraft:entity.illusioner.ambient', 'hurt': 'minecraft:entity.illusioner.hurt', 'roar': 'minecraft:entity.illusioner.cast_spell', 'death': 'minecraft:entity.illusioner.death', 'hit': 'minecraft:entity.illusioner.mirror_move'},
  particle: 'minecraft:witch', hitParticle: 'minecraft:witch',
});
