# Start the next wave: mob count = 3 + 2 * wave
scoreboard players add #wave arena 1
scoreboard players set #delay arena -1

scoreboard players operation #to_spawn arena = #wave arena
scoreboard players operation #to_spawn arena *= #two arena
scoreboard players add #to_spawn arena 3

execute store result storage arena:tmp n int 1 run scoreboard players get #wave arena
function arena:wave/announce with storage arena:tmp

function arena:wave/spawn_loop
