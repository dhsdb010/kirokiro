# Generated. Removes every rig part and death marker, and turns rigged cores back into plain zombies. Called by stop and reset.
kill @e[type=minecraft:item_display,tag=rig_part]
kill @e[type=minecraft:marker,tag=rig_dead]
kill @e[type=minecraft:text_display,tag=rig_name]
effect clear @e[type=minecraft:zombie,tag=rig_core] minecraft:invisibility
execute as @e[type=minecraft:zombie,tag=rig_core] run data merge entity @s {Silent:0b}
tag @e[type=minecraft:zombie,tag=rig_core] remove rig_core
bossbar set arena:rig_crusher visible false
bossbar set arena:rig_overseer visible false
