# The chase is over. Everyone, companions included, goes back to the lobby.
scoreboard players set #chase arena 0
kill @e[type=minecraft:husk,tag=chase_hound]
clear @a minecraft:heart_of_the_sea
effect clear @a[tag=chase_carrier] minecraft:glowing
tag @a remove chase_run
tag @a remove chase_carrier
function arena:map/gates_close
function arena:lobby/enter
