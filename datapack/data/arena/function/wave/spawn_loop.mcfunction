# Recursive: spawn one zombie near a random player, then repeat until #to_spawn is 0
execute if score #to_spawn arena matches 1.. as @r at @s run function arena:wave/spawn_one
scoreboard players remove #to_spawn arena 1
execute if score #to_spawn arena matches 1.. run function arena:wave/spawn_loop
