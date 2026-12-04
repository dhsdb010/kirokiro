# Runs as a human: to the main lobby (the imported HoneyStudios lobby), and respawn there.
execute in arena:hub run tp @s 97.5 83 83.5 0 0
execute in arena:hub run spawnpoint @s 97 83 83
tellraw @s [{"text":"[AFTERFALL] Main lobby. ","color":"gold"},{"text":"/trigger go set 3","color":"yellow"},{"text":" = game lobby (START), ","color":"gray"},{"text":"set 2","color":"yellow"},{"text":" = AFK zone, ","color":"gray"},{"text":"set 4..8","color":"yellow"},{"text":" = arenas.","color":"gray"}]
