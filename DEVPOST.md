# Devpost write-up: AFTERFALL

Copy each section into the matching Devpost field. Fill the `[ ]` items before you submit.

**Category:** Frankenstein
**Tagline:** A Minecraft survival game played with two AI companions, stitched to a live database and an AI Director that can only choose from fixed lists.

---

## Inspiration
Minecraft, a real-time database and a language model do not belong together. A datapack cannot call the network. A database does not know what a zombie is. A model should never be trusted with a server console. We wanted one working thing that joins all three, plus AI teammates who play next to you, and we wanted the join to be safe.

## What it does
AFTERFALL is a story-driven survival game. After a nuclear war the world mutated. You are a time traveler who arrived by time machine, together with AI companions. Underneath, an alien species is "resetting" Earth. You find that out piece by piece.

**Part 1 (the desert) is playable end to end:**
- A temple lobby with team carpets, ready-up, rules boards and a portal.
- A **colosseum** under a glass dome: 5 waves out of four wave pens, zombies that gear up wave by wave, a supply drop every wave, and a final boss that enrages at half health and calls for help.
- A **stadium** with a team race down 3-wide lanes.
- A **giant maze**: levers open gates (two close again after 30 seconds, never on a player), floors give way, arrows fly, and every team needs 3 keys of its own color to open its door.
- A **game over zone**: podium by team kills, fireworks, banners, and a RETURN button that resets everything.
- A **spectator ring** under the dome for watchers.
- Gold from kills, a five-item shop, and **desert heat**: without a heat shield the sun burns you.
- A story told in fragments: arrival lines, a **Document 01** reward, a journal, and an **ending card** (a radio tower, a signal from a base on the far side of the Moon, "TO BE CONTINUED: CHAPTER 2: MOONFALL").

Spectators open a web dashboard and vote for the next curse (spawn a boss, drop loot, heal). Every 20 seconds an AI Director adds one of its own.

**Two AI teammates**, Mira and Brannock, join the server as real players:
- They follow **the path you walked**, beside and behind you, never in your way.
- They hit what you hit, guard you when you are hurt, and never start fights on their own.
- They teleport to you if they fall 20 blocks behind or get stuck, and they follow you through portals.
- They decide what to buy, and they speak in short lines.
- The dashboard shows each one live: what it is doing, its stance, health, gold, and whether the AI model or a safety rule decided.

No Minecraft? The public page plays a recorded round, including the companions card.

## How we built it
```
Minecraft datapack -> latest.log -> bridge -> SpacetimeDB -> dashboard (WebSocket)
        ^                              |  ^                      ^
        |  fixed RCON templates        |  +-- Director, votes    +-- AI companion reports
        +------------------------------+
AI companions join the server as normal players: no RCON, no admin commands.
```
- **Datapack:** waves, gear tiers, shop, heat, boss, race, maze logic, teams, reset, story. It prints one `[ZG] ...` log line per event, because a datapack cannot talk to the network.
- **The map is code.** A generator (`tools/build-map.mjs`) writes the lobby, colosseum, stadium, maze and game over zone as `fill` commands. The maze comes from a fixed seed, and tests prove it is solvable.
- **Bridge** (Node + TypeScript, no dependencies): tails the log, parses events, writes to the database, sends queued commands to the server over RCON with its own small RCON client, and serves the dashboard.
- **SpacetimeDB:** 6 tables, reducers that range-check every input, live updates over a WebSocket.
- **Companions** (mineflayer): a breadcrumb trail, a formation offset, catch-up teleports through a datapack function, and a brain that is pure, tested code.
- **Dashboard:** plain HTML, CSS and JavaScript, with a fallback to server-sent events and a replay mode.

## The part we care about: the AI cannot run arbitrary commands
Letting a model near a server is how prompt injection becomes a takeover. So:
- The Director has four commands built from fixed templates. For a taunt the model picks a **number**, and the text comes from a fixed list.
- The companions have **no RCON and no admin commands**. The model picks a **stance** and a **shop item number** from fixed lists. A badly hurt companion heals whatever the model says, and the model can only buy what it can afford.
- Companions never read player chat. Their chat lines come from fixed lists.
- **We found and closed a hole:** any player could type `[ZG] gold p=me a=9999` in chat and the bridge would have believed it. The parser now ignores chat lines. There are tests.
- Companion reports to the dashboard are checked against fixed lists and number ranges, from the same machine, with a shared token.
- A 10-minute soak test fed the Director hostile replies (injection text, broken JSON, silent timeouts). Every command stayed on the allowlist.

## How we tested it
- **57 unit tests:** parser and chat spoofing, command rules, Director and companion decisions, the shop, trail and formation math, the rules for the map and maze, validation of reports.
- **Maze proofs:** it is a perfect maze, every team can reach the exit, every lever is reachable before its gate, all 12 key chests are reachable, every gate is 3 wide and 4 tall.
- **Live tests on the real server**, driven by a stand-in player bot: the full match flow lobby to podium and reset (21 of 21 checks), the stadium race and story pieces (17 of 17), the maze, the heat shield and the reset (38 of 38), companions following, teleporting 60 blocks and through a dimension change (8 of 8), the spectator ring, fireworks and the companions' reports (14 of 14).
- The tests found real bugs: a companion that fell off the track floor, a companion that walked off his podium pedestal, normal zombies counted as kills, and a Director boss that would have spawned on the dome roof.

## How we used Kiro
- **Specs:** `.kiro/specs/arena/` (requirements, design, tasks) drove the build and match what exists.
- **Steering:** `.kiro/steering/rules.md` fixes the event format and the safety rules.
- **Hooks:** `.kiro/hooks/test-on-save.kiro.hook` runs the tests whenever a bridge file is saved.
- **Kiro Crew:** a long unattended build ran from written task lists. Blockers went into `BLOCKED.md` instead of being guessed at, and audits checked every claim against commits and test output.

## Challenges
- AI players cannot join an online-mode server, so the server runs in offline mode behind a whitelist and listens only on its own address. People reach it through an SSH tunnel.
- The newest Minecraft (26.3) is ahead of the bot library, so the arena runs on 1.21.11.
- A datapack cannot make network calls, so the log file is the only way out. Every event is a stable, parseable line.
- Companions that follow a trail must never be stuck: pits are shallow dips with one-block steps, and gates never close on a player.

## Accomplishments we are proud of
- AI teammates that behave like teammates (follow, assist, guard), with hard, tested safety limits.
- A whole game structure (lobby, three event zones, podium, reset) generated from code and tested without a human playing.
- Replay mode, so anyone can see a full round with only a browser.

## What we learned
Put the safety rule in code, not in the prompt. The model picks from a list, and the list is the policy.

## What is not built yet (honest list)
Parts 2 to 5 of the story (badlands, snow, ocean, the mothership), the bunker base, the extraction zone, weapon enhancement, a "chase" event, and per-player score signs. They are in the roadmap in `docs/AFTERFALL.md`. The playable game today is Part 1.
We have tested the companions with a stand-in player, not yet with a person playing alongside them.

## What's next
Part 2 (an abandoned research lab and the first lore documents), the bunker and farming loop, the extraction zone, and a datapack-driven companion so the game can move to the newest Minecraft.

## Built with
Minecraft datapacks (`.mcfunction`), Node.js, TypeScript, SpacetimeDB, RCON, mineflayer, plain JavaScript, Kiro (specs, steering, hooks), Kiro Crew.

## Links
- Code: https://github.com/dhsdb010/kirokiro
- Replay page (a recorded round, no install): https://dhsdb010.github.io/kirokiro/
- Demo video: [ add the YouTube link ]

## Try it
```bash
git clone https://github.com/dhsdb010/kirokiro.git && cd kirokiro
npm run replay      # then open http://127.0.0.1:8787/?replay=1  (Node 22.6+)
```
The full game needs a Minecraft server. Setup is in `README.md`.

## Before you submit
- [ ] Read the official rules page. I could not open it (it returned 403 for me).
- [ ] Add the video link.
- [ ] Check `.kiro/` shows at the repo root on GitHub.
- [ ] Say in the write-up that all code was written after Oct 30, 2026 (it is in the README).
