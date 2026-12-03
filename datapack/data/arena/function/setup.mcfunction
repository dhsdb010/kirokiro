# Declare every objective here. A missing objective makes later lines fail silently.
# 모든 점수판을 여기서 선언 (Declare all scoreboards here)
scoreboard objectives add arena dummy
# Kills are counted by advancement arena:kill_arena_zombie (arena zombies only), not a scoreboard.
scoreboard objectives remove arena_zk
scoreboard objectives add arena_deaths deathCount

# #state: 0 = stopped, 1 = running
# #wave: current wave number
# #delay: ticks left before the next wave
scoreboard players set #two arena 2
execute unless score #state arena matches 0..1 run scoreboard players set #state arena 0
execute unless score #wave arena matches 0.. run scoreboard players set #wave arena 0
execute unless score #delay arena matches 0.. run scoreboard players set #delay arena 0
