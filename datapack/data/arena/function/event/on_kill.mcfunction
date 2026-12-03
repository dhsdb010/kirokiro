# Reward of advancement arena:kill_arena_zombie. Runs as the killer, once per arena zombie kill.
# Only zombies tagged arena_mob count; normal night zombies do not.
# 아레나 좀비만 킬로 계산 (only arena zombies count as kills)
advancement revoke @s only arena:kill_arena_zombie
scoreboard players operation @s arena_gold += #gold arena
scoreboard players add @s arena_kills 1
execute if entity @s[tag=!companion] run function arena:loot/scrap
function arena:event/kill with storage arena:tmp
