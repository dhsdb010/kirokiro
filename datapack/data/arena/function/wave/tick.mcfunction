# Count live arena zombies
execute store result score #left arena if entity @e[type=zombie,tag=arena_mob]

# Wave cleared: start the countdown once (delay -1 = counting not armed)
execute if score #left arena matches 0 if score #delay arena matches ..-1 run scoreboard players set #delay arena 100
execute if score #left arena matches 0 if score #delay arena matches 1.. run scoreboard players remove #delay arena 1
execute if score #left arena matches 0 if score #delay arena matches 0 run function arena:wave/next
