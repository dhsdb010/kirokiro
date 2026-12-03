# AFTERFALL: scope and build plan

A story-driven survival game in Minecraft, played with AI companions. After a nuclear war the world mutated. The
player is a time traveler. Hidden truth: aliens are "resetting" Earth. The player assaults the mothership.

This is a long project. The Kiroween deadline is **Fri Dec 4, 2026, 14:00 PT**. This document sorts the full spec
into what ships by then and what is the roadmap after.

## v4 brief, step 3: economy (workshop + meta currency). Status: BUILT on 1.21.11

The bunker does not exist yet, so the workshop and the loadout shop stand in the lobby (south wall, west of MAZE;
west wall, south of the shop board). They move to the bunker in step 4.

| Item | What was built |
|---|---|
| Enhancement workshop | Hold a sword, press PREVIEW (4975 202 5028) or `/trigger enhance set 1`: chat shows the tier now and next, the damage now and after (for example `5.0 -> 6.2`), the cost, and what you carry. ENHANCE (4979 202 5028) or `/trigger enhance set 2` only works after a preview of the same tier. It takes the materials, adds a +1.2 attack damage modifier, writes the tier into the sword (lore `Enhanced +N`, glint). Tiers 1 to 5. Lobby only. |
| Costs (Scrap / Mutagen) | +1: 4/0, +2: 8/0, +3: 12/1, +4: 16/2, +5: 24/4 |
| Scrap | 1 per arena zombie kill, to the human who killed it. A stopgap source until the extraction zone (step 5) |
| Mutagen | 1 to every human when a boss (Crusher or Rotgut) is killed, by anyone; 2 more each on the win |
| Echoes (meta currency) | Earned: win 10, team place 6/4/2/1, maze escape 5 (whole team), chase escape 5 (carrier), Document 01 the first time 8. Spent in the LOADOUT SHOP: `/trigger loadout set 1` iron sword 15, `2` chainmail chestplate 10, `3` three golden apples 6 |
| Persistence | Every balance change prints `[ZG] echo p=<name> a=<balance>`. The bridge writes it to SpacetimeDB table `profile` (also the best workshop tier). When a player joins, the bridge sends one fixed RCON command that restores the saved balance, and it only ever raises the score. Game money (gold) stays per match. |
| What survives a run start | `player/loadout` no longer clears everything: items marked `af_keep` (enhanced swords, Scrap, Mutagen, loadout gear) stay. No spare stone sword if you already carry a kept sword; armor slots already filled are left alone. Items still drop on death (no keepInventory). |

Safety: the restore command takes a name that must match `[A-Za-z0-9_]{1,16}` and a whole number 0..100000, or nothing is sent. Chat lines never count as events or joins.
26.3 overlay: the boss Mutagen drop is decided in `event/credit` there (the 26.3 advancement cannot check tags).

Live test `bot/workshop-test.mjs`: 31 of 31 (button and trigger paths, refusals, damage 5.0 -> 6.2 -> 7.4, the Mutagen gate at +3, Scrap and Mutagen from real kills, the SpacetimeDB row, the loadout shop, the run start, restore on rejoin). Unit tests: 109.

## v4 brief, step 2: arena gaps. Status: BUILT on 1.21.11

| Item | What was built |
|---|---|
| Per-player score boards in the game over zone | 9 pedestals in a row between the podium and the RETURN button. After a colosseum run or a maze escape, every player gets a board: name, kills, waves survived, keys found, gold. Humans first, the companions' boards beside them. The text is filled in from each player's own scores when the board is placed. The reset removes the boards. |
| Waves survived | +1 for everyone still in the run when a wave is cleared, and +1 on the win |
| Keys found | counted in the maze when the keys a human holds go up. Using keys at the door does not lower it |
| Chase in the Panathenaic stadium | the purple CHASE button. The presser's team runs: the presser carries the Relic (glowing). The runners start past the gates, the hunters behind them. After a 3 s head start the gates open. A hit on the carrier = caught (hunters win). The carrier through the finish arch = escaped (runners win). 60 s limit. Every other team with a human hunts. With no other human team, 3 mutant hounds hunt, so it works solo. The companions follow the carrier on the trail and can take hits for it. |

Live test `bot/chase-score-test.mjs`: 20 of 20 (a hound caught a carrier who stood still after 24 s; a sprinting carrier escaped in 14 s with the companions at most 6.4 blocks behind). All other live suites still pass: 132 checks. Not in the brief but needed: only one event (race, maze or chase) can run at a time.

## Boss models v2: three bosses on one rig. Status: BUILT on 1.21.11

Crusher (mid boss, in the game), Rotgut v2 (final boss, in the game) and the Overseer (Part 5, data and tests only).
The shared proportion rules are unit tests. Live test: 34 of 34. Details: `docs/BOSS-RIG.md`.

## v4 brief, step 1: boss rebuild (custom 3D model and animation). Status: BUILT on 1.21.11 (now superseded by v2 above)

Decision (Dec 3): stay on 1.21.11 and go on past the step 0 gate. Details in `docs/BOSS-RIG.md`.

| Item from the brief | Status |
|---|---|
| a) Model in named parts, one texture atlas, Java JSON item models in the resource pack, about 4 blocks tall | Built: 6 parts (torso with gravestone back, head, 2 arms with the shovel on the right, 2 legs), about 4.2 blocks. Written as data in `tools/rigs/rotgut.mjs`, not in Blockbench |
| b) Invisible core zombie, tags, health, attributes, bossbar, phase logic unchanged, display parts | Built. Parts follow by teleport each tick, not as passengers (reason in BOSS-RIG.md) |
| c) idle, walk, attack, enrage, hurt flash, death animations with display interpolation | Built |
| d) Driven by the spawn function, the phase 2 trigger, hits and death; same `[ZG]` lines | Built |
| e) At most 12 parts, one rigged boss at a time, parts removed on death and reset | Built and tested |
| f) Tests in both maps, phase 2 mid-fight, death to Document and win, no orphans after reset, screenshots | Live test 26 of 26. Screenshots are from the browser preview, not the game client |
| g) Generic rig: the overseer is a second data file | Built: `tools/build-rig.mjs` reads every file in `tools/rigs/` |

Not checked: the look in a real game client (180 degree item display turn, texture).

## Step 0 (v4 brief): migrate to 26.3. Result: BLOCKED at the regression gate

Tried on Thu Dec 3, 2026, on a second test server (`~/arena-mc263`, port 25571, RCON 25576). The live arena stays on 1.21.11.

| Check | Result |
|---|---|
| Server Java | OpenJDK 25.0.3. Meets the Java 25 requirement for 26.3. |
| Datapack on vanilla 26.3 | **Broke**: the server refused to start ("Registry loading errors" in `arena:kill_arena_zombie`). 26.3 changed advancement entity conditions: one object instead of a list, `type` instead of `condition`, `minecraft:entity_type` in the predicate, and no NBT check in vanilla's own files. |
| Fix | A datapack **overlay**: `pack.mcmeta` now covers formats 94 (1.21.11) to 121 (26.3). The 26.3 versions of the advancement and kill logic live in `datapack/afterfall_26_3/` and load only on 26.3. The arena check moved into the reward function (the dead zombie still has its `arena_mob` tag and health 0). |
| After the fix | 26.3 starts clean. `setup`, `map/lobby` and a wave run work over RCON. 1.21.11 still loads its own files: the kill probe gives 3 of 3, and the lobby-to-podium flow passes 21 of 21. |
| RCON and `[ZG]` log lines on 26.3 | RCON works on 26.3. Log lines were not re-checked with players, because no bot could stay on the server. |
| **AI companions on 26.3** | **Blocked.** mineflayer 4.39 (the newest) supports up to 26.1, and vanilla 26.3 rejects 26.1 clients. Paper 26.3 (build 273) with ViaVersion and ViaBackwards 5.12.3 lets a 26.1 bot join, but the server drops it within about a second ("Invalid move player packet received"). |
| Regression gate | **Failed.** The companion and live tests need bots, and bots cannot stay on 26.3. Per the brief, work stops here. Steps 1 to 6 are not started. |

Ways forward:
1. Keep the arena on 1.21.11 until mineflayer supports 26.3. The datapack already runs on both, so the switch is a server jar swap and a test run.
2. Rewrite the companions as datapack-driven entities, which need no client protocol. This is a redesign of a working system and takes days.
3. Find and fix the movement packet that ViaBackwards translates wrongly from 26.1. The time cost is unknown.

26.3 content (cushions, straw beds, poplar, abandoned camps, wool and concrete stairs) is not used yet. It needs the 26.3 server.

## Platform

| Item | Decision |
|---|---|
| Version | Arena runs on **1.21.11**, which meets "1.21.11 or newer". The newest release is 26.3. |
| Why not 26.3 | The companion bots use mineflayer. Its data goes up to 26.1 only, so bots cannot join a 26.x server yet. Moving up means switching the companions to datapack-driven entities. |
| Eligibility | AFTERFALL must grow from this repo (started after Oct 30). Do not import code or maps from the older Zombies pack. |

## The 8 build steps

| # | Step | Status | Fits the deadline? |
|---|---|---|---|
| 1 | Version update | Already on 1.21.11 (see above) | Done |
| 2 | Companion follow system | **Built and tested** | Done |
| 3 | Lobby and arena v3 | **All three zones built and tested**: lobby, colosseum with spectator ring, Panathenaic stadium, giant maze, game over zone with fireworks and banners, teams, ready-up, portal and master reset (see `docs/MAP.md`). Missing: per-player score signs, the chase event. | Done, with small gaps |
| 4 | Economy, shop, enhancement | Gold, a 5-item shop (including the desert heat shield) and AI shopping built. Enhancement bench and meta-currency not started. | Partly |
| 5 | Bunker base | Not started | No |
| 6 | Extraction zone | Not started | No |
| 7 | Story parts 1 to 5 | **Part 1 slice built and tested** (arrival, Document 01, journal). Parts 2 to 5 not started. See `docs/STORY.md`. | Part 1 only |
| 8 | Ending and easter egg | **Ending card built and tested** (radio tower, Moon base signal, "TO BE CONTINUED: CHAPTER 2: MOONFALL") | Done as a text scene |

## Step 2: companion follow (built)

| Requirement | How it works | Test result (real server) |
|---|---|---|
| Follow the player's recorded trail | The player's position is recorded as breadcrumbs. The companion walks the trail, not its own route. | Mira averaged 2.0 blocks from the player, Brannock 5.2 |
| Formation offset | Each companion stands 3.2 blocks back on the trail and 1.6 blocks to one side (Mira left, Brannock right) | Never ahead of the player (0 of 96 samples) |
| Attack the player's target | The target is the zombie the player just hit. Companions never start a fight on their own. | Unit-tested rules; not tried in a live fight |
| Defend the player | When the player is hurt, the companion hits the nearest enemy next to the player. Self-defence only if an enemy is within 2.5 blocks of the companion. | Unit-tested rules; not tried in a live fight |
| Hold still on the podium | After a win or loss the companions stay on their pedestals until the lobby reopens | 21 of 21 map flow checks |
| 20+ blocks behind, or stuck 3 s | The companion sets `/trigger rescue`. A datapack function teleports it beside the player. | 60-block jump: both beside the player within 0.5 s |
| Teleport through portals | If no human is in the companion's dimension, the datapack teleports it to the human's dimension | Both followed into the Nether within 0.5 s |

Safety: the companion still has no admin rights. The teleport is a datapack function that only runs for the two
named companions and only moves them to a human.

## Step 7 slice: Part 1, Desert (proposal, not built)

- Reuse the current run: 5 waves, final boss, shop, companions.
- Add the premise as short title lines: arrival by time machine, first mutants, finding the bunker.
- A final boss drop: a written book, "Document 01". A journal command lists collected documents.
- Gear for the biome: a heat-protection item bought in the shop.
- Ending card after the boss: "TO BE CONTINUED. CHAPTER 2: MOONFALL."

## After the hackathon

Steps 3, 5, 6 and 7 (parts 2 to 5) need a built world: a lobby, arena set pieces, an underground bunker, a raid map,
and five biome zones. That is mostly map building, not code, and is weeks of work. The datapack side should be
built per step, with a test for each, as was done for step 2.
