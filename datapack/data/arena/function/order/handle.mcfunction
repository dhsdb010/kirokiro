# A human gave a squad order. /trigger order (value 1) opens the menu; 11..17 is an order for both companions.
# The companions learn it from one fixed [ZG] line sent only to them (order/give). They never read player chat.
execute if score @s order matches 1 run function arena:order/menu
execute if score @s order matches 11 run function arena:order/give {o:"attack",label:"ATTACK",color:"red",say:"Attack everything near me!"}
execute if score @s order matches 12 run function arena:order/give {o:"defend",label:"DEFEND ME",color:"aqua",say:"Guard me, stay close!"}
execute if score @s order matches 13 run function arena:order/give {o:"retreat",label:"RETREAT",color:"yellow",say:"Run! Fall back to me!"}
execute if score @s order matches 14 run function arena:order/give {o:"boss",label:"FOCUS BOSS",color:"dark_red",say:"Everyone on the boss!"}
execute if score @s order matches 15 run function arena:order/give {o:"hold",label:"HOLD POSITION",color:"gold",say:"Hold where you stand!"}
execute if score @s order matches 16 run function arena:order/give {o:"follow",label:"FOLLOW",color:"green",say:"Follow me, your call."}
execute if score @s order matches 17 run function arena:order/come
scoreboard players set @s order 0
scoreboard players enable @s order
