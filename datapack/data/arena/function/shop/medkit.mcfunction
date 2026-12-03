# Item 1: Medkit, 80 gold.
execute unless score #state arena matches 1 run return run tellraw @s {"text":"The shop is open only during a run.","color":"gray"}
execute unless score @s arena_gold matches 80.. run return run tellraw @s {"text":"Not enough gold (80).","color":"red"}
scoreboard players remove @s arena_gold 80
give @s minecraft:golden_apple 2
effect give @s minecraft:instant_health 1 2
say [ZG] buy p=@s n=1
tellraw @s {"text":"Bought: Medkit","color":"green"}
