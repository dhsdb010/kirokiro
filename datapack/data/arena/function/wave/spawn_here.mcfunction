# At a spawn spot: summon the picked mob (#pool 0 core, 1 extra; #r its number).
execute if score #pool arena matches 0 run function arena:wave/mob_core
execute if score #pool arena matches 1 run function arena:wave/mob_extra
