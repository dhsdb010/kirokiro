# Runs as a player whose death score is 1 or more.
say [ZG] death p=@s
scoreboard players add #deaths arena 1
scoreboard players set @s arena_deaths 0
# in a run, anyone on a team (humans and companions) is downed until the wave is cleared
execute if score #state arena matches 1 if entity @s[team=!] run function arena:wave/down
