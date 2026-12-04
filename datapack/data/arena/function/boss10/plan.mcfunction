# Called by wave/next: which boss comes on this wave, by arena (#arena_sel). #bk the kind (0 none), #fin 1 = last.
#  1 Colosseum (the short one, for a demo): wave 7 Rotgut (the end).   2 Shrine: 14 Rotgut, 35 Pale Matron (the end).
#  3 Versatile: 10, 20, 30, 40, 50: bosses 1..5.   4 Cave: 10..60 bosses 1..6, 77 Breeze Tyrant (the end).
#  5 Winter and 6 PvP (the ultimate arenas): every 10th wave, bosses 1..10, wave 100 the end.
scoreboard players set #bk arena 0
scoreboard players set #fin arena 0
execute unless score #arena_sel arena matches 2..6 if score #wave arena matches 7 run scoreboard players set #bk arena 1
execute unless score #arena_sel arena matches 2..6 if score #wave arena matches 7 run scoreboard players set #fin arena 1
execute if score #arena_sel arena matches 2 if score #wave arena matches 14 run scoreboard players set #bk arena 1
execute if score #arena_sel arena matches 2 if score #wave arena matches 35 run scoreboard players set #bk arena 2
execute if score #arena_sel arena matches 2 if score #wave arena matches 35 run scoreboard players set #fin arena 1
execute if score #arena_sel arena matches 3 if score #wave arena matches 10 run scoreboard players set #bk arena 1
execute if score #arena_sel arena matches 3 if score #wave arena matches 20 run scoreboard players set #bk arena 2
execute if score #arena_sel arena matches 3 if score #wave arena matches 30 run scoreboard players set #bk arena 3
execute if score #arena_sel arena matches 3 if score #wave arena matches 40 run scoreboard players set #bk arena 4
execute if score #arena_sel arena matches 3 if score #wave arena matches 50 run scoreboard players set #bk arena 5
execute if score #arena_sel arena matches 3 if score #wave arena matches 50 run scoreboard players set #fin arena 1
execute if score #arena_sel arena matches 4 if score #wave arena matches 10 run scoreboard players set #bk arena 1
execute if score #arena_sel arena matches 4 if score #wave arena matches 20 run scoreboard players set #bk arena 2
execute if score #arena_sel arena matches 4 if score #wave arena matches 30 run scoreboard players set #bk arena 3
execute if score #arena_sel arena matches 4 if score #wave arena matches 40 run scoreboard players set #bk arena 4
execute if score #arena_sel arena matches 4 if score #wave arena matches 50 run scoreboard players set #bk arena 5
execute if score #arena_sel arena matches 4 if score #wave arena matches 60 run scoreboard players set #bk arena 6
execute if score #arena_sel arena matches 4 if score #wave arena matches 77 run scoreboard players set #bk arena 7
execute if score #arena_sel arena matches 4 if score #wave arena matches 77 run scoreboard players set #fin arena 1
execute if score #arena_sel arena matches 5..6 if score #wave arena matches 10 run scoreboard players set #bk arena 1
execute if score #arena_sel arena matches 5..6 if score #wave arena matches 20 run scoreboard players set #bk arena 2
execute if score #arena_sel arena matches 5..6 if score #wave arena matches 30 run scoreboard players set #bk arena 3
execute if score #arena_sel arena matches 5..6 if score #wave arena matches 40 run scoreboard players set #bk arena 4
execute if score #arena_sel arena matches 5..6 if score #wave arena matches 50 run scoreboard players set #bk arena 5
execute if score #arena_sel arena matches 5..6 if score #wave arena matches 60 run scoreboard players set #bk arena 6
execute if score #arena_sel arena matches 5..6 if score #wave arena matches 70 run scoreboard players set #bk arena 7
execute if score #arena_sel arena matches 5..6 if score #wave arena matches 80 run scoreboard players set #bk arena 8
execute if score #arena_sel arena matches 5..6 if score #wave arena matches 90 run scoreboard players set #bk arena 9
execute if score #arena_sel arena matches 5..6 if score #wave arena matches 100 run scoreboard players set #bk arena 10
execute if score #arena_sel arena matches 5..6 if score #wave arena matches 100 run scoreboard players set #fin arena 1
execute if score #bk arena matches 1.. run function arena:boss10/spawn
