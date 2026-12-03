// Parse "[ZG] type k=v k=v" lines from the Minecraft log (R1, R2.1, R2.2).
export type ZgEvent = { type: string; data: Record<string, string> };

const LINE = /\[ZG\] (\w+)((?: \w+=[^\s=]+)*)\s*$/;
const PAIR = /(\w+)=([^\s=]+)/g;

// A player's chat looks like "<Name> text". Anyone can type "[ZG] gold p=me a=9999" in chat, so chat
// lines are never events. Real events come from `say` output: "[Server] [ZG] ..." or "[Name] [ZG] ...".
const CHAT = /<[^<>\s]{1,32}> /;

export function parseLine(line: string): ZgEvent | null {
  if (CHAT.test(line)) return null;
  const m = LINE.exec(line);
  if (!m) return null;
  const data: Record<string, string> = {};
  for (const p of m[2].matchAll(PAIR)) data[p[1]] = p[2];
  return { type: m[1], data };
}
