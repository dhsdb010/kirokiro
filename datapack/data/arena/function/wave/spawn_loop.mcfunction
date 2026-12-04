# Recursive: spawn one zombie, then repeat until #to_spawn is 0.
# Plain run (#map 0): near a random player. Colosseum run (#map 1): in the wave pens.
execute if score #to_spawn arena matches 1.. if score #map arena matches 0 as @r at @s run function arena:wave/spawn_one
execute if score #to_spawn arena matches 1.. if score #map arena matches 1 run function arena:wave/spawn_one_map
# Imported arena (#map 2): near a random human, on the floor under height h (so never on a cave roof)
execute if score #to_spawn arena matches 1.. if score #map arena matches 2 as @r[tag=!companion,gamemode=!spectator] at @s run function arena:wave/spawn_one_arena with storage arena:arena
scoreboard players remove #to_spawn arena 1
execute if score #to_spawn arena matches 1.. run function arena:wave/spawn_loop
