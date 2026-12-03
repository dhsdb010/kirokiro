# Game structure: what we take from the Zombies design, and what is new

Concepts only. Every file in this repo was written new after Oct 30, 2026. No code, function names or data
from the older Zombies datapack were copied.

## 1. The structure we follow

| Layer | The Zombies idea | In the Arena | Status |
|---|---|---|---|
| Run lifecycle | setup, start, waves, win or wipe | `arena:setup`, `start`, `wave/*`, `win`, `lose` | Done |
| Waves | Growing counts, gear tiers, boss on set waves | `2 + wave` zombies, 4 gear tiers, final boss on wave 5 | Done |
| Economy | Gold from kills, spend it in shops | Per-player gold, 4 shop items | New (this step) |
| Progression | Better weapons and armor over time | Supply drops on set waves, shop upgrades | Done and new |
| Skills and perks | Active skills, passive upgrades | Speed boost, shield, sharp sword | New (small) |
| Co-op | Teammates, shared risk | Team death limit, AI co-players | Done |
| Boss fights | Big health bar, phases | Boss bar, enrage at half health | New (this step) |
| HUD | Sidebar with round state | Sidebar: wave, zombies, deaths, boss health | New (this step) |
| Stations | Doors, mystery box, upgrade bench | Left out (needs a map) | Later |
| Downed and revive | Teammate lifts you up | Left out (needs a death hook) | Later |

## 2. What is new: AI agents as co-players

Zombies has human teammates only. The Arena adds AI teammates that play the same game, by the same rules:

| Part | What the agent does | What the model may choose | What code does |
|---|---|---|---|
| Fighting | Joins as a real player, hunts, focuses the boss, retreats to heal | A stance from 4 fixed names | Walking, aiming, attacking |
| Shopping | Spends gold with the same `/trigger buy` a human uses | One item number from 0 to 4 | Checks cost, sends the trigger |
| Talking | Short lines at wave start, boss, hurt, win | Nothing | Lines come from fixed lists |

The model never writes text and never runs a command. Bad or odd replies fall back to a plain rule.

## 3. Data flow

```
Minecraft datapack  ->  latest.log  ->  bridge  ->  SpacetimeDB  ->  dashboard
      ^                                   |
      |  fixed RCON templates             +-- Director / votes
      +-----------------------------------+
AI co-players (mineflayer) join the same server as players: no RCON, no admin commands.
```

Only lines made by the server (`say` output) count as game events. A chat message that contains `[ZG]` is ignored,
so a player cannot fake gold or kills by typing it.

## 4. Next steps if time allows

1. Dashboard panel for each AI: stance, gold, last purchase.
2. A downed state: a hurt player waits for a teammate, human or AI, to lift them.
3. More shop items and a second boss.
4. A map with doors and zones, so the AI has places to guard.
