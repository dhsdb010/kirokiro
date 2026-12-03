# Runs as a human whose enhance trigger is set: 1 = PREVIEW, 2 = ENHANCE. The workshop is in the lobby only.
execute unless score #in_match arena matches 0 run tellraw @s {"text":"[Workshop] The workshop is in the lobby.","color":"gray"}
execute if score #in_match arena matches 0 if score @s enhance matches 1 run function arena:workshop/preview
execute if score #in_match arena matches 0 if score @s enhance matches 2 run function arena:workshop/confirm
scoreboard players set @s enhance 0
