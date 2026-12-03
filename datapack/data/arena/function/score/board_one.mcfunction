# Runs as one player. Builds the board text from this player's own scores, then places it on the next pedestal.
# The text is resolved by the set_name item modifier (entity "this" = this player), then copied to the display.
execute if score #slot arena matches 9.. run return 0
scoreboard players add @s arena_kills 0
scoreboard players add @s arena_waves 0
scoreboard players add @s arena_keys 0
scoreboard players add @s arena_gold 0
item replace block 5400 195 5000 container.0 with minecraft:paper
item modify block 5400 195 5000 container.0 {function:"minecraft:set_name",entity:"this",target:"custom_name",name:[{selector:"@s",color:"gold",bold:true},{text:"\nKills  ",color:"gray",bold:false},{score:{name:"@s",objective:"arena_kills"},color:"white",bold:false},{text:"\nWaves survived  ",color:"gray",bold:false},{score:{name:"@s",objective:"arena_waves"},color:"white",bold:false},{text:"\nKeys found  ",color:"gray",bold:false},{score:{name:"@s",objective:"arena_keys"},color:"white",bold:false},{text:"\nGold  ",color:"gray",bold:false},{score:{name:"@s",objective:"arena_gold"},color:"white",bold:false}]}
scoreboard players operation #bx arena = #slot arena
scoreboard players operation #bx arena *= #five arena
scoreboard players add #bx arena 5380
execute store result storage arena:board x int 1 run scoreboard players get #bx arena
function arena:score/board_place with storage arena:board
scoreboard players add #slot arena 1
