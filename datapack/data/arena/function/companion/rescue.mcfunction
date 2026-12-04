# Runs as an AI companion (tag `companion`) that asked for help with /trigger rescue,
# or that lost its human (more than 300 blocks away, or in another dimension: a portal).
# Moves the companion to a spot beside and behind the nearest human, in that human's dimension.
# Level with the human (rotated ~ 0): looking up or down must not put the companion in the air or in the floor.
scoreboard players set @s rescue 0
scoreboard players enable @s rescue
execute if score @s arena_cd matches 1.. run return 0
scoreboard players set @s arena_cd 80
execute if entity @p[tag=!companion,gamemode=!spectator] at @p[tag=!companion,gamemode=!spectator] rotated as @p[tag=!companion,gamemode=!spectator] rotated ~ 0 run tp @s ^1.5 ^ ^-2.5
