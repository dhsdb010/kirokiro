# Start the next wave. 3 second countdown first (wave/tick), then every mob appears at once.
# Mobs: 10 on wave 1, 20 on wave 10, then +1.2 a wave: 38 on 25, 68 on 50, 98 on 75, 128 on 100. Any player count.
# Downed players wake up when a wave is cleared. Gear tier: 0 on waves 1-13, then +1 every 13 waves (7 from 90).
execute if score #wave arena matches 1.. run scoreboard players add @a[gamemode=!spectator] arena_waves 1
execute as @a[tag=downed] run function arena:wave/wake
scoreboard players add #wave arena 1
scoreboard players set #delay arena -1
# mob count
scoreboard players operation #to_spawn arena = #wave arena
execute if score #wave arena matches ..9 run scoreboard players remove #to_spawn arena 1
execute if score #wave arena matches ..9 run scoreboard players operation #to_spawn arena *= #ten arena
execute if score #wave arena matches ..9 run scoreboard players operation #to_spawn arena /= #nine arena
execute if score #wave arena matches ..9 run scoreboard players add #to_spawn arena 10
execute if score #wave arena matches 10.. run scoreboard players remove #to_spawn arena 10
execute if score #wave arena matches 10.. run scoreboard players operation #to_spawn arena *= #six arena
execute if score #wave arena matches 10.. run scoreboard players operation #to_spawn arena /= #five arena
execute if score #wave arena matches 10.. run scoreboard players add #to_spawn arena 20
execute if score #to_spawn arena matches 129.. run scoreboard players set #to_spawn arena 128
# gear tier
scoreboard players set #gtier arena 0
execute if score #wave arena matches 14.. run scoreboard players set #gtier arena 1
execute if score #wave arena matches 27.. run scoreboard players set #gtier arena 2
execute if score #wave arena matches 40.. run scoreboard players set #gtier arena 3
execute if score #wave arena matches 53.. run scoreboard players set #gtier arena 4
execute if score #wave arena matches 66.. run scoreboard players set #gtier arena 5
execute if score #wave arena matches 78.. run scoreboard players set #gtier arena 6
execute if score #wave arena matches 90.. run scoreboard players set #gtier arena 7
# which mobs: the core pool grows on waves 2, 3, 4; extra mobs from wave 8 (10 %, +1 % a wave, at most 30 %)
scoreboard players set #core_n arena 3
execute if score #wave arena matches 2.. run scoreboard players set #core_n arena 4
execute if score #wave arena matches 3.. run scoreboard players set #core_n arena 8
execute if score #wave arena matches 4.. run scoreboard players set #core_n arena 10
scoreboard players set #extra_n arena 0
execute if score #wave arena matches 8.. run scoreboard players set #extra_n arena 6
execute if score #wave arena matches 20.. run scoreboard players set #extra_n arena 11
execute if score #wave arena matches 46.. run scoreboard players set #extra_n arena 17
execute if score #wave arena matches 72.. run scoreboard players set #extra_n arena 21
scoreboard players set #extra_pct arena 0
execute if score #wave arena matches 8.. run scoreboard players operation #extra_pct arena = #wave arena
execute if score #wave arena matches 8.. run scoreboard players add #extra_pct arena 2
execute if score #extra_pct arena matches 31.. run scoreboard players set #extra_pct arena 30
execute store result storage arena:wave core int 1 run scoreboard players get #core_n arena
execute store result storage arena:wave extra int 1 run scoreboard players get #extra_n arena

execute store result storage arena:tmp n int 1 run scoreboard players get #wave arena
function arena:wave/announce with storage arena:tmp
title @a[tag=!companion] title [{"text":"WAVE ","color":"red"},{"score":{"name":"#wave","objective":"arena"},"color":"gold"}]
title @a[tag=!companion] subtitle [{"score":{"name":"#to_spawn","objective":"arena"},"color":"white"},{"text":" mobs","color":"gray"}]
execute as @a run function arena:player/supply
function arena:wave/spawn_loop
execute as @e[tag=arena_new] at @s run function arena:wave/dress
tag @e[tag=arena_new] remove arena_new
# bosses: Crusher joins every 10th wave, the final boss comes on #boss_wave
execute if score #wave arena = #boss_wave arena run function arena:boss/final
scoreboard players operation #w10 arena = #wave arena
scoreboard players operation #w10 arena %= #ten arena
execute if score #w10 arena matches 0 unless score #wave arena = #boss_wave arena run function arena:boss/spawn
