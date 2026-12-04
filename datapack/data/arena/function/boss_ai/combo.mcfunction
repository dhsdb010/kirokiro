# Runs as a boss: the next pattern of a combo starts at once.
title @a[distance=..30] actionbar {"text":"COMBO!","color":"gold","bold":true}
playsound minecraft:entity.ravager.roar hostile @a ~ ~ ~ 1.5 1.3
function arena:boss_ai/pick
