# Frankenstein's Arena

Kiroween 2026, category **Frankenstein**.

A Minecraft zombie-survival round, stitched to a live web dashboard and an AI Director. Spectators vote on the next curse. The Director taunts. Both end up as real commands inside the game.

```
Minecraft datapack -> latest.log -> bridge -> SpacetimeDB -> dashboard (WebSocket)
                                                   ^   |
       Director (LLM, random fallback) + votes ----+   v
                                          command queue -> bridge -> RCON -> Minecraft
```

Three parts that do not belong together: a Minecraft datapack, a real-time database, and an LLM.

## No Minecraft? Watch the replay
**Online, no install:** https://dhsdb010.github.io/kirokiro/ plays a recorded round on a loop.

Or run it yourself with Node 22.6+:

```bash
npm run replay          # then open http://127.0.0.1:8787/?replay=1
```

`?replay=1` plays `replay/sample.log` in the browser. Without `?replay=1`, the same command feeds the log through the bridge into the database and the page shows it live.

## Run it for real
1. **Database** (local SpacetimeDB 2.13):
   ```bash
   spacetime start --listen-addr 127.0.0.1:3000 &
   spacetime publish arena --server local -y
   ```
2. **Minecraft 1.21.9+ server.** Copy `datapack/` to `world/datapacks/arena`. In `server.properties`: `enable-rcon=true`, `rcon.password=<secret>`.
3. **In the game:** `/reload`, then `/function arena:start`. Stop with `/function arena:stop`.
4. **Bridge:**
   ```bash
   MC_LOG=<server>/logs/latest.log RCON_PASSWORD=<secret> npm start
   ```
5. Open http://127.0.0.1:8787

Optional LLM for the Director: `LLM_URL`, `LLM_API_KEY`, `LLM_MODEL` (any OpenAI-style chat endpoint). Without them the Director picks at random. `DRY_RUN=1` logs commands instead of sending them. `STDB=off` runs the bridge with no database (the page falls back to SSE).

## Tests
```bash
npm test                # 15 unit tests, no services needed
npm run integration     # vote -> database -> bridge -> fake RCON server (needs local SpacetimeDB)
SOAK_SECONDS=60 DIRECTOR_MS=100 npm run soak   # Director vs a hostile fake LLM
```

## Safety: the Director cannot run arbitrary commands
- Only 4 commands exist: `spawn_boss`, `drop_loot`, `taunt`, `heal_all`.
- The bridge builds every RCON string from fixed templates in `bridge/src/commands.ts`.
- The LLM never writes text. For `taunt` it picks a number; the text comes from a fixed list in code. Out-of-range or non-numeric picks become phrase 0.
- Anything slow, broken, or unparsable becomes a random allowlisted pick.
- The database reducers range-check every input too. The soak test checks that 584 commands from a hostile fake LLM (injection text, bad JSON, timeouts) were all allowlisted.

## Built with Kiro
- **Specs:** `.kiro/specs/arena/` (requirements, design, tasks) drove the build and match what exists.
- **Steering:** `.kiro/steering/rules.md` fixes the event format and the "model text never reaches RCON" rule.
- **Hooks:** `.kiro/hooks/test-on-save.kiro.hook` runs the unit tests on every bridge edit.
- **Kiro Crew:** the Phase 1 to 3 build ran from a written, phased task list as an unattended run, with blockers logged in `BLOCKED.md`.

## Layout
`datapack/` Minecraft, `bridge/` Node (log tail, parser, RCON, Director), `spacetimedb/` database module, `web/` dashboard, `replay/` sample round.
