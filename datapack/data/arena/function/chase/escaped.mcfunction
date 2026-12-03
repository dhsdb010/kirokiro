# Runs as the carrier, who reached the finish arch with the relic: the runners win.
scoreboard players set #chase arena 3
scoreboard players operation #sec arena = #chase_t arena
scoreboard players operation #sec arena /= #twenty arena
title @a title {"text":"ESCAPED","color":"aqua","bold":true}
title @a subtitle {"text":"The runners win the chase","color":"gray"}
tellraw @a [{"selector":"@s","color":"aqua"},{"text":" brought the relic home in ","color":"white"},{"score":{"name":"#sec","objective":"arena"},"color":"gold"},{"text":" s.","color":"white"}]
playsound minecraft:entity.player.levelup master @a ~ ~ ~ 1 1
function arena:fx/finish
execute if entity @s[tag=!companion] run function arena:echo/add {a:5,why:"chase escape"}
say [ZG] chase result=escaped
schedule function arena:chase/end 60t
