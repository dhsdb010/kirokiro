# The race is over. Everyone, companions included, goes back to the lobby and the gates close.
scoreboard players set #race arena 0
tag @a remove finished
function arena:map/gates_close
tellraw @a {"text":"Race over. Back to the lobby.","color":"aqua"}
function arena:lobby/enter
