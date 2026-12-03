# Runs as and at a player. Summon, scatter 8..16 blocks away, gear up by tier.
summon zombie ~ ~ ~ {Tags:["arena_mob","arena_new"],PersistenceRequired:1b}
spreadplayers ~ ~ 8 16 false @e[type=zombie,tag=arena_new]
effect give @e[type=zombie,tag=arena_new] minecraft:fire_resistance infinite 0 true
execute if score #tier arena matches 2.. run function arena:wave/gear_2
execute if score #tier arena matches 3.. run function arena:wave/gear_3
execute if score #tier arena matches 4 run function arena:wave/gear_4
tag @e[type=zombie,tag=arena_new] remove arena_new
