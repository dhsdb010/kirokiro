# attack, keyframe 1: at tick 9, over 3 ticks
data merge entity @e[type=minecraft:item_display,tag=rig_p_body,tag=rig_of_tide_jelly,limit=1] {start_interpolation:0,interpolation_duration:3,transformation:{translation:[0f,3.575f,0f],left_rotation:[0.1392f,0f,0f,0.9903f],scale:[2.2f,2.2f,2.2f],right_rotation:[0f,1f,0f,0f]}}
data merge entity @e[type=minecraft:item_display,tag=rig_p_face,tag=rig_of_tide_jelly,limit=1] {start_interpolation:0,interpolation_duration:3,transformation:{translation:[0f,3.575f,0f],left_rotation:[0.1392f,0f,0f,0.9903f],scale:[2.2f,2.2f,2.2f],right_rotation:[0f,1f,0f,0f]}}
data merge entity @e[type=minecraft:item_display,tag=rig_p_t1,tag=rig_of_tide_jelly,limit=1] {start_interpolation:0,interpolation_duration:3,transformation:{translation:[-0.6875f,2.3281f,0.3577f],left_rotation:[-0.2079f,0f,0f,0.9781f],scale:[2.2f,2.2f,2.2f],right_rotation:[0f,1f,0f,0f]}}
data merge entity @e[type=minecraft:item_display,tag=rig_p_t2,tag=rig_of_tide_jelly,limit=1] {start_interpolation:0,interpolation_duration:3,transformation:{translation:[0f,2.3281f,0.3577f],left_rotation:[-0.2079f,0f,0f,0.9781f],scale:[2.2f,2.2f,2.2f],right_rotation:[0f,1f,0f,0f]}}
data merge entity @e[type=minecraft:item_display,tag=rig_p_t3,tag=rig_of_tide_jelly,limit=1] {start_interpolation:0,interpolation_duration:3,transformation:{translation:[0.6875f,2.3281f,0.3577f],left_rotation:[-0.2079f,0f,0f,0.9781f],scale:[2.2f,2.2f,2.2f],right_rotation:[0f,1f,0f,0f]}}
data merge entity @e[type=minecraft:item_display,tag=rig_p_t4,tag=rig_of_tide_jelly,limit=1] {start_interpolation:0,interpolation_duration:3,transformation:{translation:[-0.6875f,2.7071f,-0.9641f],left_rotation:[0.0697f,0.0109f,-0.0512f,0.9962f],scale:[2.2f,2.2f,2.2f],right_rotation:[0f,1f,0f,0f]}}
data merge entity @e[type=minecraft:item_display,tag=rig_p_t5,tag=rig_of_tide_jelly,limit=1] {start_interpolation:0,interpolation_duration:3,transformation:{translation:[0f,2.7071f,-0.9641f],left_rotation:[0.1732f,-0.0073f,0.0694f,0.9824f],scale:[2.2f,2.2f,2.2f],right_rotation:[0f,1f,0f,0f]}}
data merge entity @e[type=minecraft:item_display,tag=rig_p_t6,tag=rig_of_tide_jelly,limit=1] {start_interpolation:0,interpolation_duration:3,transformation:{translation:[0.6875f,2.7071f,-0.9641f],left_rotation:[0.1043f,0.0121f,-0.0687f,0.9921f],scale:[2.2f,2.2f,2.2f],right_rotation:[0f,1f,0f,0f]}}
playsound minecraft:entity.ghast.shoot hostile @a ~ ~ ~ 1.6 0.6
particle minecraft:splash ^ ^1 ^2.5 1 0.6 1 0 80
# the hit: everyone within 4 blocks of a point 2.5 blocks ahead takes 8 (splash, with knockback from the boss)
execute positioned ^ ^ ^2.5 as @a[gamemode=!spectator,distance=..4] run damage @s 8 minecraft:mob_attack by @e[tag=rig_core,tag=rig_tide_jelly,sort=nearest,limit=1]
particle minecraft:sweep_attack ^ ^1 ^2.5 2 0.2 2 0 8
