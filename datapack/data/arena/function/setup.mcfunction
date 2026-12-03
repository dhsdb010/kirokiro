# Declare every objective here. A missing objective makes later lines fail silently.
# 모든 점수판을 여기서 선언 (Declare all scoreboards here)
scoreboard objectives add arena dummy
# Kills are counted by advancement arena:kill_arena_zombie (arena zombies only), not a scoreboard.
scoreboard objectives remove arena_zk
scoreboard objectives add arena_deaths deathCount
# Gold per player, the shop trigger (/trigger buy set 1..4), and the sidebar.
scoreboard objectives add arena_gold dummy
scoreboard objectives add buy trigger
# Companion help: /trigger rescue set 1, and a cooldown so it cannot be spammed.
scoreboard objectives add rescue trigger
scoreboard objectives add arena_cd dummy
scoreboard objectives add arena_hud dummy {"text":"ZOMBIES RUN","color":"red"}
scoreboard objectives setdisplay sidebar arena_hud
scoreboard objectives setdisplay list arena_gold

# #state: 0 = stopped, 1 = running      #wave: current wave      #delay: ticks before next wave
# #tier: zombie gear tier 1..4          #deaths: team deaths this round
# #boss_wave: the wave that ends the run with the final boss    #max_deaths: team deaths that lose the run
# #boss_up: 1 once the final boss has spawned
scoreboard players set #two arena 2
scoreboard players set #boss_wave arena 5
scoreboard players set #max_deaths arena 12
execute unless score #state arena matches 0..1 run scoreboard players set #state arena 0
execute unless score #wave arena matches 0.. run scoreboard players set #wave arena 0
execute unless score #delay arena matches 0.. run scoreboard players set #delay arena 0
execute unless score #deaths arena matches 0.. run scoreboard players set #deaths arena 0
execute unless score #tier arena matches 1.. run scoreboard players set #tier arena 1
execute unless score #boss_up arena matches 0..1 run scoreboard players set #boss_up arena 0
# Fails with "already exists" on a reload. That is fine.
bossbar add arena:boss {"text":"Rotgut the Gravedigger","color":"red"}
