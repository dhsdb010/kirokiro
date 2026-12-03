# Reward of advancement arena:kill_arena_zombie. Runs as the killer, at the killer, once per zombie kill.
# 26.3: the advancement's entity predicate has no NBT check, so it fires for any zombie. The arena check is here.
# At this moment the dead zombie is still in the world with Health 0 (its death animation). If it is an arena zombie
# not yet counted, the kill counts. Normal night zombies never carry the arena_mob tag.
# 아레나 좀비만 킬로 계산 (only arena zombies count as kills)
advancement revoke @s only arena:kill_arena_zombie
tag @e[type=zombie,tag=arena_mob,tag=!arena_counted,distance=..64,nbt={Health:0.0f},sort=nearest,limit=1] add arena_pending
execute if entity @e[type=zombie,tag=arena_pending] run function arena:event/credit
tag @e[type=zombie,tag=arena_pending] add arena_counted
tag @e[type=zombie,tag=arena_pending] remove arena_pending
