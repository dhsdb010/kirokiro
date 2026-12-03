# Boss rig: three bosses, one generic rig

Every boss is a custom 3D model on one display-entity rig: an invisible core mob plus `item_display` parts,
keyframe animation through display transformation interpolation, vanilla clients plus the project resource pack only.
Preview: [boss.html](https://dhsdb010.github.io/kirokiro/boss.html) (pick a boss at the top).

![Crusher, Rotgut v2, the Overseer: idle, attack wind-up, slam, enrage, death](../media/boss/all-bosses.png)

| Boss | Role | Parts | Signature | Focal point (full bright) | In the game |
|---|---|---|---|---|---|
| CRUSHER, the Mutant Brute | mid boss (`boss/spawn`: Director and votes) | 8 | the overgrown left arm, 4x the other | green mutation growths on the big arm and the back | yes. HP 100, fire resistance (unchanged) |
| ROTGUT the Gravedigger v2 | final boss of Part 1 (`boss/final`) | 10 | a grave shovel 1.5x the body length | one red eye, red cracks in the chest | yes. HP 200, attack 7, armour 8, phase 2 (unchanged) |
| THE OVERSEER | final boss of Part 5 | 7 | the claw arm (the other is a cannon) | the chest core | data only: Part 5 is not built. Tested on a probe zombie |

## The shared proportion rules are tests

`tools/test/rig.test.mjs` measures every boss's world-space boxes (the same maths the game uses) and checks:

| Rule | How it is measured |
|---|---|
| Total height 4 to 5 blocks | the top of the idle pose |
| Torso at least 2x the head's width | box widths at rest |
| Shoulders the widest point, head sunk low between them | arms + torso span at least 1.6x the hips; the middle of the head below the top of the shoulders |
| Arms thick, reaching the knees | each arm ends within 0.35 blocks of the knee, at least 0.6 blocks thick |
| Legs short and thick | leg height at most 40 % of total, at least 0.7 blocks wide |
| One oversized signature | the named part is 1.5x the torso height long, or 2.5x the bulk of an arm |
| Deliberate asymmetry | the two sides differ by 25 % in bulk or in reach |
| One glowing focal point | 1 or 2 full-bright parts, under 5 % of the body |
| Silhouette first | standing, walking and roaring never go below the ground |

Boss-specific tests: Crusher's head is at most a quarter of the torso width and below the hump, and its big arm is 4x
the other. Rotgut's shovel is at least 1.5x the body length (feet to the top of the torso). The Overseer has a crown
of horns, four eyes, a glowing chest core, a claw arm and a cannon arm.

## How the rig works

| Piece | File |
|---|---|
| Boss data (parts, pivots, boxes, tiles, animation) | `tools/rigs/crusher.mjs`, `rotgut.mjs`, `overseer.mjs` |
| Generator | `tools/build-rig.mjs` (`npm run rig`) |
| Item models, item definitions, one texture atlas per boss | `resourcepack/assets/afterfall/` (generated) |
| Resource pack | `dist/afterfall-resourcepack.zip`, served at `https://dhsdb010.github.io/kirokiro/afterfall-resourcepack.zip` |
| Datapack functions | `datapack/data/arena/function/rig/` (generated) |
| Tests | `tools/test/rig.test.mjs` (unit), `bot/boss-test.mjs` (live, 34 checks) |

A part may set `scale` (the big arm, the shovel), `origin` (a pivot off the model centre, so the shovel can reach 48
model units from the hand) and `glow` (full-bright `brightness`). Parent and child parts are solved by forward
kinematics in the generator. The client turns item displays 180 degrees, which `right_rotation` cancels.

Animations (each boss has its own keyframes): idle (breathing), walk (when the core moves), attack (raise and slam,
when a player is within 4.5 blocks), enrage (from the existing phase 2 trigger, through `arena:rig/enrage`), hurt (a red
glow for 6 ticks), death (collapse and sink, then the parts are removed; the existing win runs as before).
The `[ZG]` lines are unchanged.

Rules in the game: one rigged boss at a time (a Director Crusher gets the rig only if none exists; the final boss takes
it over). Stop and the master reset run `arena:rig/clear`, which leaves no parts.

## Different from the brief
- The parts follow the core by teleport each tick, not as riders. A rider's height is set by the game client, which
  could not be checked here.
- The models are written as data in code, not in Blockbench. The output is the same Java JSON model format.
- Rotgut's shovel is 6 blocks long and reaches about 7.5 blocks in front of him when he stands. That follows "1.5x body
  length". It is visual only: his hits still come from the core, at normal zombie reach.

## Not checked
None of the three models has been seen in a real game client. The server checks cover entities, items, transforms,
states, brightness and clean-up; the pictures come from the browser preview, in flat colours.
