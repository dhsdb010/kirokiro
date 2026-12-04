scoreboard players operation #m arena = #c arena
scoreboard players set #p arena 160
scoreboard players operation #m arena %= #p arena
# Sandcaller: every 8 s charges the farthest player. Sand particles mark the line 1.5 s before.
execute if score #m arena matches 100 as @a[gamemode=!spectator,distance=..40,sort=furthest,limit=1] at @s run summon minecraft:marker ~ ~ ~ {Tags:["bs_aim","bs_mark"]}
execute if score #m arena matches 100..129 facing entity @e[type=minecraft:marker,tag=bs_aim,sort=nearest,limit=1] feet rotated ~ 0 run function arena:boss10/sand_line
execute if score #m arena matches 130..150 facing entity @e[type=minecraft:marker,tag=bs_aim,sort=nearest,limit=1] feet rotated ~ 0 run function arena:boss10/sand_step
execute if score #m arena matches 151 run tag @a remove bs_hit
execute if score #m arena matches 151 run kill @e[type=minecraft:marker,tag=bs_aim,sort=nearest,limit=1]
