execute as @e[type=minecraft:item_display,tag=rig_of_overseer] run data merge entity @s {Glowing:1b,glow_color_override:16723245}
scoreboard players set @s rig_hurt 6
playsound minecraft:entity.warden.hurt hostile @a ~ ~ ~ 1.6 0.8
