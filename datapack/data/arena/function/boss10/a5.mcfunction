# Ironclad: stays angry; at 66 % and 33 % health it armors up for 6 s (immune, bar turns white, anvil sound).
scoreboard players operation #m arena = #c arena
scoreboard players set #p arena 100
scoreboard players operation #m arena %= #p arena
execute if score #m arena matches 0 run damage @s 0.1 minecraft:player_attack by @p[tag=!companion,gamemode=!spectator]
execute store result score #hp arena run data get entity @s Health
execute if score #hp arena matches ..198 unless entity @s[tag=ic_66] run function arena:boss10/armor_up
execute if score #hp arena matches ..99 unless entity @s[tag=ic_33] run function arena:boss10/armor_up
execute if score @s bk_arm matches 1.. run scoreboard players remove @s bk_arm 1
execute if score @s bk_arm matches 1 run bossbar set arena:boss color red
execute if score @s bk_arm matches 1.. run particle minecraft:wax_on ~ ~1.5 ~ 0.8 1 0.8 0 3
