# Item 4: Speed boost for 90 seconds, 100 gold.
execute unless score #state arena matches 1 run return run tellraw @s {"text":"The shop is open only during a run.","color":"gray"}
execute unless score @s arena_gold matches 100.. run return run tellraw @s {"text":"Not enough gold (100).","color":"red"}
scoreboard players remove @s arena_gold 100
effect give @s minecraft:speed 90 1
say [ZG] buy p=@s n=4
tellraw @s {"text":"Bought: Speed boost","color":"green"}
