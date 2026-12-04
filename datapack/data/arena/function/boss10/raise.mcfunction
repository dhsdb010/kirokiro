# three zombies climb out of the ground around the boss
playsound minecraft:entity.zombie.break_wooden_door hostile @a ~ ~ ~ 1.2 0.6
summon minecraft:zombie ~2 ~ ~ {Tags:["arena_mob","arena_new"],PersistenceRequired:1b}
summon minecraft:zombie ~-2 ~ ~ {Tags:["arena_mob","arena_new"],PersistenceRequired:1b}
summon minecraft:zombie ~ ~ ~2 {Tags:["arena_mob","arena_new"],PersistenceRequired:1b}
execute as @e[tag=arena_new] at @s run function arena:wave/dress
tag @e[tag=arena_new] remove arena_new
