# Runs every tick in the maze. Counts the keys each human holds. A rise means keys were found.
execute as @a[tag=!companion] store result score @s arena_keyc run clear @s minecraft:tripwire_hook 0
execute as @a[tag=!companion] if score @s arena_keyc > @s arena_keyp run function arena:score/keys_gain
execute as @a[tag=!companion] run scoreboard players operation @s arena_keyp = @s arena_keyc
