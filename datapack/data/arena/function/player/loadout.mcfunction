# Runs as a player at the start of a run: same kit for humans and AI co-players.
# Items marked af_keep (enhanced swords, Scrap, Mutagen, loadout-shop gear) are not cleared; everything else is.
clear @s *[!minecraft:custom_data~{af_keep:1b}]
execute unless items entity @s container.* #minecraft:swords[minecraft:custom_data~{af_keep:1b}] run give @s minecraft:stone_sword
execute unless items entity @s armor.head * run item replace entity @s armor.head with minecraft:leather_helmet
execute unless items entity @s armor.chest * run item replace entity @s armor.chest with minecraft:leather_chestplate
give @s minecraft:golden_apple 2
give @s minecraft:cooked_beef 8
effect give @s minecraft:instant_health 1 4
