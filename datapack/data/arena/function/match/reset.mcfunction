# MASTER RESET. Run by the RETURN TO LOBBY button, or by hand: /function arena:match/reset
# Ends the run, clears teams and ready flags, removes mobs and drops, and returns everyone, companions included,
# to the lobby. Not built yet, so nothing to reset: maze keys, maze walls, traps (planned, see docs/AFTERFALL.md).
function arena:stop
scoreboard players set #in_match arena 0
scoreboard players set #map arena 0
scoreboard players set #lobby_cd arena -1
scoreboard players set #won arena 0
scoreboard players set #gate arena 0
scoreboard players set #race arena 0
scoreboard players set #maze arena 0
function arena:maze/reset
scoreboard players set #chase arena 0
schedule clear arena:chase/release
schedule clear arena:chase/end
kill @e[type=minecraft:husk,tag=chase_hound]
clear @a minecraft:heart_of_the_sea
tag @a remove chase_run
tag @a remove chase_carrier
effect clear @a minecraft:glowing
kill @e[type=minecraft:text_display,tag=score_board]
scoreboard players set @a arena_waves 0
scoreboard players set @a arena_keys 0
clear @a minecraft:tripwire_hook
scoreboard players set @a arena_keyp 0
tag @a remove finished
function arena:map/gates_close
tag @a remove ready
team leave @a
function arena:rig/clear
kill @e[tag=arena_mob]
function arena:wave/undown
kill @e[type=minecraft:item,x=5140,y=150,z=4950,dx=125,dy=120,dz=100]
bossbar set arena:boss visible false
scoreboard players set @a arena_gold 0
scoreboard players set @a arena_kills 0
effect clear @a
gamemode survival @a[gamemode=adventure]
function arena:lobby/enter
title @a title {"text":"Back in the lobby","color":"green"}
# The companions hold still on the podium until they see this line
tellraw @a {"text":"[AFTERFALL] lobby open","color":"gray"}
# clear the team sidebars so the lobby shows no numbers from the last run
scoreboard players set wave hud_red 0
scoreboard players set left hud_red 0
scoreboard players set kills hud_red 0
scoreboard players set coins hud_red 0
scoreboard players set wave hud_blue 0
scoreboard players set left hud_blue 0
scoreboard players set kills hud_blue 0
scoreboard players set coins hud_blue 0
scoreboard players set wave hud_green 0
scoreboard players set left hud_green 0
scoreboard players set kills hud_green 0
scoreboard players set coins hud_green 0
scoreboard players set wave hud_yellow 0
scoreboard players set left hud_yellow 0
scoreboard players set kills hud_yellow 0
scoreboard players set coins hud_yellow 0
# and the sidebar for players with no team
scoreboard players reset * arena_hud
gamerule keep_inventory false
# boss attack pattern leftovers: orbs, landing spots, warnings
kill @e[type=minecraft:block_display,tag=bs_ball]
kill @e[type=minecraft:marker,tag=bs_land]
kill @e[type=minecraft:marker,tag=bs_mark]
tag @a remove bs_hit
# the ARMORY closes
function arena:shop/clear
