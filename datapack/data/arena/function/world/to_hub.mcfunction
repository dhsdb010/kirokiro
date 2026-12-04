# Runs as a human: to the main lobby (the imported HoneyStudios lobby), and respawn there.
execute in arena:hub run tp @s 98.5 79 94.5 0 0
execute in arena:hub run spawnpoint @s 98 79 94
tellraw @s [{"text":"[AFTERFALL] Main lobby: team carpet, then START. ","color":"gold"},{"text":"set 2","color":"yellow"},{"text":" = AFK zone, ","color":"gray"},{"text":"set 4..8","color":"yellow"},{"text":" = arenas.","color":"gray"}]
