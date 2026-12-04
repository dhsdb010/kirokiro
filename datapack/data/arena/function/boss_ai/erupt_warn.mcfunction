# Runs as an eruption marker: the warning glow and a rumble.
function arena:boss_ai/ring_land
particle minecraft:dust{color:[1.0,0.4,0.0],scale:1.0} ~ ~0.1 ~ 0.8 0 0.8 0 6
execute if score @e[type=minecraft:zombie,tag=rig_core,sort=nearest,limit=1] bs_t matches 1 run playsound minecraft:block.basalt.break hostile @a ~ ~ ~ 1 0.5
