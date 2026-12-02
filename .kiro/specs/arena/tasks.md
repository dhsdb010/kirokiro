# Tasks

## Phase 1: the stitch
- [x] Datapack: start/stop, waves, kill/gold/death/wave/round events, boss, loot, heal
- [x] Bridge: log tail, parser, tests with malformed lines
- [x] `replay/sample.log`

## Phase 2: data, page, Director
- [x] SpacetimeDB module (5 tables, 5 reducers, range checks)
- [x] Bridge writes events, drains command queue to RCON (fake RCON test)
- [x] Dashboard subscribes over WebSocket, vote buttons, SSE fallback
- [x] Director: LLM pick with random fallback, fixed taunt list
- [x] Replay mode (browser, and through the bridge into the database)
- [x] Soak test against a hostile fake LLM

## Phase 3: ship-shape
- [x] Round timer, wave banner, Director last action
- [x] README, DEMO.md

## Needs a human (see BLOCKED.md)
- [ ] In-game playtest
- [ ] Look at the dashboard in a browser
- [ ] Record the video
- [ ] Submit on Devpost
