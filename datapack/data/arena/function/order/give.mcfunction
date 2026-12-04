# Macro: o (an order from the fixed list), label, color, say. Runs as the human who gave the order.
$tellraw @a[tag=companion] {"text":"[ZG] order o=$(o)"}
$title @s actionbar [{"text":"Squad order: ","color":"gray"},{"text":"$(label)","color":"$(color)","bold":true}]
$tellraw @a[tag=!companion] [{"text":"[Squad] ","color":"dark_aqua"},{"selector":"@s","color":"white"},{"text":": $(say)","color":"$(color)"}]
playsound minecraft:event.raid.horn master @s ~ ~ ~ 0.4 1.6
