# Devpost write-up: Frankenstein's Arena

Copy each section into the matching Devpost field. Fill the `[ ]` items before you submit.

**Category:** Frankenstein
**Tagline:** A Minecraft zombie round, stitched to a live web dashboard and an AI Director that can only say four things.

---

## Inspiration
Minecraft, a real-time database and an LLM do not belong together. A Minecraft datapack cannot call the network. A database does not know what a zombie is. A language model should never be trusted with a server console. We wanted to see if we could stitch all three into one working thing, and make the stitch safe.

## What it does
A zombie-survival round runs inside Minecraft. A web dashboard shows it live: wave number, round timer, each player's kills, deaths and gold, and an event feed. Spectators open the page and vote for the next curse: spawn a boss, drop loot, or heal everyone. Every 20 seconds an AI Director picks one command too. A winning vote beats the model. The chosen command runs inside the game.

No Minecraft? Open the page with `?replay=1` and it plays a recorded round in the browser.

## How we built it
```
Minecraft datapack -> latest.log -> bridge -> SpacetimeDB -> dashboard (WebSocket)
                                                   ^   |
       Director (LLM, random fallback) + votes ----+   v
                                          command queue -> bridge -> RCON -> Minecraft
```
- **Datapack:** waves, kills, gold, deaths, boss, loot and heal. It prints one `[ZG] ...` log line per event, because a datapack cannot talk to the network.
- **Bridge (Node + TypeScript, no dependencies):** tails the log, parses `[ZG]` lines, writes them to the database, and sends queued commands to the server over RCON. It has its own small RCON client.
- **SpacetimeDB:** five tables and five reducers. Every reducer range-checks its input. The dashboard subscribes over a WebSocket, so there is no polling.
- **Dashboard:** plain HTML, CSS and JavaScript. It falls back to server-sent events if the database is down.
- **Director:** one model call, a strict parser, and a random fallback if the call is slow, fails or returns anything unexpected.

## The part we care about: the Director cannot run arbitrary commands
Letting a model near a server console is how prompt injection becomes a server takeover. So:
- Only four commands exist: `spawn_boss`, `drop_loot`, `taunt`, `heal_all`.
- The bridge builds every RCON string from a fixed template in `bridge/src/commands.ts`.
- The model never writes text. For `taunt` it picks a **number**, and the text comes from a fixed list in code. A bad or out-of-range number becomes phrase 0.
- A 10-minute soak test fed the Director hostile replies: injection text, broken JSON, silent timeouts. Every queued command stayed on the allowlist (0 bad).

## How we tested it
- 15 unit tests: parser (including malformed lines), command rules, Director reply parsing, state, and an RCON client checked against a fake RCON server.
- An integration test: a dashboard vote travels through the database and the bridge and reaches a fake RCON server as exactly one validated command.
- **A headless bot playtest.** A bot joins a real Minecraft 1.21.11 server, fights two waves, dies once, and casts a spectator vote. It checks the wave sizes, the kill, gold and death records in the database, and that the vote spawns a boss in the game. 12 of 12 checks pass.
- The bot test caught a real bug: kills were counted from a vanilla statistic, so normal night zombies near the arena counted too. Kills now come from an advancement that only fires for zombies tagged `arena_mob` (`datapack/data/arena/advancement/kill_arena_zombie.json`). A probe where the bot kills 3 arena zombies and 2 normal ones logs exactly 3 kills.

## How we used Kiro
- **Specs:** `.kiro/specs/arena/` (requirements, design, tasks) drove the build, and we kept them in step with what exists.
- **Steering:** `.kiro/steering/rules.md` fixes the event format and the hard rule that model text never reaches RCON.
- **Hooks:** `.kiro/hooks/test-on-save.kiro.hook` runs the tests whenever a bridge file is saved.
- **Kiro Crew:** a long unattended build ran from a written, phased task list. Blockers went into `BLOCKED.md` instead of being guessed at, and a later audit checked every claim against commits and test output.

## Challenges
- A datapack cannot make network calls, so the log file is the only way out. Every event had to be a stable, parseable line.
- The newest Minecraft release (26.3) was ahead of the bot library, so we pinned the test server to 1.21.11. The datapack's `pack.mcmeta` declares formats 107 to 121.
- Game text is untrusted. Player names are shown with `textContent` only.

## Accomplishments we are proud of
- A model-driven game director with a hard, tested safety boundary.
- A full round that can be tested with no human playing.
- Replay mode, so anyone can see a full round with only Node and a browser, no Minecraft.

## What we learned
Put the safety rule in code, not in the prompt. The model picks from a list, and the list is the policy.

## What's next
More Director commands with their own range checks, a real model tuned for pacing, and public spectator voting hosted online.

## Built with
Minecraft datapacks (`.mcfunction`), Node.js, TypeScript, SpacetimeDB, RCON, plain JavaScript, mineflayer (test bot), Kiro (specs, steering, hooks), Kiro Crew.

## Links
- Code: https://github.com/dhsdb010/kirokiro
- Demo video: [ add the YouTube link ]
- Replay page (a recorded round, no install): https://dhsdb010.github.io/kirokiro/

## Try it
```bash
git clone https://github.com/dhsdb010/kirokiro.git && cd kirokiro
npm run replay      # then open http://127.0.0.1:8787/?replay=1  (Node 22.6+)
```
Full setup with a real server is in `README.md`.

## Before you submit
- [ ] Read the official rules page. I could not open it (it returned 403 for me).
- [ ] Add the video link.
- [ ] Check `.kiro/` shows at the repo root on GitHub.
