# Runs as a human whose pick trigger is set (/trigger pick set 1..6, game lobby only): picks where START sends the team.
execute unless score #in_match arena matches 0 run tellraw @s {"text":"[Arena] Pick the arena in the lobby, before START.","color":"gray"}
execute if score #in_match arena matches 0 if score @s pick matches 1..6 run scoreboard players operation #arena_sel arena = @s pick
execute if score #in_match arena matches 0 unless score @s pick matches 1..6 run tellraw @s {"text":"[Arena] 1 Colosseum, 2 Shrine, 3 Versatile, 4 Cave, 5 Winter, 6 PvP","color":"gray"}
execute if score #in_match arena matches 0 if score @s pick matches 1 run tellraw @a {"text":"[Arena] Next run: the Colosseum","color":"gold"}
execute if score #in_match arena matches 0 if score @s pick matches 2 run tellraw @a {"text":"[Arena] Next run: the Shrine","color":"gold"}
execute if score #in_match arena matches 0 if score @s pick matches 3 run tellraw @a {"text":"[Arena] Next run: the Versatile Arena","color":"gold"}
execute if score #in_match arena matches 0 if score @s pick matches 4 run tellraw @a {"text":"[Arena] Next run: the Cave","color":"gold"}
execute if score #in_match arena matches 0 if score @s pick matches 5 run tellraw @a {"text":"[Arena] Next run: the Winter Arena","color":"gold"}
execute if score #in_match arena matches 0 if score @s pick matches 6 run tellraw @a {"text":"[Arena] Next run: the PvP Arena","color":"gold"}
scoreboard players set @s pick 0
