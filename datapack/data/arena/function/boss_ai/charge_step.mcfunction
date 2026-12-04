# Runs as a charging boss, at it, facing the locked spot: one 0.8-block step, unless a wall is in the way or it
# has arrived. Hits each player once.
execute if entity @e[type=minecraft:marker,tag=bs_aim,distance=..1.2] run return run scoreboard players set @s bs_t 25
execute unless block ^ ^0.5 ^1 #minecraft:air run return run scoreboard players set @s bs_t 25
execute unless block ^ ^1.5 ^1 #minecraft:air run return run scoreboard players set @s bs_t 25
tp @s ^ ^ ^0.8 ~ ~
particle minecraft:cloud ~ ~0.2 ~ 0.6 0 0.6 0.02 6
execute as @a[gamemode=!spectator,tag=!bs_hit,distance=..2.6] run damage @s 7 minecraft:mob_attack by @e[type=minecraft:zombie,tag=rig_core,sort=nearest,limit=1]
execute as @a[gamemode=!spectator,tag=!bs_hit,distance=..2.6] at @s run function arena:boss_ai/knock
tag @a[gamemode=!spectator,distance=..2.6] add bs_hit
