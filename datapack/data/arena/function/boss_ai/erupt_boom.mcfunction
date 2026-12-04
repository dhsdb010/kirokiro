# Runs as an eruption marker: the burst.
particle minecraft:lava ~ ~0.2 ~ 0.6 0.2 0.6 0 25
particle minecraft:flame ~ ~0.5 ~ 0.4 1.2 0.4 0.05 40
playsound minecraft:entity.generic.explode hostile @a ~ ~ ~ 1 1.4
execute as @a[gamemode=!spectator,distance=..1.8] run damage @s 6 minecraft:explosion
execute as @a[gamemode=!spectator,distance=..1.8] at @s run summon minecraft:wind_charge ~ ~0.1 ~ {Motion:[0d,-3d,0d]}
kill @s
