# Sidebar numbers. Runs every tick while a run is active.
scoreboard players operation Wave arena_hud = #wave arena
scoreboard players operation Zombies arena_hud = #left arena
scoreboard players operation Deaths arena_hud = #deaths arena
execute if entity @e[type=zombie,tag=arena_final] store result score BossHP arena_hud run data get entity @e[type=zombie,tag=arena_final,limit=1] Health
execute unless entity @e[type=zombie,tag=arena_final] run scoreboard players reset BossHP arena_hud
