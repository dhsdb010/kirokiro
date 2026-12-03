# Frankenstein's Arena: status and plan

Updated: Wed Dec 2, 2026, 21:35 PT
Deadline: **Fri Dec 4, 2026, 14:00 PT** (submit by 12:00 PT). About 40 hours left.
Category: Kiroween 2026, Frankenstein.

- Code: https://github.com/dhsdb010/kirokiro (main at `f574ae4`)
- Replay page for judges: https://dhsdb010.github.io/kirokiro/

---

## 1. What it is

A Minecraft zombie round, stitched to a live web dashboard and an AI Director.
Spectators vote. The Director picks a command. Both end up as real commands in the game.

```
Minecraft datapack -> latest.log -> bridge -> SpacetimeDB -> dashboard (WebSocket)
                                                   ^   |
       Director (LLM, random fallback) + votes ----+   v
                                          command queue -> bridge -> RCON -> Minecraft
```

---

## 2. Progress so far

### Build

| Part | Status | Where |
|---|---|---|
| Datapack: waves, kills, gold, deaths, boss, loot, heal | Done, runs on a real server | `datapack/` |
| Arena-only kill counting | Done | `datapack/data/arena/advancement/kill_arena_zombie.json` |
| Bridge: log tail, parser, RCON, command queue | Done | `bridge/src/` |
| Director: 4 commands, fixed taunt list, random fallback | Done | `bridge/src/director.ts`, `commands.ts` |
| SpacetimeDB: 5 tables, 5 reducers, range checks | Done | `spacetimedb/src/index.ts` |
| Dashboard: wave, timer, players, feed, votes, banner | Done | `web/` |
| Replay mode (local and online) | Done | `?replay=1`, GitHub Pages |
| Oracle test server (1.21.11, port 25570) | Running | `deploy/oracle-setup.sh` |
| Kiro specs, steering, hook | Done, match the build | `.kiro/` |
| Docs | Done | `README.md`, `DEMO.md`, `DEVPOST.md`, `SUMMARY.md`, `BLOCKED.md` |
| MIT license | Done | `LICENSE` |

### Tests

| Test | Result |
|---|---|
| Unit tests (`npm test`) | 15 / 15 pass |
| Vote -> database -> bridge -> RCON (fake server) | Pass |
| Director soak, hostile fake model, 10 min | 0 bad commands |
| Bot playtest on the real server | 12 / 12 pass |
| Kill probe: 3 arena + 2 normal zombies | Exactly 3 kills logged |
| Replay page checked in a browser | Renders: wave 3, players, feed |

### Bugs found and fixed

| Bug | Fix |
|---|---|
| `pack.mcmeta` rejected by new Minecraft | `min_format` 107, `max_format` 121 |
| Normal night zombies counted as kills | Kills come from an advancement on `arena_mob` zombies |
| Two kills in one tick logged as one | Advancement fires once per kill |
| Setup script would clash with live servers on 25565/25566 | Arena uses 25570 and its own folder |
| A tracked build file (`spacetimedb/dist/`) | Untracked, in `.gitignore` |

### Timeline

| When | What |
|---|---|
| Dec 1, 14:29 | Spec, design, tasks, steering |
| Dec 1, 14:33 to 14:41 | Datapack, bridge, SpacetimeDB, dashboard, tests |
| Dec 1, 19:07 to 19:25 | Docs, license, Oracle setup script |
| Dec 2, 19:58 to 20:02 | Deployed to the Oracle server |
| Dec 2, 21:11 to 21:30 | Bot playtest, kill fix |
| Dec 2, 21:34 | Replay page online |

---

## 3. What is left (needs you)

| # | Task | Why only you | Time |
|---|---|---|---|
| 1 | Open TCP 25570 in the Oracle Console | Needs your Oracle login | 5 min |
| 2 | `whitelist add <you>` and `op <you>` in the server console | Your account name | 2 min |
| 3 | Play one full round yourself | Feel: spawn rate, difficulty | 20 min |
| 4 | Record the 3-minute demo (`DEMO.md`) | Needs a Minecraft client | 1 to 2 h |
| 5 | Upload the video, add the link to `DEVPOST.md` | Your YouTube account | 15 min |
| 6 | Read the official rules page | It returned 403 to me | 15 min |
| 7 | Submit on Devpost | Your account | 30 min |

Optional: set a real LLM key in `~/.arena.env` on the server (`LLM_URL`, `LLM_API_KEY`, `LLM_MODEL`). Without it the Director picks at random, which still works for the demo.

---

## 4. What to build next (only if time allows)

Do these in order, and only after tasks 1 to 4 above are done. Each one is small.

| # | Build | Size | Why |
|---|---|---|---|
| 1 | Tune from your playtest (zombie count, boss health, gold) | 30 min | Make the demo feel right |
| 2 | Show the taunt text on the dashboard | 30 min | The Director's best moment is visible on video |
| 3 | Boss alert banner on the page | 20 min | Clear "the vote did this" moment |
| 4 | Auto-rebuild the GitHub Pages copy on push | 30 min | The public page never goes stale |

Do not build after the morning of Dec 4. Only fix and submit.

---

## 5. Plan to the deadline

| When (PT) | Do |
|---|---|
| **Wed Dec 2, tonight** | Tasks 1 to 3: open the port, join, play one round. Send me any problem. |
| **Thu Dec 3, morning** | Fix what the playtest found. Optional: build items 1 to 3 from section 4. |
| **Thu Dec 3, afternoon** | Record the demo with `DEMO.md`. Upload it. |
| **Thu Dec 3, evening** | Read the rules. Finish `DEVPOST.md`. Fill in the Devpost form as a draft. |
| **Fri Dec 4, by 10:00** | Final check: repo, `.kiro/` at the root, replay page, video link. |
| **Fri Dec 4, by 12:00** | Submit. (Hard deadline 14:00.) |

---

## 6. Risks

| Risk | What to do |
|---|---|
| No time to record the video | Record the replay page plus the bot test log. That is better than no video. |
| A rule we missed (the page was blocked to me) | Read it first thing tomorrow. |
| The server breaks during recording | `systemctl --user restart arena-mc arena-bridge` on the server. |
| Leaving the server open to bots | Keep `online-mode=true` and the whitelist on. Never open 25575, 3000 or 8787. |

---

## 7. Quick commands

```bash
# On your laptop: dashboard through a tunnel
ssh -i /Users/choionyu/ssh/ssh-key-2026-01-17.key -L 8787:127.0.0.1:8787 ubuntu@147.224.35.211
# then open http://127.0.0.1:8787

# On the server: status and logs
systemctl --user status arena-mc arena-db arena-bridge
journalctl --user -u arena-bridge -f
tail -f ~/arena-mc/logs/latest.log

# In the game
/function arena:start
/function arena:stop

# Locally: tests and replay
npm test
npm run replay   # then open http://127.0.0.1:8787/?replay=1
```
