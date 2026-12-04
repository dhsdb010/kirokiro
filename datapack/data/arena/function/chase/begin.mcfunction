# Runs as the human who pressed CHASE in the lobby. That human's team runs: its human carries the relic from the
# stadium gates to the finish arch. Every other team with a human hunts them. With no other human team, mutant hounds hunt.
# CHASE_BUTTON 5012 202 5016    GATES x 5554 (closed for the 3 second head start)    FINISH ARCH x 5630
execute unless score #in_match arena matches 0 run return run tellraw @s {"text":"Finish the match first.","color":"gray"}
execute if score #race arena matches 1.. run return run tellraw @s {"text":"A race is running.","color":"gray"}
execute if score #maze arena matches 1 run return run tellraw @s {"text":"The maze is running.","color":"gray"}
execute if score #chase arena matches 1.. run return run tellraw @s {"text":"A chase is already running.","color":"gray"}
scoreboard players set #chase arena 1
scoreboard players set #chase_t arena 0
tag @a remove chase_run
tag @a remove chase_carrier
team join red @a[tag=!companion,team=]
execute if entity @a[tag=!companion,team=red] run team join red @a[tag=companion]
execute if entity @a[tag=!companion,team=blue] run team join blue @a[tag=companion]
execute if entity @a[tag=!companion,team=green] run team join green @a[tag=companion]
execute if entity @a[tag=!companion,team=yellow] run team join yellow @a[tag=companion]
# the presser's whole team runs (companions included), the presser carries the relic
execute if entity @s[team=red] run tag @a[team=red] add chase_run
execute if entity @s[team=blue] run tag @a[team=blue] add chase_run
execute if entity @s[team=green] run tag @a[team=green] add chase_run
execute if entity @s[team=yellow] run tag @a[team=yellow] add chase_run
tag @s add chase_carrier
function arena:map/gates_close
function arena:map/race_place
function arena:map/chase_place
time set day
scoreboard players set @a chase_dmg 0
clear @a minecraft:heart_of_the_sea
give @s minecraft:heart_of_the_sea[custom_name={text:"The Relic",color:"aqua",italic:false},custom_data={relic:1b},enchantment_glint_override=true] 1
effect give @s minecraft:glowing 90 0 true
# no human hunters: the hounds hunt (behind the gates in the carrier's lane)
execute unless entity @a[tag=!companion,tag=!chase_run] if entity @s[team=red] run function arena:map/chase_hounds_red
execute unless entity @a[tag=!companion,tag=!chase_run] if entity @s[team=blue] run function arena:map/chase_hounds_blue
execute unless entity @a[tag=!companion,tag=!chase_run] if entity @s[team=green] run function arena:map/chase_hounds_green
execute unless entity @a[tag=!companion,tag=!chase_run] if entity @s[team=yellow] run function arena:map/chase_hounds_yellow
title @a times 0 40 10
title @a title {"text":"THE CHASE","color":"light_purple"}
title @a subtitle {"text":"Carry the relic to the arch. Do not get hit.","color":"gray"}
tellraw @a [{"selector":"@s","color":"aqua"},{"text":" carries the relic. The hunters are released in 3 seconds.","color":"light_purple"}]
schedule function arena:chase/release 60t
