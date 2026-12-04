# Boss 5: Ironclad (iron_golem, 300 HP, armor 10, damage 10, speed 0.22). Summoned at the executor's spot.
summon minecraft:iron_golem ~ ~ ~ {Tags:["arena_mob","arena_boss","bs_main","bs_new"],PersistenceRequired:1b,CustomNameVisible:1b,CustomName:{text:"Ironclad",color:"white",bold:true},Health:300f,attributes:[{id:"minecraft:max_health",base:300},{id:"minecraft:armor",base:10},{id:"minecraft:attack_damage",base:10},{id:"minecraft:movement_speed",base:0.22},{id:"minecraft:follow_range",base:80},{id:"minecraft:knockback_resistance",base:0.6}]}
scoreboard players set @e[tag=bs_main,tag=bs_new] bs_kind 5
# its own 3D model (tools/rigs/ironclad.mjs), and a body big enough for the model (shots hit the real body)
attribute @e[tag=bs_main,tag=bs_new,limit=1] minecraft:scale base set 1.5
# two looks, one picked per spawn: tools/rigs/ironclad.mjs or tools/rigs/quill_beast.mjs
execute store result score #look arena run random value 0..1
execute if score #look arena matches 0 as @e[tag=bs_main,tag=bs_new,limit=1] at @s run function arena:rig/ironclad/attach
execute if score #look arena matches 1 as @e[tag=bs_main,tag=bs_new,limit=1] at @s run function arena:rig/quill_beast/attach
