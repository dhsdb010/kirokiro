# Pattern 3, FIRE ORBS: three blazing orbs, thrown at a random player each. The landing spot glows for the
# whole flight: step off it. Each orb blows up for 5 in a radius of 3.5 and throws players back.
execute if score @s bs_t matches 1 run function arena:boss_ai/say {n:"FIRE ORBS"}
execute if score @s bs_t matches 4 run function arena:boss_ai/orb_throw
execute if score @s bs_t matches 14 run function arena:boss_ai/orb_throw
execute if score @s bs_t matches 24 run function arena:boss_ai/orb_throw
execute if score @s bs_t matches 34.. run function arena:boss_ai/done
