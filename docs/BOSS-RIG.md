# Boss rig: custom 3D model and animation

The final boss, Rotgut the Gravedigger, is no longer a scaled-up zombie. It is a 6-part model with 5 animations,
on vanilla clients, with only the project resource pack. Preview: [web/boss.html](https://dhsdb010.github.io/kirokiro/boss.html).

## How it is built

| Piece | File |
|---|---|
| Model and animation data | `tools/rigs/rotgut.mjs` (parts, pivots, boxes, texture tiles, keyframes) |
| Generator | `tools/build-rig.mjs` (`npm run rig`) |
| Item models, item definitions, texture atlas | `resourcepack/assets/afterfall/` (generated) |
| Pack zip and checksum | `dist/afterfall-resourcepack.zip`, `dist/afterfall-resourcepack.sha1`, hosted at `https://dhsdb010.github.io/kirokiro/afterfall-resourcepack.zip` |
| Datapack functions | `datapack/data/arena/function/rig/` (generated) |
| Preview data | `web/rig/rotgut.json` (generated), drawn by `web/boss.html` |
| Tests | `tools/test/rig.test.mjs` (unit), `bot/boss-test.mjs` (live, 26 checks) |

The model was written as data in code, not in Blockbench. The generator writes the same Java item model JSON
that Blockbench exports (cuboid elements with UVs on one atlas). One texture atlas, 32 x 32, 12 tiles.

## In the game

- **The core** is the boss zombie, now invisible. Its AI, health (200), attributes, tags (`arena_mob`, `arena_boss`,
  `arena_final`), bossbar, phase 2 at half health, hitbox, damage and the win and Document 01 all stay as they were.
- **The parts** are 6 `item_display` entities: torso with the gravestone on its back, head, two arms (the right one
  holds the shovel), two legs. The cap is 12.
- **Following:** every tick the parts are teleported to the core and turned to face where it faces. `teleport_duration`
  smooths this on the client. This differs from the brief, which says "riding as passengers": a rider's height is set by
  the client, which could not be checked here, so teleporting is used because its position is exact.
- **Animating:** each keyframe sets every part's display `transformation` with `start_interpolation` and
  `interpolation_duration`, so the client moves smoothly between keyframes. Parent and child parts (torso to head and
  arms) are solved in the generator by forward kinematics.
- **The client turns item displays 180 degrees.** Each part cancels this with `right_rotation`.

| State | When | Length |
|---|---|---|
| idle | standing still for 8 ticks. Breathing sway | 40 ticks, loops |
| walk | the core moved since the last tick. Legs and arms swing | 20 ticks, loops |
| attack | a player within 4.5 blocks, every 2 s at most. Shovel raised, then a slam with dust and a sound | 18 ticks |
| enrage | the existing phase 2 trigger at half health. Roar pose, shake, roar sound | 40 ticks |
| hurt | the core is hit. The parts glow red for 6 ticks | 6 ticks |
| death | the core is gone. A marker plays the collapse and the sink into the ground, then removes the parts | 46 ticks |

The same `[ZG]` log lines are printed as before, so the bridge, dashboard and replay are unchanged.

- **One rigged boss at a time.** A Director "spawn boss" gets the rig only if no boss has it. The final boss always
  takes it over: the other boss becomes a visible big zombie again.
- **Clean-up:** `arena:rig/clear` (called by stop and the master reset) removes every part and death marker.
  A part without a core is removed the next tick. The live test checks that nothing is left.

## Screenshots of the states (from the preview, the same poses)

`media/boss/idle-30.png`, `walk-5.png`, `attack-4.png` (wind-up), `attack-9.png` (slam), `enrage-8.png`, `death-18.png`,
and all of them in `media/boss/states.png`. The preview uses flat colours. The game uses the resource pack texture.

## Adding a second boss (the Part 5 alien overseer)

1. Copy `tools/rigs/rotgut.mjs` to `tools/rigs/overseer.mjs`. Change `name`, `parts`, `palette` and `states`. Keep the
   five state names.
2. `npm run rig`. The generator writes the overseer's models, texture, functions and preview, and adds it to
   `arena:rig/tick`.
3. In the boss's spawn function, run `function arena:rig/clear`, then
   `execute as <the new boss> at @s run function arena:rig/overseer/attach`.
4. Push the new pack zip to the public page and update `resource-pack-sha1` in `server.properties`.

## Not checked

The model has not been seen in a real game client. Everything above was checked on the server: the entities,
items, transformations, states and clean-up, plus the preview drawing. The 180 degree turn of item displays and the
look of the texture still need one look in the game.
