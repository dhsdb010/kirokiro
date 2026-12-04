# Runs every tick as each main boss, at it: its own ability on its own clock (bk_t, ticks since it appeared).
scoreboard players add @s bk_t 1
scoreboard players operation #c arena = @s bk_t
execute if score @s bs_kind matches 1 run function arena:boss10/a1
execute if score @s bs_kind matches 2 run function arena:boss10/a2
execute if score @s bs_kind matches 3 run function arena:boss10/a3
execute if score @s bs_kind matches 4 run function arena:boss10/a4
execute if score @s bs_kind matches 5 run function arena:boss10/a5
execute if score @s bs_kind matches 6 run function arena:boss10/a6
execute if score @s bs_kind matches 7 run function arena:boss10/a7
execute if score @s bs_kind matches 8 run function arena:boss10/a8
execute if score @s bs_kind matches 9 run function arena:boss10/a9
execute if score @s bs_kind matches 10 run function arena:boss10/a10
# flying bosses (Pale Matron, Ember Choir, Breeze Tyrant) circle above the players and swoop
execute if entity @s[tag=bs_fly] run function arena:boss10/fly
