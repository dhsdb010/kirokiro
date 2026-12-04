# attack, keyframe 1: at tick 9, over 3 ticks
data merge entity @e[type=minecraft:item_display,tag=rig_p_torso,tag=rig_of_breeze_tyrant,limit=1] {start_interpolation:0,interpolation_duration:3,transformation:{translation:[0f,1.575f,0f],left_rotation:[0.2076f,-0.0109f,-0.0512f,0.9768f],scale:[1.4f,1.4f,1.4f],right_rotation:[0f,1f,0f,0f]}}
data merge entity @e[type=minecraft:item_display,tag=rig_p_core,tag=rig_of_breeze_tyrant,limit=1] {start_interpolation:0,interpolation_duration:3,transformation:{translation:[0f,1.575f,0f],left_rotation:[0.2076f,-0.0109f,-0.0512f,0.9768f],scale:[1.4f,1.4f,1.4f],right_rotation:[0f,1f,0f,0f]}}
data merge entity @e[type=minecraft:item_display,tag=rig_p_head,tag=rig_of_breeze_tyrant,limit=1] {start_interpolation:0,interpolation_duration:3,transformation:{translation:[0.1142f,2.6613f,0.7736f],left_rotation:[0.1562f,-0.0082f,-0.0517f,0.9863f],scale:[1.4f,1.4f,1.4f],right_rotation:[0f,1f,0f,0f]}}
data merge entity @e[type=minecraft:item_display,tag=rig_p_arm_main,tag=rig_of_breeze_tyrant,limit=1] {start_interpolation:0,interpolation_duration:3,transformation:{translation:[1.7381f,3.0444f,0.8273f],left_rotation:[-0.0531f,-0.0131f,-0.0212f,0.9983f],scale:[2.17f,2.17f,2.17f],right_rotation:[0f,1f,0f,0f]}}
data merge entity @e[type=minecraft:item_display,tag=rig_p_arm_off,tag=rig_of_breeze_tyrant,limit=1] {start_interpolation:0,interpolation_duration:3,transformation:{translation:[-1.3076f,3.3645f,0.8273f],left_rotation:[-0.1379f,0.0257f,-0.0814f,0.9868f],scale:[1.75f,1.75f,1.75f],right_rotation:[0f,1f,0f,0f]}}
data merge entity @e[type=minecraft:item_display,tag=rig_p_leg_l,tag=rig_of_breeze_tyrant,limit=1] {start_interpolation:0,interpolation_duration:3,transformation:{translation:[0.6125f,1.575f,0f],left_rotation:[0f,0f,0f,1f],scale:[1.4f,1.4f,1.4f],right_rotation:[0f,1f,0f,0f]}}
data merge entity @e[type=minecraft:item_display,tag=rig_p_leg_r,tag=rig_of_breeze_tyrant,limit=1] {start_interpolation:0,interpolation_duration:3,transformation:{translation:[-0.6125f,1.575f,0f],left_rotation:[0f,0f,0f,1f],scale:[1.4f,1.4f,1.4f],right_rotation:[0f,1f,0f,0f]}}
playsound minecraft:entity.breeze.wind_burst hostile @a ~ ~ ~ 1.6 0.8
particle minecraft:gust ^1 ^1 ^2.5 0.5 0.3 0.5 0 4
# the hit: everyone within 4 blocks of a point 2.5 blocks ahead takes 7 (splash, with knockback from the boss)
execute positioned ^ ^ ^2.5 as @a[gamemode=!spectator,distance=..4] run damage @s 7 minecraft:mob_attack by @e[tag=rig_core,tag=rig_breeze_tyrant,sort=nearest,limit=1]
particle minecraft:sweep_attack ^ ^1 ^2.5 2 0.2 2 0 8
