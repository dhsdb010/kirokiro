# The head start is over: open the gates, start the clock.
execute unless score #chase arena matches 1 run return 0
function arena:map/gates_open
scoreboard players set #chase arena 2
scoreboard players set #chase_t arena 0
scoreboard players set @a chase_dmg 0
title @a title {"text":"RUN!","color":"light_purple","bold":true}
playsound minecraft:entity.wolf.howl master @a ~ ~ ~ 1 0.8
