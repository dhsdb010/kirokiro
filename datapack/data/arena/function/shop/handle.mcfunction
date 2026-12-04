# Runs as a player whose `buy` trigger was set (/trigger buy set <1..10>, or a click in the ARMORY menu). Humans and AI use the same door.
execute if score @s buy matches 1 run function arena:shop/medkit
execute if score @s buy matches 2 run function arena:shop/shield
execute if score @s buy matches 3 run function arena:shop/sharp
execute if score @s buy matches 4 run function arena:shop/speed
execute if score @s buy matches 5 run function arena:shop/heat
execute if score @s buy matches 6 run function arena:shop/iron_sword
execute if score @s buy matches 7 run function arena:shop/diamond_sword
execute if score @s buy matches 8 run function arena:shop/iron_armor
execute if score @s buy matches 9 run function arena:shop/diamond_armor
execute if score @s buy matches 10 run function arena:shop/bow
execute if score @s buy matches 11..21 run function arena:gun/handle
execute unless score @s buy matches 1..21 run function arena:shop/menu
scoreboard players set @s buy 0
scoreboard players enable @s buy
