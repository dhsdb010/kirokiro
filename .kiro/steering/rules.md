# Steering

- Language: TypeScript for bridge, web, director. Datapack in `.mcfunction`.
- Datapack: namespace `arena`. Data dirs are singular (`function/`, `tags/`). `pack_format` 107.
- Every game event is one ASCII line starting `[ZG] `.
- Never send model output to RCON. Only fixed templates in `bridge/src/commands.ts`.
- Secrets come from env vars. Never commit them.
- Every new parser or command rule gets a unit test.
- Keep it small: one board, four commands, no extra features.
