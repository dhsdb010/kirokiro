# Run: /function arena:stop
scoreboard players set #state arena 0
kill @e[type=zombie,tag=arena_mob]
scoreboard players set @a arena_zk 0
scoreboard players set @a arena_deaths 0
