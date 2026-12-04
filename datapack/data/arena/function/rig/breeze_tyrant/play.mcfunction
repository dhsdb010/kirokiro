# Generated. Runs as the core (or the death marker). Plays the keyframe that starts at this tick.
execute if score @s rig_state matches 0 if score @s rig_t matches 0 run function arena:rig/breeze_tyrant/f_idle_0
execute if score @s rig_state matches 0 if score @s rig_t matches 20 run function arena:rig/breeze_tyrant/f_idle_1
execute if score @s rig_state matches 1 if score @s rig_t matches 0 run function arena:rig/breeze_tyrant/f_walk_0
execute if score @s rig_state matches 1 if score @s rig_t matches 6 run function arena:rig/breeze_tyrant/f_walk_1
execute if score @s rig_state matches 1 if score @s rig_t matches 12 run function arena:rig/breeze_tyrant/f_walk_2
execute if score @s rig_state matches 1 if score @s rig_t matches 18 run function arena:rig/breeze_tyrant/f_walk_3
execute if score @s rig_state matches 2 if score @s rig_t matches 0 run function arena:rig/breeze_tyrant/f_attack_0
execute if score @s rig_state matches 2 if score @s rig_t matches 9 run function arena:rig/breeze_tyrant/f_attack_1
execute if score @s rig_state matches 2 if score @s rig_t matches 15 run function arena:rig/breeze_tyrant/f_attack_2
execute if score @s rig_state matches 3 if score @s rig_t matches 0 run function arena:rig/breeze_tyrant/f_enrage_0
execute if score @s rig_state matches 3 if score @s rig_t matches 10 run function arena:rig/breeze_tyrant/f_enrage_1
execute if score @s rig_state matches 3 if score @s rig_t matches 12 run function arena:rig/breeze_tyrant/f_enrage_2
execute if score @s rig_state matches 3 if score @s rig_t matches 30 run function arena:rig/breeze_tyrant/f_enrage_3
execute if score @s rig_state matches 4 if score @s rig_t matches 0 run function arena:rig/breeze_tyrant/f_death_0
execute if score @s rig_state matches 4 if score @s rig_t matches 10 run function arena:rig/breeze_tyrant/f_death_1
execute if score @s rig_state matches 4 if score @s rig_t matches 30 run function arena:rig/breeze_tyrant/f_death_2
