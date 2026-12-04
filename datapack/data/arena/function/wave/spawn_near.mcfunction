# Runs as a random human: a spot 6..16 blocks away on the ground, then the mob there.
summon minecraft:marker ~ ~ ~ {Tags:["wave_tmp"]}
execute if score #map arena matches 2 as @e[type=minecraft:marker,tag=wave_tmp,limit=1] run function arena:wave/spread_arena with storage arena:arena
execute unless score #map arena matches 2 run spreadplayers ~ ~ 6 16 false @e[type=minecraft:marker,tag=wave_tmp,limit=1]
execute at @e[type=minecraft:marker,tag=wave_tmp,limit=1] run function arena:wave/spawn_here
kill @e[type=minecraft:marker,tag=wave_tmp]
