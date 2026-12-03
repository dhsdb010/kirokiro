# Item 2: Shield, 120 gold.
execute unless score #state arena matches 1 run return run tellraw @s {"text":"The shop is open only during a run.","color":"gray"}
execute unless score @s arena_gold matches 120.. run return run tellraw @s {"text":"Not enough gold (120).","color":"red"}
scoreboard players remove @s arena_gold 120
item replace entity @s weapon.offhand with minecraft:shield
say [ZG] buy p=@s n=2
tellraw @s {"text":"Bought: Shield","color":"green"}
