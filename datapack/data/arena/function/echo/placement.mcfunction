# Called by match/finish once the teams are ranked: Echoes by team place. 1st 6, 2nd 4, 3rd 2, 4th 1.
execute as @a[tag=!companion,team=red] if score #rk_red arena matches 1 run function arena:echo/add {a:6,why:"1st place"}
execute as @a[tag=!companion,team=red] if score #rk_red arena matches 2 run function arena:echo/add {a:4,why:"2nd place"}
execute as @a[tag=!companion,team=red] if score #rk_red arena matches 3 run function arena:echo/add {a:2,why:"3rd place"}
execute as @a[tag=!companion,team=red] if score #rk_red arena matches 4 run function arena:echo/add {a:1,why:"4th place"}
execute as @a[tag=!companion,team=blue] if score #rk_blue arena matches 1 run function arena:echo/add {a:6,why:"1st place"}
execute as @a[tag=!companion,team=blue] if score #rk_blue arena matches 2 run function arena:echo/add {a:4,why:"2nd place"}
execute as @a[tag=!companion,team=blue] if score #rk_blue arena matches 3 run function arena:echo/add {a:2,why:"3rd place"}
execute as @a[tag=!companion,team=blue] if score #rk_blue arena matches 4 run function arena:echo/add {a:1,why:"4th place"}
execute as @a[tag=!companion,team=green] if score #rk_green arena matches 1 run function arena:echo/add {a:6,why:"1st place"}
execute as @a[tag=!companion,team=green] if score #rk_green arena matches 2 run function arena:echo/add {a:4,why:"2nd place"}
execute as @a[tag=!companion,team=green] if score #rk_green arena matches 3 run function arena:echo/add {a:2,why:"3rd place"}
execute as @a[tag=!companion,team=green] if score #rk_green arena matches 4 run function arena:echo/add {a:1,why:"4th place"}
execute as @a[tag=!companion,team=yellow] if score #rk_yellow arena matches 1 run function arena:echo/add {a:6,why:"1st place"}
execute as @a[tag=!companion,team=yellow] if score #rk_yellow arena matches 2 run function arena:echo/add {a:4,why:"2nd place"}
execute as @a[tag=!companion,team=yellow] if score #rk_yellow arena matches 3 run function arena:echo/add {a:2,why:"3rd place"}
execute as @a[tag=!companion,team=yellow] if score #rk_yellow arena matches 4 run function arena:echo/add {a:1,why:"4th place"}
