# Runs as a stray hostile mob in the lobby: no drops, gone.
data merge entity @s {DeathLootTable:"minecraft:empty",drop_chances:{head:0f,chest:0f,legs:0f,feet:0f,mainhand:0f,offhand:0f,body:0f}}
tp @s ~ -1000 ~
kill @s
