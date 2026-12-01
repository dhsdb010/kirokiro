# Requirements: Frankenstein's Arena

A Minecraft zombie-survival round, streamed live to a web page, steered by an AI Director and spectator votes.
Category: Frankenstein (datapack + cloud DB + LLM).

## R1. Game events
1. WHEN a wave starts, a player kills a zombie, or a player dies, the datapack SHALL print one log line `[ZG] <type> k=v ...`.
2. The line format SHALL be one line, ASCII, space-separated `key=value` pairs.

## R2. Bridge
1. The bridge SHALL read the Minecraft `latest.log` and parse each `[ZG]` line.
2. The bridge SHALL ignore lines it cannot parse and count them.
3. The bridge SHALL write each parsed event to the database.
4. The bridge SHALL read queued commands from the database and send them over RCON.

## R3. Database
1. Tables: `round`, `player`, `event`, `vote`, `command`.
2. Clients SHALL receive live updates without polling.

## R4. Web page
1. The page SHALL show wave number, players, kills, and a feed of recent events.
2. The page SHALL let a spectator vote for one of: `spawn_boss`, `drop_loot`, `heal_all`.
3. The page SHALL work in replay mode from a recorded event file, with no Minecraft running.

## R5. Director
1. Every 20 seconds the Director SHALL read the round state and pick ONE command.
2. The command name SHALL be one of: `spawn_boss`, `drop_loot`, `taunt`, `heal_all`.
3. IF the model is slow, fails, or returns anything else, THEN the Director SHALL pick randomly from the list.
4. Winning spectator votes SHALL be queued as commands too.

## R6. Safety
1. The bridge SHALL send only commands built from its own fixed templates.
2. Model text SHALL never reach RCON. Only the command name and bounded numbers pass.
3. The `taunt` message SHALL be limited to 80 printable ASCII characters, with `/`, `\`, `"` and `@` removed.
4. Secrets (RCON password, API keys) SHALL come from env vars, never from the repo.

## R7. Delivery
1. A public web URL, a README, and a 3-minute demo video.
2. The write-up SHALL name the Kiro features used: specs, steering, hooks.
