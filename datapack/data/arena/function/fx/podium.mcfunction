# Fireworks over the winning platform (rank 1). Three bursts, a second apart. PODIUM_1 5395 203 5000
playsound minecraft:entity.firework_rocket.launch master @a 5395 203 5000 1 1
summon firework_rocket 5391.5 203 4998.5 {LifeTime:22,FireworksItem:{id:"minecraft:firework_rocket",count:1,components:{"minecraft:fireworks":{flight_duration:1,explosions:[{shape:"large_ball",colors:[I;16711680,16766720],fade_colors:[I;16777215],has_trail:true,has_twinkle:true}]}}}}
summon firework_rocket 5399.5 203 5002.5 {LifeTime:26,FireworksItem:{id:"minecraft:firework_rocket",count:1,components:{"minecraft:fireworks":{flight_duration:1,explosions:[{shape:"star",colors:[I;255,65535],fade_colors:[I;16777215],has_trail:true}]}}}}
summon firework_rocket 5395.5 203 5000.5 {LifeTime:30,FireworksItem:{id:"minecraft:firework_rocket",count:1,components:{"minecraft:fireworks":{flight_duration:2,explosions:[{shape:"burst",colors:[I;65280,16776960],fade_colors:[I;16777215],has_twinkle:true}]}}}}
schedule function arena:fx/podium_2 24t
