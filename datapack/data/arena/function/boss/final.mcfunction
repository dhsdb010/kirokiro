# The final boss of the run. Plain run: near a random player. Colosseum run: in the middle of the arena floor.
# ARENA_CENTER 5200.5 200 5000.5
# One boss at a time: a Crusher still alive leaves the arena (no drops, no kill credit) when Rotgut arrives.
execute if entity @e[type=zombie,tag=arena_boss,tag=!arena_final] run tellraw @a {"text":"Crusher flees from Rotgut.","color":"dark_green"}
execute as @e[type=zombie,tag=arena_boss,tag=!arena_final] at @s run particle minecraft:large_smoke ~ ~1 ~ 0.8 1.5 0.8 0.02 60
execute as @e[type=zombie,tag=arena_boss,tag=!arena_final] run function arena:lobby/remove_mob
bossbar set arena:rig_crusher visible false
execute if score #map arena matches 0 as @r at @s run summon zombie ~ ~ ~ {Tags:["arena_mob","arena_boss","arena_final","arena_new"],PersistenceRequired:1b,CustomName:"Rotgut the Gravedigger",Health:200f,attributes:[{id:"minecraft:max_health",base:200},{id:"minecraft:scale",base:2},{id:"minecraft:attack_damage",base:7},{id:"minecraft:armor",base:8},{id:"minecraft:follow_range",base:80}]}
execute if score #map arena matches 2 as @r[tag=!companion,gamemode=!spectator] at @s run summon zombie ~ ~ ~ {Tags:["arena_mob","arena_boss","arena_final","arena_new"],PersistenceRequired:1b,CustomName:"Rotgut the Gravedigger",Health:200f,attributes:[{id:"minecraft:max_health",base:200},{id:"minecraft:scale",base:2},{id:"minecraft:attack_damage",base:7},{id:"minecraft:armor",base:8},{id:"minecraft:follow_range",base:80}]}
execute if score #map arena matches 0 as @e[type=zombie,tag=arena_new] at @s run spreadplayers ~ ~ 8 16 false @s
execute if score #map arena matches 2 as @e[type=zombie,tag=arena_new] at @s run function arena:boss/spread_arena with storage arena:arena
execute if score #map arena matches 1 run summon zombie 5200.5 200 5000.5 {Tags:["arena_mob","arena_boss","arena_final","arena_new"],PersistenceRequired:1b,CustomName:"Rotgut the Gravedigger",Health:200f,attributes:[{id:"minecraft:max_health",base:200},{id:"minecraft:scale",base:2},{id:"minecraft:attack_damage",base:7},{id:"minecraft:armor",base:8},{id:"minecraft:follow_range",base:80}]}
effect give @e[type=zombie,tag=arena_new] minecraft:fire_resistance infinite 0 true
# The custom 3D model (tools/rigs/rotgut.mjs). The final boss always gets it: a Director boss that holds the rig gives it up.
function arena:rig/clear
execute as @e[type=zombie,tag=arena_new,tag=arena_final,limit=1] at @s run function arena:rig/rotgut/attach
tag @e[type=zombie,tag=arena_new] remove arena_new
execute if entity @e[type=zombie,tag=arena_final] run scoreboard players set #boss_up arena 1
bossbar set arena:boss max 200
bossbar set arena:boss value 200
bossbar set arena:boss players @a
bossbar set arena:boss visible true
title @a title {"text":"FINAL BOSS","color":"dark_red"}
title @a subtitle {"text":"Rotgut the Gravedigger"}
