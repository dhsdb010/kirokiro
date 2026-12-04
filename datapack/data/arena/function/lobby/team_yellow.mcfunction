# Runs as a human who stepped on the yellow carpet. Mira and Brannock join the same team right away.
# (With more than one human, they go with whoever picked a team last; match/begin settles it again at the start.)
team join yellow @s
team join yellow @a[tag=companion]
tellraw @a[tag=!companion] [{"selector":"@s","color":"yellow"},{"text":" joined team YELLOW, with Mira and Brannock.","color":"yellow"}]
