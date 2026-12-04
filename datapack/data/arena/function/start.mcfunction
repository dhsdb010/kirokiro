# Run: /function arena:start
function arena:stop
scoreboard players set #wave arena 0
# the first wave waits for the arrival title (5 s), then counts down 3, 2, 1
scoreboard players set #delay arena 160
scoreboard players set #deaths arena 0
scoreboard players set #gtier arena 0
tag @a remove downed
scoreboard players set #boss_up arena 0
scoreboard players set @a arena_gold 100
scoreboard players set @a arena_kills 0
scoreboard players set @a arena_waves 0
scoreboard players set @a arena_keys 0
scoreboard players set #won arena 0
function arena:story/arrival
# Every player, human or AI co-player, starts with the same kit.
execute as @a run function arena:player/loadout
scoreboard players set #state arena 1
say [ZG] round state=start
