# Item 6: Iron sword, 150 gold. Bought at the ARMORY (the shop NPC in the arena) or /trigger buy set 6.
execute unless score #state arena matches 1 run return run tellraw @s {"text":"The shop is open only during a run.","color":"gray"}
execute unless score @s arena_gold matches 150.. run return run tellraw @s {"text":"Not enough gold (150).","color":"red"}
scoreboard players remove @s arena_gold 150
give @s minecraft:iron_sword
say [ZG] buy p=@s n=6
tellraw @s {"text":"Bought: Iron sword","color":"green"}
playsound minecraft:entity.villager.yes master @s ~ ~ ~ 1 1
