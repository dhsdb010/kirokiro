# Design: Frankenstein's Arena (as built)

## Flow
Minecraft (datapack) -> `latest.log` -> bridge -> SpacetimeDB -> dashboard (WebSocket subscription)
Director / votes -> `command` table -> bridge drains -> RCON -> Minecraft

## Layout
```
datapack/        Minecraft datapack, namespace `arena`
bridge/src/      parser.ts  commands.ts  director.ts  state.ts  stdb.ts  rcon.ts  server.ts  index.ts
bridge/test/     unit tests, fake RCON server, integration test, soak test
spacetimedb/     SpacetimeDB TypeScript module (tables + reducers)
web/             dashboard (plain HTML/CSS/JS)
replay/          sample.log
```

## Tables (public)
| Table | Columns |
|---|---|
| round | id (always 1), wave, running, started_at_ms, last_action |
| player | name (pk), kills, deaths, gold |
| event | id, kind, text, ts_ms (keeps latest 60) |
| vote | id, wave, voter, choice |
| command | id, cmd, phrase, source (director/vote), status (queued/sent/failed) |

Reducers: `record_event`, `cast_vote`, `clear_votes`, `queue_command`, `mark_command`.
A new wave or round start clears votes (one vote window per wave).

## Command templates (bridge-owned)
| name | RCON |
|---|---|
| spawn_boss | `function arena:boss/spawn` |
| drop_loot | `function arena:loot/drop` |
| heal_all | `function arena:heal_all` |
| taunt | `tellraw @a {"text":"<TAUNTS[phrase]>","color":"dark_red"}` |

## Dashboard sources
1. SpacetimeDB WebSocket (`v1.json.spacetimedb`). Initial rows arrive as objects, later updates as positional arrays; the page normalizes both.
2. SSE from the bridge, if the database is unreachable.
3. `?replay=1`: folds `replay/sample.log` in the browser.

## Testing
- Unit: parser (including malformed lines), commands, director reply parsing, state folding, RCON packets, fake RCON server.
- Integration: dashboard vote -> reducer -> bridge -> fake RCON.
- Soak: Director against a hostile fake LLM; every queued command must be allowlisted.

## AFTERFALL additions
- `tools/build-map.mjs` writes the map and maze as datapack functions (`map/`, `maze/`). Tests in `tools/test/`.
- `datapack/.../lobby`, `match`, `race`, `maze`, `shop`, `heat`, `story`, `spectate`, `fx`, `companion`: hand-written game logic. `map/` and `maze/` are generated.
- `bot/` holds the companions: `agent-brain.mjs` (stance and shop decisions), `follow.mjs` (trail, formation, rescue, targets), `coplayers.mjs` (the mineflayer runner). Pure logic is unit tested. Live tests drive a stand-in player.
- Companions teleport through the datapack: they set `/trigger rescue`, and `companion/rescue` moves only the two named companions to the nearest human, in that human's dimension.
- Companion reports go to `POST /api/agent` on the bridge, then to the `agent` table, then to the dashboard card.
- Server: Minecraft 1.21.11 in offline mode behind a whitelist, bound to the server's own address, reached through an SSH tunnel.
