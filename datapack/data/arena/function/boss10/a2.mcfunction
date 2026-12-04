scoreboard players operation #m arena = #c arena
scoreboard players set #p arena 240
scoreboard players operation #m arena %= #p arena
# Pale Matron: every 12 s blindness 3 s for everyone near and 3 decoys (1 HP, one hit kills). Spell sound first.
execute if score #m arena matches 220 run playsound minecraft:entity.illusioner.prepare_blindness hostile @a ~ ~ ~ 2 1
execute if score #m arena matches 220..239 run particle minecraft:witch ~ ~2 ~ 0.6 0.8 0.6 0 6
execute if score #m arena matches 0 run effect give @a[gamemode=!spectator,distance=..24] minecraft:blindness 3 0
execute if score #m arena matches 0 run function arena:boss10/decoys
