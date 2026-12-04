# Generated. Runs every tick as the death marker, at it.
function arena:rig/lich_lord/play
scoreboard players add @s rig_t 1
execute if score @s rig_t matches 50.. run kill @e[type=minecraft:item_display,tag=rig_of_lich_lord]
execute if score @s rig_t matches 50.. run kill @s
