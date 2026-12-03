# Run: /function arena:stop
execute if score #state arena matches 1 run say [ZG] round state=end
scoreboard players set #state arena 0
scoreboard players set #boss_up arena 0
bossbar set arena:boss visible false
function arena:rig/clear
kill @e[type=zombie,tag=arena_mob]
scoreboard players set @a arena_deaths 0
