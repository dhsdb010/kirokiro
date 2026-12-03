# Macro, runs as a human: $(n) Mutagen, the rare workshop material. Bosses drop it. Kept between runs.
$give @s minecraft:slime_ball[minecraft:custom_data={af_mat:"mutagen",af_keep:1b},minecraft:item_name={text:"Mutagen",color:"green"},minecraft:lore=[{text:"Workshop material, from a boss",color:"dark_gray",italic:false}],minecraft:enchantment_glint_override=true] $(n)
$tellraw @s {"text":"+$(n) Mutagen (boss kill)","color":"green"}
