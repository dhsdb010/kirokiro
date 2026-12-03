# Requirements: Frankenstein's Arena

A Minecraft zombie-survival round, streamed live to a web page, steered by an AI Director and spectator votes.
Category: Frankenstein (datapack + real-time database + LLM). Matches what is built.

## R1. Game events
1. WHEN a round starts or ends, a wave starts, a player kills a zombie, earns gold, or dies, the datapack SHALL print one `[ZG] <type> k=v ...` line (see steering for the exact shapes).
2. Each line SHALL be ASCII, one line, space-separated `key=value` pairs.

## R2. Bridge
1. The bridge SHALL tail `latest.log` and parse only lines containing `[ZG]`.
2. The bridge SHALL skip lines it cannot parse and never crash on them.
3. The bridge SHALL record each event in SpacetimeDB through the `record_event` reducer.
4. The bridge SHALL drain the `command` table (status `queued`), send each command over RCON, and mark it `sent` or `failed`.

## R3. Database
1. Tables: `round`, `player`, `event`, `vote`, `command`.
2. Reducers SHALL range-check every input and reject bad values.
3. Clients SHALL receive live updates by subscription, without polling.

## R4. Dashboard
1. SHALL show wave, round timer, players (kills, deaths, gold), event feed, and the Director's last action. A banner SHALL flash on each new wave.
2. SHALL let a spectator vote for `spawn_boss`, `drop_loot` or `heal_all`: one vote per voter per wave window.
3. SHALL offer replay mode (`?replay=1`) that plays `replay/sample.log` with no Minecraft and no database.
4. IF the database is unreachable, THEN the page SHALL fall back to the bridge's SSE stream.

## R5. Director
1. Every 20 seconds, while a round runs, the Director SHALL enqueue ONE command: the winning vote if there is one, else a model pick.
2. Command name SHALL be one of `spawn_boss`, `drop_loot`, `taunt`, `heal_all`.
3. IF the model is slow (over 8 s), fails, or replies with anything unparsable, THEN the Director SHALL pick randomly from the list.

## R6. Safety
1. Every RCON string SHALL be built from a fixed template in the bridge.
2. Model text SHALL never reach RCON. For `taunt` the model picks a phrase number; the text comes from a fixed list in code.
3. Numeric parameters SHALL be range-checked; bad values become phrase 0 or are rejected.
4. Secrets SHALL come from env vars only.

## R7. Delivery
1. README, `DEMO.md`, and a replay mode a judge can run with Node only.
2. The write-up SHALL name the Kiro features used.

## R8. Zombies-style run and AI co-players
1. A run SHALL have 5 waves of `2 + wave` zombies with gear tiers, a final boss on wave 5, win on boss kill and lose at 12 team deaths.
2. The final boss SHALL enrage once at half health and call 3 zombies.
3. Kills SHALL pay gold. A shop with 4 items SHALL be bought with `/trigger buy set N`, for humans and AI alike.
4. AI co-players SHALL join as normal players, choose a stance and a purchase from fixed lists, and never run commands.
5. A `[ZG]` line typed in player chat SHALL NOT be treated as a game event.

## R9. AFTERFALL game structure
1. The game SHALL have a lobby (teams by carpet, ready-up with a 30 second countdown, a START button, a portal), a colosseum run, a stadium race, a giant maze, a game over zone with a podium, and a spectator ring.
2. Every corridor, gate and door a player or companion must pass SHALL be at least 3 wide and 3 tall. A test SHALL check this.
3. One master reset SHALL return everyone, companions included, to the lobby and clear teams, mobs, gates, doors, keys, traps and ready flags.
4. The shop SHALL sell 5 items by `/trigger buy set 1..5`, including a desert heat shield. Without fire resistance a player in a run SHALL take half a heart of heat damage every 20 seconds.

## R10. AI companions (follow mode)
1. A companion SHALL walk the player's recorded trail, beside and behind the player, and never plan its own route.
2. A companion SHALL hit the target its player hits, guard its player when the player is hurt, and never start a fight on its own.
3. A companion more than 20 blocks behind, or stuck for 3 seconds, SHALL teleport to the player. It SHALL follow its player through a dimension change.
4. A companion SHALL have no RCON and no admin command, SHALL never read player chat, and SHALL pick only from fixed lists (4 stances, shop items 0..5).
5. A companion SHALL report its status to the dashboard. The bridge SHALL accept only the two companion names, fixed stances, doings and sources, number ranges, the same machine, and the shared token.

## R11. The giant maze
1. The maze SHALL be a perfect maze from a fixed seed. Every team start SHALL reach the exit. Every lever SHALL be reachable before its gate. All 12 key chests SHALL be reachable.
2. 4 gates SHALL be opened by levers. 2 stay open, 2 close again after 30 seconds and SHALL NOT close on someone standing in them.
3. Traps SHALL never leave anyone stuck: pits are dips at most 3 deep with one-block steps.
4. A team door SHALL open only with 3 keys of that team's color, and use them up. A taken key SHALL come back in its chest after 60 seconds.

## R12. Story, Part 1
1. A run SHALL start with an arrival title and log lines. Winning SHALL give Document 01. `/trigger journal set 1` SHALL list what is found. A win SHALL end with the ending card.
2. All story text SHALL be fixed in the datapack. No model writes any of it.
