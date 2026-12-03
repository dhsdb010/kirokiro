# Runs as each human when the run is won: the reward file, Document 01.
give @s minecraft:written_book[written_book_content={title:"Document 01",author:"Aegis Lab",pages:["AEGIS LAB, FIELD NOTE 01\n\nThe burn was not the war.\nThe war was cover.\n\nSomething above us is thinning the air on purpose. The crews call it THE RESET.","If you read this, you are standing in the dunes.\n\nThere is a bunker under the sand. Radiation cannot reach it.\n\nFind it. Then find the rest of us.\n\n(Document 1 of the journal. Part 1 of 5.)"]}]
execute unless entity @s[tag=doc01] run function arena:echo/add {a:8,why:"Document 01, first read"}
tag @s add doc01
tellraw @s {"text":"[Log] Document 01 recovered. Read the book, or use /trigger journal set 1.","color":"yellow"}
