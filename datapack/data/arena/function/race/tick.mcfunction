# Runs every tick while a race is on. #race: 1 countdown, 2 running.
# The finish line is the arch at x 5630. Only humans count. Companions run with their player.
execute if score #race arena matches 2 run scoreboard players add #race_t arena 1
execute if score #race arena matches 2 as @a[tag=!companion,tag=!finished,x=5630,y=190,z=4980,dx=30,dy=30,dz=40] run function arena:race/finish_one
# The race ends when every human in the stadium has finished, or after 90 seconds
execute if score #race arena matches 2 store result score #unfinished arena if entity @a[tag=!companion,tag=!finished,x=5540,y=190,z=4960,dx=120,dy=40,dz=80]
execute if score #race arena matches 2 if score #unfinished arena matches 0 run function arena:race/end
execute if score #race arena matches 2 if score #race_t arena matches 1800.. run function arena:race/end
