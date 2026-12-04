# Pattern 4, CHARGE: the boss roars and locks onto a player's spot (a red line on the ground), then rushes there,
# up to 12 blocks. Anyone it runs into takes 7 and is thrown aside. It stops at a wall or on the spot.
execute if score @s bs_t matches 1 run function arena:boss_ai/say {n:"CHARGE"}
execute if score @s bs_t matches 1 run playsound minecraft:entity.ravager.roar hostile @a ~ ~ ~ 2 0.8
execute if score @s bs_t matches 1 as @p[gamemode=!spectator,distance=..24] at @s run summon minecraft:marker ~ ~ ~ {Tags:["bs_aim","bs_mark"]}
execute if score @s bs_t matches 1..10 facing entity @e[type=minecraft:marker,tag=bs_aim,sort=nearest,limit=1] feet rotated ~ 0 run function arena:boss_ai/charge_line
execute if score @s bs_t matches 11..25 facing entity @e[type=minecraft:marker,tag=bs_aim,sort=nearest,limit=1] feet rotated ~ 0 run function arena:boss_ai/charge_step
execute if score @s bs_t matches 26.. run function arena:boss_ai/charge_end
