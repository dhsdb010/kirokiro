# The Brute King: the zoglin guards him. If the zoglin dies first, the King rages (Speed II, Strength II) for good.
execute unless entity @s[tag=bk_rage] unless entity @e[type=minecraft:zoglin,tag=bk_guard] run function arena:boss10/rage
execute if entity @s[tag=bk_rage] run particle minecraft:angry_villager ~ ~2.3 ~ 0.3 0.2 0.3 0 1
