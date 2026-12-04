# AFTERFALL: status

Updated: Thu Dec 3, 2026, about 4:10 pm PST
Deadline: **Fri Dec 4, 2026, 2:00 pm PT** (aim to submit by noon). About 22 hours left.

- Code: https://github.com/dhsdb010/kirokiro
- Replay page for judges: https://dhsdb010.github.io/kirokiro/
- Boss preview: https://dhsdb010.github.io/kirokiro/boss.html?rig=crusher (also `rig=rotgut`, `rig=overseer`)

## Progress against the v4 brief

| Step | What | Status |
|---|---|---|
| 0 | Move to Minecraft 26.3 | **Blocked.** The bot library supports up to 26.1, so the AI companions cannot join. The arena stays on **1.21.11**. A 26.3 overlay is in the datapack. |
| 1 | Boss rebuild | **Done and tested.** Three custom 3D models on one rig: Crusher (mid boss), Rotgut v2 (final boss), the Overseer (Part 5, model only) |
| 2 | Arena gaps | **Done and tested.** Score board per player in the game over zone, relic chase in the stadium |
| 3 | Economy | **Done and tested.** Enhancement workshop (preview, then enhance; Scrap and Mutagen), Echoes saved in SpacetimeDB, loadout shop. Stands in the lobby until the bunker exists |
| 4 | Bunker base | Not started |
| 5 | Extraction zone | Not started |
| 6 | Story Parts 2 to 5 | Not started. Part 1 and the ending card are done |

Earlier work, all done and tested: companion follow system, lobby, colosseum, stadium race, giant maze, game over zone, spectator ring, fireworks, master reset, gold and the 5-item shop, desert heat, Story Part 1, dashboard, Director safety.

## Evidence
| Check | Result |
|---|---|
| Unit tests (`npm test`) | 109 / 109 |
| Live: lobby to podium to reset | 21 / 21 |
| Live: stadium race and story pieces | 17 / 17 |
| Live: maze, traps, keys, doors, reset, heat shield | 38 / 38 |
| Live: companions follow, 60-block catch-up, dimension change | 8 / 8 |
| Live: spectator ring, fireworks, banners, companion reports | 14 / 14 |
| Live: boss models | 34 / 34 |
| Live: chase and score boards | 20 / 20 |
| Live: workshop, Echoes, loadout shop, restore on rejoin | 31 / 31 |
| All live checks, one run on Thu Dec 3 | **183 / 183** |

Last commit: `ea6659d` on main.

## Found and fixed on the way
A companion falling off the track floor. A companion walking off his podium pedestal. Normal zombies counted as kills. A chat message that could fake kills and gold. A Director boss that could spawn on the dome roof.

## Open choice
Items drop on death (keepInventory is off), so an enhanced sword can be lost in the arena. Keep it, or turn keepInventory on.

## Still to do (needs you)
| # | Task | Time |
|---|---|---|
| 1 | Read the Devpost rules page (it returned 403 to me) | 15 min |
| 2 | Start the companions, join through the tunnel, accept the resource pack | 5 min |
| 3 | Play one run. Check the bosses face you, the companions follow, the workshop works | 20 min |
| 4 | Tell me what felt wrong | 5 min |
| 5 | Record the 3-minute demo (`DEMO.md`) | 1 to 2 h |
| 6 | Upload it and put the link in `DEVPOST.md` | 15 min |
| 7 | Check `.kiro/` shows at the repo root on GitHub | 2 min |
| 8 | Fill in the Devpost form (category Frankenstein) and submit by noon PT Fri | 30 min |
| 9 | Stop the companions | 1 min |

## Not tested
Nobody has played beside the companions yet. Nobody has seen the boss models in a real game client. All live tests use a stand-in player bot.

## Plan to the deadline
| When (PT) | Do |
|---|---|
| Thu evening | Play a run, report problems, record the video |
| Fri morning | Read the rules, final check, fill in Devpost |
| Fri by 12:00 | Submit |

Stop adding features. Steps 4 to 6 will not fit. Fix only what the playtest shows.

## Quick commands
```bash
# Start the companions (they are off now)
ssh -i /Users/choionyu/ssh/ssh-key-2026-01-17.key ubuntu@147.224.35.211 'XDG_RUNTIME_DIR=/run/user/$(id -u) systemctl --user start arena-agents'
# Tunnel: game on localhost:25570, dashboard on http://127.0.0.1:8787
ssh -i /Users/choionyu/ssh/ssh-key-2026-01-17.key -L 25570:127.0.0.1:25570 -L 8787:127.0.0.1:8787 ubuntu@147.224.35.211
# Stop the companions
ssh -i /Users/choionyu/ssh/ssh-key-2026-01-17.key ubuntu@147.224.35.211 'XDG_RUNTIME_DIR=/run/user/$(id -u) systemctl --user stop arena-agents'
```
In the game: `/function arena:lobby/enter`, then carpet and START. Join with Minecraft 1.21.11 at `localhost:25570`. You are whitelisted as `dhsdb010`.
Workshop: hold a sword, press PREVIEW, then ENHANCE (south wall, far west). Loadout shop: `/trigger loadout set 1..3`.
