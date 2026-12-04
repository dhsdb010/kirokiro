# Runs every tick. Any hostile mob in or right around the lobby (x, z 4978..5022) is removed at once:
# moved far below the world first, so nobody sees it die, and it drops nothing.
# Arena mobs and boss cores are never in the lobby, but are left alone in case a test puts one there.
execute as @e[type=#arena:hostile,tag=!arena_mob,tag=!rig_core,x=4978,y=185,z=4978,dx=44,dy=50,dz=44] run function arena:lobby/remove_mob
# the podium (game over zone, x 5360..5440, z 4960..5040): no monster at all, arena mobs and wave animals included
execute in minecraft:overworld as @e[type=#arena:hostile,x=5355,y=180,z=4955,dx=90,dy=70,dz=90] run function arena:lobby/remove_mob
execute in minecraft:overworld as @e[tag=arena_mob,x=5355,y=180,z=4955,dx=90,dy=70,dz=90] run function arena:lobby/remove_mob
# The main lobby world (dimension arena:hub, the lobby and the AFK zone) is safe everywhere, not only around the lobby:
# monsters that spawn on its far builds used to pile up with their arrows and XP into one 5 MB chunk, which froze the
# server for 5 to 7 seconds at every autosave. No wave is ever fought in arena:hub, so nothing of ours is removed.
execute in arena:hub as @e[type=#arena:hostile,tag=!arena_mob] run function arena:lobby/remove_mob
execute in arena:hub run kill @e[type=minecraft:experience_orb]
execute in arena:hub run kill @e[type=#minecraft:arrows]
