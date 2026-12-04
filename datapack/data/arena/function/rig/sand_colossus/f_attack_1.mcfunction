# attack, keyframe 1: at tick 9, over 3 ticks
data merge entity @e[type=minecraft:item_display,tag=rig_p_torso,tag=rig_of_sand_colossus,limit=1] {start_interpolation:0,interpolation_duration:3,transformation:{translation:[0f,1.875f,0f],left_rotation:[0.225f,0f,0f,0.9744f],scale:[1.5f,1.5f,1.5f],right_rotation:[0f,1f,0f,0f]}}
data merge entity @e[type=minecraft:item_display,tag=rig_p_head,tag=rig_of_sand_colossus,limit=1] {start_interpolation:0,interpolation_duration:3,transformation:{translation:[0f,2.8492f,0.9967f],left_rotation:[0.1564f,0f,0f,0.9877f],scale:[1.5f,1.5f,1.5f],right_rotation:[0f,1f,0f,0f]}}
data merge entity @e[type=minecraft:item_display,tag=rig_p_core,tag=rig_of_sand_colossus,limit=1] {start_interpolation:0,interpolation_duration:3,transformation:{translation:[0f,2.8492f,0.9967f],left_rotation:[0.1564f,0f,0f,0.9877f],scale:[1.5f,1.5f,1.5f],right_rotation:[0f,1f,0f,0f]}}
data merge entity @e[type=minecraft:item_display,tag=rig_p_arm_r,tag=rig_of_sand_colossus,limit=1] {start_interpolation:0,interpolation_duration:3,transformation:{translation:[1.7813f,2.8039f,0.6617f],left_rotation:[-0.1218f,-0.019f,0.0293f,0.9919f],scale:[1.875f,1.875f,1.875f],right_rotation:[0f,1f,0f,0f]}}
data merge entity @e[type=minecraft:item_display,tag=rig_p_arm_l,tag=rig_of_sand_colossus,limit=1] {start_interpolation:0,interpolation_duration:3,transformation:{translation:[-1.7813f,2.8039f,0.6617f],left_rotation:[-0.1218f,0.019f,-0.0293f,0.9919f],scale:[1.5f,1.5f,1.5f],right_rotation:[0f,1f,0f,0f]}}
data merge entity @e[type=minecraft:item_display,tag=rig_p_leg_l,tag=rig_of_sand_colossus,limit=1] {start_interpolation:0,interpolation_duration:3,transformation:{translation:[0.5625f,1.5f,0f],left_rotation:[0f,0f,0f,1f],scale:[1.5f,1.5f,1.5f],right_rotation:[0f,1f,0f,0f]}}
data merge entity @e[type=minecraft:item_display,tag=rig_p_leg_r,tag=rig_of_sand_colossus,limit=1] {start_interpolation:0,interpolation_duration:3,transformation:{translation:[-0.5625f,1.5f,0f],left_rotation:[0f,0f,0f,1f],scale:[1.5f,1.5f,1.5f],right_rotation:[0f,1f,0f,0f]}}
playsound minecraft:entity.iron_golem.attack hostile @a ~ ~ ~ 1.8 0.6
particle minecraft:falling_dust{block_state:"minecraft:sandstone"} ^ ^0.5 ^3 1 0.3 1 0 40
# the hit: everyone within 4.5 blocks of a point 2.5 blocks ahead takes 9 (splash, with knockback from the boss)
execute positioned ^ ^ ^2.5 as @a[gamemode=!spectator,distance=..4.5] run damage @s 9 minecraft:mob_attack by @e[tag=rig_core,tag=rig_sand_colossus,sort=nearest,limit=1]
particle minecraft:sweep_attack ^ ^1 ^2.5 2.25 0.2 2.25 0 8
