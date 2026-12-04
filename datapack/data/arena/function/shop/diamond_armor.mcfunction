# Item 9: Diamond armor (full set), 450 gold. Bought at the ARMORY (the shop NPC in the arena) or /trigger buy set 9.
execute unless score #state arena matches 1 run return run tellraw @s {"text":"The shop is open only during a run.","color":"gray"}
execute unless score @s arena_gold matches 450.. run return run tellraw @s {"text":"Not enough gold (450).","color":"red"}
scoreboard players remove @s arena_gold 450
item replace entity @s armor.head with minecraft:diamond_helmet
item replace entity @s armor.chest with minecraft:diamond_chestplate
item replace entity @s armor.legs with minecraft:diamond_leggings
item replace entity @s armor.feet with minecraft:diamond_boots
say [ZG] buy p=@s n=9
tellraw @s {"text":"Bought: Diamond armor","color":"green"}
playsound minecraft:entity.villager.yes master @s ~ ~ ~ 1 1
