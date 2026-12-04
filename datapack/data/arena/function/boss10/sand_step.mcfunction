# one charge step of the camel (the rider goes with it; a ridden mob cannot be teleported, so it is pushed). Stops at a wall or on the spot.
execute if entity @e[type=minecraft:marker,tag=bs_aim,distance=..1.5] run return 0
execute unless block ^ ^0.5 ^1.2 #minecraft:air run return 0
execute unless block ^ ^1.5 ^1.2 #minecraft:air run return 0
execute on vehicle at @s run function arena:boss10/sand_push
particle minecraft:block{block_state:"minecraft:sand"} ~ ~0.2 ~ 0.8 0.1 0.8 0.1 10
execute as @a[gamemode=!spectator,tag=!bs_hit,distance=..3] run damage @s 8 minecraft:mob_attack by @e[tag=bs_main,sort=nearest,limit=1]
execute as @a[gamemode=!spectator,tag=!bs_hit,distance=..3] at @s run function arena:boss_ai/knock
tag @a[gamemode=!spectator,distance=..3] add bs_hit
