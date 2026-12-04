# COME TO ME: the companions are moved to the human's side, then go back to following. Same 4 s cooldown as rescue.
function arena:order/give {o:"come",label:"COME TO ME",color:"light_purple",say:"To me, now!"}
execute as @a[tag=companion,gamemode=!spectator] run scoreboard players set @s arena_cd 0
# at @s: companion/rescue picks the nearest human (@p) from here, so the companions come to the one who called
execute at @s as @a[tag=companion,gamemode=!spectator] run function arena:companion/rescue
