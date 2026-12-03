# Runs as a player every 20 seconds. Fire resistance (the heat shield) protects. Otherwise: one half heart.
scoreboard players set @s arena_heat 0
execute unless entity @s[gamemode=survival] run return 0
execute if entity @s[nbt={active_effects:[{id:"minecraft:fire_resistance"}]}] run return 0
damage @s 1 minecraft:on_fire
title @s actionbar {"text":"The desert heat burns! Buy a heat shield: /trigger buy set 5","color":"gold"}
