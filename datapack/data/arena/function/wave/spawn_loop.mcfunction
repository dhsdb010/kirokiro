# Recursive: spawn one mob, then repeat until #to_spawn is 0 (all of a wave in one tick).
execute if score #to_spawn arena matches ..0 run return 0
scoreboard players remove #to_spawn arena 1
function arena:wave/spawn_one
function arena:wave/spawn_loop
