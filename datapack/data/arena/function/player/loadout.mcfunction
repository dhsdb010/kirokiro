# Runs as a player at the start of a run: same kit for humans and AI co-players.
clear @s
item replace entity @s weapon.mainhand with minecraft:stone_sword
item replace entity @s armor.head with minecraft:leather_helmet
item replace entity @s armor.chest with minecraft:leather_chestplate
give @s minecraft:golden_apple 2
give @s minecraft:cooked_beef 8
effect give @s minecraft:instant_health 1 4
