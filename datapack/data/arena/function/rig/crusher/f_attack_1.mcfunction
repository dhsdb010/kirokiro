# attack, keyframe 1: at tick 10, over 3 ticks
data merge entity @e[type=minecraft:item_display,tag=rig_p_torso,tag=rig_of_crusher,limit=1] {start_interpolation:0,interpolation_duration:3,transformation:{translation:[0f,1.6f,0f],left_rotation:[0.2922f,0.0102f,0.0334f,0.9557f],scale:[1.6f,1.6f,1.6f],right_rotation:[0f,1f,0f,0f]}}
data merge entity @e[type=minecraft:item_display,tag=rig_p_back_glow,tag=rig_of_crusher,limit=1] {start_interpolation:0,interpolation_duration:3,transformation:{translation:[0f,1.6f,0f],left_rotation:[0.2922f,0.0102f,0.0334f,0.9557f],scale:[1.6f,1.6f,1.6f],right_rotation:[0f,1f,0f,0f]}}
data merge entity @e[type=minecraft:item_display,tag=rig_p_head,tag=rig_of_crusher,limit=1] {start_interpolation:0,interpolation_duration:3,transformation:{translation:[-0.0632f,2.5039f,1.6968f],left_rotation:[0.3418f,0.0119f,0.0328f,0.9391f],scale:[1.6f,1.6f,1.6f],right_rotation:[0f,1f,0f,0f]}}
data merge entity @e[type=minecraft:item_display,tag=rig_p_arm_big,tag=rig_of_crusher,limit=1] {start_interpolation:0,interpolation_duration:3,transformation:{translation:[1.9986f,3.1236f,1.1724f],left_rotation:[-0.0511f,-0.0333f,0.0766f,0.9952f],scale:[2.24f,2.24f,2.24f],right_rotation:[0f,1f,0f,0f]}}
data merge entity @e[type=minecraft:item_display,tag=rig_p_arm_big_glow,tag=rig_of_crusher,limit=1] {start_interpolation:0,interpolation_duration:3,transformation:{translation:[1.9986f,3.1236f,1.1724f],left_rotation:[-0.0511f,-0.0333f,0.0766f,0.9952f],scale:[2.24f,2.24f,2.24f],right_rotation:[0f,1f,0f,0f]}}
data merge entity @e[type=minecraft:item_display,tag=rig_p_arm_r,tag=rig_of_crusher,limit=1] {start_interpolation:0,interpolation_duration:3,transformation:{translation:[-1.8037f,3.0239f,1.2842f],left_rotation:[0.2059f,0.0399f,-0.0468f,0.9767f],scale:[1.76f,1.76f,1.76f],right_rotation:[0f,1f,0f,0f]}}
data merge entity @e[type=minecraft:item_display,tag=rig_p_leg_l,tag=rig_of_crusher,limit=1] {start_interpolation:0,interpolation_duration:3,transformation:{translation:[0.7f,1.6f,0f],left_rotation:[0f,0f,0f,1f],scale:[1.6f,1.6f,1.6f],right_rotation:[0f,1f,0f,0f]}}
data merge entity @e[type=minecraft:item_display,tag=rig_p_leg_r,tag=rig_of_crusher,limit=1] {start_interpolation:0,interpolation_duration:3,transformation:{translation:[-0.7f,1.6f,0f],left_rotation:[0f,0f,0f,1f],scale:[1.6f,1.6f,1.6f],right_rotation:[0f,1f,0f,0f]}}
playsound minecraft:entity.iron_golem.attack hostile @a ~ ~ ~ 1.8 0.5
playsound minecraft:block.anvil.land hostile @a ~ ~ ~ 0.8 0.6
particle minecraft:explosion ^1 ^0.2 ^2.5 0.4 0.1 0.4 0 3
particle minecraft:block{block_state:"minecraft:dirt"} ^1 ^0.2 ^2.5 1 0.1 1 0.1 50
# the hit: everyone within 3.5 blocks of a point 2.5 blocks ahead takes 5 (splash, with knockback from the boss)
execute positioned ^ ^ ^2.5 as @a[gamemode=!spectator,distance=..3.5] run damage @s 5 minecraft:mob_attack by @e[type=minecraft:zombie,tag=rig_core,tag=rig_crusher,sort=nearest,limit=1]
particle minecraft:sweep_attack ^ ^1 ^2.5 1.75 0.2 1.75 0 8
