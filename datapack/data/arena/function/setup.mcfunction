# Declare every objective here. A missing objective makes later lines fail silently.
# 모든 점수판을 여기서 선언 (Declare all scoreboards here)
scoreboard objectives add arena dummy
# Kills are counted by advancement arena:kill_arena_zombie (arena zombies only), not a scoreboard.
scoreboard objectives remove arena_zk
scoreboard objectives add arena_deaths deathCount
# Gold per player, the shop trigger (/trigger buy set 1..4), and the sidebar.
scoreboard objectives add arena_gold dummy
scoreboard objectives add buy trigger
# Companion help: /trigger rescue set 1, and a cooldown so it cannot be spammed.
scoreboard objectives add rescue trigger
scoreboard objectives add arena_cd dummy
# Squad orders for the AI companions: /trigger order (menu), /trigger order set 11..17, or the G key dialog
scoreboard objectives add order trigger
# AI camera for recording the demo: /trigger cam set 1 (Mira), 2 (Brannock), 3 (stop)
scoreboard objectives add cam trigger
scoreboard objectives add arena_hud dummy {"text":"ZOMBIES RUN","color":"red"}
scoreboard objectives setdisplay sidebar arena_hud
scoreboard objectives setdisplay list arena_gold
# One sidebar per team (players see their own team's): wave, zombies left in this wave, your kills, your coins.
# Entries are short names with display names; hud/update fills them. Players with no team see arena_hud.
scoreboard objectives add hud_red dummy {"text":"ZOMBIES RUN","color":"red","bold":true}
scoreboard objectives setdisplay sidebar.team.red hud_red
scoreboard players add wave hud_red 0
scoreboard players display name wave hud_red {"text":"Wave","color":"gold"}
scoreboard players add left hud_red 0
scoreboard players display name left hud_red {"text":"Zombies left","color":"red"}
scoreboard players add kills hud_red 0
scoreboard players display name kills hud_red {"text":"Your kills","color":"green"}
scoreboard players add coins hud_red 0
scoreboard players display name coins hud_red {"text":"Coins","color":"yellow"}
scoreboard objectives add hud_blue dummy {"text":"ZOMBIES RUN","color":"red","bold":true}
scoreboard objectives setdisplay sidebar.team.blue hud_blue
scoreboard players add wave hud_blue 0
scoreboard players display name wave hud_blue {"text":"Wave","color":"gold"}
scoreboard players add left hud_blue 0
scoreboard players display name left hud_blue {"text":"Zombies left","color":"red"}
scoreboard players add kills hud_blue 0
scoreboard players display name kills hud_blue {"text":"Your kills","color":"green"}
scoreboard players add coins hud_blue 0
scoreboard players display name coins hud_blue {"text":"Coins","color":"yellow"}
scoreboard objectives add hud_green dummy {"text":"ZOMBIES RUN","color":"red","bold":true}
scoreboard objectives setdisplay sidebar.team.green hud_green
scoreboard players add wave hud_green 0
scoreboard players display name wave hud_green {"text":"Wave","color":"gold"}
scoreboard players add left hud_green 0
scoreboard players display name left hud_green {"text":"Zombies left","color":"red"}
scoreboard players add kills hud_green 0
scoreboard players display name kills hud_green {"text":"Your kills","color":"green"}
scoreboard players add coins hud_green 0
scoreboard players display name coins hud_green {"text":"Coins","color":"yellow"}
scoreboard objectives add hud_yellow dummy {"text":"ZOMBIES RUN","color":"red","bold":true}
scoreboard objectives setdisplay sidebar.team.yellow hud_yellow
scoreboard players add wave hud_yellow 0
scoreboard players display name wave hud_yellow {"text":"Wave","color":"gold"}
scoreboard players add left hud_yellow 0
scoreboard players display name left hud_yellow {"text":"Zombies left","color":"red"}
scoreboard players add kills hud_yellow 0
scoreboard players display name kills hud_yellow {"text":"Your kills","color":"green"}
scoreboard players add coins hud_yellow 0
scoreboard players display name coins hud_yellow {"text":"Coins","color":"yellow"}

# #state: 0 = stopped, 1 = running      #wave: current wave      #delay: ticks before next wave
# #gtier: wave mob gear tier 0..7       #deaths: team deaths this round
# Lose: the whole team downed at once. Bosses and the last wave depend on the arena (boss10/plan).
# #boss_up: 1 once the final boss has spawned
scoreboard players set #two arena 2
scoreboard players set #six arena 6
scoreboard players set #sixty arena 60
scoreboard players set #nine arena 9
# Creepers, ghasts and the like never break the maps
gamerule mob_griefing false
execute unless score #state arena matches 0..1 run scoreboard players set #state arena 0
execute unless score #wave arena matches 0.. run scoreboard players set #wave arena 0
execute unless score #delay arena matches 0.. run scoreboard players set #delay arena 0
execute unless score #deaths arena matches 0.. run scoreboard players set #deaths arena 0
execute unless score #gtier arena matches 0.. run scoreboard players set #gtier arena 0
execute unless score #boss_up arena matches 0..1 run scoreboard players set #boss_up arena 0
# Lobby and match flow. #in_match: 0 lobby, 1 in the colosseum, 2 game over zone. #map: 1 = colosseum run.
scoreboard objectives add arena_kills dummy
# The journal (/trigger journal set 1) and the stadium race (#race: 0 off, 1 countdown, 2 running)
scoreboard objectives add journal trigger
scoreboard objectives add spectate trigger
scoreboard objectives add arena_heat dummy
# Score boards (waves survived, keys found) and the stadium chase (#chase: 0 off, 1 head start, 2 running, 3 finished)
scoreboard objectives add arena_waves dummy
scoreboard objectives add arena_keys dummy
scoreboard objectives add arena_keyc dummy
scoreboard objectives add arena_keyp dummy
scoreboard objectives add arena_keyd dummy
scoreboard objectives add chase_dmg minecraft.custom:minecraft.damage_taken
scoreboard players set #five arena 5
execute unless score #chase arena matches 0..3 run scoreboard players set #chase arena 0
execute unless score #chase_t arena matches 0.. run scoreboard players set #chase_t arena 0
# Boss rig (custom model + animation): state, clock, attack cooldown, stillness, hurt flash, position tracking
scoreboard objectives add rig_state dummy
scoreboard objectives add rig_t dummy
scoreboard objectives add rig_cd dummy
scoreboard objectives add rig_still dummy
scoreboard objectives add rig_hurt dummy
scoreboard objectives add rig_px dummy
scoreboard objectives add rig_pz dummy
scoreboard objectives add rig_x dummy
scoreboard objectives add rig_z dummy
scoreboard objectives add rig_dx dummy
scoreboard objectives add rig_dz dummy
execute unless score #maze arena matches 0..1 run scoreboard players set #maze arena 0
execute unless score #maze_t arena matches 0.. run scoreboard players set #maze_t arena 0
execute unless score #maze_place arena matches 0.. run scoreboard players set #maze_place arena 0
execute unless score #race arena matches 0..2 run scoreboard players set #race arena 0
execute unless score #race_t arena matches 0.. run scoreboard players set #race_t arena 0
execute unless score #race_place arena matches 0.. run scoreboard players set #race_place arena 0
scoreboard players set #twenty arena 20
execute unless score #in_match arena matches 0..2 run scoreboard players set #in_match arena 0
execute unless score #map arena matches 0..2 run scoreboard players set #map arena 0
# Arena picked in the game lobby (/trigger pick set 1..6). 1 = the colosseum. #map 2 = an imported arena
scoreboard objectives add pick trigger
execute unless score #arena_sel arena matches 1..6 run scoreboard players set #arena_sel arena 1
execute unless score #lobby_cd arena matches -1.. run scoreboard players set #lobby_cd arena -1
execute unless score #won arena matches 0..1 run scoreboard players set #won arena 0
execute unless score #gate arena matches 0.. run scoreboard players set #gate arena 0
team add red
team add blue
team add green
team add yellow
team modify red color red
team modify blue color blue
team modify green color green
team modify yellow color yellow
team modify red friendlyFire false
team modify blue friendlyFire false
team modify green friendlyFire false
team modify yellow friendlyFire false
# Enhancement workshop (lobby): /trigger enhance set 1 = preview, 2 = confirm. Tier, next tier, cost, damage x10,
# materials carried (Scrap, Mutagen), and the previewed tier (af_pv 1 + af_pvt) so ENHANCE never runs unseen.
scoreboard objectives add enhance trigger
scoreboard objectives add af_tier dummy
scoreboard objectives add af_next dummy
scoreboard objectives add af_cscrap dummy
scoreboard objectives add af_cmut dummy
scoreboard objectives add af_dmg dummy
scoreboard objectives add af_ndmg dummy
scoreboard objectives add af_dmgi dummy
scoreboard objectives add af_dmgd dummy
scoreboard objectives add af_ndmgi dummy
scoreboard objectives add af_ndmgd dummy
scoreboard objectives add af_scrap dummy
scoreboard objectives add af_mut dummy
scoreboard objectives add af_pv dummy
scoreboard objectives add af_pvt dummy
scoreboard players set #ten arena 10
# Echoes: the meta currency. Kept across runs (and in SpacetimeDB). /trigger loadout set 1..3 spends it in the lobby.
scoreboard objectives add af_echo dummy
scoreboard objectives add loadout trigger
# Lobby workshop buttons: pressed now / last tick (a button stays powered 1 s; act on the press only)
execute unless score #wsb1p arena matches 0..1 run scoreboard players set #wsb1p arena 0
execute unless score #wsb2p arena matches 0..1 run scoreboard players set #wsb2p arena 0
# Travel (/trigger go set 1..8) and a join counter: a human who joins starts in the main lobby
scoreboard objectives add go trigger
scoreboard objectives add af_left minecraft.custom:minecraft.leave_game
# Outside a run, deaths drop items as normal. match/begin turns keep_inventory on for the arena run.
execute unless score #in_match arena matches 1 run gamerule keep_inventory false
execute if score #in_match arena matches 1 run gamerule keep_inventory true
# Boss attack patterns (boss_ai): cooldown, pattern, timer, combo count, last pattern, orb id
scoreboard objectives add bs_cd dummy
scoreboard objectives add bs_pat dummy
scoreboard objectives add bs_t dummy
scoreboard objectives add bs_combo dummy
scoreboard objectives add bs_last dummy
scoreboard objectives add bs_id dummy
# the 10 arena bosses (boss10): kind, own clock, Ironclad armor timer
scoreboard objectives add bs_kind dummy
scoreboard objectives add bk_t dummy
scoreboard objectives add bk_arm dummy
# Guns (tools/build-guns.mjs): use statistic, cooldown, reload, a magazine and reserve per gun
function arena:gun/objectives
# Fails with "already exists" on a reload. That is fine.
bossbar add arena:boss {"text":"Rotgut the Gravedigger","color":"red"}
