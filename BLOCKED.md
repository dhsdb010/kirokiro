# Blocked / needs a human

## B1. Datapack never ran in Minecraft
No Minecraft server on this machine. The datapack is written for 1.21.9+ but was never loaded.
Likeliest failures, in order:
1. `spreadplayers` in `datapack/data/arena/function/wave/spawn_one.mcfunction`
2. boss `attributes` NBT in `datapack/data/arena/function/boss/spawn.mcfunction`
3. macro lines (`$say ...`) in `event/kill.mcfunction` and `wave/announce.mcfunction`
Human: run `/reload`, then `/function arena:start`, and send me the first error from `latest.log`.

## B2. Real RCON against a real server
`bridge/src/rcon.ts` passes tests against a fake RCON server I wrote, not against Minecraft. The packet format follows the Source RCON spec, so it should work.

## B3. Dashboard never viewed in a browser
The browser tool refuses localhost. I tested the page's data code in Node against the real SpacetimeDB (state, players, gold, Director action all came out right), but not the layout or the banner animation.
Human: open http://127.0.0.1:8787 and http://127.0.0.1:8787/?replay=1.

## B4. Real LLM never called
No API key available. The Director was tested against a hostile fake LLM only.

## B5. Playtest feel, demo video, Devpost submission
Human only.
