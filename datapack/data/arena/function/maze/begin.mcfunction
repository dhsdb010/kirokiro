# Runs as the human who pressed MAZE in the lobby. Every team enters the giant maze at its own start cell,
# companions beside the player. Find 3 keys of your color, open your door, step on the pad.
# MAZE_BUTTON 4990 202 5028   Coordinates and layout: docs/MAP.md and tools/build-map.mjs
execute unless score #in_match arena matches 0 run return run tellraw @s {"text":"Finish the match first.","color":"gray"}
execute if score #race arena matches 1.. run return run tellraw @s {"text":"A race is running.","color":"gray"}
execute if score #maze arena matches 1 run return run tellraw @s {"text":"The maze is already running.","color":"gray"}
scoreboard players set #maze arena 1
team join red @a[tag=!companion,team=]
execute if entity @a[tag=!companion,team=red] run team join red @a[tag=companion]
execute if entity @a[tag=!companion,team=blue] run team join blue @a[tag=companion]
execute if entity @a[tag=!companion,team=green] run team join green @a[tag=companion]
execute if entity @a[tag=!companion,team=yellow] run team join yellow @a[tag=companion]
execute if score #chase arena matches 1.. run return run tellraw @s {"text":"A chase is running.","color":"gray"}
function arena:maze/reset
scoreboard players set @a arena_keys 0
scoreboard players set @a arena_keyp 0
scoreboard players set @a arena_kills 0
scoreboard players set @a arena_waves 0
execute as @a run function arena:player/loadout
function arena:map/maze_place
time set day
title @a title {"text":"THE GIANT MAZE","color":"gold"}
title @a subtitle {"text":"Find 3 keys of your color. Levers open gates.","color":"gray"}
tellraw @a {"text":"MAZE: collect 3 keys of your team color from the chests, take them to your door in the exit hall. Gates are opened by levers. Watch the floor and the plates.","color":"gold"}
