# Map: lobby, colosseum, game over zone

The map is code. `node tools/build-map.mjs` writes `datapack/data/arena/function/map/*.mcfunction`
(fill and setblock commands). The output is committed, so the server does not need Node to build it.
All three zones float at y = 200, so natural terrain never gets in the way. Players stand at y = 200.

## Build it once (on the server, as op or over RCON)

```
/function arena:map/forceload     # loads the 3 build areas. The first run takes about 20 seconds.
/function arena:map/lobby
/function arena:map/colosseum
/function arena:map/gameover
/function arena:map/stadium
/function arena:lobby/enter       # take everyone to the lobby
```
Building is idempotent: running a function again rebuilds that zone.

## Named coordinates (the game bridge hooks into these)

| Name | x y z | Used by |
|---|---|---|
| LOBBY_SPAWN | 5000.5 200 4986.5 | `lobby/enter`, `match/reset` |
| START_BUTTON | 5000 202 5028 | `lobby/tick` (powered poll) |
| PORTAL_BUTTON (backup) | 5029 202 5008 | `lobby/tick` |
| PORTAL_ZONE | x 5026..5029, y 200..207, z 4997..5003 | `lobby/tick` (walk in = ready) |
| TEAM CARPETS | red 4982, blue 4994, green 5006, yellow 5018, z 4998 (7 x 7) | `lobby/tick` |
| ARENA_CENTER | 5200.5 200 5000.5 | final boss spawn |
| PEN_N / PEN_E / PEN_S / PEN_W | 5200 4960 / 5250 5000 / 5200 5040 / 5150 5000 | `wave/spawn_one_map` |
| ROOM red / blue | 5182 4958 / 5218 4958 | `map/place` |
| ROOM green / yellow | 5182 5042 / 5218 5042 | `map/place` |
| PODIUM x by rank | 1: 5395, 2: 5385, 3: 5405, 4: 5415 (z 5000) | `map/podium` |
| RETURN_BUTTON | 5400 202 5018 | `match/gameover_tick` |
| RACE_BUTTON | 5010 202 5028 | `lobby/tick` starts `race/begin` |
| STADIUM lanes (z of the first block of lane 1..4) | 4992, 4996, 5000, 5004 (3 wide each) | `map/race_place` |
| STADIUM start gates | x 5554 (iron bars until GO) | `map/gates_close`, `map/gates_open` |
| STADIUM finish arch | x 5630 | `race/tick` |

## Flow

```
lobby  -> step on a team carpet (you + both companions join the team)
       -> press START, the backup button, or walk into the portal = ready
       -> all humans ready, or 30 s after the first ready
colosseum -> everyone teleports to the team spawn room, companions beside the player, run starts
          -> wave zombies come out of the 4 pens through 5-wide gates; wave 5 has the final boss
game over -> win or lose, 5 s later: team kills ranked, podium, companions on pedestals
          -> RETURN TO LOBBY = master reset (arena:match/reset)
```

## What is built, what is not

| Spec item | Status |
|---|---|
| Lobby: temple plaza, pads, 4 team carpets, rules boards, shop board, START, portal 7 x 8, backup button | Built and tested |
| Colosseum: oval 88 x 68 with sand floor, 6 seating tiers, wall, glass dome, 4 team rooms, 4 gates and pens | Built, checked in the world |
| Game over zone: podium with 4 platforms, companion pedestals, RETURN button, team results in chat | Built and tested |
| Master reset | Built and tested (teams, mobs, drops, gold, kills, positions, ready flags) |
| Every corridor and gate 3 wide, 3 tall | Gates and tunnels are 5 wide, 4 tall. Checked by `tools/test/map.test.mjs`. |
| Spectator ring under the dome | Not built |
| Per-player score signs on the podium | Not built. Results go to chat and the tab list. |
| Fireworks and banners | Not built |
| Panathenaic stadium: white marble U, 4 team lanes 3 wide, start gates, finish arch, seating both sides and around the curve | Built and tested. A team race with countdown, closing gates, timer and winner works. The "chase" event is not built. |
| Giant maze: keys, traps, interactive walls, exit portal | Not built. The reset has nothing to reset for it yet. |
| Spawn rooms "under the seating" | Rooms sit outside the wall instead, with a tunnel into the arena |
| Companions teleport on "companion pads" at every portal | They are placed beside the player at the team spawn room |
| One team of one human and two companions | Built. With several humans on different teams, the companions join the last team. |

## Tests
- `npm test` includes `tools/test/map.test.mjs`: every opening is at least 3 x 3, every fill fits its loaded area and the size limit, rooms and pens do not overlap.
- `bot/map-test.mjs` runs on the server with a stand-in player: team carpet, START, teleport with companions, wave pens, podium, RETURN, reset. 21 of 21 checks pass.
