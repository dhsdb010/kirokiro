# One mob: pick core or extra, pick its kind, then summon it at a random spawn spot.
# Colosseum (#map 1): a random marker on the arena floor or in a monster pen. Other places: near a random human,
# spread out on the ground (under height h in an imported arena).
scoreboard players set #pool arena 0
execute store result score #roll arena run random value 1..100
execute if score #extra_n arena matches 1.. if score #roll arena <= #extra_pct arena run scoreboard players set #pool arena 1
execute if score #pool arena matches 0 run function arena:wave/roll_core with storage arena:wave
execute if score #pool arena matches 1 run function arena:wave/roll_extra with storage arena:wave
execute if score #map arena matches 1 as @e[type=minecraft:marker,tag=wave_pt,sort=random,limit=1] at @s run function arena:wave/spawn_here
execute unless score #map arena matches 1 as @r[tag=!companion,gamemode=!spectator] at @s run function arena:wave/spawn_near
