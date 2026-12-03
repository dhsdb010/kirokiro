# Part 1, the desert: heat. Runs every tick during a run. Everyone counts up to 20 seconds, then feels the heat.
scoreboard players add @a arena_heat 1
execute as @a[scores={arena_heat=400..}] run function arena:heat/pulse
