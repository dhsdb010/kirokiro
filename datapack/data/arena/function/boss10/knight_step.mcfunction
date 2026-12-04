# the knight appears 3 blocks behind the player
particle minecraft:large_smoke ~ ~1 ~ 0.5 1 0.5 0.02 30
playsound minecraft:entity.enderman.teleport hostile @a ~ ~ ~ 1.5 0.6
execute rotated ~ 0 positioned ^ ^ ^-3 if block ~ ~ ~ #minecraft:air if block ~ ~1 ~ #minecraft:air run tp @e[type=minecraft:wither_skeleton,tag=bs_main,sort=nearest,limit=1] ~ ~ ~
