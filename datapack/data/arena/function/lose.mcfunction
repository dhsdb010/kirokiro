# The team died too many times. The run is lost.
scoreboard players set #won arena 0
execute if score #map arena matches 1..2 run schedule function arena:match/finish 100t
say [ZG] round state=lose
scoreboard players set #state arena 0
scoreboard players set #boss_up arena 0
bossbar set arena:boss visible false
kill @e[tag=arena_mob]
function arena:wave/undown
title @a title {"text":"DEFEAT","color":"dark_red"}
