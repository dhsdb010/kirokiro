# Runs as a player whose death score is 1 or more.
say [ZG] death p=@s
scoreboard players add #deaths arena 1
scoreboard players set @s arena_deaths 0
