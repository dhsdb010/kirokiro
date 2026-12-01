// The only place RCON text is built. Model text never reaches RCON (R6).
export const COMMAND_NAMES = ['spawn_boss', 'drop_loot', 'taunt', 'heal_all'] as const;
export type CommandName = (typeof COMMAND_NAMES)[number];

export function isCommandName(x: unknown): x is CommandName {
  return typeof x === 'string' && (COMMAND_NAMES as readonly string[]).includes(x);
}

// Keep printable ASCII, drop characters that can break out of the JSON text, cap at 80.
export function sanitizeTaunt(s: string): string {
  return s
    .replace(/[^\x20-\x7e]/g, '')
    .replace(/[\\/"@]/g, '')
    .trim()
    .slice(0, 80);
}

export function buildRcon(name: CommandName, arg = ''): string {
  switch (name) {
    case 'spawn_boss':
      return 'function arena:boss/spawn';
    case 'drop_loot':
      return 'function arena:loot/drop';
    case 'heal_all':
      return 'function arena:heal_all';
    case 'taunt': {
      const text = sanitizeTaunt(arg) || 'The dead are watching.';
      return `tellraw @a {"text":"${text}","color":"dark_red"}`;
    }
  }
}
