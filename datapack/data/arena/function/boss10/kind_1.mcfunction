# Boss 1: Rotgut the Gravedigger (the rigged model, boss/final). Every 10 s he raises 3 zombies (max 12 nearby).
function arena:boss/final
tag @e[type=minecraft:zombie,tag=arena_final,tag=!bs_main] add bs_new
tag @e[type=minecraft:zombie,tag=arena_final,tag=bs_new] add bs_main
scoreboard players set @e[tag=bs_main,tag=bs_new] bs_kind 1
