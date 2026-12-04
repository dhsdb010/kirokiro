# Boss 10: The Heart of the Breach (ravager, 340 HP, armor 12, damage 12, speed 0.25). Summoned at the executor's spot.
summon minecraft:ravager ~ ~ ~ {Tags:["arena_mob","arena_boss","bs_main","bs_new"],PersistenceRequired:1b,CustomNameVisible:1b,CustomName:{text:"The Heart of the Breach",color:"dark_purple",bold:true},Health:340f,attributes:[{id:"minecraft:max_health",base:340},{id:"minecraft:armor",base:12},{id:"minecraft:attack_damage",base:12},{id:"minecraft:movement_speed",base:0.25},{id:"minecraft:follow_range",base:80},{id:"minecraft:knockback_resistance",base:0.6}]}
scoreboard players set @e[tag=bs_main,tag=bs_new] bs_kind 10
# its own 3D model (tools/rigs/breach_beast.mjs), and a body big enough for the model (shots hit the real body)
attribute @e[tag=bs_main,tag=bs_new,limit=1] minecraft:scale base set 1.6
execute as @e[tag=bs_main,tag=bs_new,limit=1] at @s run function arena:rig/breach_beast/attach
