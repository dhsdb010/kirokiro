# Runs as a player, at the player: knock it away from the nearest boss. A wind charge bursts just on the boss side
# of the player (it hits the ground at once), so the burst throws the player back and up. No block damage.
execute facing entity @e[type=minecraft:zombie,tag=rig_core,sort=nearest,limit=1] feet rotated ~ 0 run summon minecraft:wind_charge ^ ^0.2 ^0.8 {Motion:[0d,-3d,0d]}
