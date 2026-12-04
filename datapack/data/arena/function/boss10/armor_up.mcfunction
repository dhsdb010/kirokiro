execute if entity @s[tag=ic_66] run tag @s add ic_33
tag @s add ic_66
effect give @s minecraft:resistance 6 4 true
scoreboard players set @s bk_arm 120
bossbar set arena:boss color white
playsound minecraft:block.anvil.use hostile @a ~ ~ ~ 2 0.6
title @a[distance=..40] actionbar {"text":"IRONCLAD ARMORS UP: wait 6 seconds","color":"white","bold":true}
