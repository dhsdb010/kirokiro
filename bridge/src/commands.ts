// The only place RCON text is built. Model text never reaches RCON (R6).
export const COMMAND_NAMES = ['spawn_boss', 'drop_loot', 'taunt', 'heal_all'] as const;
export type CommandName = (typeof COMMAND_NAMES)[number];

// Taunt text lives here, in code. The model may only choose an index (0..n-1).
export const TAUNTS = [
  'The dead are hungry.',
  'Did you hear that?',
  'Something is behind you.',
  'Wave after wave. Still standing?',
  'The arena remembers every death.',
  'Run. It only makes them faster.',
] as const;

export function isCommandName(x: unknown): x is CommandName {
  return typeof x === 'string' && (COMMAND_NAMES as readonly string[]).includes(x);
}

// Range check: anything that is not an integer inside 0..TAUNTS.length-1 becomes 0.
export function clampPhrase(i: unknown): number {
  return Number.isInteger(i) && (i as number) >= 0 && (i as number) < TAUNTS.length ? (i as number) : 0;
}

export function buildRcon(name: CommandName, phrase: number = 0): string {
  switch (name) {
    case 'spawn_boss':
      return 'function arena:boss/spawn';
    case 'drop_loot':
      return 'function arena:loot/drop';
    case 'heal_all':
      return 'function arena:heal_all';
    case 'taunt':
      return `tellraw @a {"text":"${TAUNTS[clampPhrase(phrase)]}","color":"dark_red"}`;
  }
}
