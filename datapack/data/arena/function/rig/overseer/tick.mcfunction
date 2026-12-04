# Generated. Runs every tick as the core zombie, at it.
# follow: the parts stand where the core stands and face where it faces
execute rotated ~ 0 run tp @e[type=minecraft:item_display,tag=rig_of_overseer] ~ ~ ~ ~ 0
tp @e[type=minecraft:text_display,tag=rig_name_overseer] ~ ~ ~
execute store result bossbar arena:rig_overseer value run data get entity @s Health
# a growl now and then (about every 4 seconds)
execute if predicate {condition:"minecraft:random_chance",chance:0.012} run playsound minecraft:entity.elder_guardian.ambient hostile @a ~ ~ ~ 2 0.6
# hurt flash: a red glow for 6 ticks
execute if data entity @s {HurtTime:10s} run function arena:rig/overseer/hurt_on
execute if score @s rig_hurt matches 1 as @e[type=minecraft:item_display,tag=rig_of_overseer] run data merge entity @s {Glowing:0b}
scoreboard players remove @s[scores={rig_hurt=1..}] rig_hurt 1
# walking or standing: compare the position with the last tick (1/20 block units)
execute store result score @s rig_x run data get entity @s Pos[0] 20
execute store result score @s rig_z run data get entity @s Pos[2] 20
scoreboard players operation @s rig_dx = @s rig_x
scoreboard players operation @s rig_dx -= @s rig_px
scoreboard players operation @s rig_dz = @s rig_z
scoreboard players operation @s rig_dz -= @s rig_pz
scoreboard players operation @s rig_dx *= @s rig_dx
scoreboard players operation @s rig_dz *= @s rig_dz
scoreboard players operation @s rig_dx += @s rig_dz
scoreboard players operation @s rig_px = @s rig_x
scoreboard players operation @s rig_pz = @s rig_z
execute if score @s rig_dx matches 2.. run scoreboard players set @s rig_still 0
execute if score @s rig_dx matches ..1 run scoreboard players add @s rig_still 1
execute if score @s rig_state matches 0 if score @s rig_still matches 0 run function arena:rig/overseer/to_walk
execute if score @s rig_state matches 1 if score @s rig_still matches 8.. run function arena:rig/overseer/to_idle
# attack: a player within reach, when the swing is ready
execute if score @s rig_state matches 0..1 if score @s rig_cd matches ..0 if entity @a[gamemode=!spectator,distance=..6] run function arena:rig/overseer/to_attack
scoreboard players remove @s[scores={rig_cd=1..}] rig_cd 1
function arena:rig/overseer/play
scoreboard players add @s rig_t 1
execute if score @s rig_state matches 0 if score @s rig_t matches 40.. run scoreboard players set @s rig_t 0
execute if score @s rig_state matches 1 if score @s rig_t matches 24.. run scoreboard players set @s rig_t 0
execute if score @s rig_state matches 2 if score @s rig_t matches 22.. run function arena:rig/overseer/to_idle
execute if score @s rig_state matches 3 if score @s rig_t matches 40.. run function arena:rig/overseer/to_idle
