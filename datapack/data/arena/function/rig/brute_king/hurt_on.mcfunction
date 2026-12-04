execute as @e[type=minecraft:item_display,tag=rig_of_brute_king] run data merge entity @s {Glowing:1b,glow_color_override:16723245}
scoreboard players set @s rig_hurt 6
playsound minecraft:entity.piglin_brute.hurt hostile @a ~ ~ ~ 1.6 0.8
