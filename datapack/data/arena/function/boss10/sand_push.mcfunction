# Runs as the camel, at it: set its motion to 1.1 blocks a tick toward the locked spot.
execute store result score #x0 arena run data get entity @s Pos[0] 1000
execute store result score #z0 arena run data get entity @s Pos[2] 1000
execute facing entity @e[type=minecraft:marker,tag=bs_aim,sort=nearest,limit=1] feet rotated ~ 0 positioned ^ ^ ^1.1 run summon minecraft:marker ~ ~ ~ {Tags:["bs_vec"]}
execute store result score #x1 arena run data get entity @e[type=minecraft:marker,tag=bs_vec,limit=1] Pos[0] 1000
execute store result score #z1 arena run data get entity @e[type=minecraft:marker,tag=bs_vec,limit=1] Pos[2] 1000
kill @e[type=minecraft:marker,tag=bs_vec]
scoreboard players operation #x1 arena -= #x0 arena
scoreboard players operation #z1 arena -= #z0 arena
execute store result entity @s Motion[0] double 0.001 run scoreboard players get #x1 arena
execute store result entity @s Motion[2] double 0.001 run scoreboard players get #z1 arena
