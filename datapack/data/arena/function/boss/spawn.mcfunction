# Director/vote command: spawn_boss. CRUSHER, the Mutant Brute (HP 100, fire resistance: unchanged).
# Plain run (#map 0): near a random player. Colosseum run (#map 1): in the middle of the arena floor, never on the dome.
# ARENA_CENTER 5200.5 200 5000.5
# One boss at a time, and never in wave 1: while any boss lives (Crusher or the final boss), or in the first wave,
# the call does nothing. The Director and the votes cannot stack bosses.
execute if entity @e[tag=arena_boss] run return run tellraw @a {"text":"[Director] Crusher stays back: a boss is already in the arena.","color":"dark_gray"}
execute if score #state arena matches 1 if score #wave arena matches ..1 run return run tellraw @a {"text":"[Director] Crusher waits for wave 2.","color":"dark_gray"}
# During a run, at most one Crusher every 3 minutes (3600 ticks), so the Director and votes cannot call him every wave.
execute store result score #now arena run time query gametime
scoreboard players operation #since arena = #now arena
scoreboard players operation #since arena -= #crush_at arena
execute if score #state arena matches 1 if score #since arena matches 0..3599 run return run tellraw @a {"text":"[Director] Crusher is resting. He comes at most once every 3 minutes.","color":"dark_gray"}
scoreboard players operation #crush_at arena = #now arena
execute if score #map arena matches 0 as @r at @s run summon zombie ~ ~ ~ {Tags:["arena_mob","arena_boss","arena_new"],PersistenceRequired:1b,CustomName:"Crusher, the Mutant Brute",Health:100f,attributes:[{id:"minecraft:max_health",base:100},{id:"minecraft:scale",base:2}]}
execute if score #map arena matches 2 as @r[tag=!companion,gamemode=!spectator] at @s run summon zombie ~ ~ ~ {Tags:["arena_mob","arena_boss","arena_new"],PersistenceRequired:1b,CustomName:"Crusher, the Mutant Brute",Health:100f,attributes:[{id:"minecraft:max_health",base:100},{id:"minecraft:scale",base:2}]}
execute if score #map arena matches 0 as @e[type=zombie,tag=arena_new] at @s run spreadplayers ~ ~ 8 16 false @s
execute if score #map arena matches 2 as @e[type=zombie,tag=arena_new] at @s run function arena:boss/spread_arena with storage arena:arena
execute if score #map arena matches 1 run summon zombie 5200.5 200 5000.5 {Tags:["arena_mob","arena_boss","arena_new"],PersistenceRequired:1b,CustomName:"Crusher, the Mutant Brute",Health:100f,attributes:[{id:"minecraft:max_health",base:100},{id:"minecraft:scale",base:2},{id:"minecraft:follow_range",base:80}]}
effect give @e[type=zombie,tag=arena_new] minecraft:fire_resistance infinite 0 true
# The Crusher model (tools/rigs/crusher.mjs), if no other boss has a rig (one rigged boss at a time). Otherwise a big zombie.
execute unless entity @e[tag=rig_core] as @e[type=zombie,tag=arena_new,limit=1] at @s run function arena:rig/crusher/attach
tag @e[type=zombie,tag=arena_new] remove arena_new
say [ZG] cmd name=spawn_boss
