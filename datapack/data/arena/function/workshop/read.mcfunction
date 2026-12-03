# Runs as a human. Reads the sword in the main hand: tier (-1 = no sword), damage now and after the next tier,
# the cost of the next tier, and the materials carried. Damage is the attack damage attribute while holding it.
scoreboard players set @s af_tier -1
execute if items entity @s weapon.mainhand #minecraft:swords run scoreboard players set @s af_tier 0
execute if items entity @s weapon.mainhand #minecraft:swords[minecraft:custom_data~{af_tier:1}] run scoreboard players set @s af_tier 1
execute if items entity @s weapon.mainhand #minecraft:swords[minecraft:custom_data~{af_tier:2}] run scoreboard players set @s af_tier 2
execute if items entity @s weapon.mainhand #minecraft:swords[minecraft:custom_data~{af_tier:3}] run scoreboard players set @s af_tier 3
execute if items entity @s weapon.mainhand #minecraft:swords[minecraft:custom_data~{af_tier:4}] run scoreboard players set @s af_tier 4
execute if items entity @s weapon.mainhand #minecraft:swords[minecraft:custom_data~{af_tier:5}] run scoreboard players set @s af_tier 5
scoreboard players operation @s af_next = @s af_tier
scoreboard players add @s af_next 1
function arena:workshop/cost
# damage x10: now, and +12 (1.2) for the next tier
execute store result score @s af_dmg run attribute @s minecraft:attack_damage get 10
scoreboard players operation @s af_ndmg = @s af_dmg
scoreboard players add @s af_ndmg 12
scoreboard players operation @s af_dmgi = @s af_dmg
scoreboard players operation @s af_dmgi /= #ten arena
scoreboard players operation @s af_dmgd = @s af_dmg
scoreboard players operation @s af_dmgd %= #ten arena
scoreboard players operation @s af_ndmgi = @s af_ndmg
scoreboard players operation @s af_ndmgi /= #ten arena
scoreboard players operation @s af_ndmgd = @s af_ndmg
scoreboard players operation @s af_ndmgd %= #ten arena
execute store result score @s af_scrap run clear @s minecraft:iron_nugget[minecraft:custom_data~{af_mat:"scrap"}] 0
execute store result score @s af_mut run clear @s minecraft:slime_ball[minecraft:custom_data~{af_mat:"mutagen"}] 0
