# Runs as a player who used /trigger journal set 1. The journal lists the documents found so far.
scoreboard players set @s journal 0
scoreboard players enable @s journal
tellraw @s {"text":"===== JOURNAL =====","color":"gold"}
tellraw @s {"text":"Part 1 of 5: Desert (you are here)","color":"gray"}
execute if entity @s[tag=doc01] run tellraw @s {"text":"Document 01: The burn was not the war. Something is thinning the air on purpose: the reset. There is a bunker under the dunes.","color":"yellow"}
execute unless entity @s[tag=doc01] run tellraw @s {"text":"Document 01: not found yet. Win a run to recover it.","color":"dark_gray"}
tellraw @s {"text":"Documents 02 to 05: later parts.","color":"dark_gray"}
