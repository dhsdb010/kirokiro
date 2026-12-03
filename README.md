# AFTERFALL

Kiroween 2026, category **Frankenstein**. A story-driven survival game in Minecraft, played with two AI companions,
stitched to a real-time database, a live web dashboard and an AI Director. Built new for this hackathon.

After a nuclear war the world mutated. You are a time traveler who arrived by time machine, with an AI companion beside you.
You do not know that something above is "resetting" the Earth. Part 1 (the desert) is playable. Not built yet: the bunker, the extraction zone, and story Parts 2 to 5.

```
Minecraft datapack -> latest.log -> bridge -> SpacetimeDB -> dashboard (WebSocket)
        ^                              |  ^                      ^
        |  fixed RCON templates        |  +-- Director, votes    +-- AI companion reports
        +------------------------------+
AI companions (Mira, Brannock) join the server as normal players: no RCON, no admin commands.
```

## What you can play

| Where | What |
|---|---|
| Lobby | Temple plaza. Step on a team carpet, press START (or walk into the portal). Rules boards, shop board, buttons for the race, the maze and the chase, the enhancement workshop and the loadout shop |
| Colosseum | An oval arena under a glass dome. 5 waves out of 4 wave pens, zombies that gear up (leather, iron, diamond), a supply drop every wave, Crusher (mid boss, when the Director or a vote calls it) and Rotgut (final boss, enrages at half health) |
| Bosses | Custom 3D models and animations made from display entities: **Crusher** the Mutant Brute, **Rotgut** the Gravedigger, and **the Overseer** (Part 5, model only). Preview in the browser: [boss.html](https://dhsdb010.github.io/kirokiro/boss.html?rig=rotgut). Resource pack: optional, offered on join |
| Stadium | A white marble U with 4 team lanes. **Race:** countdown, gates open, first team across the finish arch wins. **Chase:** carry the glowing relic to the arch before the hunters (other teams, or 3 mutant hounds when you play alone) land a hit. 60 s |
| Giant maze | 17 x 17 cells, 3-wide corridors. Levers open gates, floors give way, arrows fly. Find 3 keys of your color, open your door, step on the pad |
| Game over zone | Podium by team kills, fireworks and banners, a score board per player (kills, waves survived, keys, gold), a RETURN button that resets everything |
| Spectator ring | `/trigger spectate set 1` to watch a run from a raised ring under the dome |
| Economy | Kills pay gold (per match). Shop: `/trigger buy set 1..5` (medkit, shield, sharp sword, speed, heat shield). The desert burns anyone without a heat shield |
| Workshop | Hold a sword, press PREVIEW to see the cost and the damage before and after, then ENHANCE. +1.2 damage per tier, up to +5, paid in Scrap (arena kills) and Mutagen (bosses) |
| Echoes | A currency that outlives the match: earned by winning, placing, escaping the maze or the chase, and Document 01. Spent in the lobby loadout shop (`/trigger loadout set 1..3`). Saved in SpacetimeDB and restored when you join again |
| Story, Part 1 | Arrival lines, **Document 01** as the win reward, a journal (`/trigger journal set 1`), and an ending card: radio tower, a signal from the Moon, "TO BE CONTINUED: CHAPTER 2: MOONFALL" |

![Crusher, Rotgut and the Overseer](media/boss/all-bosses.png)

## The AI companions

Mira (aggressive scout) and Brannock (steady guardian) play as real players.

- **Follow mode:** they walk the path you walked (a trail of breadcrumbs), beside and behind you, never in your way. No route planning.
- **Combat:** they hit what you hit and guard you when you are hurt. They never start fights on their own.
- **Catch-up:** more than 20 blocks behind, or stuck for 3 seconds, and they teleport to your side. They follow you through portals.
- **Choices:** a stance (stick close, hunt, focus the boss, fall back and heal) and what to buy. The AI model may pick only from fixed lists. Without an API key a simple rule picks.
- **Dashboard:** the **AI COMPANIONS** card shows each one live: what it is doing, its stance, health, gold, and who decided.

## Safety: why the AI cannot run arbitrary commands

- The Director has 4 commands, built from fixed templates. Taunt text comes from a fixed list. The model picks a number.
- The companions have no RCON and no admin commands. They never read player chat. Their chat lines come from fixed lists.
- The bridge ignores any `[ZG]` text typed in player chat, so nobody can fake kills, gold or Echoes.
- Restoring Echoes on join is one fixed command; the name and the number are checked first, and it can only raise a balance.
- Companion reports are checked against fixed lists and number ranges, from the same machine, with a shared token.
- The arena server listens on the server's own address only. You reach it through an SSH tunnel, and it uses a whitelist.

## See it without Minecraft
**Online, no install:** https://dhsdb010.github.io/kirokiro/ plays a recorded round on a loop, including the AI companions card.
Or run it yourself (Node 22.6+):

```bash
npm run replay      # then open http://127.0.0.1:8787/?replay=1
```

## Run it for real
1. **Database** (SpacetimeDB 2.13): `spacetime start --listen-addr 127.0.0.1:3000`, then `spacetime publish arena --server local -y`.
2. **Minecraft 1.21.11 server**, offline mode behind a whitelist (the AI players need it), bound to the server's own address. Copy `datapack/` to `world/datapacks/arena`. Set `enable-rcon=true` and a password.
3. **Build the map once** (see `docs/MAP.md`): `/function arena:map/forceload`, then `arena:map/lobby`, `colosseum`, `gameover`, `stadium`, `maze`, then `arena:maze/reset` and `arena:lobby/enter`.
4. **Bridge:** `MC_LOG=<server>/logs/latest.log RCON_PASSWORD=<secret> npm start`, and open http://127.0.0.1:8787.
5. **Companions:** `cd bot && npm install && node coplayers.mjs` (run on the server; reads `~/.arena.env`). `deploy/oracle-setup.sh` sets up an Ubuntu server.

Optional model: `LLM_URL`, `LLM_API_KEY`, `LLM_MODEL` (any OpenAI-style chat endpoint). `DRY_RUN=1` logs commands instead of sending them.

## Tests
```bash
npm test      # 109 unit tests: parser (and chat spoofing), commands, Director, companions, shop, map and maze rules,
              # boss proportion rules, workshop costs, Echo restore
```
Live tests run on the server with a stand-in player: `bot/map-test.mjs` (lobby to podium and reset), `bot/race-story-test.mjs`,
`bot/maze-test.mjs`, `bot/follow-test.mjs` (trail, rescue, portals), `bot/ring-fx-agents-test.mjs`, `bot/boss-test.mjs`,
`bot/chase-score-test.mjs`, `bot/workshop-test.mjs`. Together: 183 live checks.
`npm run integration` and `npm run soak` cover the vote path and the Director against a hostile fake model.

## Built with Kiro
- **Specs:** `.kiro/specs/arena/` (requirements, design, tasks) drove the build and match what exists.
- **Steering:** `.kiro/steering/rules.md` fixes the event format and the safety rules above.
- **Hooks:** `.kiro/hooks/test-on-save.kiro.hook` runs the tests whenever a bridge file is saved.
- **Kiro Crew:** the long build ran from written task lists, with blockers logged and later audits checked against commits and test output.

## Docs
`docs/AFTERFALL.md` (scope and status), `docs/BOSS-RIG.md`, `docs/MAP.md` (every coordinate, what is built), `docs/STORY.md`, `docs/STRUCTURE.md`, `STATUS.md`, `DEMO.md`, `DEVPOST.md`.

## Layout
`datapack/` Minecraft (hand-written plus generated map and maze functions), `tools/` the map generator and its tests,
`bridge/` Node (log tail, parser, RCON, Director, dashboard server), `spacetimedb/` database module, `web/` dashboard,
`bot/` the AI companions and the live tests, `replay/` the sample round, `deploy/` server scripts.

All code was written after Oct 30, 2026 for this hackathon. Nothing was copied from older projects. MIT license.
