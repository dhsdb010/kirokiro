# Steering

## Stack
- TypeScript for bridge and SpacetimeDB module (Node 22.6+ strips types, so no parameter properties or enums). Plain JS for the page. `.mcfunction` for the datapack.
- Datapack namespace `arena`. Data dirs are singular (`function/`, `tags/function/`). `pack_format` 107.

## Event format (contract)
Datapack prints with `say`. The bridge reads only lines containing `[ZG]`.
- `[ZG] round state=start|end`
- `[ZG] wave n=<n>`
- `[ZG] kill p=<player> w=<wave>`
- `[ZG] gold p=<player> a=<amount>`
- `[ZG] death p=<player>`
- `[ZG] cmd name=<command>`

## Director rules (hard)
- Allowlist: `spawn_boss`, `drop_loot`, `taunt`, `heal_all`. Nothing else.
- Every RCON string is built from a fixed template in `bridge/src/commands.ts`. Never from model text or player chat.
- The model may choose a command name and a taunt phrase NUMBER. Taunt text lives in `TAUNTS` in code.
- Range-check every number. Bad value means phrase 0 or a rejected reducer call.
- Model slow, failing, or unparsable: random allowlisted pick. Never wait on the model past 8 s.
- Players are untrusted. Show names with `textContent` only.

## Process
- Every parser or command rule gets a unit test. Tests run on save (hook).
- Secrets come from env vars. Never commit them.
- Keep it small: one board, four commands.
