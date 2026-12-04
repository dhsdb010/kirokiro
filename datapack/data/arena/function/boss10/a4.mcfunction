scoreboard players operation #m arena = #c arena
scoreboard players set #p arena 300
scoreboard players operation #m arena %= #p arena
# Tidebreaker: a beam lane every 5 s (bubbles show the lane 1 s before), a pushback pulse every 15 s.
effect clear @a[distance=..60] minecraft:mining_fatigue
scoreboard players operation #b arena = #c arena
scoreboard players set #p arena 100
scoreboard players operation #b arena %= #p arena
execute if score #b arena matches 70 as @r[gamemode=!spectator,distance=..32] at @s run summon minecraft:marker ~ ~1 ~ {Tags:["bs_aim","bs_mark"]}
execute if score #b arena matches 70..89 facing entity @e[type=minecraft:marker,tag=bs_aim,sort=nearest,limit=1] feet run function arena:boss10/beam_warn
execute if score #b arena matches 90 run scoreboard players set #n arena 0
execute if score #b arena matches 90 run playsound minecraft:entity.guardian.attack hostile @a ~ ~ ~ 2 0.8
execute if score #b arena matches 90 facing entity @e[type=minecraft:marker,tag=bs_aim,sort=nearest,limit=1] feet positioned ^ ^ ^1 run function arena:boss10/beam
execute if score #b arena matches 90 run tag @a remove bs_hit
execute if score #b arena matches 90 run kill @e[type=minecraft:marker,tag=bs_aim,sort=nearest,limit=1]
execute if score #m arena matches 280..299 run particle minecraft:bubble_pop ~ ~1 ~ 2 1 2 0 10
execute if score #m arena matches 0 run particle minecraft:splash ~ ~1 ~ 4 1 4 0 200
execute if score #m arena matches 0 run playsound minecraft:entity.elder_guardian.curse hostile @a ~ ~ ~ 1.5 1
execute if score #m arena matches 0 as @a[gamemode=!spectator,distance=..10] run damage @s 4 minecraft:magic
execute if score #m arena matches 0 as @a[gamemode=!spectator,distance=..10] at @s run function arena:boss_ai/knock
