# Runs as a human who stepped on the green carpet. Mira and Brannock join the same team right away.
# (With more than one human, they go with whoever picked a team last; match/begin settles it again at the start.)
team join green @s
team join green @a[tag=companion]
tellraw @a[tag=!companion] [{"selector":"@s","color":"green"},{"text":" joined team GREEN, with Mira and Brannock.","color":"green"}]
