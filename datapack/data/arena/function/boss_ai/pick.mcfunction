# Runs as a boss: start a random pattern 1..5, never the same one twice in a row.
scoreboard players operation #last arena = @s bs_last
execute store result score @s bs_pat run random value 1..5
execute if score @s bs_pat = #last arena run execute store result score @s bs_pat run random value 1..5
execute if score @s bs_pat = #last arena run scoreboard players add @s bs_pat 1
execute if score @s bs_pat matches 6.. run scoreboard players set @s bs_pat 1
scoreboard players operation @s bs_last = @s bs_pat
scoreboard players set @s bs_t 0
# melee patterns swing, ranged ones roar
execute if score @s bs_pat matches 1 run function arena:boss_ai/anim_attack
execute if score @s bs_pat matches 4 run function arena:boss_ai/anim_attack
execute if score @s bs_pat matches 2..3 run function arena:boss_ai/anim_roar
execute if score @s bs_pat matches 5 run function arena:boss_ai/anim_roar
