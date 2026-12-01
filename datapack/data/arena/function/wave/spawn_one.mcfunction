# Runs as and at a player. Summon, scatter 8..16 blocks away, make sun-proof.
summon zombie ~ ~ ~ {Tags:["arena_mob","arena_new"],PersistenceRequired:1b}
spreadplayers ~ ~ 8 16 false @e[type=zombie,tag=arena_new]
effect give @e[type=zombie,tag=arena_new] minecraft:fire_resistance infinite 0 true
tag @e[type=zombie,tag=arena_new] remove arena_new
