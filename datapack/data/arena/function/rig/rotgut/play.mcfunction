# Generated. Runs as the core (or the death marker). Plays the keyframe that starts at this tick.
execute if score @s rig_state matches 0 if score @s rig_t matches 0 run function arena:rig/rotgut/f_idle_0
execute if score @s rig_state matches 0 if score @s rig_t matches 20 run function arena:rig/rotgut/f_idle_1
execute if score @s rig_state matches 1 if score @s rig_t matches 0 run function arena:rig/rotgut/f_walk_0
execute if score @s rig_state matches 1 if score @s rig_t matches 10 run function arena:rig/rotgut/f_walk_1
execute if score @s rig_state matches 2 if score @s rig_t matches 0 run function arena:rig/rotgut/f_attack_0
execute if score @s rig_state matches 2 if score @s rig_t matches 7 run function arena:rig/rotgut/f_attack_1
execute if score @s rig_state matches 2 if score @s rig_t matches 13 run function arena:rig/rotgut/f_attack_2
execute if score @s rig_state matches 3 if score @s rig_t matches 0 run function arena:rig/rotgut/f_enrage_0
execute if score @s rig_state matches 3 if score @s rig_t matches 10 run function arena:rig/rotgut/f_enrage_1
execute if score @s rig_state matches 3 if score @s rig_t matches 12 run function arena:rig/rotgut/f_enrage_2
execute if score @s rig_state matches 3 if score @s rig_t matches 14 run function arena:rig/rotgut/f_enrage_3
execute if score @s rig_state matches 3 if score @s rig_t matches 16 run function arena:rig/rotgut/f_enrage_4
execute if score @s rig_state matches 3 if score @s rig_t matches 18 run function arena:rig/rotgut/f_enrage_5
execute if score @s rig_state matches 3 if score @s rig_t matches 32 run function arena:rig/rotgut/f_enrage_6
execute if score @s rig_state matches 4 if score @s rig_t matches 0 run function arena:rig/rotgut/f_death_0
execute if score @s rig_state matches 4 if score @s rig_t matches 10 run function arena:rig/rotgut/f_death_1
execute if score @s rig_state matches 4 if score @s rig_t matches 28 run function arena:rig/rotgut/f_death_2
