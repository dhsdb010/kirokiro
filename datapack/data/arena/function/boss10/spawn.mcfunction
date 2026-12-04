# Called by wave/next on a boss wave: #bk is the boss kind (1..10), #fin 1 if it is the run's last boss.
# Bosses stand in the middle of the colosseum, or near a random human elsewhere (on the ground under h).
execute if score #map arena matches 1 in minecraft:overworld positioned 5200.5 200 5000.5 run function arena:boss10/summon
execute unless score #map arena matches 1 as @r[tag=!companion,gamemode=!spectator] at @s run function arena:boss10/summon_near
function arena:boss10/after
execute if score #bk arena matches 1 run bossbar set arena:boss name {text:"Rotgut the Gravedigger",color:"red"}
execute if score #bk arena matches 1 run title @a title {text:"Rotgut the Gravedigger",color:"red",bold:true}
execute if score #bk arena matches 2 run bossbar set arena:boss name {text:"The Pale Matron",color:"light_purple"}
execute if score #bk arena matches 2 run title @a title {text:"The Pale Matron",color:"light_purple",bold:true}
execute if score #bk arena matches 3 run bossbar set arena:boss name {text:"Sandcaller",color:"gold"}
execute if score #bk arena matches 3 run title @a title {text:"Sandcaller",color:"gold",bold:true}
execute if score #bk arena matches 4 run bossbar set arena:boss name {text:"Tidebreaker",color:"aqua"}
execute if score #bk arena matches 4 run title @a title {text:"Tidebreaker",color:"aqua",bold:true}
execute if score #bk arena matches 5 run bossbar set arena:boss name {text:"Ironclad",color:"white"}
execute if score #bk arena matches 5 run title @a title {text:"Ironclad",color:"white",bold:true}
execute if score #bk arena matches 6 run bossbar set arena:boss name {text:"Ember Choir",color:"red"}
execute if score #bk arena matches 6 run title @a title {text:"Ember Choir",color:"red",bold:true}
execute if score #bk arena matches 7 run bossbar set arena:boss name {text:"The Breeze Tyrant",color:"aqua"}
execute if score #bk arena matches 7 run title @a title {text:"The Breeze Tyrant",color:"aqua",bold:true}
execute if score #bk arena matches 8 run bossbar set arena:boss name {text:"The Brute King",color:"dark_red"}
execute if score #bk arena matches 8 run title @a title {text:"The Brute King",color:"dark_red",bold:true}
execute if score #bk arena matches 9 run bossbar set arena:boss name {text:"The Hollow Knight",color:"dark_gray"}
execute if score #bk arena matches 9 run title @a title {text:"The Hollow Knight",color:"dark_gray",bold:true}
execute if score #bk arena matches 10 run bossbar set arena:boss name {text:"The Heart of the Breach",color:"dark_purple"}
execute if score #bk arena matches 10 run title @a title {text:"The Heart of the Breach",color:"dark_purple",bold:true}
execute if score #fin arena matches 1 run title @a subtitle {"text":"the last boss of this arena","color":"gray"}
execute if score #fin arena matches 0 run title @a subtitle {"text":"boss wave","color":"gray"}
playsound minecraft:entity.wither.spawn master @a ~ ~ ~ 0.8 1.2
