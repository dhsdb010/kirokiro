# Pattern 2, SHOCKWAVE: three rings roll out from the boss (radius 3, 6, 9). Each ring hits everyone near it
# for 4 and throws them back. Jump through a ring or stand between them.
execute if score @s bs_t matches 1 run function arena:boss_ai/say {n:"SHOCKWAVE"}
execute if score @s bs_t matches 8 run function arena:boss_ai/wave {r:3,lo:1.5,hi:4.5}
execute if score @s bs_t matches 14 run function arena:boss_ai/wave {r:6,lo:4.5,hi:7.5}
execute if score @s bs_t matches 20 run function arena:boss_ai/wave {r:9,lo:7.5,hi:10.5}
execute if score @s bs_t matches 28.. run function arena:boss_ai/done
