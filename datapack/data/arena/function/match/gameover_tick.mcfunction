# Runs every tick while #in_match is 2 (game over zone). RETURN_BUTTON 5400 202 5018.
execute if block 5400 202 5018 minecraft:polished_blackstone_button[powered=true] run function arena:match/reset
