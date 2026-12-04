# Run: /function arena:lobby/enter   Brings every player and both companions to the main lobby (dimension arena:hub),
# in front of the game panel (HUB_SPAWN 98.5 79 94.5), and makes it everyone's respawn point.
execute in arena:hub run tp @a[tag=!companion] 98.5 79 94.5 0 0
execute in arena:hub run tp @a[name=Mira] 95.5 79 94.5 0 0
execute in arena:hub run tp @a[name=Brannock] 101.5 79 94.5 0 0
execute in arena:hub run spawnpoint @a 98 79 94
