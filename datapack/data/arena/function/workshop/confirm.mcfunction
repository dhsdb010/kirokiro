# Runs as a human at the workshop (ENHANCE button, or /trigger enhance set 2). Needs a preview of the same weapon first.
function arena:workshop/read
execute if score @s af_tier matches -1 run return run tellraw @s {"text":"[Workshop] Hold a sword in your main hand.","color":"gray"}
execute if score @s af_tier matches 5.. run return run tellraw @s {"text":"[Workshop] This weapon is at the top tier (+5).","color":"gold"}
execute unless score @s af_pvt = @s af_tier run scoreboard players set @s af_pv 0
execute unless score @s af_pv matches 1 run return run tellraw @s {"text":"[Workshop] Press PREVIEW first to see the cost and the result.","color":"gray"}
execute if score @s af_scrap < @s af_cscrap run return run tellraw @s {"text":"[Workshop] Not enough Scrap. Kill arena zombies to collect it.","color":"red"}
execute if score @s af_mut < @s af_cmut run return run tellraw @s {"text":"[Workshop] Not enough Mutagen. Bosses drop it.","color":"red"}
# pay
execute store result storage arena:ws scrap int 1 run scoreboard players get @s af_cscrap
execute store result storage arena:ws mut int 1 run scoreboard players get @s af_cmut
execute store result storage arena:ws n int 1 run scoreboard players get @s af_next
function arena:workshop/pay with storage arena:ws
# apply the tier: one more damage modifier, the new tier in custom data, a line of lore and the glint
function arena:workshop/apply with storage arena:ws
scoreboard players set @s af_pv 0
function arena:workshop/read
tellraw @s [{"text":"[Workshop] ","color":"gold"},{"text":"Enhanced to +","color":"green"},{"score":{"name":"@s","objective":"af_tier"},"color":"green"},{"text":". Damage now ","color":"gray"},{"score":{"name":"@s","objective":"af_dmgi"},"color":"white"},{"text":".","color":"white"},{"score":{"name":"@s","objective":"af_dmgd"},"color":"white"}]
playsound minecraft:block.smithing_table.use master @s ~ ~ ~ 1 1
playsound minecraft:block.anvil.use master @s ~ ~ ~ 0.6 1.2
function arena:workshop/say with storage arena:ws
