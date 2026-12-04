# Boss attack patterns (Crusher, Rotgut, the Overseer: any boss with a model). Runs every tick from arena:tick.
# Every few seconds a boss picks one of 5 patterns at random. After a pattern it may chain straight into another
# (a combo, up to 3 in a row; more often once enraged). Scores: bs_cd cooldown, bs_pat pattern (0 none), bs_t timer,
# bs_combo patterns in this combo. The rig's own melee swing still runs alongside.
execute as @e[type=minecraft:zombie,tag=rig_core] at @s run function arena:boss_ai/core
# thrown orbs fly on their own, even after the boss died
execute as @e[type=minecraft:block_display,tag=bs_ball] at @s run function arena:boss_ai/orb_fly
# eruption warnings that outlive their boss are cleaned up
execute as @e[type=minecraft:marker,tag=bs_mark] unless entity @e[type=minecraft:zombie,tag=rig_core] run kill @s
