# Runs as a human whose loadout trigger is set. LOADOUT SHOP (lobby only), paid in Echoes:
# 1 = iron sword 15, 2 = chainmail chestplate 10, 3 = three golden apples 6. The gear survives the start of a run.
execute unless score @s af_echo matches 0.. run scoreboard players set @s af_echo 0
execute unless score #in_match arena matches 0 run tellraw @s {"text":"[Loadout] The loadout shop is in the lobby.","color":"gray"}
execute if score #in_match arena matches 0 if score @s loadout matches 1 run function arena:loadout/buy {cost:15,item:'minecraft:iron_sword',n:1,label:"an iron sword"}
execute if score #in_match arena matches 0 if score @s loadout matches 2 run function arena:loadout/buy {cost:10,item:'minecraft:chainmail_chestplate',n:1,label:"a chainmail chestplate"}
execute if score #in_match arena matches 0 if score @s loadout matches 3 run function arena:loadout/buy {cost:6,item:'minecraft:golden_apple',n:3,label:"3 golden apples"}
scoreboard players set @s loadout 0
