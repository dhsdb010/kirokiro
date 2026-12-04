# Runs as a flying orb, at it: fly 0.9 blocks a tick toward its landing spot (the marker with the same bs_id),
# leave a fire trail, and blow up on arrival, on a wall, or after 3 seconds.
scoreboard players add @s bs_t 1
scoreboard players operation #id arena = @s bs_id
execute as @e[type=minecraft:marker,tag=bs_land] if score @s bs_id = #id arena run tag @s add bs_cur
execute at @e[type=minecraft:marker,tag=bs_cur,limit=1] run function arena:boss_ai/ring_land
execute facing entity @e[type=minecraft:marker,tag=bs_cur,limit=1] feet run tp @s ^ ^ ^0.9
particle minecraft:flame ~ ~ ~ 0.2 0.2 0.2 0.01 4
particle minecraft:large_smoke ~ ~ ~ 0.1 0.1 0.1 0.01 1
execute if entity @e[type=minecraft:marker,tag=bs_cur,distance=..1.2] run return run function arena:boss_ai/orb_boom
execute unless block ~ ~ ~ #minecraft:air run return run function arena:boss_ai/orb_boom
execute if score @s bs_t matches 60.. run return run function arena:boss_ai/orb_boom
execute unless entity @e[type=minecraft:marker,tag=bs_cur] run return run function arena:boss_ai/orb_boom
tag @e[tag=bs_cur] remove bs_cur
