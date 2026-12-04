# Runs every tick as a flying boss (tag bs_fly), at it. It circles the nearest player 8 blocks out and 5 blocks up,
# like a blaze: the aim point goes round the player 4 degrees a tick (a lap in 4.5 s). Every 6 s it swoops down
# through the player.
data merge entity @s {NoGravity:1b}
execute unless entity @a[gamemode=!spectator,distance=..48] run return 0
scoreboard players operation #f arena = @s bk_t
scoreboard players set #p arena 120
scoreboard players operation #f arena %= #p arena
# the aim point: circling, or (last 1.5 s of the 6) the player's chest for the swoop
summon minecraft:marker ~ ~ ~ {Tags:["bs_rot"]}
execute store result entity @e[type=minecraft:marker,tag=bs_rot,limit=1] Rotation[0] float 4 run scoreboard players get @s bk_t
execute if score #f arena matches ..89 at @p[gamemode=!spectator,distance=..48] rotated as @e[type=minecraft:marker,tag=bs_rot,limit=1] rotated ~ 0 positioned ^ ^5 ^8 run summon minecraft:marker ~ ~ ~ {Tags:["bs_flypt"]}
kill @e[type=minecraft:marker,tag=bs_rot]
execute if score #f arena matches 90.. at @p[gamemode=!spectator,distance=..48] positioned ~ ~1 ~ run summon minecraft:marker ~ ~ ~ {Tags:["bs_flypt"]}
execute if score #f arena matches 90 run playsound minecraft:entity.phantom.swoop hostile @a ~ ~ ~ 2 0.7
# fly toward it: 0.35 blocks a tick while circling, 0.8 in the swoop
execute store result score #x0 arena run data get entity @s Pos[0] 1000
execute store result score #y0 arena run data get entity @s Pos[1] 1000
execute store result score #z0 arena run data get entity @s Pos[2] 1000
execute if score #f arena matches ..89 facing entity @e[type=minecraft:marker,tag=bs_flypt,limit=1] feet positioned ^ ^ ^0.35 run summon minecraft:marker ~ ~ ~ {Tags:["bs_vec"]}
execute if score #f arena matches 90.. facing entity @e[type=minecraft:marker,tag=bs_flypt,limit=1] feet positioned ^ ^ ^0.8 run summon minecraft:marker ~ ~ ~ {Tags:["bs_vec"]}
execute store result score #x1 arena run data get entity @e[type=minecraft:marker,tag=bs_vec,limit=1] Pos[0] 1000
execute store result score #y1 arena run data get entity @e[type=minecraft:marker,tag=bs_vec,limit=1] Pos[1] 1000
execute store result score #z1 arena run data get entity @e[type=minecraft:marker,tag=bs_vec,limit=1] Pos[2] 1000
scoreboard players operation #x1 arena -= #x0 arena
scoreboard players operation #y1 arena -= #y0 arena
scoreboard players operation #z1 arena -= #z0 arena
execute store result entity @s Motion[0] double 0.001 run scoreboard players get #x1 arena
execute store result entity @s Motion[1] double 0.001 run scoreboard players get #y1 arena
execute store result entity @s Motion[2] double 0.001 run scoreboard players get #z1 arena
kill @e[type=minecraft:marker,tag=bs_vec]
kill @e[type=minecraft:marker,tag=bs_flypt]
# a trail while flying, and the swoop hurts whoever it passes through
particle minecraft:cloud ~ ~0.5 ~ 0.3 0.1 0.3 0 1
execute if score #f arena matches 95.. as @a[gamemode=!spectator,tag=!bs_hit,distance=..2.5] run damage @s 6 minecraft:mob_attack by @e[tag=bs_main,sort=nearest,limit=1]
execute if score #f arena matches 95.. as @a[gamemode=!spectator,tag=!bs_hit,distance=..2.5] at @s run function arena:boss_ai/knock
execute if score #f arena matches 95.. run tag @a[gamemode=!spectator,distance=..2.5] add bs_hit
execute if score #f arena matches 119 run tag @a remove bs_hit
