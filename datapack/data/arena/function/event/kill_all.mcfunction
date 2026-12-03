# Runs as a player whose kill score is 1 or more. One [ZG] kill and gold line per kill,
# so two kills in the same tick are not merged into one. Recursion ends when the score is 0.
# 같은 틱의 여러 킬도 각각 기록 (every kill in a tick is logged)
function arena:event/kill with storage arena:tmp
scoreboard players remove @s arena_zk 1
execute if score @s arena_zk matches 1.. run function arena:event/kill_all
