# Demo video script (2:55)

Rules: under 3 minutes, public on YouTube, the game running for real, no copyrighted music, no Minecraft logo on
the title card. Plain gameplay footage is fine.

## Set up (10 min)

1. Tunnel with the dashboard port too:
   `ssh -i <key> -L 25570:127.0.0.1:25570 -L 8787:127.0.0.1:8787 ubuntu@147.224.35.211`
2. **Window A (you):** join `localhost:25570` as `dhsdb010`. Accept the resource pack.
3. **Window B (camera, optional):** a second client with the offline name `Camera`. Type `/trigger cam set 1`
   (Mira's eyes). Press F1. Short view distance.
4. **Browser:** http://127.0.0.1:8787 (the dashboard).
5. Record A, B and the browser (OBS, or Cmd+Shift+5 per window). Cut them together after.

Shortcuts while recording (you are op):
- The Colosseum (arena 1, the default) is 7 waves: Rotgut on wave 7, then the podium. A full run fits the video.
- Skip to the boss: `/scoreboard players set #wave arena 6`, then `/kill @e[tag=arena_mob]`. Wave 7 is Rotgut.
- See the glow: `/scoreboard players set #wtime arena 2390` during a wave (normally after 2 minutes).
- Coins for the ARMORY: `/scoreboard players add @s arena_gold 1000`.
- A flying boss: pick arena 5 in the hub (`/trigger pick set 5`) and skip to wave 20 or 60.

## Shots

| Time | Show | Say |
|---|---|---|
| 0:00 | Title card: "AFTERFALL". Then the hub from above | "Server owners want AI players, but one chat message can trick an AI into taking over a server. AFTERFALL gives you AI teammates you can command but cannot trick." |
| 0:12 | Walk the main lobby. Step on a team carpet: Mira and Brannock join your team | "Mira and Brannock are AI players. They join the server like you do, with no admin powers." |
| 0:25 | Press START. Arena loads. 3, 2, 1. A wave spawns. Point at the sidebar | "Waves grow from 10 to 128 mobs, with gear that tiers up as you go." |
| 0:40 | Press **G**. Pick **ATTACK**. They charge. Their reply shows in chat | "Press G to command your squad: attack, defend, retreat, focus the boss, hold, come to me." |
| 0:55 | Pick **RETREAT**. They run behind you | "The order is one fixed line from the game. They never read chat, so nobody can talk them into anything." |
| 1:05 | Cut to window B: Mira's eyes in the fight | "This is Mira's view. She follows your trail and fights what you fight." |
| 1:20 | Open the ARMORY. Buy the Rifle. Shoot: hits flash and push back | "Kills pay coins. Spend them on guns and gear in the ARMORY." |
| 1:35 | Wave 10 boss. Name plate, health bar, slam, shockwave | "Ten bosses with their own 3D models, built from display entities. No mods." |
| 1:50 | A flying boss circling (Ember Choir or the Lich Lord) | "Some fly and swoop. Five have two looks, picked at random." |
| 2:05 | Browser: dashboard. Kills tick up, the AI COMPANIONS card shows "order" | "Every event streams through SpacetimeDB to this page, live." |
| 2:20 | Director card, then `bridge/src/commands.ts` | "An AI Director picks from four fixed commands. Model output never becomes a command." |
| 2:35 | `.kiro/` in the repo: specs, steering, hook. Then test output | "Built with Kiro: spec first, steering for the safety rules, three hooks. Property tests throw thousands of attacks at the AI. Every answer stays on the list." |
| 2:50 | End card: github.com/dhsdb010/kirokiro | "AFTERFALL. Play it with your squad." |

## Check before you upload
- Under 3:00. Public on YouTube.
- No music you do not own. YouTube Audio Library music is fine.
- Paste the link into `DEVPOST.md` (Links) and the Devpost form.
