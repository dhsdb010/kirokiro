# AFTERFALL

Kiroween 2026, category **Frankenstein**. A story-driven survival game in Minecraft, played with two AI companions,
stitched to a real-time database, a live web dashboard and an AI Director. Built new for this hackathon.

After a nuclear war the world mutated. You are a time traveler who arrived by time machine, with an AI companion beside you.
You do not know that something above is "resetting" the Earth.

**What it is today:** a wave-survival game in six arenas (10 to 128 mobs per wave, up to 100 waves), 10 bosses with
their own 3D models (some fly), 9 guns, an ARMORY shop, and two AI squadmates you command with the G key.
Story Part 1 (the desert) is playable. Not built yet: the bunker, the extraction zone, and story Parts 2 to 5.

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
| Main lobby | Where you join. A game panel: team carpets (Mira and Brannock join your team), START, PREVIEW and ENHANCE, and the MAZE, RACE and CHASE buttons. Travel: `/trigger go set 1..8` (1 lobby, 2 AFK zone, 3 old temple lobby, 4..8 arenas). Pick the arena: `/trigger pick set 1..6` |
| Arenas | Six: the Colosseum (ours, the short one: 7 waves, Rotgut on the last), the Shrine (35 waves, bosses at 14 and 35), the Versatile Arena (50 waves, a boss every 10), the Cave (77 waves, 7 bosses), and the Winter and PvP arenas (ultimate: 100 waves, a boss every 10). Mobs drop nothing; you keep your inventory during a run. A wave that lasts over 2 minutes makes its mobs glow, so you can find the last ones. No monster can stay on the podium |
| Waves | 3, 2, 1 countdown, then every mob spawns at once at random points. Clear the wave to start the next one and wake downed teammates. 10 mobs at wave 1, 20 at 10, 68 at 50, 128 at 100. Core mob pools by wave, extra pools from waves 8, 20, 46 and 72 (10% rising to 30%), and gear tiers 0 to 7 (leather up to netherite with enchantments). The run is lost when the whole team, companions included, is down at once |
| Bosses | 10 bosses, each with its own ability and 5 shared attack patterns (slam, shockwave, orbs, charge, eruption, with combos): Rotgut, the Pale Matron, Sandcaller, Tidebreaker, Ironclad, the Ember Choir, the Breeze Tyrant, the Brute King, the Hollow Knight, the Heart of the Breach. 19 custom 3D models made from display entities, with a name plate, a health bar and their own sounds. Four bosses fly: they circle above you and swoop. Five have two looks, picked at random per spawn. Preview: [boss.html](https://dhsdb010.github.io/kirokiro/boss.html?rig=lich_lord). Resource pack: offered on join |
| Guns | 9 guns on a carrot on a stick: Pistol, Rifle, Flamethrower, Blow Dart, Sniper, Elder Gun, Zapper, Gold Digger, Rail Gun. Right-click fires, Q reloads, ★ versions upgrade them. Every hit flashes and pushes back. You start with a Pistol and food |
| ARMORY | An NPC in the arena. Right-click it for a window of buttons: medkit, shield, swords, armor, bow, every gun, ammo, and an upgrade for the gun in your hand. Paid in coins from kills (`/trigger buy set 1..21` also works) |
| Colosseum (story mode) | An oval arena under a glass dome with 4 wave pens and a supply drop every wave. Crusher (mid boss, when the Director or a vote calls it) and Rotgut (final boss, enrages at half health) |
| Stadium | A white marble U with 4 team lanes. **Race:** countdown, gates open, first team across the finish arch wins. **Chase:** carry the glowing relic to the arch before the hunters (other teams, or 3 mutant hounds when you play alone) land a hit. 60 s |
| Giant maze | 17 x 17 cells, 3-wide corridors. Levers open gates, floors give way, arrows fly. Find 3 keys of your color, open your door, step on the pad |
| Game over zone | Podium by team kills, fireworks and banners, a score board per player (kills, waves survived, keys, gold), a RETURN button that resets everything |
| Spectator ring | `/trigger spectate set 1` to watch a run from a raised ring under the dome |
| Economy | Kills pay coins (per match), shown on your team's sidebar with the wave, mobs left and your kills. The desert burns anyone without a heat shield |
| Workshop | Hold a sword, press PREVIEW to see the cost and the damage before and after, then ENHANCE. +1.2 damage per tier, up to +5, paid in Scrap (arena kills) and Mutagen (bosses) |
| Echoes | A currency that outlives the match: earned by winning, placing, escaping the maze or the chase, and Document 01. Spent in the lobby loadout shop (`/trigger loadout set 1..3`). Saved in SpacetimeDB and restored when you join again |
| Story, Part 1 | Arrival lines, **Document 01** as the win reward, a journal (`/trigger journal set 1`), and an ending card: radio tower, a signal from the Moon, "TO BE CONTINUED: CHAPTER 2: MOONFALL" |

![Crusher, Rotgut and the Overseer](media/boss/all-bosses.png)

**Demo video (2:38):** https://youtu.be/15T8HyMYC7k

## The AI companions

Mira (aggressive scout) and Brannock (steady guardian) play as real players.

- **Follow mode:** they walk the path you walked (a trail of breadcrumbs), beside and behind you, never in your way. No route planning.
- **Combat:** they hit what you hit and guard you when you are hurt. Without an order they never start fights on their own.
- **Squad orders:** press **G** (or the pause menu button, or `/trigger order`) for ATTACK, DEFEND ME, RETREAT, FOCUS BOSS,
  HOLD POSITION, COME TO ME and FOLLOW. An order holds until FOLLOW or a new run. The datapack sends the companions one fixed
  `[ZG] order` line from a fixed list; they still never read player chat.
- **AI camera:** a second account can ride inside a companion's head as a spectator, to film its point of view:
  `/trigger cam set 1` (Mira), `2` (Brannock), `3` (stop).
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
npm test      # 284 tests: parser (and chat spoofing), commands, Director, companions and squad orders, shop,
              # map and maze rules, 19 boss models (proportions, ground clearance, glow), waves, bosses, guns, camera,
              # and 5 property-based tests (bridge/test/property.test.ts)
PBT_SEED=7 PBT_RUNS=20000 node --test bridge/test/property.test.ts   # more hostile cases, another seed
```
The property tests throw thousands of hostile inputs (prompt injection, RCON text, broken JSON, fake `[ZG]` chat) at the
Director, the parser, the dashboard reports, the companion brain and the squad orders. The property: every output is on
a fixed list.
Live tests run on the server with a stand-in player: `bot/map-test.mjs` (lobby to podium and reset), `bot/race-story-test.mjs`,
`bot/maze-test.mjs`, `bot/follow-test.mjs` (trail, rescue, portals), `bot/ring-fx-agents-test.mjs`, `bot/boss-test.mjs`,
`bot/chase-score-test.mjs`, `bot/workshop-test.mjs`: 184 live checks. Probes for the newer parts (waves 1 to 100, all 10
bosses, guns, ARMORY, squad orders, AI camera) add about 30 more. The last full run on Dec 4 passed all of them.
`npm run integration` and `npm run soak` cover the vote path and the Director against a hostile fake model.

## Built with Kiro
- **Specs:** `.kiro/specs/arena/` (requirements, design, tasks) drove the build and match what exists.
- **Steering:** `.kiro/steering/rules.md` fixes the event format and the safety rules above.
- **Hooks:** `test-on-save` (tests when a bridge file is saved), `safety-pbt-on-save` (the property tests when the AI
  boundary changes), `rig-on-save` (rebuild and test the boss models when a model file changes), in `.kiro/hooks/`.
- **Property-based tests:** `bridge/test/property.test.ts`, seeded, thousands of hostile inputs per property.
- **Kiro Crew:** the long build ran from written task lists, with blockers logged and later audits checked against commits and test output.

## Docs
`docs/AFTERFALL.md` (scope and status), `docs/BOSS-RIG.md`, `docs/MAP.md` (every coordinate, what is built), `docs/STORY.md`, `docs/STRUCTURE.md`, `STATUS.md`, `DEMO.md`, `DEVPOST.md`.

## Layout
`datapack/` Minecraft (hand-written plus generated map and maze functions), `tools/` the map generator and its tests,
`bridge/` Node (log tail, parser, RCON, Director, dashboard server), `spacetimedb/` database module, `web/` dashboard,
`bot/` the AI companions and the live tests, `replay/` the sample round, `deploy/` server scripts.

All code was written after Oct 30, 2026 for this hackathon. Nothing was copied from older projects. MIT license.
The main lobby, the AFK zone and five arenas are free BuiltByBit community builds (Free EULA, credit required). They stay
on the game server and are not in this repo; creators are credited in `docs/ASSETS.md`.
