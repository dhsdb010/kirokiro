// What an AI companion reports about itself, for the dashboard. Every field is checked against a fixed list
// or a number range before it is stored or shown. Nothing a companion (or anyone on the local machine) sends can
// carry free text onto the page.
export const AGENT_NAMES = ['Mira', 'Brannock'] as const;
export const AGENT_STANCES = ['stick_with_player', 'hunt_nearest', 'focus_boss', 'retreat_heal'] as const;
export const AGENT_DOING = ['idle', 'following', 'fighting', 'healing', 'shopping', 'holding', 'rescuing'] as const;
export const AGENT_SOURCES = ['model', 'heuristic', 'rule', 'order'] as const;

export type AgentInfo = {
  name: (typeof AGENT_NAMES)[number];
  stance: (typeof AGENT_STANCES)[number];
  doing: (typeof AGENT_DOING)[number];
  hp: number; // 0..40 (absorption can go above 20)
  gold: number; // 0..100000
  source: (typeof AGENT_SOURCES)[number]; // who chose the stance
};

const has = (list: readonly string[], v: unknown): boolean => typeof v === 'string' && list.includes(v);

export function validateAgent(body: unknown): AgentInfo | null {
  if (typeof body !== 'object' || body === null) return null;
  const b = body as Record<string, unknown>;
  if (!has(AGENT_NAMES, b.name) || !has(AGENT_STANCES, b.stance) || !has(AGENT_DOING, b.doing) || !has(AGENT_SOURCES, b.source)) return null;
  const hp = Number(b.hp), gold = Number(b.gold);
  if (!Number.isFinite(hp) || hp < 0 || hp > 40) return null;
  if (!Number.isInteger(gold) || gold < 0 || gold > 100000) return null;
  return { name: b.name as AgentInfo['name'], stance: b.stance as AgentInfo['stance'], doing: b.doing as AgentInfo['doing'], hp: Math.round(hp), gold, source: b.source as AgentInfo['source'] };
}

// Same-machine callers only, and the shared token when one is set in the environment.
export function agentAllowed(remote: string | undefined, token: string | undefined, expected: string | undefined): boolean {
  const local = remote === '127.0.0.1' || remote === '::1' || remote === '::ffff:127.0.0.1';
  if (!local) return false;
  return !expected || token === expected;
}
