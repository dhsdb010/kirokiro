# Runs once as each new arena mob (zombies, the bosses, the chase hounds): it drops nothing when it dies.
# No loot table (no rotten flesh), no gear drops, and it cannot pick items up (picked-up items always drop).
data merge entity @s {DeathLootTable:"minecraft:empty",CanPickUpLoot:0b,drop_chances:{head:0f,chest:0f,legs:0f,feet:0f,mainhand:0f,offhand:0f,body:0f}}
tag @s add arena_noloot
# No sun burning. A zombie does not burn while it wears something on its head, so a bare head gets an item that
# draws nothing (item model air). Without this, the boss core (invisible) shows a column of flames in mid air.
execute unless items entity @s armor.head * run item replace entity @s armor.head with minecraft:stick[minecraft:item_model="minecraft:air",minecraft:custom_data={af_sunhat:1b}]
data merge entity @s {Fire:0s}
