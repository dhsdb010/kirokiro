# Summary: Frankenstein's Arena

Kiroween 2026, Frankenstein category. Deadline: Dec 4, 2026, 14:00 PT. Aim to submit by 12:00 PT.

## Live for judges
- Replay page (no install): https://dhsdb010.github.io/kirokiro/ plays a recorded round on a loop.
- Code: https://github.com/dhsdb010/kirokiro

## Finished
- Datapack: start/stop, waves, kill/gold/death/wave/round event lines, boss, loot, heal. Kills count only arena zombies (advancement `arena:kill_arena_zombie`).
- Bridge: log tail, parser, RCON client, Director (random fallback, optional LLM), command queue drain.
- SpacetimeDB module: 5 tables, 5 reducers with range checks.
- Dashboard: wave, timer, players, feed, Director's last action, wave banner, votes. Falls back to SSE. Replay mode at `?replay=1`, and a static copy on GitHub Pages.
- Test server: Oracle Cloud, Minecraft 1.21.11 on port 25570, run by user services `arena-mc`, `arena-db`, `arena-bridge`.
- Tests:
  - 15 unit tests pass.
  - Integration test (vote to fake RCON) passes.
  - Soak test: 0 bad commands from a hostile fake model.
  - Bot playtest on the real server: 12 of 12 checks pass.
  - Kill probe (3 arena + 2 normal zombies): exactly 3 kills logged.
- Docs: README, DEMO.md, DEVPOST.md, specs and steering in `.kiro/`.

## Blocked
See `BLOCKED.md`. Left for a person: a human playtest for feel, the demo video, a real LLM key, the Oracle ingress rule, and the Devpost submission.

## First 3 things to test in game
1. In the Oracle Console, open TCP 25570. In the server console run `whitelist add <you>` and `op <you>`. Join `147.224.35.211:25570`.
2. Open the dashboard through the tunnel: `ssh -i <key> -L 8787:127.0.0.1:8787 ubuntu@147.224.35.211`, then http://127.0.0.1:8787. Run `/function arena:start` and kill zombies. Kills and gold should rise on the page.
3. Click **Spawn boss** on the page. Within 20 seconds a boss should appear and the Director card should say `spawn_boss (vote)`.

## Re-run the bot test
On the server, set `online-mode=false` in `~/arena-mc/server.properties` and restart `arena-mc`. Then run:
`cd ~/kirokiro/bot && set -a && . ~/.arena.env && set +a && node arena-bot-test.mjs`
Set `online-mode=true` again after.
