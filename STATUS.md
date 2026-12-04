# AFTERFALL: status

Updated: Thu Dec 3, 2026, about 5:45 pm PST
Deadline: **Fri Dec 4, 2026, 2:00 pm PT** (aim to submit by noon). About 20 hours left.

- Code: https://github.com/dhsdb010/kirokiro
- Replay page for judges: https://dhsdb010.github.io/kirokiro/
- Boss preview: https://dhsdb010.github.io/kirokiro/boss.html?rig=crusher (also `rig=rotgut`, `rig=overseer`)

## Progress against the v4 brief

| Step | What | Status |
|---|---|---|
| 0 | Move to Minecraft 26.3 | **Blocked.** The bot library supports up to 26.1. The arena stays on **1.21.11** |
| 1 | Boss rebuild | **Done.** Crusher, Rotgut v2, the Overseer (model only) |
| 2 | Arena gaps | **Done.** Score boards per player, relic chase |
| 3 | Economy | **Done.** Workshop, Scrap and Mutagen, Echoes in SpacetimeDB, loadout shop |
| 4 | Bunker base | Not started |
| 5 | Extraction zone | Not started |
| 6 | Story Parts 2 to 5 | Not started. Part 1 and the ending card are done |

## Done since the first playtest (Thu evening, from your feedback)

| Change | Commit |
|---|---|
| Bosses: name plate, Crusher health bar, own sounds, splash hit with longer reach | `554c012` |
| Colosseum in sandstone and red sandstone | `74d7a96` |
| Small podium; you respawn on it if the run ends while you are dead | `9922ba3` |
| Sidebar: wave, zombies left, your kills, coins | `0271f4a` |
| Compact lobby (35 x 35), all buttons in one row | `1e00561` |
| Arena mobs drop no items | `2c7fd2c` |
| Lobby lights (shroomlight, lanterns); no mobs in the lobby | `2173b46`, `2de0753` |
| Mira and Brannock join your team on the carpet | `f80eac6` |
| Imported maps: main lobby, AFK zone, 5 more arenas, arena picker | `42cd5a6` |
| Devpost: longer "How we used Kiro" | `51d2608` |

## Map and travel

| Place | Get there |
|---|---|
| Main lobby (you start here) | `/trigger go set 1` |
| AFK zone | `/trigger go set 2` |
| Game lobby (START, MAZE, RACE, CHASE, workshop) | `/trigger go set 3` |
| Arenas: 1 Colosseum, 2 Shrine, 3 Versatile, 4 Cave, 5 Winter, 6 PvP | in the game lobby: `/trigger pick set 1..6`, then START |

The main lobby, the AFK zone and arenas 2 to 6 are community builds. They are on the server only, not in the repo. They are credited in `docs/ASSETS.md` and disclosed in `DEVPOST.md`.

## Evidence
| Check | Result |
|---|---|
| Unit tests (`npm test`) | 118 / 118 |
| Live suites, full run Thu 7 pm, after all playtest changes and the imported maps | **183 / 183** |
| Live: travel to every place, companion follows | passed (bot) |
| Live: Cave run, zombies and Crusher on the floor, reset | passed (bot) |

## Still to do (needs you)
| # | Task | Time |
|---|---|---|
| 1 | ~~Licence check~~ Done: all builds are BuiltByBit Free EULA (use allowed; credit the creator; no relicensing). Still open: the 5 creator names marked "see its BuiltByBit page" in `docs/ASSETS.md` | 10 min |
| 2 | Play one run in an imported arena (`/trigger pick set 2`, 3, 5 or 6), report odd spawn spots | 15 min |
| 3 | Record the 3-minute demo (`DEMO.md`), upload to YouTube (public) | 1 to 2 h |
| 4 | Put the video link in `DEVPOST.md` | 5 min |
| 5 | Fill in the Devpost form (category Frankenstein), submit by noon PT Fri | 30 min |
| 6 | Stop the companions when done | 1 min |

## Fixed by the live run
- The bridge lost its RCON link when the Minecraft server restarted, so Echo restore, the Director and votes stopped reaching the game. It now logs in again by itself (two new unit tests).
- The map test still stepped on the old red carpet spot.

## Not tested
- A run in arenas 2, 3, 5 and 6.
- The arrival spots in the imported maps were found by a floor scan, not by eye.
- Nobody has played a whole run beside the companions start to finish since the changes.

## Plan to the deadline
| When (PT) | Do |
|---|---|
| Thu evening | Quick test in one imported arena, then record the video |
| Thu night | I run the live suites and fix anything they find |
| Fri morning | Licence check, final read of `DEVPOST.md`, fill in Devpost |
| Fri by 12:00 | Submit |

Stop adding features. Fix only what testing shows.

## Quick commands
```bash
# Start the companions
ssh -i /Users/choionyu/ssh/ssh-key-2026-01-17.key ubuntu@147.224.35.211 'XDG_RUNTIME_DIR=/run/user/$(id -u) systemctl --user start arena-agents'
# Tunnel: game on localhost:25570, dashboard on http://127.0.0.1:8787
ssh -i /Users/choionyu/ssh/ssh-key-2026-01-17.key -L 25570:127.0.0.1:25570 -L 8787:127.0.0.1:8787 ubuntu@147.224.35.211
# Stop the companions
ssh -i /Users/choionyu/ssh/ssh-key-2026-01-17.key ubuntu@147.224.35.211 'XDG_RUNTIME_DIR=/run/user/$(id -u) systemctl --user stop arena-agents'
```
Join with Minecraft 1.21.11 at `localhost:25570` as `dhsdb010`.

Deploy note: the server keeps the imported structure tiles in `~/arena-assets/structure/`. Every datapack deploy copies them back into `world/datapacks/arena/data/arena/structure/`.
