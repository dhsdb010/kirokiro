// Tiny SpacetimeDB HTTP client: call a reducer, run a SQL query. Never throws.
export type Row = Record<string, unknown>;

export class Stdb {
  readonly base: string;
  readonly db: string;
  ok = true;

  constructor(host: string, db: string) {
    this.base = host.replace(/\/$/, '');
    this.db = db;
  }

  async call(reducer: string, args: unknown[]): Promise<boolean> {
    try {
      const r = await fetch(`${this.base}/v1/database/${this.db}/call/${reducer}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(args),
        signal: AbortSignal.timeout(4000),
      });
      this.ok = true;
      if (!r.ok) console.error(`stdb ${reducer} rejected:`, (await r.text()).slice(0, 120));
      return r.ok;
    } catch (err) {
      this.ok = false;
      console.error(`stdb ${reducer} failed:`, (err as Error).message);
      return false;
    }
  }

  // Returns rows as objects keyed by column name. Empty list on any failure.
  async sql(query: string): Promise<Row[]> {
    try {
      const r = await fetch(`${this.base}/v1/database/${this.db}/sql`, {
        method: 'POST',
        body: query,
        signal: AbortSignal.timeout(4000),
      });
      if (!r.ok) return [];
      const j = (await r.json()) as { schema: { elements: { name: { some?: string } }[] }; rows: unknown[][] }[];
      const first = j[0];
      if (!first) return [];
      const names = first.schema.elements.map((e) => e.name.some ?? '');
      this.ok = true;
      return first.rows.map((row) => Object.fromEntries(row.map((v, i) => [names[i], v])));
    } catch {
      this.ok = false;
      return [];
    }
  }
}

// Map a parsed [ZG] event to record_event args. Numbers are forced to whole, non-negative values.
export function toReducerArgs(type: string, d: Record<string, string>, ts: number): unknown[] {
  const whole = (x: unknown) => (Number.isInteger(Number(x)) && Number(x) >= 0 ? Number(x) : 0);
  return [type, d.p ?? '', whole(d.n), whole(d.a), d.name ?? '', d.state ?? '', ts];
}
