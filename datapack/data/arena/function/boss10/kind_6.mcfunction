# Boss 6: Ember Choir (blaze, 220 HP, armor 6, damage 8, speed 0.23). Summoned at the executor's spot.
summon minecraft:blaze ~ ~ ~ {Tags:["arena_mob","arena_boss","bs_main","bs_new"],PersistenceRequired:1b,CustomNameVisible:1b,CustomName:{text:"Ember Choir",color:"red",bold:true},Health:220f,attributes:[{id:"minecraft:max_health",base:220},{id:"minecraft:armor",base:6},{id:"minecraft:attack_damage",base:8},{id:"minecraft:movement_speed",base:0.23},{id:"minecraft:follow_range",base:80},{id:"minecraft:knockback_resistance",base:0.6}]}
summon minecraft:ghast ~ ~12 ~ {Tags:["arena_mob","arena_boss","bs_ghast","bs_new"],PersistenceRequired:1b,CustomNameVisible:1b,CustomName:{text:"Ember Choir (the ghast)",color:"red"},Health:80f,attributes:[{id:"minecraft:max_health",base:80},{id:"minecraft:follow_range",base:80}]}
scoreboard players set @e[tag=bs_main,tag=bs_new] bs_kind 6
# its own 3D model (tools/rigs/ember_choir.mjs), and a body big enough for the model (shots hit the real body)
attribute @e[tag=bs_main,tag=bs_new,limit=1] minecraft:scale base set 2.0
execute as @e[tag=bs_main,tag=bs_new,limit=1] at @s run function arena:rig/ember_choir/attach
# this boss flies (boss10/fly)
tag @e[tag=bs_main,tag=bs_new,limit=1] add bs_fly
