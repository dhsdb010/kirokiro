# Summary: Frankenstein's Arena

Kiroween 2026, Frankenstein category. Deadline: Dec 4, 2026, 14:00 PT. Aim to submit by 12:00 PT.

## Finished
- Datapack: start/stop, waves, kill/gold/death/wave/round event lines, boss, loot, heal.
- Bridge: log tail, parser, RCON client, Director (random fallback, optional LLM), command queue drain.
- SpacetimeDB module: 5 tables, 5 reducers with range checks.
- Dashboard: wave, timer, players, feed, Director's last action, wave banner, votes. Falls back to SSE. Replay mode at `?replay=1`.
- Tests: 15 unit tests pass. Integration test (vote to fake RCON) passes. Soak test: 0 bad commands from a hostile fake model.
- Docs: README, DEMO.md, specs and steering in `.kiro/`.

## Blocked
See `BLOCKED.md`. In short: the datapack, real RCON, the page layout and a real LLM were never tried. Only a person can do these.

## First 3 things to test in game
1. Load the datapack. Run `/reload`, then `/function arena:start`. Look for red errors. Check that wave 1 spawns 5 zombies and that `[ZG] wave n=1` appears in `logs/latest.log`. Send me the first error if there is one.
2. Start the bridge with `MC_LOG=<server>/logs/latest.log RCON_PASSWORD=<secret> npm start`. It should print `RCON connected`. Kill a zombie. The `[ZG] kill` and `[ZG] gold` lines should show up and the dashboard should update.
3. Open http://127.0.0.1:8787. Click **Spawn boss**. Within 20 seconds a boss should appear and the Director card should say `spawn_boss (vote)`. Also open `?replay=1` and check the layout and wave banner.

## Needs a human after that
Record the demo (`DEMO.md`), push `main`, and submit on Devpost.
