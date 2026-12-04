# Runs as a player at the start of a run.
# Humans: a Pistol (full magazine and reserve) and food. The AI companions cannot shoot, so they get a stone sword.
# Both get leather armor. Items marked af_keep (enhanced swords, Scrap, Mutagen, loadout-shop gear) are not cleared.
clear @s *[!minecraft:custom_data~{af_keep:1b}]
execute if entity @s[tag=!companion] run function arena:gun/starter
execute if entity @s[tag=companion] unless items entity @s container.* #minecraft:swords[minecraft:custom_data~{af_keep:1b}] run give @s minecraft:stone_sword
execute unless items entity @s armor.head * run item replace entity @s armor.head with minecraft:leather_helmet
execute unless items entity @s armor.chest * run item replace entity @s armor.chest with minecraft:leather_chestplate
give @s minecraft:cooked_beef 12
give @s minecraft:bread 8
give @s minecraft:golden_apple 2
effect give @s minecraft:instant_health 1 4
