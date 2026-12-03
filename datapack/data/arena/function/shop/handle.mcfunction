# Runs as a player whose `buy` trigger was set (/trigger buy set <1..4>). Humans and AI use the same door.
execute if score @s buy matches 1 run function arena:shop/medkit
execute if score @s buy matches 2 run function arena:shop/shield
execute if score @s buy matches 3 run function arena:shop/sharp
execute if score @s buy matches 4 run function arena:shop/speed
execute if score @s buy matches 5 run function arena:shop/heat
execute unless score @s buy matches 1..5 run tellraw @s {"text":"Shop: /trigger buy set 1 medkit 80, 2 shield 120, 3 sharp sword 200, 4 speed 100, 5 heat shield 90","color":"gray"}
scoreboard players set @s buy 0
scoreboard players enable @s buy
