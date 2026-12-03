// Echoes (the meta currency) across sessions. The datapack prints "[ZG] echo p=<name> a=<balance>" whenever the
// balance changes; the bridge keeps it in SpacetimeDB (table profile). When the player joins again, the bridge
// restores it with one fixed RCON command. The command only ever raises the score, never lowers it.

const NAME = /^[A-Za-z0-9_]{1,16}$/;
const JOIN = /\]: ([A-Za-z0-9_]{1,16}) joined the game\s*$/;
const CHAT = /<[^<>\s]{1,32}> /;
export const MAX_ECHOES = 100000;

// "[12:00:00] [Server thread/INFO]: Walker joined the game" -> "Walker". Chat lines never count.
export function joinedName(line: string): string | null {
  if (CHAT.test(line)) return null;
  return JOIN.exec(line)?.[1] ?? null;
}

export function validEchoes(n: unknown): n is number {
  return typeof n === 'number' && Number.isInteger(n) && n >= 0 && n <= MAX_ECHOES;
}

// The restore command. Name and number are checked; anything else gives null and nothing is sent.
export function restoreCommand(name: string, echoes: unknown): string | null {
  const n = typeof echoes === 'bigint' ? Number(echoes) : echoes;
  if (!NAME.test(name) || !validEchoes(n)) return null;
  return `execute unless score ${name} af_echo matches ${n}.. run scoreboard players set ${name} af_echo ${n}`;
}

// SQL for one profile. The name is checked first, so it cannot carry a quote.
export function profileQuery(name: string): string | null {
  return NAME.test(name) ? `SELECT * FROM profile WHERE name = '${name}'` : null;
}
