# Runs as a boss, at it: throw one orb at a random player within 24 blocks.
execute unless entity @a[gamemode=!spectator,distance=..24] run return 0
scoreboard players add #orb arena 1
execute as @r[gamemode=!spectator,distance=..24] at @s run summon minecraft:marker ~ ~ ~ {Tags:["bs_land","bs_new"]}
summon minecraft:block_display ~ ~3.5 ~ {Tags:["bs_ball","bs_new"],block_state:{Name:"minecraft:magma_block"},brightness:{sky:15,block:15},teleport_duration:1,transformation:{left_rotation:[0f,0f,0f,1f],right_rotation:[0f,0f,0f,1f],translation:[-0.4f,-0.4f,-0.4f],scale:[0.8f,0.8f,0.8f]}}
scoreboard players operation @e[tag=bs_new] bs_id = #orb arena
scoreboard players set @e[tag=bs_new,tag=bs_ball] bs_t 0
tag @e[tag=bs_new] remove bs_new
playsound minecraft:entity.blaze.shoot hostile @a ~ ~ ~ 1.5 0.7
