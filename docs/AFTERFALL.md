# AFTERFALL: scope and build plan

A story-driven survival game in Minecraft, played with AI companions. After a nuclear war the world mutated. The
player is a time traveler. Hidden truth: aliens are "resetting" Earth. The player assaults the mothership.

This is a long project. The Kiroween deadline is **Fri Dec 4, 2026, 14:00 PT**. This document sorts the full spec
into what ships by then and what is the roadmap after.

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
