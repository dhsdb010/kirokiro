# Put a camera player (tag cam_mira or cam_brannock) back inside its companion's head. Also run every 2 s from
# tick, because a teleport, a portal or a death breaks spectating.
execute if entity @s[tag=cam_mira] if entity @a[name=Mira,gamemode=!spectator] run spectate Mira @s
execute if entity @s[tag=cam_brannock] if entity @a[name=Brannock,gamemode=!spectator] run spectate Brannock @s
