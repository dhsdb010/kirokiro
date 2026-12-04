# Runs as an ARMORY interaction box that was right-clicked.
execute on target run function arena:shop/menu
execute on target at @s run playsound minecraft:entity.villager.trade master @s ~ ~ ~ 1 1
data remove entity @s interaction
