# All humans are ready, or the countdown ended. The team goes through the portal into the colosseum,
# companions included, and the run starts. Single-human squads: the companions join that human's team.
scoreboard players set #in_match arena 1
scoreboard players set #map arena 1
scoreboard players set #lobby_cd arena -1
scoreboard players set #gate arena 0
tag @a remove ready
team join red @a[tag=!companion,team=]
execute if entity @a[tag=!companion,team=red] run team join red @a[tag=companion]
execute if entity @a[tag=!companion,team=blue] run team join blue @a[tag=companion]
execute if entity @a[tag=!companion,team=green] run team join green @a[tag=companion]
execute if entity @a[tag=!companion,team=yellow] run team join yellow @a[tag=companion]
# The arena picked in the lobby: 1 the colosseum (wave pens), 2..6 an imported arena (#map 2)
execute if score #arena_sel arena matches 2.. run scoreboard players set #map arena 2
execute if score #map arena matches 1 run function arena:map/place
# ARMORY shops: two on the colosseum floor (west and east, between the team corners)
function arena:shop/clear
execute if score #map arena matches 1 in minecraft:overworld run function arena:shop/npc {x:5176.5,y:200,z:5000.5,r:-90}
execute if score #map arena matches 1 in minecraft:overworld run function arena:shop/npc {x:5224.5,y:200,z:5000.5,r:90}
execute if score #map arena matches 2 run function arena:world/arena_place
time set day
# In the arena nothing drops on death (players and companions keep their items, enhanced swords included)
gamerule keep_inventory true
function arena:start
function arena:wave/markers
tellraw @a {"text":"The portal opens. Clear wave after wave. Downed players wake up when a wave is cleared.","color":"gold"}
tellraw @a[tag=!companion] [{"text":"Command your AI squad: press ","color":"dark_aqua"},{"text":"G","color":"white","bold":true},{"text":" or ","color":"dark_aqua"},{"text":"[click here]","color":"aqua","click_event":{"action":"run_command","command":"/trigger order"}},{"text":" (attack, defend, retreat, boss, hold, come)","color":"gray"}]
