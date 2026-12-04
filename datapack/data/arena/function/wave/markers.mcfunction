# Called by match/begin: the colosseum spawn spots. 4 monster pens and 12 spots around the arena floor
# (an oval 28 x 18 inside the curb, away from the team corners). Other places spawn near the players.
kill @e[type=minecraft:marker,tag=wave_pt]
execute unless score #map arena matches 1 run return 0
execute in minecraft:overworld run summon minecraft:marker 5200.5 200 4960.5 {Tags:["wave_pt"]}
execute in minecraft:overworld run summon minecraft:marker 5250.5 200 5000.5 {Tags:["wave_pt"]}
execute in minecraft:overworld run summon minecraft:marker 5200.5 200 5040.5 {Tags:["wave_pt"]}
execute in minecraft:overworld run summon minecraft:marker 5150.5 200 5000.5 {Tags:["wave_pt"]}
execute in minecraft:overworld run summon minecraft:marker 5228.5 200 5000.5 {Tags:["wave_pt"]}
execute in minecraft:overworld run summon minecraft:marker 5224.7 200 5009.5 {Tags:["wave_pt"]}
execute in minecraft:overworld run summon minecraft:marker 5214.5 200 5016.1 {Tags:["wave_pt"]}
execute in minecraft:overworld run summon minecraft:marker 5200.5 200 5018.5 {Tags:["wave_pt"]}
execute in minecraft:overworld run summon minecraft:marker 5186.5 200 5016.1 {Tags:["wave_pt"]}
execute in minecraft:overworld run summon minecraft:marker 5176.3 200 5009.5 {Tags:["wave_pt"]}
execute in minecraft:overworld run summon minecraft:marker 5172.5 200 5000.5 {Tags:["wave_pt"]}
execute in minecraft:overworld run summon minecraft:marker 5176.3 200 4991.5 {Tags:["wave_pt"]}
execute in minecraft:overworld run summon minecraft:marker 5186.5 200 4984.9 {Tags:["wave_pt"]}
execute in minecraft:overworld run summon minecraft:marker 5200.5 200 4982.5 {Tags:["wave_pt"]}
execute in minecraft:overworld run summon minecraft:marker 5214.5 200 4984.9 {Tags:["wave_pt"]}
execute in minecraft:overworld run summon minecraft:marker 5224.7 200 4991.5 {Tags:["wave_pt"]}
