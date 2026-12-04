# Boss 2: The Pale Matron (illusioner, 180 HP, armor 4, damage 6, speed 0.3). Summoned at the executor's spot.
summon minecraft:illusioner ~ ~ ~ {Tags:["arena_mob","arena_boss","bs_main","bs_new"],PersistenceRequired:1b,CustomNameVisible:1b,CustomName:{text:"The Pale Matron",color:"light_purple",bold:true},Health:180f,attributes:[{id:"minecraft:max_health",base:180},{id:"minecraft:armor",base:4},{id:"minecraft:attack_damage",base:6},{id:"minecraft:movement_speed",base:0.3},{id:"minecraft:follow_range",base:80},{id:"minecraft:knockback_resistance",base:0.6}]}
scoreboard players set @e[tag=bs_main,tag=bs_new] bs_kind 2
# its own 3D model (tools/rigs/pale_matron.mjs), and a body big enough for the model (shots hit the real body)
attribute @e[tag=bs_main,tag=bs_new,limit=1] minecraft:scale base set 2.0
# two looks, one picked per spawn: tools/rigs/pale_matron.mjs or tools/rigs/hex_witch.mjs
execute store result score #look arena run random value 0..1
execute if score #look arena matches 0 as @e[tag=bs_main,tag=bs_new,limit=1] at @s run function arena:rig/pale_matron/attach
execute if score #look arena matches 1 as @e[tag=bs_main,tag=bs_new,limit=1] at @s run function arena:rig/hex_witch/attach
# this boss flies (boss10/fly)
tag @e[tag=bs_main,tag=bs_new,limit=1] add bs_fly
