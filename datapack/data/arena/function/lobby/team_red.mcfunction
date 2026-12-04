# Runs as a human who stepped on the red carpet. Mira and Brannock join the same team right away.
# (With more than one human, they go with whoever picked a team last; match/begin settles it again at the start.)
team join red @s
team join red @a[tag=companion]
tellraw @a[tag=!companion] [{"selector":"@s","color":"red"},{"text":" joined team RED, with Mira and Brannock.","color":"red"}]
