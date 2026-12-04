# Runs once as each new wave mob, at it. Gear by tier (#gtier 0..7), faster on tiers 6 and 7, and the neutral
# kinds (wolf, zombified piglin, iron golem) are made angry at the nearest human.
execute if score #gtier arena matches 1.. run function arena:wave/gear
execute if score #gtier arena matches 6 run attribute @s minecraft:movement_speed modifier add afterfall:wave_speed 0.2 add_multiplied_base
execute if score #gtier arena matches 7 run attribute @s minecraft:movement_speed modifier add afterfall:wave_speed 0.4 add_multiplied_base
execute if entity @s[type=#arena:wave_neutral] run damage @s 0.5 minecraft:player_attack by @p[tag=!companion,gamemode=!spectator]
attribute @s minecraft:follow_range base set 80
