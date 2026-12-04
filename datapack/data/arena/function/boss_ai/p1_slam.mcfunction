# Pattern 1, GROUND SLAM: a red warning circle (radius 5) for 0.6 s, then everyone inside takes 6 and is thrown back.
execute if score @s bs_t matches 1 run function arena:boss_ai/say {n:"GROUND SLAM"}
execute if score @s bs_t matches 1..12 run function arena:boss_ai/ring_5
execute if score @s bs_t matches 12 run playsound minecraft:entity.generic.explode hostile @a ~ ~ ~ 1.5 0.6
execute if score @s bs_t matches 12 run particle minecraft:explosion_emitter ~ ~0.5 ~ 0 0 0 0 1
execute if score @s bs_t matches 12 run particle minecraft:block{block_state:"minecraft:sand"} ~ ~0.2 ~ 3 0.2 3 0.2 150
execute if score @s bs_t matches 12 as @a[gamemode=!spectator,distance=..5.5] run damage @s 6 minecraft:mob_attack by @e[type=minecraft:zombie,tag=rig_core,sort=nearest,limit=1]
execute if score @s bs_t matches 12 as @a[gamemode=!spectator,distance=..5.5] at @s run function arena:boss_ai/knock
execute if score @s bs_t matches 20.. run function arena:boss_ai/done
