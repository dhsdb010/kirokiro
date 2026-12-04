# Macro: a new phase $(n)
$tag @s add bh_$(n)
$title @a title {"text":"$(t)","color":"dark_purple","bold":true}
playsound minecraft:entity.wither.spawn hostile @a ~ ~ ~ 1.5 0.7
execute if entity @s[tag=bh_3] run effect give @s minecraft:speed infinite 1 true
execute if entity @s[tag=bh_3] run effect give @s minecraft:strength infinite 1 true
