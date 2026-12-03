# Runs every tick while #chase is 1 (head start) or 2 (running). 3 = finished, waiting for chase/end.
# The hounds hunt the nearest player. The companions run behind the carrier, so they can take hits for the relic.
execute if score #chase arena matches 2 run scoreboard players add #chase_t arena 1
execute if score #chase arena matches 2 run title @a actionbar [{"text":"Relic chase  ","color":"light_purple"},{"score":{"name":"#chase_t","objective":"arena"},"color":"white"},{"text":" / 1200 ticks","color":"gray"}]
# catch: the carrier took damage from anyone (friendly fire is off inside a team), or lost the relic
execute if score #chase arena matches 2 as @a[tag=chase_carrier,scores={chase_dmg=1..}] at @s run return run function arena:chase/caught
execute if score #chase arena matches 2 as @a[tag=chase_carrier] unless items entity @s container.* minecraft:heart_of_the_sea[minecraft:custom_data~{relic:1b}] at @s run return run function arena:chase/caught
# escape: the carrier crosses the finish arch at x 5630
execute if score #chase arena matches 2 as @a[tag=chase_carrier,x=5630,y=190,z=4980,dx=30,dy=30,dz=40] at @s run return run function arena:chase/escaped
# time up after 60 seconds
execute if score #chase arena matches 2 if score #chase_t arena matches 1200.. as @a[tag=chase_carrier] at @s run function arena:chase/caught
