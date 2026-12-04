# Generated list: runs at a spawn spot, summons core mob number #r (1..10). Every one is an arena mob.
execute if score #r arena matches 1 run summon minecraft:zombie ~ ~ ~ {Tags:["arena_mob","arena_new"],PersistenceRequired:1b}
execute if score #r arena matches 2 run summon minecraft:zombie ~ ~ ~ {IsBaby:1b,Tags:["arena_mob","arena_new"],PersistenceRequired:1b}
execute if score #r arena matches 3 run summon minecraft:zombie_villager ~ ~ ~ {Tags:["arena_mob","arena_new"],PersistenceRequired:1b}
execute if score #r arena matches 4 run summon minecraft:husk ~ ~ ~ {Tags:["arena_mob","arena_new"],PersistenceRequired:1b}
execute if score #r arena matches 5 run summon minecraft:skeleton ~ ~ ~ {Tags:["arena_mob","arena_new"],PersistenceRequired:1b}
execute if score #r arena matches 6 run summon minecraft:stray ~ ~ ~ {Tags:["arena_mob","arena_new"],PersistenceRequired:1b}
execute if score #r arena matches 7 run summon minecraft:bogged ~ ~ ~ {Tags:["arena_mob","arena_new"],PersistenceRequired:1b}
execute if score #r arena matches 8 run summon minecraft:parched ~ ~ ~ {Tags:["arena_mob","arena_new"],PersistenceRequired:1b}
execute if score #r arena matches 9 run summon minecraft:zombified_piglin ~ ~ ~ {Tags:["arena_mob","arena_new"],PersistenceRequired:1b}
execute if score #r arena matches 10 run summon minecraft:zombified_piglin ~ ~ ~ {IsBaby:1b,Tags:["arena_mob","arena_new"],PersistenceRequired:1b}
