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

## AFTERFALL (built after the first submission plan)
- [x] Zombies-style run: gear tiers, supply drops, final boss with enrage, win and lose
- [x] AI companions: follow mode, trail and formation, catch-up teleport, portals, combat rules
- [x] Shop with 5 items and AI shopping, desert heat
- [x] Lobby, colosseum, stadium race, giant maze, game over zone, spectator ring, fireworks, master reset
- [x] Map generator and tests (3 wide, 3 tall, solvable maze)
- [x] Story Part 1: arrival, Document 01, journal, ending card
- [x] Dashboard: AI companions panel, validated reports, replay
- [x] Closed the chat spoofing hole in the log parser
- [x] Three boss models on one display-entity rig (Crusher, Rotgut v2, Overseer data), proportion rules as tests
- [x] Relic chase in the stadium, per-player score boards in the game over zone
- [x] Enhancement workshop (preview, then enhance; Scrap and Mutagen), Echoes meta currency in SpacetimeDB, loadout shop, restore on join
- [ ] Story Parts 2 to 5, bunker, extraction zone
- [ ] Test with a person playing beside the companions
