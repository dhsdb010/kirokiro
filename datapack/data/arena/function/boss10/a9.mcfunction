scoreboard players operation #m arena = #c arena
scoreboard players set #p arena 200
scoreboard players operation #m arena %= #p arena
# The Hollow Knight: a wither aura within 5 blocks (dark particles), and every 10 s it steps to a random player.
particle minecraft:smoke ~ ~1 ~ 2.5 0.5 2.5 0 6
scoreboard players operation #b arena = #c arena
scoreboard players set #p arena 20
scoreboard players operation #b arena %= #p arena
execute if score #b arena matches 0 run effect give @a[gamemode=!spectator,distance=..5] minecraft:wither 2 1
execute if score #m arena matches 170..199 run particle minecraft:squid_ink ~ ~1 ~ 0.5 1 0.5 0 4
execute if score #m arena matches 0 as @r[gamemode=!spectator,distance=..40,tag=!companion] at @s run function arena:boss10/knight_step
