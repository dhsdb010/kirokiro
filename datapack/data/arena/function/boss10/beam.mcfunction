# Recursive: the beam, one block at a time, up to 30 blocks. Hits each player in the lane once (6). Stops at a wall.
particle minecraft:glow ~ ~ ~ 0.1 0.1 0.1 0 2
execute as @a[gamemode=!spectator,tag=!bs_hit,distance=..1.6] run damage @s 6 minecraft:magic
tag @a[gamemode=!spectator,distance=..1.6] add bs_hit
execute unless block ~ ~ ~ #minecraft:air run return 0
scoreboard players add #n arena 1
execute if score #n arena matches 30.. run return 0
execute positioned ^ ^ ^1 run function arena:boss10/beam
