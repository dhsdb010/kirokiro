# Runs as an orb, at it: the explosion. Damage 5 within 3.5 blocks, players thrown back. No block damage.
particle minecraft:explosion_emitter ~ ~ ~ 0 0 0 0 1
particle minecraft:lava ~ ~ ~ 1 0.5 1 0 20
playsound minecraft:entity.generic.explode hostile @a ~ ~ ~ 1.4 1
execute as @a[gamemode=!spectator,distance=..3.5] run damage @s 5 minecraft:explosion
execute as @a[gamemode=!spectator,distance=..3.5] at @s run function arena:boss_ai/knock
kill @e[type=minecraft:marker,tag=bs_cur]
kill @s
