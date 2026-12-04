# Item 10: Bow and 32 arrows, 120 gold. Bought at the ARMORY (the shop NPC in the arena) or /trigger buy set 10.
execute unless score #state arena matches 1 run return run tellraw @s {"text":"The shop is open only during a run.","color":"gray"}
execute unless score @s arena_gold matches 120.. run return run tellraw @s {"text":"Not enough gold (120).","color":"red"}
scoreboard players remove @s arena_gold 120
give @s minecraft:bow
give @s minecraft:arrow 32
say [ZG] buy p=@s n=10
tellraw @s {"text":"Bought: Bow and 32 arrows","color":"green"}
playsound minecraft:entity.villager.yes master @s ~ ~ ~ 1 1
