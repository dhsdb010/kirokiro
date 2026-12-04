# Runs as a human who stepped on the blue carpet. Mira and Brannock join the same team right away.
# (With more than one human, they go with whoever picked a team last; match/begin settles it again at the start.)
team join blue @s
team join blue @a[tag=companion]
tellraw @a[tag=!companion] [{"selector":"@s","color":"blue"},{"text":" joined team BLUE, with Mira and Brannock.","color":"blue"}]
