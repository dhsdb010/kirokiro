# AI camera for recording: /trigger cam set 1 (see through Mira's eyes), 2 (Brannock), 3 (stop).
# Meant for a second "camera" account that is not on a team: spectators with no team and no `downed` tag are
# never counted as alive or downed, never woken by a wave, and the companions ignore spectators.
execute if score @s cam matches 1..2 run tag @s remove cam_mira
execute if score @s cam matches 1..2 run tag @s remove cam_brannock
execute if score @s cam matches 1..2 run team leave @s
execute if score @s cam matches 1 run tag @s add cam_mira
execute if score @s cam matches 2 run tag @s add cam_brannock
execute if score @s cam matches 1..2 run gamemode spectator @s
execute if score @s cam matches 1..2 run function arena:cam/follow
execute if score @s cam matches 1 run title @s actionbar {"text":"Camera: Mira's eyes  (/trigger cam set 3 to stop)","color":"aqua"}
execute if score @s cam matches 2 run title @s actionbar {"text":"Camera: Brannock's eyes  (/trigger cam set 3 to stop)","color":"aqua"}
execute if score @s cam matches 3 run function arena:cam/stop
scoreboard players set @s cam 0
scoreboard players enable @s cam
