# attack, keyframe 1: at tick 9, over 3 ticks
data merge entity @e[type=minecraft:item_display,tag=rig_p_skirt,tag=rig_of_hex_witch,limit=1] {start_interpolation:0,interpolation_duration:3,transformation:{translation:[0f,1.4875f,0f],left_rotation:[0f,0f,0f,1f],scale:[1.4f,1.4f,1.4f],right_rotation:[0f,1f,0f,0f]}}
data merge entity @e[type=minecraft:item_display,tag=rig_p_torso,tag=rig_of_hex_witch,limit=1] {start_interpolation:0,interpolation_duration:3,transformation:{translation:[0f,2.3625f,0f],left_rotation:[0.1564f,0f,0f,0.9877f],scale:[1.4f,1.4f,1.4f],right_rotation:[0f,1f,0f,0f]}}
data merge entity @e[type=minecraft:item_display,tag=rig_p_head,tag=rig_of_hex_witch,limit=1] {start_interpolation:0,interpolation_duration:3,transformation:{translation:[0f,3.4173f,0.4347f],left_rotation:[0.1045f,0f,0f,0.9945f],scale:[1.4f,1.4f,1.4f],right_rotation:[0f,1f,0f,0f]}}
data merge entity @e[type=minecraft:item_display,tag=rig_p_core,tag=rig_of_hex_witch,limit=1] {start_interpolation:0,interpolation_duration:3,transformation:{translation:[0f,3.4173f,0.4347f],left_rotation:[0.1045f,0f,0f,0.9945f],scale:[1.4f,1.4f,1.4f],right_rotation:[0f,1f,0f,0f]}}
data merge entity @e[type=minecraft:item_display,tag=rig_p_hat,tag=rig_of_hex_witch,limit=1] {start_interpolation:0,interpolation_duration:3,transformation:{translation:[0f,4.3588f,0.6348f],left_rotation:[0.0697f,-0.0049f,0.0346f,0.997f],scale:[1.82f,1.82f,1.82f],right_rotation:[0f,1f,0f,0f]}}
data merge entity @e[type=minecraft:item_display,tag=rig_p_arm_r,tag=rig_of_hex_witch,limit=1] {start_interpolation:0,interpolation_duration:3,transformation:{translation:[0.9625f,2.6683f,0.1914f],left_rotation:[-0.5147f,-0.0263f,0.0229f,0.8566f],scale:[1.4f,1.4f,1.4f],right_rotation:[0f,1f,0f,0f]}}
data merge entity @e[type=minecraft:item_display,tag=rig_p_arm_l,tag=rig_of_hex_witch,limit=1] {start_interpolation:0,interpolation_duration:3,transformation:{translation:[-0.9625f,2.6683f,0.1914f],left_rotation:[-0.5147f,0.0263f,-0.0229f,0.8566f],scale:[1.4f,1.4f,1.4f],right_rotation:[0f,1f,0f,0f]}}
playsound minecraft:entity.evoker.cast_spell hostile @a ~ ~ ~ 1.6 1.2
particle minecraft:witch ^ ^1 ^2.5 0.8 0.6 0.8 0 40
# the hit: everyone within 4 blocks of a point 2.5 blocks ahead takes 7 (splash, with knockback from the boss)
execute positioned ^ ^ ^2.5 as @a[gamemode=!spectator,distance=..4] run damage @s 7 minecraft:mob_attack by @e[tag=rig_core,tag=rig_hex_witch,sort=nearest,limit=1]
particle minecraft:sweep_attack ^ ^1 ^2.5 2 0.2 2 0 8
