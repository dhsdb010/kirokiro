# Runs every tick. The main lobby, AFK zone and shrine float in empty dimensions: anyone who falls off is caught
# well above the void and put back, instead of dying and losing their items.
execute in arena:hub as @e[type=minecraft:player,x=-1000,y=-200,z=-1000,dx=2000,dy=220,dz=2000] run function arena:lobby/enter_self
execute in arena:shrine as @e[type=minecraft:player,x=-1000,y=-200,z=-1000,dx=2000,dy=225,dz=2000] in arena:shrine run tp @s 34.5 56 51.5
