# Runs as the carrier, who was hit (or the time ran out): the hunters win.
scoreboard players set #chase arena 3
execute if score #chase_t arena matches 1200.. run title @a title {"text":"TIME UP","color":"red"}
execute unless score #chase_t arena matches 1200.. run title @a title {"text":"CAUGHT","color":"red"}
title @a subtitle {"text":"The hunters win the chase","color":"gray"}
tellraw @a [{"selector":"@s","color":"aqua"},{"text":" was caught with the relic.","color":"red"}]
playsound minecraft:entity.wolf.growl master @a ~ ~ ~ 1 0.8
particle minecraft:angry_villager ~ ~2 ~ 0.5 0.5 0.5 0 12
say [ZG] chase result=caught
schedule function arena:chase/end 60t
