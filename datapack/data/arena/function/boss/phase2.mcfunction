# Runs as the final boss the first time it drops to half health: it enrages and calls help.
tag @s add arena_p2
function arena:rig/enrage
effect give @s minecraft:speed infinite 1 true
effect give @s minecraft:resistance infinite 0 true
title @a title {"text":"ENRAGED","color":"dark_red"}
title @a subtitle {"text":"Rotgut calls for help"}
playsound minecraft:entity.wither.spawn master @a ~ ~ ~ 1 1
scoreboard players set #to_spawn arena 3
function arena:wave/spawn_loop
execute as @e[tag=arena_new] at @s run function arena:wave/dress
tag @e[tag=arena_new] remove arena_new
