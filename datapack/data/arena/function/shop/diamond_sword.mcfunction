# Item 7: Diamond sword, 300 gold. Bought at the ARMORY (the shop NPC in the arena) or /trigger buy set 7.
execute unless score #state arena matches 1 run return run tellraw @s {"text":"The shop is open only during a run.","color":"gray"}
execute unless score @s arena_gold matches 300.. run return run tellraw @s {"text":"Not enough gold (300).","color":"red"}
scoreboard players remove @s arena_gold 300
give @s minecraft:diamond_sword
say [ZG] buy p=@s n=7
tellraw @s {"text":"Bought: Diamond sword","color":"green"}
playsound minecraft:entity.villager.yes master @s ~ ~ ~ 1 1
