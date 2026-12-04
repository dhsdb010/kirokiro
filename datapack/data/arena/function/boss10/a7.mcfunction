scoreboard players operation #m arena = #c arena
scoreboard players set #p arena 140
scoreboard players operation #m arena %= #p arena
# Breeze Tyrant: every 7 s a wind blast throws everyone within 16 blocks back. Gust particles 1 s before.
execute if score #m arena matches 120..139 run particle minecraft:gust ~ ~1 ~ 2 1 2 0 2
execute if score #m arena matches 120 run playsound minecraft:entity.breeze.charge hostile @a ~ ~ ~ 2 0.7
execute if score #m arena matches 0 run playsound minecraft:entity.breeze.wind_burst hostile @a ~ ~ ~ 2 0.6
execute if score #m arena matches 0 as @a[gamemode=!spectator,distance=..16] run damage @s 4 minecraft:mob_attack by @e[tag=bs_main,sort=nearest,limit=1]
execute if score #m arena matches 0 as @a[gamemode=!spectator,distance=..16] at @s run function arena:boss_ai/knock
execute if score #m arena matches 0 as @a[gamemode=!spectator,distance=..16] at @s run function arena:boss_ai/knock
