# Runs as a boss whose pattern just ended: chain into another (a combo) or rest.
# Combo chance 35 %, 65 % once enraged (tag arena_p2). At most 3 patterns in one combo.
scoreboard players set @s bs_pat 0
scoreboard players add @s bs_combo 1
execute store result score #roll arena run random value 1..100
scoreboard players set #chance arena 35
execute if entity @s[tag=arena_p2] run scoreboard players set #chance arena 65
execute if score @s bs_combo matches ..2 if score #roll arena <= #chance arena run return run function arena:boss_ai/combo
scoreboard players set @s bs_combo 0
scoreboard players set @s bs_cd 70
execute if entity @s[tag=arena_p2] run scoreboard players set @s bs_cd 45
