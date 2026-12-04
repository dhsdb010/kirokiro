# Runs every tick: a right-click on an ARMORY box opens the menu for that player.
execute as @e[type=minecraft:interaction,tag=arena_shop] if data entity @s interaction run function arena:shop/clicked
execute as @e[type=minecraft:interaction,tag=arena_shop] if data entity @s attack run function arena:shop/clicked
