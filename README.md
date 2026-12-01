# Frankenstein's Arena

Kiroween 2026, category Frankenstein.

A Minecraft zombie round, streamed live to a web page. An AI Director and spectator votes send commands back into the game.

Minecraft datapack -> log -> bridge -> web page (SSE); Director/votes -> bridge -> RCON -> Minecraft

See `plan.md` for status and the run steps. Specs: `.kiro/specs/arena/`. Steering: `.kiro/steering/`. Hook: `.kiro/hooks/`.

```
npm test        # 10 unit tests, Node 22.6+ (runs .ts directly)
npm run replay  # page with a recorded round: http://127.0.0.1:8787/?replay=1
npm start       # live: needs MC_LOG and RCON_PASSWORD
```

Layout: `datapack/` (Minecraft), `bridge/` (Node), `web/` (page), `replay/` (sample log).
