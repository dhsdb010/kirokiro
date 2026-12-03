# Runs as a human: print the Echo balance as an event line ([ZG] echo p=<name> a=<balance>).
execute unless score @s af_echo matches 0.. run scoreboard players set @s af_echo 0
execute store result storage arena:echo b int 1 run scoreboard players get @s af_echo
function arena:echo/say with storage arena:echo
