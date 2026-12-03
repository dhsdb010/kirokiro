# Blocked / needs a human

## Resolved since the first version
- **Datapack never ran in Minecraft:** it now runs on a real 1.21.11 server (Oracle Cloud). Loads with 0 errors. The bot playtest passes 12 of 12 checks: waves of 5 and 7, kills, gold, death, vote to boss.
- **Real RCON:** works against the real server (bridge log: `RCON connected`, commands run).
- **Dashboard never viewed in a browser:** the replay page was checked live at https://dhsdb010.github.io/kirokiro/ (wave 3, players, Director action and feed render).
- **Kills counted non-arena zombies:** fixed. Only zombies tagged `arena_mob` count (advancement `arena:kill_arena_zombie`).

## Still needs a person
1. **Human playtest.** The bot checks that things work, not how they feel: spawn rate, difficulty, boss strength.
2. **Oracle ingress rule.** Open TCP 25570 in the Oracle Console. Do not open 25575 (RCON), 3000 or 8787.
3. **Real LLM.** No API key here. The Director was only tested against a hostile fake model. Set `LLM_URL`, `LLM_API_KEY`, `LLM_MODEL` in `~/.arena.env` on the server, or leave unset for random picks.
4. **Demo video.** Needs a Minecraft client and screen recording. Follow `DEMO.md`.
5. **Devpost submission and rules.** The rules page returned 403 to me. Read it before you submit.

## Known limits
- The bot test needs `online-mode=false` while it runs. Turn it back on after.
- The live dashboard is only reachable through an SSH tunnel. Only the static replay copy is public.
