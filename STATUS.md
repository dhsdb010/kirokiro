# AFTERFALL: status

Updated: Thu Dec 3, 2026, about 2:10 pm PST
Deadline: **Fri Dec 4, 2026, 2:00 pm PT** (aim to submit by noon). About 24 hours left.

- Code: https://github.com/dhsdb010/kirokiro
- Replay page for judges: https://dhsdb010.github.io/kirokiro/

## Progress against the brief

| Step | What | Status |
|---|---|---|
| 1 | Latest Minecraft | Arena runs on **1.21.11**. The newest is 26.3, but the bot library supports up to 26.1, so the AI companions could not join. |
| 2 | Companion follow system | **Done and tested** (trail, formation, 20-block and 3-second catch-up, portals, combat rules) |
| 3 | Lobby and arena v3 | **Done and tested**: lobby, colosseum, stadium race, giant maze, game over zone, spectator ring, fireworks, banners, reset. Missing: per-player score signs, the chase event |
| 4 | Economy, shop, enhancement | Gold, 5-item shop (with the desert heat shield) and AI shopping **done**. Enhancement bench and meta-currency not started |
| 5 | Bunker base | Not started |
| 6 | Extraction zone | Not started |
| 7 | Story Parts 1 to 5 | **Part 1 done** (arrival, Document 01, journal). Parts 2 to 5 not started |
| 8 | Ending and easter egg | **Done** as a text scene (radio tower, signal from the Moon, "TO BE CONTINUED: CHAPTER 2: MOONFALL") |

## Evidence
| Check | Result |
|---|---|
| Unit tests (`npm test`) | 57 / 57 |
| Live: lobby to podium to reset | 21 / 21 |
| Live: stadium race and story pieces | 17 / 17 |
| Live: maze, traps, keys, doors, reset, heat shield | 38 / 38 |
| Live: companions follow, 60-block catch-up, dimension change | 8 / 8 |
| Live: spectator ring, fireworks, banners, companion reports | 14 / 14 |
| Live dashboard with the companions running | AI COMPANIONS card updates (stance, action, health, gold, who decided). Seen in a screenshot during a real run |

## Found and fixed on the way
A companion falling off the track floor. A companion walking off his podium pedestal. Normal zombies counted as kills. A chat message that could fake kills and gold. The Director's boss command could have placed the boss on the dome roof in the colosseum (fixed in the last step).

## Still to do (needs you)
| # | Task | Time |
|---|---|---|
| 1 | Play one run yourself with the companions: join through the tunnel, `/function arena:lobby/enter`, step on a carpet, press START | 20 min |
| 2 | Tell me what felt wrong | 5 min |
| 3 | Record the 3-minute demo (`DEMO.md`) | 1 to 2 h |
| 4 | Upload it and put the link in `DEVPOST.md` | 15 min |
| 5 | Read the Devpost rules page (it returned 403 to me) | 15 min |
| 6 | Fill in the Devpost form and submit by noon PT Fri | 30 min |

## Not tested
Nobody has played beside the companions yet. All live tests use a stand-in player bot.

## Plan to the deadline
| When (PT) | Do |
|---|---|
| Thu afternoon | Play a run, report problems |
| Thu evening | Record and upload the video |
| Fri morning | Read the rules, final check, fill in Devpost |
| Fri by 12:00 | Submit |

Stop adding features. Fix only what the playtest shows.

## Quick commands
```bash
# Tunnel: game on localhost:25570, dashboard on http://127.0.0.1:8787
ssh -i /Users/choionyu/ssh/ssh-key-2026-01-17.key -L 25570:127.0.0.1:25570 -L 8787:127.0.0.1:8787 ubuntu@147.224.35.211
# On the server: start and stop the companions
systemctl --user start arena-agents
systemctl --user stop arena-agents
```
In the game: `/function arena:lobby/enter`, then carpet and START. Join with Minecraft 1.21.11 at `localhost:25570`. You are whitelisted as `dhsdb010`.
