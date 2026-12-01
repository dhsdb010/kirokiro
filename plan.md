# Plan: Frankenstein's Arena (Kiroween 2026)

Deadline: **Dec 4, 2026, 2:00 pm PT.** Aim to submit by 12:00 PT.
Today: Dec 1. Category: Frankenstein.

## What it is
A Minecraft zombie round streams live to a web page. An AI Director and spectator votes send commands back into the game.

`datapack -> latest.log -> bridge -> web page (SSE)`
`Director / votes -> bridge -> RCON -> datapack`

## Change from the spec
The spec used SpacetimeDB. For speed, the bridge now holds state in memory and pushes it to the page over SSE. SpacetimeDB is a stretch task (S1). Nothing else in the spec changed.

## Status

| # | Task | Status |
|---|---|---|
| 1 | Datapack skeleton, load/tick tags | done |
| 2 | Waves, `[ZG]` events for wave/kill/death | done, **untested in game** |
| 3 | `boss/spawn`, `loot/drop`, `heal_all` | done, **untested in game** |
| 4 | Bridge: parser, tests | done (10 tests pass) |
| 5 | Bridge: log tail, RCON, command templates | done, RCON **untested against a server** |
| 6 | Web page: live (SSE) and replay mode | done, replay checked over HTTP only |
| 7 | Director: random fallback + optional LLM | done |
| 8 | Hook: run tests on save | done |
| 9 | Deploy, README, write-up, video | todo |

## What a person must do (needs Minecraft; I cannot run it here)
1. Get a Paper or vanilla server for Minecraft 1.21.9+. Copy `datapack/` to `world/datapacks/arena`.
2. In `server.properties` set `enable-rcon=true`, `rcon.password=<secret>`, `rcon.port=25575`.
3. Start the server, run `/reload`, then `/function arena:start`.
4. Start the bridge:
   `MC_LOG=/path/to/server/logs/latest.log RCON_PASSWORD=<secret> npm start`
5. Open http://127.0.0.1:8787
6. Optional LLM: `LLM_URL`, `LLM_API_KEY`, `LLM_MODEL` (any OpenAI-style chat endpoint).

No Minecraft handy? `npm run replay`, then open http://127.0.0.1:8787/?replay=1

## Schedule

**Dec 1 (today)**
- [x] Datapack, bridge, page, tests, plan
- [ ] First in-game run. Fix any datapack errors shown by `/reload` or the server log. Likeliest trouble spots: the `spreadplayers` call in `wave/spawn_one`, and the boss `attributes` NBT in `boss/spawn`.

**Dec 2: make it real**
- [ ] Play a full 3-wave round with a friend or two accounts. Check each `[ZG]` line reaches the page.
- [ ] Check all 4 commands fire from the Director and from votes.
- [ ] Polish the page (feed, vote counts, boss alert).
- [ ] Stretch S1: SpacetimeDB for state (only if all above is solid).

**Dec 3: ship**
- [ ] Put the page online (static `web/` plus the bridge on a small host, or replay mode only).
- [ ] README with setup, a diagram, and the Kiro section (specs, steering, hooks).
- [ ] Record the 3-minute demo: game left, page right, a vote spawning the boss.
- [ ] Devpost draft.

**Dec 4 morning**
- [ ] Final check of the public link and video. Submit by 12:00 PT.

## Cut order if late
1. SpacetimeDB (already cut)
2. LLM in the Director (random pick stays)
3. Live deploy (replay mode plus the video are enough)

## Safety rules (do not break)
- Model text never reaches RCON. Only the 4 fixed command templates in `bridge/src/commands.ts`.
- `taunt` text: ASCII only, 80 characters, with `/ \ " @` removed.
- Secrets in env vars only.
- The server binds to 127.0.0.1 only.

## Kiro features to name in the write-up
- **Specs:** `.kiro/specs/arena/` drove the build.
- **Steering:** `.kiro/steering/rules.md` fixed the log format and the RCON rule.
- **Hooks:** `.kiro/hooks/test-on-save.kiro.hook` runs the tests on every save.

## Known risks
- The datapack has never run in Minecraft.
- Players who share a tick can log two kills in one line group. This is fine for the page.
- The rules page was blocked for me. Read it yourself before submitting.
