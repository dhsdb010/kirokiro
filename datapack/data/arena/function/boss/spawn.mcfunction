# Director/vote command: spawn_boss. A big, tanky zombie near a random player.
execute as @r at @s run summon zombie ~ ~ ~ {Tags:["arena_mob","arena_boss","arena_new"],PersistenceRequired:1b,CustomName:"Arena Boss",Health:100f,attributes:[{id:"minecraft:max_health",base:100},{id:"minecraft:scale",base:2}]}
execute as @e[type=zombie,tag=arena_new] at @s run spreadplayers ~ ~ 8 16 false @s
effect give @e[type=zombie,tag=arena_new] minecraft:fire_resistance infinite 0 true
tag @e[type=zombie,tag=arena_new] remove arena_new
say [ZG] cmd name=spawn_boss
