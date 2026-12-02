# Demo script (3:00)

Screen: Minecraft on the left, dashboard (http://127.0.0.1:8787) on the right. Bridge and database already running. Round not started.

| Time | Do | Say |
|---|---|---|
| 0:00 | Show the title and both windows | "Minecraft on the left. A live dashboard on the right. Three technologies that do not belong together." |
| 0:15 | Type `/function arena:start` | "A datapack runs the round. It prints one log line per event." |
| 0:25 | Wave 1 appears. The banner flashes on the page | "A bridge reads the log and writes to SpacetimeDB. The page subscribes over a WebSocket. No polling." |
| 0:45 | Kill zombies. Point at kills and gold rising | "Kills and gold update as they happen." |
| 1:05 | Show the **Director last action** card. Wait for a taunt in chat | "Every 20 seconds an AI Director picks one command. Taunt text comes from a fixed list. The model only picks a number." |
| 1:30 | Open the page on a phone or a second tab. Click **Spawn boss** | "A spectator votes." |
| 1:45 | Boss appears in game | "The vote becomes a database row, then a validated RCON command. The boss is real." |
| 2:00 | Show `bridge/src/commands.ts` | "Only four fixed commands can ever reach the server. Model output never becomes a command." |
| 2:20 | Show the soak result: 584 commands, 0 bad | "We fed the Director injection text and broken replies. All commands stayed on the allowlist." |
| 2:35 | Stop the round. Open `?replay=1` | "No Minecraft? Replay mode plays a full round in the browser." |
| 2:50 | Show `.kiro/` | "Built with Kiro specs, steering and hooks." |

## Before recording
- Run the playtest once. Check the boss spawns and the taunt shows in chat.
- Set `LLM_URL`, `LLM_API_KEY` for a real model, or leave unset for random picks.
- Use two player names so the table has more than one row.
