# Reward of advancement arena:kill_arena_boss (Crusher, or the final boss). Runs as the killer.
# Every human gets 1 Mutagen, whoever landed the hit (a companion's kill counts for the team).
advancement revoke @s only arena:kill_arena_boss
execute as @a[tag=!companion] run function arena:loot/mutagen {n:1}
