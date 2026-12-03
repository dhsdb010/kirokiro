# Runs as a human who crossed the finish line.
tag @s add finished
scoreboard players add #race_place arena 1
scoreboard players operation #sec arena = #race_t arena
scoreboard players operation #sec arena /= #twenty arena
tellraw @a [{"selector":"@s","color":"aqua"},{"text":" finished in place ","color":"white"},{"score":{"name":"#race_place","objective":"arena"},"color":"gold"},{"text":", "},{"score":{"name":"#sec","objective":"arena"},"color":"gold"},{"text":" s","color":"white"}]
execute if score #race_place arena matches 1 run title @a title {"text":"WINNER","color":"gold","bold":true}
execute if score #race_place arena matches 1 run title @a subtitle [{"selector":"@s","color":"aqua"}]
execute if score #race_place arena matches 1 run playsound minecraft:entity.player.levelup master @a ~ ~ ~ 1 1
execute if score #race_place arena matches 1 run function arena:fx/finish
