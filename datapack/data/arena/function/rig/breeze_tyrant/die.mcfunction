tag @e[type=minecraft:item_display,tag=rig_of_breeze_tyrant] add rig_dying
execute as @e[type=minecraft:item_display,tag=rig_of_breeze_tyrant] run data merge entity @s {Glowing:0b}
execute rotated ~ 0 run summon minecraft:marker ~ ~ ~ {Tags:["rig_dead","rig_dead_breeze_tyrant"]}
scoreboard players set @e[type=minecraft:marker,tag=rig_dead_breeze_tyrant,sort=nearest,limit=1] rig_state 4
scoreboard players set @e[type=minecraft:marker,tag=rig_dead_breeze_tyrant,sort=nearest,limit=1] rig_t 0
kill @e[type=minecraft:text_display,tag=rig_name_breeze_tyrant]
