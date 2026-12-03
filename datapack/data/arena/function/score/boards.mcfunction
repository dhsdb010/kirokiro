# One score board per player in the game over zone: humans first, then the companions beside them.
# Called by match/finish (colosseum) and by a team's maze exit. Board text is fixed when the board is placed.
# BOARD_SLOT n: x = 5380 + 5n (n 0..8), y 202, z 5011. Scratch chest for the text: 5400 195 5000 (under the floor).
kill @e[type=minecraft:text_display,tag=score_board]
scoreboard players set #slot arena 0
setblock 5400 195 5000 minecraft:chest
execute as @a[tag=!companion,gamemode=!spectator] run function arena:score/board_one
execute as @a[tag=companion] run function arena:score/board_one
setblock 5400 195 5000 minecraft:air
