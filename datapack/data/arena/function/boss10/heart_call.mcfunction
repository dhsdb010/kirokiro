# 4 mobs from the breach
particle minecraft:portal ~ ~1 ~ 3 1 3 0.5 80
playsound minecraft:block.end_portal.spawn hostile @a ~ ~ ~ 0.8 1.4
scoreboard players set #to_spawn arena 4
function arena:wave/spawn_loop
execute as @e[tag=arena_new] at @s run function arena:wave/dress
tag @e[tag=arena_new] remove arena_new
