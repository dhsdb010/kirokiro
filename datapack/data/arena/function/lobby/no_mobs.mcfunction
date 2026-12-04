# Runs every tick. Any hostile mob in or right around the lobby (x, z 4978..5022) is removed at once:
# moved far below the world first, so nobody sees it die, and it drops nothing.
# Arena mobs and boss cores are never in the lobby, but are left alone in case a test puts one there.
execute as @e[type=#arena:hostile,tag=!arena_mob,tag=!rig_core,x=4978,y=185,z=4978,dx=44,dy=50,dz=44] run function arena:lobby/remove_mob
# the podium (game over zone, x 5360..5440, z 4960..5040): no monster at all, arena mobs and wave animals included
execute in minecraft:overworld as @e[type=#arena:hostile,x=5355,y=180,z=4955,dx=90,dy=70,dz=90] run function arena:lobby/remove_mob
execute in minecraft:overworld as @e[tag=arena_mob,x=5355,y=180,z=4955,dx=90,dy=70,dz=90] run function arena:lobby/remove_mob
# the main lobby and the AFK zone (dimension arena:hub) are safe too
execute in arena:hub as @e[type=#arena:hostile,x=-50,y=-64,z=-50,dx=600,dy=384,dz=300] run function arena:lobby/remove_mob
