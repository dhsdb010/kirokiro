# Colosseum mode: spawn one zombie in the next wave pen (N, E, S, W in turn). The zombie walks out of the gate.
# PEN_N 5200 4960   PEN_S 5200 5040   PEN_W 5150 5000   PEN_E 5250 5000   (y 200)
scoreboard players add #gate arena 1
execute if score #gate arena matches 5.. run scoreboard players set #gate arena 1
execute if score #gate arena matches 1 run summon zombie 5200.5 200 4960.5 {Tags:["arena_mob","arena_new"],PersistenceRequired:1b,attributes:[{id:"minecraft:follow_range",base:80}]}
execute if score #gate arena matches 2 run summon zombie 5250.5 200 5000.5 {Tags:["arena_mob","arena_new"],PersistenceRequired:1b,attributes:[{id:"minecraft:follow_range",base:80}]}
execute if score #gate arena matches 3 run summon zombie 5200.5 200 5040.5 {Tags:["arena_mob","arena_new"],PersistenceRequired:1b,attributes:[{id:"minecraft:follow_range",base:80}]}
execute if score #gate arena matches 4 run summon zombie 5150.5 200 5000.5 {Tags:["arena_mob","arena_new"],PersistenceRequired:1b,attributes:[{id:"minecraft:follow_range",base:80}]}
effect give @e[type=zombie,tag=arena_new] minecraft:fire_resistance infinite 0 true
execute if score #tier arena matches 2.. run function arena:wave/gear_2
execute if score #tier arena matches 3.. run function arena:wave/gear_3
execute if score #tier arena matches 4 run function arena:wave/gear_4
tag @e[type=zombie,tag=arena_new] remove arena_new
