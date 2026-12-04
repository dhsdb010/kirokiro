# Runs as the human who pressed RACE in the lobby. Teams race down their lanes in the Panathenaic stadium.
# RACE_BUTTON 5006 202 5016    GATES at x 5554    FINISH ARCH at x 5630
execute unless score #in_match arena matches 0 run return run tellraw @s {"text":"Finish the match first.","color":"gray"}
execute if score #race arena matches 1.. run return run tellraw @s {"text":"A race is already running.","color":"gray"}
execute if score #chase arena matches 1.. run return run tellraw @s {"text":"A chase is running.","color":"gray"}
execute if score #maze arena matches 1 run return run tellraw @s {"text":"The maze is running.","color":"gray"}
scoreboard players set #race arena 1
scoreboard players set #race_place arena 0
tag @a remove finished
team join red @a[tag=!companion,team=]
execute if entity @a[tag=!companion,team=red] run team join red @a[tag=companion]
execute if entity @a[tag=!companion,team=blue] run team join blue @a[tag=companion]
execute if entity @a[tag=!companion,team=green] run team join green @a[tag=companion]
execute if entity @a[tag=!companion,team=yellow] run team join yellow @a[tag=companion]
function arena:map/gates_close
function arena:map/race_place
time set day
tellraw @a {"text":"RACE: reach the finish arch first. Your companions run with you.","color":"aqua"}
function arena:race/count_3
