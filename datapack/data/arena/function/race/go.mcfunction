# GO: the gates open and the clock starts.
execute unless score #race arena matches 1 run return 0
function arena:map/gates_open
scoreboard players set #race arena 2
scoreboard players set #race_t arena 0
title @a title {"text":"GO!","color":"green","bold":true}
playsound minecraft:block.note_block.pling master @a ~ ~ ~ 1 2
