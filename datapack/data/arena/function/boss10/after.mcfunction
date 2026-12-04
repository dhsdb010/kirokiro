# After a boss is summoned (#fin 1: the run's last boss). Health bar, tags; the new boss is tagged bs_new.
scoreboard players set @e[tag=bs_new,tag=bs_main] bk_t 0
effect give @e[tag=bs_new] minecraft:fire_resistance infinite 0 true
execute if score #fin arena matches 0 run tag @e[tag=bs_new] remove arena_final
execute if score #fin arena matches 0 run scoreboard players set #boss_up arena 0
execute if score #fin arena matches 1 run tag @e[tag=bs_new,tag=bs_main] add arena_final
execute if score #fin arena matches 1 run scoreboard players set #boss_up arena 1
execute store result bossbar arena:boss max run attribute @e[tag=bs_new,tag=bs_main,limit=1] minecraft:max_health get
execute store result bossbar arena:boss value run data get entity @e[tag=bs_new,tag=bs_main,limit=1] Health
bossbar set arena:boss players @a
bossbar set arena:boss visible true
execute as @e[tag=bs_new,type=#arena:wave_neutral] at @s run damage @s 0.5 minecraft:player_attack by @p[tag=!companion,gamemode=!spectator]
tag @e[tag=bs_new] remove bs_new
