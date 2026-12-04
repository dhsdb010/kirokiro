# Runs as a human whose pick trigger is set (/trigger pick set 1..6, game lobby only): picks where START sends the team.
execute unless score #in_match arena matches 0 run tellraw @s {"text":"[Arena] Pick the arena in the lobby, before START.","color":"gray"}
execute if score #in_match arena matches 0 if score @s pick matches 1..6 run scoreboard players operation #arena_sel arena = @s pick
execute if score #in_match arena matches 0 unless score @s pick matches 1..6 run tellraw @s {"text":"[Arena] 1 Colosseum, 2 Shrine, 3 Versatile, 4 Cave, 5 Winter, 6 PvP","color":"gray"}
execute if score #in_match arena matches 0 if score @s pick matches 1 run tellraw @a {"text":"[Arena] Next run: the Colosseum (10 waves, 1 boss)","color":"gold"}
execute if score #in_match arena matches 0 if score @s pick matches 2 run tellraw @a {"text":"[Arena] Next run: the Shrine (35 waves, 2 bosses)","color":"gold"}
execute if score #in_match arena matches 0 if score @s pick matches 3 run tellraw @a {"text":"[Arena] Next run: the Versatile Arena (50 waves, 5 bosses)","color":"gold"}
execute if score #in_match arena matches 0 if score @s pick matches 4 run tellraw @a {"text":"[Arena] Next run: the Cave (77 waves, 7 bosses)","color":"gold"}
execute if score #in_match arena matches 0 if score @s pick matches 5 run tellraw @a {"text":"[Arena] Next run: the Winter Arena (ULTIMATE: 100 waves, 10 bosses)","color":"gold"}
execute if score #in_match arena matches 0 if score @s pick matches 6 run tellraw @a {"text":"[Arena] Next run: the PvP Arena (ULTIMATE: 100 waves, 10 bosses)","color":"gold"}
scoreboard players set @s pick 0
