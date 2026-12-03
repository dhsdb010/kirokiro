# Runs as a human who pressed START, the backup button, or walked into the portal.
execute if entity @s[tag=ready] run return 0
tag @s add ready
tellraw @a [{"selector":"@s","color":"green"},{"text":" is ready.","color":"green"}]
execute unless score #lobby_cd arena matches 1.. run scoreboard players set #lobby_cd arena 600
