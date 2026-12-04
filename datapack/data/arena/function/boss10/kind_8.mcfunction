# Boss 8: The Brute King (piglin_brute, 250 HP, armor 8, damage 10, speed 0.3). Summoned at the executor's spot.
summon minecraft:piglin_brute ~ ~ ~ {IsImmuneToZombification:1b,Tags:["arena_mob","arena_boss","bs_main","bs_new"],PersistenceRequired:1b,CustomNameVisible:1b,CustomName:{text:"The Brute King",color:"dark_red",bold:true},Health:250f,attributes:[{id:"minecraft:max_health",base:250},{id:"minecraft:armor",base:8},{id:"minecraft:attack_damage",base:10},{id:"minecraft:movement_speed",base:0.3},{id:"minecraft:follow_range",base:80},{id:"minecraft:knockback_resistance",base:0.6}]}
summon minecraft:zoglin ~2 ~ ~ {Tags:["arena_mob","arena_boss","bk_guard","bs_new"],PersistenceRequired:1b,CustomNameVisible:1b,CustomName:{text:"The King's Zoglin",color:"red"},Health:120f,attributes:[{id:"minecraft:max_health",base:120},{id:"minecraft:attack_damage",base:8},{id:"minecraft:follow_range",base:80}]}
scoreboard players set @e[tag=bs_main,tag=bs_new] bs_kind 8
# its own 3D model (tools/rigs/brute_king.mjs), and a body big enough for the model (shots hit the real body)
attribute @e[tag=bs_main,tag=bs_new,limit=1] minecraft:scale base set 2.0
# two looks, one picked per spawn: tools/rigs/brute_king.mjs or tools/rigs/nine_tail.mjs
execute store result score #look arena run random value 0..1
execute if score #look arena matches 0 as @e[tag=bs_main,tag=bs_new,limit=1] at @s run function arena:rig/brute_king/attach
execute if score #look arena matches 1 as @e[tag=bs_main,tag=bs_new,limit=1] at @s run function arena:rig/nine_tail/attach
