# Runs once as each new arena mob (zombies, the bosses, the chase hounds): it drops nothing when it dies.
# No loot table (no rotten flesh), no gear drops, and it cannot pick items up (picked-up items always drop).
data merge entity @s {DeathLootTable:"minecraft:empty",CanPickUpLoot:0b,drop_chances:{head:0f,chest:0f,legs:0f,feet:0f,mainhand:0f,offhand:0f,body:0f}}
tag @s add arena_noloot
