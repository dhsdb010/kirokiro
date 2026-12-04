# Count live arena mobs (every kind, the bosses too)
execute store result score #left arena if entity @e[tag=arena_mob]

# Downed players watch as spectators. Lose: the whole team (humans and companions) is downed at once.
gamemode spectator @a[tag=downed,gamemode=!spectator]
execute store result score #alive arena if entity @a[tag=!downed,team=!,gamemode=!spectator]
execute if score #alive arena matches 0 if entity @a[tag=downed] run return run function arena:lose
# Win: the boss wave is cleared and the final boss really spawned
execute if score #boss_up arena matches 1 if score #left arena matches 0 run return run function arena:win

# Boss health bar follows the final boss. At half health it enrages once.
execute if entity @e[tag=bs_main] store result bossbar arena:boss value run data get entity @e[tag=bs_main,limit=1] Health
execute unless entity @e[tag=bs_main] unless entity @e[tag=arena_final] run bossbar set arena:boss visible false
# Rotgut (the model boss) enrages once at half health
execute store result score #bhp arena if entity @e[type=zombie,tag=bs_main,tag=rig_rotgut]
execute if score #bhp arena matches 1 store result score #bhp arena run data get entity @e[type=zombie,tag=bs_main,tag=rig_rotgut,limit=1] Health
execute if score #bhp arena matches 1..100 as @e[type=zombie,tag=bs_main,tag=rig_rotgut,tag=!arena_p2,limit=1] run function arena:boss/phase2
execute store result score #bhp arena if entity @e[type=zombie,tag=arena_final,tag=!bs_main]
execute if score #bhp arena matches 1 store result score #bhp arena run data get entity @e[type=zombie,tag=arena_final,tag=!bs_main,limit=1] Health
execute if score #bhp arena matches 1..100 as @e[type=zombie,tag=arena_final,tag=!bs_main,tag=!arena_p2,limit=1] run function arena:boss/phase2

# Wave cleared: a 3 second countdown (delay -1 = not armed), then the next wave
execute if score #left arena matches 0 if score #delay arena matches ..-1 run scoreboard players set #delay arena 60
execute if score #left arena matches 0 if score #delay arena matches 60 run title @a[tag=!companion] title {"text":"3","color":"gold"}
execute if score #left arena matches 0 if score #delay arena matches 40 run title @a[tag=!companion] title {"text":"2","color":"gold"}
execute if score #left arena matches 0 if score #delay arena matches 20 run title @a[tag=!companion] title {"text":"1","color":"gold"}
execute if score #left arena matches 0 if score #delay arena matches 1.. run scoreboard players remove #delay arena 1
execute if score #left arena matches 0 if score #delay arena matches 0 run function arena:wave/next
