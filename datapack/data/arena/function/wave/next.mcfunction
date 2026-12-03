# Start the next wave: zombies = 2 + wave. The boss wave has 4 zombies and the final boss.
# The wave before this one was survived by everyone still in the run (the dead respawn, the team lives on)
execute if score #wave arena matches 1.. run scoreboard players add @a[gamemode=!spectator] arena_waves 1
scoreboard players add #wave arena 1
scoreboard players set #delay arena -1

# Gear tier for zombies: 1 + wave/2, at most 4
scoreboard players operation #tier arena = #wave arena
scoreboard players operation #tier arena /= #two arena
scoreboard players add #tier arena 1
execute if score #tier arena matches 5.. run scoreboard players set #tier arena 4

scoreboard players operation #to_spawn arena = #wave arena
scoreboard players add #to_spawn arena 2
execute if score #wave arena = #boss_wave arena run scoreboard players set #to_spawn arena 4

execute store result storage arena:tmp n int 1 run scoreboard players get #wave arena
function arena:wave/announce with storage arena:tmp

# Supply drop for every player (human and AI) at the start of each wave
execute as @a run function arena:player/supply

function arena:wave/spawn_loop
execute if score #wave arena = #boss_wave arena run function arena:boss/final
