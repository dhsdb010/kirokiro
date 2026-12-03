# Runs as the killer of an arena zombie. Pay gold, count the kill, print the event lines.
scoreboard players operation @s arena_gold += #gold arena
scoreboard players add @s arena_kills 1
execute if entity @s[tag=!companion] run function arena:loot/scrap
function arena:event/kill with storage arena:tmp
# 26.3: the boss advancement cannot check tags, so the Mutagen drop is decided here
execute if entity @e[type=zombie,tag=arena_pending,tag=arena_boss] as @a[tag=!companion] run function arena:loot/mutagen {n:1}
