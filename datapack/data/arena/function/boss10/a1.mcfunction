scoreboard players operation #m arena = #c arena
scoreboard players set #p arena 200
scoreboard players operation #m arena %= #p arena
# Rotgut: every 10 s raises 3 zombies (max 12 arena zombies within 24). Dirt particles 2 s before.
execute if score #m arena matches 160..199 run particle minecraft:block{block_state:"minecraft:dirt"} ~ ~0.3 ~ 3 0.1 3 0.1 6
execute store result score #near arena if entity @e[type=minecraft:zombie,tag=arena_mob,distance=..24]
execute if score #m arena matches 0 if score #near arena matches ..12 run function arena:boss10/raise
