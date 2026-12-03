# Master loop. Event lines (say [ZG] ...) are what the bridge reads from latest.log.
# Kills and deaths are logged even when no round runs, so the page can show them.

# 현재 웨이브와 골드를 매크로 저장소에 기록 (publish wave and gold-per-kill for macros)
execute store result storage arena:tmp w int 1 run scoreboard players get #wave arena
scoreboard players operation #gold arena = #wave arena
scoreboard players operation #gold arena *= #two arena
scoreboard players add #gold arena 10
execute store result storage arena:tmp g int 1 run scoreboard players get #gold arena

# 킬 이벤트 (kill events) come from advancement arena:kill_arena_zombie -> arena:event/on_kill,
# one per arena zombie kill. The storage values above must be fresh, so they are set every tick.

# 사망 이벤트 (death events): one line per death, and the team death count goes up
execute as @a[scores={arena_deaths=1..}] run function arena:event/death

# AI companions: mark them by name, answer rescue requests, and bring them through portals.
# (A name is only usable by a whitelisted account, so a stranger cannot pose as a companion.)
tag @a[name=Mira,tag=!companion] add companion
tag @a[name=Brannock,tag=!companion] add companion
scoreboard players enable @a rescue
scoreboard players set @a[tag=!companion,scores={rescue=1..}] rescue 0
scoreboard players remove @a[scores={arena_cd=1..}] arena_cd 1
execute as @a[tag=companion,scores={rescue=1..}] run function arena:companion/rescue
execute as @a[tag=companion] at @s unless entity @a[tag=!companion,distance=..300] if entity @a[tag=!companion,gamemode=!spectator] run function arena:companion/rescue

# Lobby loop (teams, ready-up, countdown) and the game over loop (return button)
execute if score #in_match arena matches 0 run function arena:lobby/tick
execute if score #in_match arena matches 2 run function arena:match/gameover_tick

# The giant maze, the desert heat, the race in the stadium, and the journal trigger
execute if score #maze arena matches 1 run function arena:maze/tick
execute if score #state arena matches 1 run function arena:heat/tick
execute if score #race arena matches 1.. run function arena:race/tick
scoreboard players enable @a spectate
execute as @a[tag=!companion,scores={spectate=1..}] run function arena:spectate/go
scoreboard players enable @a journal
execute as @a[scores={journal=1..}] run function arena:story/journal

# Shop: everyone may use the buy trigger. Humans and AI co-players share it.
scoreboard players enable @a buy
execute as @a[scores={buy=1..}] run function arena:shop/handle

# Wave logic runs only while a round is active
execute if score #state arena matches 1 run function arena:wave/tick
execute if score #state arena matches 1 run function arena:hud/update
