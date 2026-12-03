# Generated. Removes every rig part and death marker, and turns rigged cores back into plain zombies. Called by stop and reset.
kill @e[type=minecraft:item_display,tag=rig_part]
kill @e[type=minecraft:marker,tag=rig_dead]
effect clear @e[type=minecraft:zombie,tag=rig_core] minecraft:invisibility
tag @e[type=minecraft:zombie,tag=rig_core] remove rig_core
