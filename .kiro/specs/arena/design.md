# Design: Frankenstein's Arena

## Flow
Minecraft (datapack) -> `latest.log` -> bridge -> SpacetimeDB -> web page + Director
Director/votes -> `command` table -> bridge -> RCON -> Minecraft

## Layout
```
datapack/            Minecraft datapack (namespace `arena`)
bridge/              Node + TypeScript: log tail, parser, RCON sender
  src/parser.ts      parse "[ZG] ..." lines
  src/commands.ts    fixed command templates + validation
  src/index.ts       main loop
server/              SpacetimeDB module (tables + reducers)
web/                 Vite + TS page
director/            LLM picker with random fallback
replay/sample.log    recorded events for replay mode
```

## Event line
`[ZG] wave n=3`
`[ZG] kill p=Steve w=3 mob=zombie`
`[ZG] death p=Steve w=3`

## Tables
| Table | Fields |
|---|---|
| round | id, wave, started_at, state |
| player | name, kills, deaths, alive |
| event | id, round_id, type, payload, ts |
| vote | id, voter, choice, ts |
| command | id, name, arg, source (director/vote), status (queued/sent/failed), ts |

## Command templates (bridge-owned)
| name | RCON |
|---|---|
| spawn_boss | `function arena:boss/spawn` |
| drop_loot | `function arena:loot/drop` |
| heal_all | `function arena:heal_all` |
| taunt | `tellraw @a {"text":"<sanitized>"}` |

Datapack functions do the real work, so RCON only calls fixed function names.

## Director
Input: wave, alive count, kills in last 60 s, top vote. Output: JSON `{"name": "..."}`.
Parse strictly. Anything outside the 4 names becomes a random pick.

## Replay mode
`?replay=1` feeds `replay/sample.log` through the same parser into local state. No DB, no Minecraft.

## Testing
- Parser: unit tests on sample log lines, including junk lines.
- Commands: tests that bad names and bad taunt text are rejected or cleaned.
