particle minecraft:flame ~ ~4 ~ 1 3 1 0.02 80
particle minecraft:lava ~ ~0.5 ~ 1 0.2 1 0 12
playsound minecraft:item.firecharge.use hostile @a ~ ~ ~ 1.5 0.8
execute as @a[gamemode=!spectator,distance=..2.2] run damage @s 5 minecraft:on_fire
execute as @a[gamemode=!spectator,distance=..2.2] run effect give @s minecraft:wither 2 0
kill @s
