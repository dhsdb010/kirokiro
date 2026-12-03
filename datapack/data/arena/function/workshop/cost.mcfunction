# Cost of the next tier (af_next): Scrap and Mutagen. Tier 1: 4/0, 2: 8/0, 3: 12/1, 4: 16/2, 5: 24/4.
scoreboard players set @s af_cscrap 0
scoreboard players set @s af_cmut 0
execute if score @s af_next matches 1 run scoreboard players set @s af_cscrap 4
execute if score @s af_next matches 2 run scoreboard players set @s af_cscrap 8
execute if score @s af_next matches 3 run scoreboard players set @s af_cscrap 12
execute if score @s af_next matches 3 run scoreboard players set @s af_cmut 1
execute if score @s af_next matches 4 run scoreboard players set @s af_cscrap 16
execute if score @s af_next matches 4 run scoreboard players set @s af_cmut 2
execute if score @s af_next matches 5 run scoreboard players set @s af_cscrap 24
execute if score @s af_next matches 5 run scoreboard players set @s af_cmut 4
