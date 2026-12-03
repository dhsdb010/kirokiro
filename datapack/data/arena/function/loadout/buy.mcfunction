# Macro, runs as a human: spend $(cost) Echoes on $(n) x $(item). The item is marked af_keep so loadout keeps it.
$execute unless score @s af_echo matches $(cost).. run return run tellraw @s [{"text":"[Loadout] $(label) costs $(cost) Echoes. You have ","color":"red"},{"score":{"name":"@s","objective":"af_echo"}},{"text":"."}]
$scoreboard players remove @s af_echo $(cost)
$give @s $(item)[minecraft:custom_data={af_keep:1b,af_gear:1b},minecraft:lore=[{text:"AFTERFALL loadout",color:"light_purple",italic:false}]] $(n)
$tellraw @s [{"text":"[Loadout] ","color":"light_purple"},{"text":"Bought $(label) for $(cost) Echoes. Left: ","color":"gray"},{"score":{"name":"@s","objective":"af_echo"},"color":"light_purple"}]
playsound minecraft:entity.experience_orb.pickup master @s ~ ~ ~ 1 1
function arena:echo/report
