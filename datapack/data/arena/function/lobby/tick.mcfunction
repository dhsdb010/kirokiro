# Lobby loop. Runs every tick while #in_match is 0.
# Named spots (see docs/MAP.md): START_BUTTON 5000 202 5016, PORTAL_BUTTON 5017 202 5008,
# PORTAL_ZONE x 5014..5017, y 200..207, z 4997..5003.

# Team carpets: stepping on one joins the team
execute as @a[tag=!companion,gamemode=!spectator,team=!red] at @s if block ~ ~ ~ minecraft:red_carpet run function arena:lobby/team_red
execute as @a[tag=!companion,gamemode=!spectator,team=!blue] at @s if block ~ ~ ~ minecraft:blue_carpet run function arena:lobby/team_blue
execute as @a[tag=!companion,gamemode=!spectator,team=!green] at @s if block ~ ~ ~ minecraft:lime_carpet run function arena:lobby/team_green
execute as @a[tag=!companion,gamemode=!spectator,team=!yellow] at @s if block ~ ~ ~ minecraft:yellow_carpet run function arena:lobby/team_yellow

# MAZE button: the giant maze
execute if block 4994 202 5016 minecraft:polished_blackstone_button[powered=true] positioned 4994 202 5016 as @p[tag=!companion,distance=..6] run function arena:maze/begin

# CHASE button: the relic chase in the stadium
execute if block 5012 202 5016 minecraft:polished_blackstone_button[powered=true] positioned 5012 202 5016 as @p[tag=!companion,distance=..6] run function arena:chase/begin

# RACE button: team race in the stadium
execute if block 5006 202 5016 minecraft:polished_blackstone_button[powered=true] positioned 5006 202 5016 as @p[tag=!companion,distance=..6] run function arena:race/begin

# WORKSHOP buttons: PREVIEW 4985 202 5016, ENHANCE 4989 202 5016. A button stays powered for a second,
# so only the tick it turns on counts (one preview per press).
execute store success score #wsb1 arena if block 4985 202 5016 minecraft:polished_blackstone_button[powered=true]
execute store success score #wsb2 arena if block 4989 202 5016 minecraft:polished_blackstone_button[powered=true]
execute if score #wsb1 arena matches 1 if score #wsb1p arena matches 0 positioned 4985 202 5016 as @p[tag=!companion,distance=..6] run function arena:workshop/preview
execute if score #wsb2 arena matches 1 if score #wsb2p arena matches 0 positioned 4989 202 5016 as @p[tag=!companion,distance=..6] run function arena:workshop/confirm
scoreboard players operation #wsb1p arena = #wsb1 arena
scoreboard players operation #wsb2p arena = #wsb2 arena

# Ready-up: the START button, the backup portal button, or walking into the portal
execute if block 5000 202 5016 minecraft:polished_blackstone_button[powered=true] positioned 5000 202 5016 as @p[tag=!companion,distance=..8] run function arena:lobby/ready
execute if block 5017 202 5008 minecraft:polished_blackstone_button[powered=true] positioned 5017 202 5008 as @p[tag=!companion,distance=..8] run function arena:lobby/ready
execute as @a[tag=!companion,tag=!ready,x=5014,y=200,z=4997,dx=3,dy=8,dz=6] run function arena:lobby/ready

# MAIN LOBBY (dimension arena:hub): the same buttons, built into the imported lobby by map/hub_pads.
# Buttons at y 80, z 97: PREVIEW 90, ENHANCE 93, MAZE 96, START 99, RACE 102, CHASE 105. Carpets work anywhere.
# MAZE, RACE and CHASE run in the overworld: their teleports name overworld places (in the hub they would be the void).
execute in arena:hub if block 96 80 97 minecraft:polished_blackstone_button[powered=true] positioned 96 80 97 as @p[tag=!companion,distance=..6] in minecraft:overworld run function arena:maze/begin
execute in arena:hub if block 105 80 97 minecraft:polished_blackstone_button[powered=true] positioned 105 80 97 as @p[tag=!companion,distance=..6] in minecraft:overworld run function arena:chase/begin
execute in arena:hub if block 102 80 97 minecraft:polished_blackstone_button[powered=true] positioned 102 80 97 as @p[tag=!companion,distance=..6] in minecraft:overworld run function arena:race/begin
execute in arena:hub if block 99 80 97 minecraft:polished_blackstone_button[powered=true] positioned 99 80 97 as @p[tag=!companion,distance=..8] run function arena:lobby/ready
execute in arena:hub store success score #wsh1 arena if block 90 80 97 minecraft:polished_blackstone_button[powered=true]
execute in arena:hub store success score #wsh2 arena if block 93 80 97 minecraft:polished_blackstone_button[powered=true]
execute if score #wsh1 arena matches 1 unless score #wsh1p arena matches 1 in arena:hub positioned 90 80 97 as @p[tag=!companion,distance=..6] run function arena:workshop/preview
execute if score #wsh2 arena matches 1 unless score #wsh2p arena matches 1 in arena:hub positioned 93 80 97 as @p[tag=!companion,distance=..6] run function arena:workshop/confirm
scoreboard players operation #wsh1p arena = #wsh1 arena
scoreboard players operation #wsh2p arena = #wsh2 arena

# 30 second countdown after the first ready. Everyone ready starts it at once.
execute if score #lobby_cd arena matches 1.. run scoreboard players remove #lobby_cd arena 1
scoreboard players operation #lobby_sec arena = #lobby_cd arena
scoreboard players operation #lobby_sec arena /= #twenty arena
execute if score #lobby_cd arena matches 1.. run title @a[tag=!companion] actionbar [{"text":"Match starts in ","color":"gold"},{"score":{"name":"#lobby_sec","objective":"arena"},"color":"yellow"},{"text":" s  (press START when ready)","color":"gold"}]
execute store result score #humans arena if entity @a[tag=!companion,x=4970,y=190,z=4970,dx=60,dy=40,dz=60]
execute store result score #readyc arena if entity @a[tag=!companion,tag=ready,x=4970,y=190,z=4970,dx=60,dy=40,dz=60]
# plus the humans in the main lobby (not the AFK zone at x 400)
execute in arena:hub store result score #hubh arena if entity @a[tag=!companion,x=0,y=0,z=0,dx=200,dy=300,dz=170]
execute in arena:hub store result score #hubr arena if entity @a[tag=!companion,tag=ready,x=0,y=0,z=0,dx=200,dy=300,dz=170]
scoreboard players operation #humans arena += #hubh arena
scoreboard players operation #readyc arena += #hubr arena
execute if score #humans arena matches 1.. if score #humans arena = #readyc arena run function arena:match/begin
execute if score #lobby_cd arena matches 0 run function arena:match/begin
