# The final boss of the run. Spawns near a random player on the boss wave.
execute as @r at @s run summon zombie ~ ~ ~ {Tags:["arena_mob","arena_boss","arena_final","arena_new"],PersistenceRequired:1b,CustomName:"Rotgut the Gravedigger",Health:200f,attributes:[{id:"minecraft:max_health",base:200},{id:"minecraft:scale",base:2},{id:"minecraft:attack_damage",base:7},{id:"minecraft:armor",base:8}]}
execute as @e[type=zombie,tag=arena_new] at @s run spreadplayers ~ ~ 8 16 false @s
effect give @e[type=zombie,tag=arena_new] minecraft:fire_resistance infinite 0 true
tag @e[type=zombie,tag=arena_new] remove arena_new
execute if entity @e[type=zombie,tag=arena_final] run scoreboard players set #boss_up arena 1
bossbar set arena:boss max 200
bossbar set arena:boss value 200
bossbar set arena:boss players @a
bossbar set arena:boss visible true
title @a title {"text":"FINAL BOSS","color":"dark_red"}
title @a subtitle {"text":"Rotgut the Gravedigger"}
