# Runs every tick. Any hostile mob in or right around the lobby (x, z 4978..5022) is removed at once:
# moved far below the world first, so nobody sees it die, and it drops nothing.
# Arena mobs and boss cores are never in the lobby, but are left alone in case a test puts one there.
execute as @e[type=#arena:hostile,tag=!arena_mob,tag=!rig_core,x=4978,y=185,z=4978,dx=44,dy=50,dz=44] run function arena:lobby/remove_mob
