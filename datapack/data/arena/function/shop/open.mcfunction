# Reward of advancement arena:shop_click: a right-click on the ARMORY villager (or its box). Runs as the player.
advancement revoke @s only arena:shop_click
dialog show @s arena:armory
function arena:shop/menu
playsound minecraft:entity.villager.trade master @s ~ ~ ~ 1 1
