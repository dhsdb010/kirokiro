# Item 8: Iron armor (full set), 220 gold. Bought at the ARMORY (the shop NPC in the arena) or /trigger buy set 8.
execute unless score #state arena matches 1 run return run tellraw @s {"text":"The shop is open only during a run.","color":"gray"}
execute unless score @s arena_gold matches 220.. run return run tellraw @s {"text":"Not enough gold (220).","color":"red"}
scoreboard players remove @s arena_gold 220
item replace entity @s armor.head with minecraft:iron_helmet
item replace entity @s armor.chest with minecraft:iron_chestplate
item replace entity @s armor.legs with minecraft:iron_leggings
item replace entity @s armor.feet with minecraft:iron_boots
say [ZG] buy p=@s n=8
tellraw @s {"text":"Bought: Iron armor","color":"green"}
playsound minecraft:entity.villager.yes master @s ~ ~ ~ 1 1
