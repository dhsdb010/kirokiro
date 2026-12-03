# Count live arena zombies
execute store result score #left arena if entity @e[type=zombie,tag=arena_mob]

# Lose: the team has died too many times
execute if score #deaths arena >= #max_deaths arena run return run function arena:lose
# Win: the boss wave is cleared and the final boss really spawned
execute if score #boss_up arena matches 1 if score #left arena matches 0 run return run function arena:win

# Boss health bar follows the final boss. At half health it enrages once.
execute if entity @e[type=zombie,tag=arena_final] store result bossbar arena:boss value run data get entity @e[type=zombie,tag=arena_final,limit=1] Health
execute store result score #bhp arena if entity @e[type=zombie,tag=arena_final]
execute if score #bhp arena matches 1 store result score #bhp arena run data get entity @e[type=zombie,tag=arena_final,limit=1] Health
execute if score #bhp arena matches 1..100 as @e[type=zombie,tag=arena_final,tag=!arena_p2,limit=1] run function arena:boss/phase2

# Wave cleared: start the countdown once (delay -1 = counting not armed)
execute if score #left arena matches 0 if score #delay arena matches ..-1 run scoreboard players set #delay arena 100
execute if score #left arena matches 0 if score #delay arena matches 1.. run scoreboard players remove #delay arena 1
execute if score #left arena matches 0 if score #delay arena matches 0 run function arena:wave/next
