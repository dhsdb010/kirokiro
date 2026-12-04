# Macro, runs as a boss: one shockwave ring of radius $(r): hits players between $(lo) and $(hi) blocks away.
$function arena:boss_ai/wave_$(r)
playsound minecraft:entity.warden.sonic_boom hostile @a ~ ~ ~ 0.6 1.6
$execute as @a[gamemode=!spectator,distance=$(lo)..$(hi)] run damage @s 4 minecraft:mob_attack by @e[type=minecraft:zombie,tag=rig_core,sort=nearest,limit=1]
$execute as @a[gamemode=!spectator,distance=$(lo)..$(hi)] at @s run function arena:boss_ai/knock
