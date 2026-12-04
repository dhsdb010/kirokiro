# Leave the AI camera: back to the main lobby as a normal player.
tag @s remove cam_mira
tag @s remove cam_brannock
spectate
gamemode adventure @s
execute in arena:hub run tp @s 98.5 79 94.5
title @s actionbar {"text":"Camera off","color":"gray"}
