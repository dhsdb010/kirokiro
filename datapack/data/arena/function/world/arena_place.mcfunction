# Called by match/begin when an imported arena was picked. Sends everyone (companions too) to its start spot,
# makes it their respawn point, and sets h: the highest y a zombie may land on (under the cave roof, on the ground).
execute if score #arena_sel arena matches 2 run data merge storage arena:arena {h:70,name:"the Shrine"}
execute if score #arena_sel arena matches 2 in arena:shrine run tp @a 34.5 56 51.5 0 0
execute if score #arena_sel arena matches 3 run data merge storage arena:arena {h:60,name:"the Versatile Arena"}
execute if score #arena_sel arena matches 3 in arena:versatile run tp @a 242.5 52 1348.5 0 0
execute if score #arena_sel arena matches 4 run data merge storage arena:arena {h:-30,name:"the Cave"}
execute if score #arena_sel arena matches 4 in arena:cave run tp @a 40.5 -37 0.5 0 0
execute if score #arena_sel arena matches 5 run data merge storage arena:arena {h:12,name:"the Winter Arena"}
execute if score #arena_sel arena matches 5 in arena:winter run tp @a 0.5 4 0.5 0 0
execute if score #arena_sel arena matches 6 run data merge storage arena:arena {h:12,name:"the PvP Arena"}
execute if score #arena_sel arena matches 6 in arena:pvp run tp @a 0.5 6 0.5 0 0
execute as @a at @s run spawnpoint @s ~ ~ ~
# an ARMORY shop 3 blocks from the start spot
execute if score #arena_sel arena matches 2 in arena:shrine run function arena:shop/npc {x:37.5,y:56,z:51.5,r:90}
execute if score #arena_sel arena matches 3 in arena:versatile run function arena:shop/npc {x:245.5,y:52,z:1348.5,r:90}
execute if score #arena_sel arena matches 4 in arena:cave run function arena:shop/npc {x:43.5,y:-37,z:0.5,r:90}
execute if score #arena_sel arena matches 5 in arena:winter run function arena:shop/npc {x:3.5,y:4,z:0.5,r:90}
execute if score #arena_sel arena matches 6 in arena:pvp run function arena:shop/npc {x:3.5,y:6,z:0.5,r:90}
