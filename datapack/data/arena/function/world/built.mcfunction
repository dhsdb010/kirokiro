# The imported builds are in place. The game panel goes on top of the main lobby.
execute in arena:hub run function arena:map/hub_pads
tellraw @a {"text":"[World] Lobby, AFK zone and shrine are built.","color":"green"}
