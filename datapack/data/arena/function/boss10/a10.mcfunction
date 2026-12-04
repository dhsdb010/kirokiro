# The Heart of the Breach: three phases (title each). Above 66 %: calls 4 mobs every 10 s. 33..66 %: shockwaves
# every 6 s. Below 33 %: enraged for good (Speed II, Strength II) and both.
execute store result score #hp arena run data get entity @s Health
execute if score #hp arena matches ..224 unless entity @s[tag=bh_2] run function arena:boss10/heart_phase {n:2,t:"PHASE 2: the ground breaks"}
execute if score #hp arena matches ..112 unless entity @s[tag=bh_3] run function arena:boss10/heart_phase {n:3,t:"PHASE 3: the Heart rages"}
scoreboard players operation #m arena = #c arena
scoreboard players set #p arena 200
scoreboard players operation #m arena %= #p arena
scoreboard players operation #b arena = #c arena
scoreboard players set #p arena 120
scoreboard players operation #b arena %= #p arena
execute unless entity @s[tag=bh_2] if score #m arena matches 0 run function arena:boss10/heart_call
execute if entity @s[tag=bh_3] if score #m arena matches 0 run function arena:boss10/heart_call
execute if entity @s[tag=bh_2] if score #b arena matches 0 run function arena:boss10/heart_waves
