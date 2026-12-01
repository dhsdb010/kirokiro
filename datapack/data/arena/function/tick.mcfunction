# Master loop. Event lines (say [ZG] ...) are what the bridge reads from latest.log.
# Kills and deaths are logged even when no round runs, so the page can show them.

# 킬 이벤트 (kill events): one line per player per tick
execute as @a[scores={arena_zk=1..}] run say [ZG] kill p=@s mob=zombie
scoreboard players set @a[scores={arena_zk=1..}] arena_zk 0

# 사망 이벤트 (death events)
execute as @a[scores={arena_deaths=1..}] run say [ZG] death p=@s
scoreboard players set @a[scores={arena_deaths=1..}] arena_deaths 0

# Wave logic runs only while a round is active
execute if score #state arena matches 1 run function arena:wave/tick
