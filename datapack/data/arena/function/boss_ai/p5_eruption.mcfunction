# Pattern 5, ERUPTION: the ground under every player nearby glows (1 s warning), then bursts:
# 6 damage and a throw into the air for anyone still standing on the spot. Keep moving.
execute if score @s bs_t matches 1 run function arena:boss_ai/say {n:"ERUPTION"}
execute if score @s bs_t matches 1 as @a[gamemode=!spectator,distance=..24] at @s run summon minecraft:marker ~ ~ ~ {Tags:["bs_erupt","bs_mark"]}
execute if score @s bs_t matches 1..20 as @e[type=minecraft:marker,tag=bs_erupt] at @s run function arena:boss_ai/erupt_warn
execute if score @s bs_t matches 21 as @e[type=minecraft:marker,tag=bs_erupt] at @s run function arena:boss_ai/erupt_boom
execute if score @s bs_t matches 30.. run function arena:boss_ai/done
