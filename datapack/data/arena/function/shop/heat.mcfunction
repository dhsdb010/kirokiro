# Item 5: Heat shield, 90 gold. Part 1 is the desert. Fire resistance for 5 minutes stops the heat damage.
execute unless score #state arena matches 1 run return run tellraw @s {"text":"The shop is open only during a run.","color":"gray"}
execute unless score @s arena_gold matches 90.. run return run tellraw @s {"text":"Not enough gold (90).","color":"red"}
scoreboard players remove @s arena_gold 90
effect give @s minecraft:fire_resistance 300 0 true
say [ZG] buy p=@s n=5
tellraw @s {"text":"Bought: Heat shield (5 minutes)","color":"green"}
