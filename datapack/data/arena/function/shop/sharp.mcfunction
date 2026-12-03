# Item 3: Sharp sword (diamond, Sharpness III), 200 gold.
execute unless score #state arena matches 1 run return run tellraw @s {"text":"The shop is open only during a run.","color":"gray"}
execute unless score @s arena_gold matches 200.. run return run tellraw @s {"text":"Not enough gold (200).","color":"red"}
scoreboard players remove @s arena_gold 200
item replace entity @s weapon.mainhand with minecraft:diamond_sword[enchantments={sharpness:3}]
say [ZG] buy p=@s n=3
tellraw @s {"text":"Bought: Sharp sword","color":"green"}
