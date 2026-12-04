# Boss 3: Sandcaller (husk, 260 HP, armor 6, damage 8, speed 0.25). Summoned at the executor's spot.
summon minecraft:camel_husk ~ ~ ~ {Tags:["arena_mob","bs_mount","bs_new"],PersistenceRequired:1b,Health:120f,attributes:[{id:"minecraft:max_health",base:120}],Passengers:[{id:"minecraft:husk",Tags:["arena_mob","arena_boss","bs_main","bs_new"],PersistenceRequired:1b,CustomNameVisible:1b,CustomName:{text:"Sandcaller",color:"gold",bold:true},Health:260f,attributes:[{id:"minecraft:max_health",base:260},{id:"minecraft:armor",base:6},{id:"minecraft:attack_damage",base:8},{id:"minecraft:movement_speed",base:0.25},{id:"minecraft:follow_range",base:80},{id:"minecraft:knockback_resistance",base:0.6}]}]}
scoreboard players set @e[tag=bs_main,tag=bs_new] bs_kind 3
# its own 3D model (tools/rigs/sandcaller.mjs), and a body big enough for the model (shots hit the real body)
attribute @e[tag=bs_main,tag=bs_new,limit=1] minecraft:scale base set 1.6
# two looks, one picked per spawn: tools/rigs/sandcaller.mjs or tools/rigs/sand_colossus.mjs
execute store result score #look arena run random value 0..1
execute if score #look arena matches 0 as @e[tag=bs_main,tag=bs_new,limit=1] at @s run function arena:rig/sandcaller/attach
execute if score #look arena matches 1 as @e[tag=bs_main,tag=bs_new,limit=1] at @s run function arena:rig/sand_colossus/attach
