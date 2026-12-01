# Master loop. Event lines (say [ZG] ...) are what the bridge reads from latest.log.
# Kills and deaths are logged even when no round runs, so the page can show them.

# 현재 웨이브와 골드를 매크로 저장소에 기록 (publish wave and gold-per-kill for macros)
execute store result storage arena:tmp w int 1 run scoreboard players get #wave arena
scoreboard players operation #gold arena = #wave arena
scoreboard players operation #gold arena *= #two arena
scoreboard players add #gold arena 10
execute store result storage arena:tmp g int 1 run scoreboard players get #gold arena

# 킬 이벤트 (kill events): one kill line + one gold line per player per tick
execute as @a[scores={arena_zk=1..}] run function arena:event/kill with storage arena:tmp
scoreboard players set @a[scores={arena_zk=1..}] arena_zk 0

# 사망 이벤트 (death events)
execute as @a[scores={arena_deaths=1..}] run say [ZG] death p=@s
scoreboard players set @a[scores={arena_deaths=1..}] arena_deaths 0

# Wave logic runs only while a round is active
execute if score #state arena matches 1 run function arena:wave/tick
