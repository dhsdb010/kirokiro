# The final boss and the boss wave are dead. The team wins.
say [ZG] round state=win
scoreboard players set #state arena 0
scoreboard players set #boss_up arena 0
bossbar set arena:boss visible false
kill @e[type=zombie,tag=arena_mob]
title @a title {"text":"VICTORY","color":"gold"}
