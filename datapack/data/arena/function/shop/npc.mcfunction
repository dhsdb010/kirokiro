# Macro: put an ARMORY shop at $(x) $(y) $(z) facing yaw $(r), in the current dimension. A weaponsmith villager that
# cannot move or be hurt, and an interaction box over it: a right-click opens the menu in chat.
$summon minecraft:villager $(x) $(y) $(z) {Tags:["arena_shop"],NoAI:1b,Invulnerable:1b,Silent:1b,PersistenceRequired:1b,Rotation:[$(r)f,0f],CustomName:{text:"ARMORY (right-click)",color:"gold",bold:true},CustomNameVisible:1b,VillagerData:{profession:"minecraft:weaponsmith",level:5,type:"minecraft:desert"},Offers:{Recipes:[]}}
$summon minecraft:interaction $(x) $(y) $(z) {Tags:["arena_shop"],width:1.4f,height:2.3f,response:1b}
$particle minecraft:happy_villager $(x) $(y) $(z) 0.5 1 0.5 0 20
