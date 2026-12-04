# Runs as a downed human when a wave is cleared: back in the fight, beside a living teammate if there is one.
tag @s remove downed
gamemode survival @s
execute at @r[tag=!downed,gamemode=!spectator,team=!] run tp @s ~ ~ ~
effect give @s minecraft:instant_health 1 2
title @s title {"text":"BACK UP","color":"green"}
