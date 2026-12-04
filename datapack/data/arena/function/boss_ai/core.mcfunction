# Runs as a boss core, at it.
execute unless score @s bs_cd matches -2147483648.. run scoreboard players set @s bs_cd 60
execute unless score @s bs_pat matches 0.. run scoreboard players set @s bs_pat 0
execute if score @s bs_pat matches 0 run scoreboard players remove @s[scores={bs_cd=1..}] bs_cd 1
execute if score @s bs_pat matches 0 if score @s bs_cd matches ..0 if entity @a[gamemode=!spectator,distance=..20] run function arena:boss_ai/pick
execute if score @s bs_pat matches 1.. run scoreboard players add @s bs_t 1
execute if score @s bs_pat matches 1 run function arena:boss_ai/p1_slam
execute if score @s bs_pat matches 2 run function arena:boss_ai/p2_shockwave
execute if score @s bs_pat matches 3 run function arena:boss_ai/p3_orbs
execute if score @s bs_pat matches 4 run function arena:boss_ai/p4_charge
execute if score @s bs_pat matches 5 run function arena:boss_ai/p5_eruption
