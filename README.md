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

## AI co-players and the shop
Two AI teammates, **Mira** (aggressive scout) and **Brannock** (steady guardian), join the arena as real players and fight beside you. See `docs/STRUCTURE.md` for how the game is built and what is new.

- **The run:** 5 waves of zombies that gear up (leather, iron, diamond), supply drops, and a final boss on wave 5 with a boss bar. At half health the boss enrages and calls 3 more zombies. Kill it to win. 12 team deaths lose the run.
- **Gold and shop:** every kill pays gold. Everyone, human or AI, buys with `/trigger buy set N`: 1 medkit (80), 2 shield (120), 3 sharp sword (200), 4 speed boost (100). The sidebar shows wave, zombies left, team deaths and boss health.
- **How the AI plays:** it picks a stance (stick with the player, hunt, focus the boss, retreat and heal) and an item to buy from fixed lists. Code does the moving and fighting. Chat lines come from fixed lists. Without an `LLM_API_KEY` a simple rule picks.
- **Safety:** the AI has no RCON and no admin commands. It never reads player chat. A `[ZG]` line typed in chat is ignored by the bridge, so nobody can fake kills or gold.

```bash
# on the server
systemctl --user start arena-agents     # Mira and Brannock join
/function arena:start                   # in the game
```
The arena server listens on the server's own address only. Reach it with an SSH tunnel (`-L 25570:127.0.0.1:25570 -L 8787:127.0.0.1:8787`) and join `localhost:25570`.

## The dashboard shows the AI companions
The **AI COMPANIONS** card lists Mira and Brannock live: what they are doing (following the trail, fighting, eating, shopping, holding on the podium, teleporting to you), their stance, health, gold, and who chose the stance (the AI model, a rule of thumb, or a safety rule).
They report to the bridge, which accepts only the two names, fixed stances and doings, and number ranges, from the same machine, with a shared token (`AGENT_TOKEN` in `~/.arena.env`). Nothing a companion sends can put free text on the page. The replay page shows what they would report.

Watch a run live: `/trigger spectate set 1` puts you on the spectator ring under the colosseum dome (`set 2` to leave).
