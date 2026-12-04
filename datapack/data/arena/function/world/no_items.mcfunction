# Runs every tick. Arenas only: no item lies on the ground in the colosseum or in the five imported arenas.
# The lobbies, stadium, maze and game over zone keep normal drops.
# Deaths during a run drop nothing either (keep_inventory is on from match/begin until the run ends).
kill @e[type=minecraft:item,x=5140,y=150,z=4940,dx=125,dy=120,dz=120]
execute in arena:shrine run kill @e[type=minecraft:item]
execute in arena:versatile run kill @e[type=minecraft:item]
execute in arena:cave run kill @e[type=minecraft:item]
execute in arena:winter run kill @e[type=minecraft:item]
execute in arena:pvp run kill @e[type=minecraft:item]
