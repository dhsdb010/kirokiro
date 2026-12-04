# Runs as an ARMORY interaction box that was clicked (right or left): open the menu for that player.
execute if data entity @s interaction on target run function arena:shop/open
execute if data entity @s attack on attacker run function arena:shop/open
data remove entity @s interaction
data remove entity @s attack
