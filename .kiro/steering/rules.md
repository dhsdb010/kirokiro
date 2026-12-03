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
- `[ZG] buy p=<player> n=<1..5>`
- `[ZG] enhance p=<player> n=<new tier 1..5>`
- `[ZG] echo p=<player> a=<Echo balance 0..100000>` (the balance, not the change)
- `[ZG] chase result=escaped|caught`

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

## AI co-players (hard rules)
- The model picks only from fixed lists: one stance (`stick_with_player`, `hunt_nearest`, `focus_boss`, `retreat_heal`) and one shop item number 0..4. Anything else falls back to a plain rule.
- Agents have no RCON and no admin commands. They never read player chat. Their chat lines come from fixed lists in `bot/agent-brain.mjs`.
- Only server-made `[ZG]` lines are game events. A `[ZG]` line inside player chat (`<Name> ...`) is ignored by the parser.
- A model may buy only what it can afford. Shop costs in `bot/agent-brain.mjs` must match `datapack/data/arena/function/shop/`.

## Map and maze
- The map is generated code. Change `tools/build-map.mjs`, run `npm run map`, commit the output. Never edit `map/` or `maze/` functions by hand.
- Every opening a player or companion passes is at least 3 wide and 3 tall. Pits are shallow dips. Gates never close on a player. `npm test` checks these.
- A companion must never be able to get stuck for good.
- The only command the bridge builds from game data is the Echo restore on join: a checked name (`[A-Za-z0-9_]{1,16}`) and a whole number 0..100000, and it can only raise a score.
