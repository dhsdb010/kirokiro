# Called a few seconds after a run ends in the colosseum (scheduled by win and lose).
# Counts team kills, ranks the four teams, and moves everyone to the podium, companions beside their player.
scoreboard players set #in_match arena 2
function arena:wave/undown
scoreboard players set #sc_red arena 0
scoreboard players set #sc_blue arena 0
scoreboard players set #sc_green arena 0
scoreboard players set #sc_yellow arena 0
execute as @a[team=red] run scoreboard players operation #sc_red arena += @s arena_kills
execute as @a[team=blue] run scoreboard players operation #sc_blue arena += @s arena_kills
execute as @a[team=green] run scoreboard players operation #sc_green arena += @s arena_kills
execute as @a[team=yellow] run scoreboard players operation #sc_yellow arena += @s arena_kills
# rank = 1 + the number of teams with a higher score
scoreboard players set #rk_red arena 1
scoreboard players set #rk_blue arena 1
scoreboard players set #rk_green arena 1
scoreboard players set #rk_yellow arena 1
execute if score #sc_blue arena > #sc_red arena run scoreboard players add #rk_red arena 1
execute if score #sc_green arena > #sc_red arena run scoreboard players add #rk_red arena 1
execute if score #sc_yellow arena > #sc_red arena run scoreboard players add #rk_red arena 1
execute if score #sc_red arena > #sc_blue arena run scoreboard players add #rk_blue arena 1
execute if score #sc_green arena > #sc_blue arena run scoreboard players add #rk_blue arena 1
execute if score #sc_yellow arena > #sc_blue arena run scoreboard players add #rk_blue arena 1
execute if score #sc_red arena > #sc_green arena run scoreboard players add #rk_green arena 1
execute if score #sc_blue arena > #sc_green arena run scoreboard players add #rk_green arena 1
execute if score #sc_yellow arena > #sc_green arena run scoreboard players add #rk_green arena 1
execute if score #sc_red arena > #sc_yellow arena run scoreboard players add #rk_yellow arena 1
execute if score #sc_blue arena > #sc_yellow arena run scoreboard players add #rk_yellow arena 1
execute if score #sc_green arena > #sc_yellow arena run scoreboard players add #rk_yellow arena 1
function arena:map/podium
function arena:echo/placement
function arena:score/boards
# Results in chat
tellraw @a {"text":"===== RESULTS =====","color":"gold"}
tellraw @a [{"text":"Red: ","color":"red"},{"score":{"name":"#sc_red","objective":"arena"}},{"text":" kills, place "},{"score":{"name":"#rk_red","objective":"arena"}}]
tellraw @a [{"text":"Blue: ","color":"blue"},{"score":{"name":"#sc_blue","objective":"arena"}},{"text":" kills, place "},{"score":{"name":"#rk_blue","objective":"arena"}}]
tellraw @a [{"text":"Green: ","color":"green"},{"score":{"name":"#sc_green","objective":"arena"}},{"text":" kills, place "},{"score":{"name":"#rk_green","objective":"arena"}}]
tellraw @a [{"text":"Yellow: ","color":"yellow"},{"score":{"name":"#sc_yellow","objective":"arena"}},{"text":" kills, place "},{"score":{"name":"#rk_yellow","objective":"arena"}}]
execute as @a run tellraw @a [{"selector":"@s"},{"text":": "},{"score":{"name":"@s","objective":"arena_kills"}},{"text":" kills, "},{"score":{"name":"@s","objective":"arena_gold"}},{"text":" gold"}]
execute if score #won arena matches 1 run function arena:fx/podium
execute if score #won arena matches 1 run title @a title {"text":"VICTORY","color":"gold"}
execute if score #won arena matches 0 run title @a title {"text":"DEFEAT","color":"dark_red"}
tellraw @a {"text":"Press RETURN TO LOBBY to reset the game.","color":"gray"}
execute if score #won arena matches 1 run schedule function arena:story/ending 160t
# The run is over: normal death drops again outside the arena
gamerule keep_inventory false
# the ARMORY closes
function arena:shop/clear
