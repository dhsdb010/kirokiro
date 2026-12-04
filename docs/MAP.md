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
/function arena:map/maze
/function arena:maze/reset        # fill the key chests and arm the traps
/function arena:lobby/enter       # take everyone to the lobby
```
Building is idempotent: running a function again rebuilds that zone.

## Named coordinates (the game bridge hooks into these)

| Name | x y z | Used by |
|---|---|---|
| LOBBY_SPAWN | 5000.5 200 4986.5 | `lobby/enter`, `match/reset` |
| START_BUTTON | 5000 202 5016 | `lobby/tick` (powered poll) |
| PORTAL_BUTTON (backup) | 5017 202 5008 | `lobby/tick` |
| PORTAL_ZONE | x 5014..5017, y 200..207, z 4997..5003 | `lobby/tick` (walk in = ready) |
| TEAM CARPETS | red 4989, blue 4996, green 5004, yellow 5011, z 4997 (5 x 5) | `lobby/tick` |
| MAZE / CHASE buttons | 4994 / 5012, y 202, z 5016 | `lobby/tick` |
| WORKSHOP PREVIEW / ENHANCE | 4985 / 4989, y 202, z 5016 | `lobby/tick` (one action per press) |
| Lobby size | 35 x 35 inside the wall (x, z 4983..5017), floor lights against night spawns | `map/lobby` |
| ARENA_CENTER | 5200.5 200 5000.5 | final boss spawn |
| PEN_N / PEN_E / PEN_S / PEN_W | 5200 4960 / 5250 5000 / 5200 5040 / 5150 5000 | `wave/spawn_one_map` |
| ROOM red / blue | 5182 4958 / 5218 4958 | `map/place` |
| ROOM green / yellow | 5182 5042 / 5218 5042 | `map/place` |
| PODIUM x by rank | 1: 5395, 2: 5385, 3: 5405, 4: 5415 (z 5000) | `map/podium` |
| RETURN_BUTTON | 5400 202 5018 | `match/gameover_tick` |
| RACE_BUTTON | 5006 202 5016 | `lobby/tick` starts `race/begin` |
| RING_SPOT (spectator ring) | 5200.5 209 4969.5 | `spectate/watch` |
| PODIUM fireworks | 5395 203 5000 | `fx/podium` (3 bursts) |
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
| Spectator ring under the dome: a raised band 4 to 5 wide with a glass railing, for voters and eliminated players | Built and tested. Reached with `/trigger spectate set 1` (leave with `set 2`). There is no stairway, so the ring is for teleport only. Players are put in adventure mode there. |
| Per-player score boards in the game over zone | Built and tested. 9 pedestals at z 5011, x 5380 + 5n. Kills, waves survived, keys found, gold. |
| Chase event in the stadium | Built and tested. CHASE button at 5012 202 5016. Runners start past the gates (x 5559), hunters behind (x 5552), hounds at x 5548 when there are no human hunters. |
| Fireworks over the winning platform, banners on the top 3 platforms | Built and tested. Fireworks also fire when a team wins the stadium race and when a team escapes the maze. |
| Panathenaic stadium: white marble U, 4 team lanes 3 wide, start gates, finish arch, seating both sides and around the curve | Built and tested: the team race and the relic chase. |
| Giant maze: 17 x 17 cells, 69 x 69 blocks, walls 4 high, every corridor 3 wide | Built and tested (see "The giant maze" below) |
| Maze interactive walls: 4 gates opened by levers, 2 stay open, 2 close after 30 s (never on a player) | Built and tested |
| Maze traps: pressure plates with floor dips (at most 2 deep, one-block steps) and arrow traps | Built and tested. The pit is a dip, so nobody gets stuck. Dispensers are for looks; arrows are spawned by the datapack. |
| Maze keys: 3 per team in color-coded chests, back in the chest 60 s after taking | Built and tested |
| Maze exit: a team's door opens only with its own 3 keys, exit pad moves the team and companions to the game over zone | Built and tested |
| Maze entry for several humans on different teams | Each team has its own start cell. Companions follow the last human who set the team. Keys are carried by humans only. |
| Spawn rooms "under the seating" | Rooms sit outside the wall instead, with a tunnel into the arena |
| Companions teleport on "companion pads" at every portal | They are placed beside the player at the team spawn room |
| One team of one human and two companions | Built. With several humans on different teams, the companions join the last team. |

## The giant maze

Entry: the orange MAZE button in the lobby (4994 202 5016). Build it with `/function arena:map/maze` (needs the forceload first).
The maze is made from a fixed seed (108), so it is the same every time. `tools/test/maze.test.mjs` proves it is a perfect maze,
every team can reach the exit, each lever can be reached before its gate, and all 12 key chests are reachable.

| Part | Where |
|---|---|
| Team start cells (red, blue, green, yellow) | column 0, rows 2, 6, 10, 14 (west edge, x 5767, z 4975 / 4991 / 5007 / 5023) |
| Exit cell and exit hall | cell (16, 8), then the hall at x 5835..5843, z 4989..5011 |
| 4 team doors | x 5843, z centers 4991 (red), 4997 (blue), 5003 (green), 5009 (yellow). 3 wide, 4 tall. |
| Exit pads behind the doors | x 5846..5848 next to each door |
| 4 gates and levers | listed in `tools/build-map.mjs` (`MAZE.gates`). Gates 1 and 2 stay open, gates 3 and 4 close after 30 s. |
| 12 key chests | dead ends, 3 per team color, floor in the team color (`MAZE.keys`) |
| 6 traps | 3 pit dips and 3 arrow traps in straight corridors (`MAZE.traps`) |

Rules in the datapack (`maze/` functions, generated): keys refill 60 s after a key is taken. A team door needs the human to hold
3 keys of that color, and uses them up. The exit pad moves the whole team to the game over zone, where RETURN TO LOBBY runs the
master reset, which closes gates and doors, resets levers, refills keys and re-arms traps.

## Tests
- `npm test` includes `tools/test/map.test.mjs`: every opening is at least 3 x 3, every fill fits its loaded area and the size limit, rooms and pens do not overlap.
- `bot/maze-test.mjs` runs on the server: the MAZE button, lever and gate, a timed gate that will not close on a player, the pit and arrow traps, key refill, wrong and right keys at the door, the exit pad, the reset, and the heat shield. 38 of 38 checks pass.
- `bot/map-test.mjs` runs on the server with a stand-in player: team carpet, START, teleport with companions, wave pens, podium, RETURN, reset. 21 of 21 checks pass.
