# Sidebar numbers. Runs every tick while a run is active.
scoreboard players operation Wave arena_hud = #wave arena
scoreboard players operation Zombies arena_hud = #left arena
scoreboard players operation Deaths arena_hud = #deaths arena
execute if entity @e[type=zombie,tag=arena_final] store result score BossHP arena_hud run data get entity @e[type=zombie,tag=arena_final,limit=1] Health
execute unless entity @e[type=zombie,tag=arena_final] run scoreboard players reset BossHP arena_hud
# Team sidebars: kills and coins add up the humans on the team (one human per team: your own numbers)
scoreboard players operation wave hud_red = #wave arena
scoreboard players operation left hud_red = #left arena
scoreboard players set kills hud_red 0
execute as @a[team=red,tag=!companion] run scoreboard players operation kills hud_red += @s arena_kills
scoreboard players set coins hud_red 0
execute as @a[team=red,tag=!companion] run scoreboard players operation coins hud_red += @s arena_gold
scoreboard players operation wave hud_blue = #wave arena
scoreboard players operation left hud_blue = #left arena
scoreboard players set kills hud_blue 0
execute as @a[team=blue,tag=!companion] run scoreboard players operation kills hud_blue += @s arena_kills
scoreboard players set coins hud_blue 0
execute as @a[team=blue,tag=!companion] run scoreboard players operation coins hud_blue += @s arena_gold
scoreboard players operation wave hud_green = #wave arena
scoreboard players operation left hud_green = #left arena
scoreboard players set kills hud_green 0
execute as @a[team=green,tag=!companion] run scoreboard players operation kills hud_green += @s arena_kills
scoreboard players set coins hud_green 0
execute as @a[team=green,tag=!companion] run scoreboard players operation coins hud_green += @s arena_gold
scoreboard players operation wave hud_yellow = #wave arena
scoreboard players operation left hud_yellow = #left arena
scoreboard players set kills hud_yellow 0
execute as @a[team=yellow,tag=!companion] run scoreboard players operation kills hud_yellow += @s arena_kills
scoreboard players set coins hud_yellow 0
execute as @a[team=yellow,tag=!companion] run scoreboard players operation coins hud_yellow += @s arena_gold
