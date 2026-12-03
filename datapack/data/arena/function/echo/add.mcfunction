# Macro, runs as a human: earn $(a) Echoes (the meta currency) for $(why). Prints the new balance for the bridge,
# which keeps it in SpacetimeDB and restores it when the player joins again.
$scoreboard players add @s af_echo $(a)
$tellraw @s [{"text":"+$(a) Echoes ","color":"light_purple"},{"text":"($(why))  balance ","color":"gray"},{"score":{"name":"@s","objective":"af_echo"},"color":"light_purple"}]
function arena:echo/report
