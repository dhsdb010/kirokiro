# Runs as the killer of an arena zombie. Pay gold, count the kill, print the event lines.
scoreboard players operation @s arena_gold += #gold arena
scoreboard players add @s arena_kills 1
function arena:event/kill with storage arena:tmp
