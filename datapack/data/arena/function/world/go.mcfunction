# Runs as a human whose go trigger is set. Travel between the imported places (their companions follow them:
# a companion whose human is in another dimension is brought over by companion/rescue).
#  1 main lobby (START, MAZE, RACE, CHASE, workshop)   2 AFK zone   3 the old game lobby in the overworld
#  4 shrine arena   5 versatile arena   6 cave arena   7 winter arena   8 pvp arena
execute unless score #in_match arena matches 0 unless score @s go matches 1..3 run tellraw @s {"text":"[Travel] Arenas are closed during a run.","color":"gray"}
execute if score @s go matches 1 run function arena:world/to_hub
execute if score @s go matches 2 in arena:hub run tp @s 432.5 57 31.5 0 0
execute if score @s go matches 3 in minecraft:overworld run tp @s 5000.5 200 4986.5 0 0
execute if score #in_match arena matches 0 if score @s go matches 4 in arena:shrine run tp @s 34.5 56 51.5 0 0
execute if score #in_match arena matches 0 if score @s go matches 5 in arena:versatile run tp @s 242.5 52 1348.5 0 0
execute if score #in_match arena matches 0 if score @s go matches 6 in arena:cave run tp @s 40.5 -37 0.5 0 0
execute if score #in_match arena matches 0 if score @s go matches 7 in arena:winter run tp @s 0.5 4 0.5 0 0
execute if score #in_match arena matches 0 if score @s go matches 8 in arena:pvp run tp @s 0.5 6 0.5 0 0
scoreboard players set @s go 0
