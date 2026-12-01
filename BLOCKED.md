# Blocked / needs a human

## B1. Datapack never ran in Minecraft
No Minecraft server on this machine. The datapack is written to the 1.21.9+ format but not loaded.
Likeliest failures: `spreadplayers` in `wave/spawn_one.mcfunction`, boss `attributes` NBT in `boss/spawn.mcfunction`, macro lines in `event/kill.mcfunction`.
Human: follow the steps in `plan.md`, send the first error from `latest.log`.

## B2. Real RCON never tested
`bridge/src/rcon.ts` is checked only by a packet-layout unit test. Phase 2 adds a local fake RCON server test.

## B3. Demo video, playtest feel
Only a human can record the video and judge spawn rates and difficulty.
