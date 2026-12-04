# attack, keyframe 1: at tick 9, over 3 ticks
data merge entity @e[type=minecraft:item_display,tag=rig_p_body,tag=rig_of_breach_beast,limit=1] {start_interpolation:0,interpolation_duration:3,transformation:{translation:[0f,2.3438f,0f],left_rotation:[0.0698f,0f,0f,0.9976f],scale:[1.5f,1.5f,1.5f],right_rotation:[0f,1f,0f,0f]}}
data merge entity @e[type=minecraft:item_display,tag=rig_p_core,tag=rig_of_breach_beast,limit=1] {start_interpolation:0,interpolation_duration:3,transformation:{translation:[0f,2.3438f,0f],left_rotation:[0.0698f,0f,0f,0.9976f],scale:[1.5f,1.5f,1.5f],right_rotation:[0f,1f,0f,0f]}}
data merge entity @e[type=minecraft:item_display,tag=rig_p_head,tag=rig_of_breach_beast,limit=1] {start_interpolation:0,interpolation_duration:3,transformation:{translation:[0f,2.2424f,2.0685f],left_rotation:[0.4067f,0f,0f,0.9135f],scale:[1.5f,1.5f,1.5f],right_rotation:[0f,1f,0f,0f]}}
data merge entity @e[type=minecraft:item_display,tag=rig_p_leg_fl,tag=rig_of_breach_beast,limit=1] {start_interpolation:0,interpolation_duration:3,transformation:{translation:[1.125f,1.9493f,1.4593f],left_rotation:[0.0698f,0f,0f,0.9976f],scale:[1.5f,1.5f,1.5f],right_rotation:[0f,1f,0f,0f]}}
data merge entity @e[type=minecraft:item_display,tag=rig_p_leg_fr,tag=rig_of_breach_beast,limit=1] {start_interpolation:0,interpolation_duration:3,transformation:{translation:[-1.125f,1.9493f,1.4593f],left_rotation:[0.0698f,0f,0f,0.9976f],scale:[1.5f,1.5f,1.5f],right_rotation:[0f,1f,0f,0f]}}
data merge entity @e[type=minecraft:item_display,tag=rig_p_leg_bl,tag=rig_of_breach_beast,limit=1] {start_interpolation:0,interpolation_duration:3,transformation:{translation:[1.125f,2.2885f,-0.9545f],left_rotation:[0.0698f,0f,0f,0.9976f],scale:[1.5f,1.5f,1.5f],right_rotation:[0f,1f,0f,0f]}}
data merge entity @e[type=minecraft:item_display,tag=rig_p_leg_br,tag=rig_of_breach_beast,limit=1] {start_interpolation:0,interpolation_duration:3,transformation:{translation:[-1.125f,2.2885f,-0.9545f],left_rotation:[0.0698f,0f,0f,0.9976f],scale:[1.5f,1.5f,1.5f],right_rotation:[0f,1f,0f,0f]}}
playsound minecraft:entity.ravager.attack hostile @a ~ ~ ~ 1.8 0.6
particle minecraft:explosion ^ ^0.5 ^3 0.6 0.2 0.6 0 3
# the hit: everyone within 4 blocks of a point 3 blocks ahead takes 9 (splash, with knockback from the boss)
execute positioned ^ ^ ^3 as @a[gamemode=!spectator,distance=..4] run damage @s 9 minecraft:mob_attack by @e[tag=rig_core,tag=rig_breach_beast,sort=nearest,limit=1]
particle minecraft:sweep_attack ^ ^1 ^3 2 0.2 2 0 8
