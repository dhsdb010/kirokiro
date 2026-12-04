# Boss 7: The Breeze Tyrant (breeze, 320 HP, armor 6, damage 8, speed 0.4). Summoned at the executor's spot.
summon minecraft:breeze ~ ~ ~ {Tags:["arena_mob","arena_boss","bs_main","bs_new"],PersistenceRequired:1b,CustomNameVisible:1b,CustomName:{text:"The Breeze Tyrant",color:"aqua",bold:true},Health:320f,attributes:[{id:"minecraft:max_health",base:320},{id:"minecraft:armor",base:6},{id:"minecraft:attack_damage",base:8},{id:"minecraft:movement_speed",base:0.4},{id:"minecraft:follow_range",base:80},{id:"minecraft:knockback_resistance",base:0.6}]}
scoreboard players set @e[tag=bs_main,tag=bs_new] bs_kind 7
# its own 3D model (tools/rigs/breeze_tyrant.mjs), and a body big enough for the model (shots hit the real body)
attribute @e[tag=bs_main,tag=bs_new,limit=1] minecraft:scale base set 2.2
execute as @e[tag=bs_main,tag=bs_new,limit=1] at @s run function arena:rig/breeze_tyrant/attach
# this boss flies (boss10/fly)
tag @e[tag=bs_main,tag=bs_new,limit=1] add bs_fly
