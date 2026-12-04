# Runs every tick. No item lies on the ground anywhere in the game: the colosseum, stadium, maze, game over zone,
# the game lobby, and every imported place. Deaths drop nothing (keep_inventory, set in setup); this catches the rest
# (a full inventory when a supply drop arrives, a companion tossing an item, a player pressing Q).
kill @e[type=minecraft:item,x=4950,y=150,z=4930,dx=950,dy=120,dz=140]
execute in arena:hub run kill @e[type=minecraft:item]
execute in arena:shrine run kill @e[type=minecraft:item]
execute in arena:versatile run kill @e[type=minecraft:item]
execute in arena:cave run kill @e[type=minecraft:item]
execute in arena:winter run kill @e[type=minecraft:item]
execute in arena:pvp run kill @e[type=minecraft:item]
