# Runs as a human who used /trigger spectate set 1 (watch from the ring) or 2 (leave).
# The ring is a raised band under the colosseum dome. Zombies cannot reach it. RING_SPOT 5200.5 209 4969.5
execute if score @s spectate matches 1 run function arena:spectate/watch
execute if score @s spectate matches 2 run function arena:spectate/leave
scoreboard players set @s spectate 0
scoreboard players enable @s spectate
