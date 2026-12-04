# Boss 4: Tidebreaker (elder_guardian, 200 HP, armor 4, damage 8, speed 0.3). Summoned at the executor's spot.
summon minecraft:elder_guardian ~ ~ ~ {NoGravity:1b,Tags:["arena_mob","arena_boss","bs_main","bs_new"],PersistenceRequired:1b,CustomNameVisible:1b,CustomName:{text:"Tidebreaker",color:"aqua",bold:true},Health:200f,attributes:[{id:"minecraft:max_health",base:200},{id:"minecraft:armor",base:4},{id:"minecraft:attack_damage",base:8},{id:"minecraft:movement_speed",base:0.3},{id:"minecraft:follow_range",base:80},{id:"minecraft:knockback_resistance",base:0.6}]}
scoreboard players set @e[tag=bs_main,tag=bs_new] bs_kind 4
# its own 3D model (tools/rigs/tidebreaker.mjs), and a body big enough for the model (shots hit the real body)
attribute @e[tag=bs_main,tag=bs_new,limit=1] minecraft:scale base set 1.2
execute as @e[tag=bs_main,tag=bs_new,limit=1] at @s run function arena:rig/tidebreaker/attach
