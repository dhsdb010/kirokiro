# Runs as a player at the start of each wave. Better gear arrives on set waves.
execute if score #wave arena matches 2 run function arena:player/tier_iron
execute if score #wave arena matches 4 run function arena:player/tier_diamond
give @s minecraft:golden_apple 1
effect give @s minecraft:regeneration 8 1
effect give @s minecraft:absorption 60 1
