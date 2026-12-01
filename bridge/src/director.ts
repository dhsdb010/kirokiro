// The Director picks ONE command name (+ a phrase index for taunt). Anything unexpected
// falls back to a random pick (R5). The model never writes text that reaches RCON.
import { COMMAND_NAMES, TAUNTS, clampPhrase, isCommandName, type CommandName } from './commands.ts';
import type { State } from './state.ts';

export type Pick = { name: CommandName; phrase: number };

export function randomPick(rand = Math.random): Pick {
  const name = COMMAND_NAMES[Math.floor(rand() * COMMAND_NAMES.length)];
  return { name, phrase: Math.floor(rand() * TAUNTS.length) };
}

// Strictly parse a model reply. Returns null if it is not exactly what we expect.
export function parseModelReply(text: string): Pick | null {
  try {
    const m = /\{[^{}]*\}/.exec(text);
    if (!m) return null;
    const j = JSON.parse(m[0]);
    if (!isCommandName(j.name)) return null;
    return { name: j.name, phrase: clampPhrase(j.phrase) };
  } catch {
    return null;
  }
}

function prompt(s: State): string {
  const recent = s.feed.slice(-8).map((f) => f.text).join('; ');
  return (
    `You direct a Minecraft zombie round. Wave ${s.wave}, ${Object.keys(s.players).length} players. ` +
    `Recent events: ${recent}. Pick one command. Reply ONLY with JSON like {"name":"spawn_boss"}. ` +
    `Allowed names: ${COMMAND_NAMES.join(', ')}. For taunt add "phrase" as a number 0 to ${TAUNTS.length - 1}.`
  );
}

// Ask an OpenAI-compatible endpoint if configured, else random. Never throws, 8 s cap.
export async function direct(s: State, env = process.env, fetchFn: typeof fetch = fetch): Promise<Pick> {
  const key = env.LLM_API_KEY;
  const url = env.LLM_URL;
  if (!key || !url) return randomPick();
  try {
    const r = await fetchFn(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: env.LLM_MODEL ?? 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt(s) }],
        max_tokens: 40,
      }),
      signal: AbortSignal.timeout(8000),
    });
    const j = (await r.json()) as { choices?: { message?: { content?: string } }[] };
    return parseModelReply(j.choices?.[0]?.message?.content ?? '') ?? randomPick();
  } catch {
    return randomPick();
  }
}
