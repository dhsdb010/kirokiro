# Macro: $(x) is the pedestal x. The board faces north, toward the podium.
$summon minecraft:text_display $(x).5 202.3 5011.5 {Tags:["score_board","score_new"],billboard:"fixed",Rotation:[180f,0f],background:-1073741824,line_width:140,alignment:"center",transformation:{left_rotation:[0f,0f,0f,1f],right_rotation:[0f,0f,0f,1f],translation:[0f,0f,0f],scale:[0.8f,0.8f,0.8f]}}
data modify entity @e[type=minecraft:text_display,tag=score_new,limit=1] text set from block 5400 195 5000 Items[0].components."minecraft:custom_name"
tag @e[type=minecraft:text_display,tag=score_new] remove score_new
