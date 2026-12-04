scoreboard players operation #m arena = #c arena
scoreboard players set #p arena 200
scoreboard players operation #m arena %= #p arena
# Ember Choir: every 10 s a ring of flame marks a spot under each player, then fire rains on it (5 + burning).
execute if score #m arena matches 160 as @a[gamemode=!spectator,distance=..40] at @s run summon minecraft:marker ~ ~ ~ {Tags:["bs_erupt","bs_mark","bs_fire"]}
execute if score #m arena matches 160..199 as @e[type=minecraft:marker,tag=bs_fire] at @s run function arena:boss_ai/ring_land
execute if score #m arena matches 0 as @e[type=minecraft:marker,tag=bs_fire] at @s run function arena:boss10/fire_rain
