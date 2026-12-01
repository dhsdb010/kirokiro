// The Director picks ONE command name. Anything unexpected falls back to random (R5).
import { COMMAND_NAMES, isCommandName, sanitizeTaunt, type CommandName } from './commands.ts';
import type { State } from './state.ts';

export type Pick = { name: CommandName; arg: string };

export function randomPick(rand = Math.random): Pick {
  const name = COMMAND_NAMES[Math.floor(rand() * COMMAND_NAMES.length)];
  return { name, arg: name === 'taunt' ? 'The dead are hungry.' : '' };
}

// Strictly parse a model reply. Returns null if it is not exactly what we expect.
export function parseModelReply(text: string): Pick | null {
  try {
    const m = /\{[^{}]*\}/.exec(text);
    if (!m) return null;
    const j = JSON.parse(m[0]);
    if (!isCommandName(j.name)) return null;
    const arg = j.name === 'taunt' && typeof j.arg === 'string' ? sanitizeTaunt(j.arg) : '';
    return { name: j.name, arg };
  } catch {
    return null;
  }
}

function prompt(s: State): string {
  const alive = Object.keys(s.players).length;
  return (
    `You direct a Minecraft zombie round. Wave ${s.wave}, ${alive} players, ` +
    `recent events: ${s.feed.slice(-8).map((f) => f.text).join('; ')}. ` +
    `Pick one command to keep it exciting. Reply ONLY with JSON like ` +
    `{"name":"spawn_boss"} using one of: ${COMMAND_NAMES.join(', ')}. ` +
    `For taunt add "arg" with a short spooky line (max 80 chars).`
  );
}

// Ask an OpenAI-compatible endpoint if configured, else random. Never throws.
export async function direct(s: State, env = process.env): Promise<Pick> {
  const key = env.LLM_API_KEY;
  const url = env.LLM_URL;
  if (!key || !url) return randomPick();
  try {
    const r = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: env.LLM_MODEL ?? 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt(s) }],
        max_tokens: 60,
      }),
      signal: AbortSignal.timeout(8000),
    });
    const j = (await r.json()) as { choices?: { message?: { content?: string } }[] };
    return parseModelReply(j.choices?.[0]?.message?.content ?? '') ?? randomPick();
  } catch {
    return randomPick();
  }
}
