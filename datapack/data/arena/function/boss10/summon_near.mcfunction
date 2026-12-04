summon minecraft:marker ~ ~ ~ {Tags:["bs_spot"]}
execute if score #map arena matches 2 as @e[type=minecraft:marker,tag=bs_spot,limit=1] run function arena:wave/spread_arena with storage arena:arena
execute unless score #map arena matches 2 run spreadplayers ~ ~ 6 12 false @e[type=minecraft:marker,tag=bs_spot,limit=1]
execute at @e[type=minecraft:marker,tag=bs_spot,limit=1] run function arena:boss10/summon
kill @e[type=minecraft:marker,tag=bs_spot]
