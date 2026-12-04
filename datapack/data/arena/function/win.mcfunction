# The final boss and the boss wave are dead. The team wins.
scoreboard players set #won arena 1
scoreboard players add @a[gamemode=!spectator] arena_waves 1
execute as @a[tag=!companion] run function arena:story/document
execute as @a[tag=!companion] run function arena:echo/add {a:10,why:"victory"}
execute as @a[tag=!companion] run function arena:loot/mutagen {n:2}
execute if score #map arena matches 1..2 run schedule function arena:match/finish 100t
execute if score #map arena matches 0 run schedule function arena:story/ending 120t
say [ZG] round state=win
scoreboard players set #state arena 0
scoreboard players set #boss_up arena 0
bossbar set arena:boss visible false
kill @e[tag=arena_mob]
function arena:wave/undown
title @a title {"text":"VICTORY","color":"gold"}
