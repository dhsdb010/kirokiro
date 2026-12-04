execute as @e[type=minecraft:item_display,tag=rig_of_hollow_knight] run data merge entity @s {Glowing:1b,glow_color_override:16723245}
scoreboard players set @s rig_hurt 6
playsound minecraft:entity.wither_skeleton.hurt hostile @a ~ ~ ~ 1.6 0.8
