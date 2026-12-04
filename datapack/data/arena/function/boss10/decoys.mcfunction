playsound minecraft:entity.illusioner.mirror_move hostile @a ~ ~ ~ 2 1
summon minecraft:illusioner ~3 ~ ~ {Tags:["arena_mob","arena_new","bs_decoy"],PersistenceRequired:1b,Health:1f,CustomName:{text:"The Pale Matron",color:"light_purple"},attributes:[{id:"minecraft:max_health",base:1}]}
summon minecraft:illusioner ~-3 ~ ~ {Tags:["arena_mob","arena_new","bs_decoy"],PersistenceRequired:1b,Health:1f,CustomName:{text:"The Pale Matron",color:"light_purple"},attributes:[{id:"minecraft:max_health",base:1}]}
summon minecraft:illusioner ~ ~ ~3 {Tags:["arena_mob","arena_new","bs_decoy"],PersistenceRequired:1b,Health:1f,CustomName:{text:"The Pale Matron",color:"light_purple"},attributes:[{id:"minecraft:max_health",base:1}]}
tag @e[tag=arena_new] remove arena_new
