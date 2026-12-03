# Master loop. Event lines (say [ZG] ...) are what the bridge reads from latest.log.
# Kills and deaths are logged even when no round runs, so the page can show them.

# 현재 웨이브와 골드를 매크로 저장소에 기록 (publish wave and gold-per-kill for macros)
execute store result storage arena:tmp w int 1 run scoreboard players get #wave arena
scoreboard players operation #gold arena = #wave arena
scoreboard players operation #gold arena *= #two arena
scoreboard players add #gold arena 10
execute store result storage arena:tmp g int 1 run scoreboard players get #gold arena

# 킬 이벤트 (kill events) come from advancement arena:kill_arena_zombie -> arena:event/on_kill,
# one per arena zombie kill. The storage values above must be fresh, so they are set every tick.

# 사망 이벤트 (death events): one line per death, and the team death count goes up
execute as @a[scores={arena_deaths=1..}] run function arena:event/death

# Shop: everyone may use the buy trigger. Humans and AI co-players share it.
scoreboard players enable @a buy
execute as @a[scores={buy=1..}] run function arena:shop/handle

# Wave logic runs only while a round is active
execute if score #state arena matches 1 run function arena:wave/tick
execute if score #state arena matches 1 run function arena:hud/update
