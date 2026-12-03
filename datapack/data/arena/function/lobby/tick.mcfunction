# Lobby loop. Runs every tick while #in_match is 0.
# Named spots (see docs/MAP.md): START_BUTTON 5000 202 5028, PORTAL_BUTTON 5029 202 5008,
# PORTAL_ZONE x 5026..5029, y 200..207, z 4997..5003.

# Team carpets: stepping on one joins the team
execute as @a[tag=!companion,team=!red] at @s if block ~ ~ ~ minecraft:red_carpet run function arena:lobby/team_red
execute as @a[tag=!companion,team=!blue] at @s if block ~ ~ ~ minecraft:blue_carpet run function arena:lobby/team_blue
execute as @a[tag=!companion,team=!green] at @s if block ~ ~ ~ minecraft:lime_carpet run function arena:lobby/team_green
execute as @a[tag=!companion,team=!yellow] at @s if block ~ ~ ~ minecraft:yellow_carpet run function arena:lobby/team_yellow

# MAZE button: the giant maze
execute if block 4990 202 5028 minecraft:polished_blackstone_button[powered=true] positioned 4990 202 5028 as @p[tag=!companion,distance=..6] run function arena:maze/begin

# CHASE button: the relic chase in the stadium
execute if block 5020 202 5028 minecraft:polished_blackstone_button[powered=true] positioned 5020 202 5028 as @p[tag=!companion,distance=..6] run function arena:chase/begin

# RACE button: team race in the stadium
execute if block 5010 202 5028 minecraft:polished_blackstone_button[powered=true] positioned 5010 202 5028 as @p[tag=!companion,distance=..6] run function arena:race/begin

# WORKSHOP buttons: PREVIEW 4975 202 5028, ENHANCE 4979 202 5028. A button stays powered for a second,
# so only the tick it turns on counts (one preview per press).
execute store success score #wsb1 arena if block 4975 202 5028 minecraft:polished_blackstone_button[powered=true]
execute store success score #wsb2 arena if block 4979 202 5028 minecraft:polished_blackstone_button[powered=true]
execute if score #wsb1 arena matches 1 if score #wsb1p arena matches 0 positioned 4975 202 5028 as @p[tag=!companion,distance=..6] run function arena:workshop/preview
execute if score #wsb2 arena matches 1 if score #wsb2p arena matches 0 positioned 4979 202 5028 as @p[tag=!companion,distance=..6] run function arena:workshop/confirm
scoreboard players operation #wsb1p arena = #wsb1 arena
scoreboard players operation #wsb2p arena = #wsb2 arena

# Ready-up: the START button, the backup portal button, or walking into the portal
execute if block 5000 202 5028 minecraft:polished_blackstone_button[powered=true] positioned 5000 202 5028 as @p[tag=!companion,distance=..8] run function arena:lobby/ready
execute if block 5029 202 5008 minecraft:polished_blackstone_button[powered=true] positioned 5029 202 5008 as @p[tag=!companion,distance=..8] run function arena:lobby/ready
execute as @a[tag=!companion,tag=!ready,x=5026,y=200,z=4997,dx=3,dy=8,dz=6] run function arena:lobby/ready

# 30 second countdown after the first ready. Everyone ready starts it at once.
execute if score #lobby_cd arena matches 1.. run scoreboard players remove #lobby_cd arena 1
scoreboard players operation #lobby_sec arena = #lobby_cd arena
scoreboard players operation #lobby_sec arena /= #twenty arena
execute if score #lobby_cd arena matches 1.. run title @a[tag=!companion] actionbar [{"text":"Match starts in ","color":"gold"},{"score":{"name":"#lobby_sec","objective":"arena"},"color":"yellow"},{"text":" s  (press START when ready)","color":"gold"}]
execute store result score #humans arena if entity @a[tag=!companion,x=4970,y=190,z=4970,dx=60,dy=40,dz=60]
execute store result score #readyc arena if entity @a[tag=!companion,tag=ready,x=4970,y=190,z=4970,dx=60,dy=40,dz=60]
execute if score #humans arena matches 1.. if score #humans arena = #readyc arena run function arena:match/begin
execute if score #lobby_cd arena matches 0 run function arena:match/begin
