// Minimal Source RCON client (Minecraft uses it). No dependencies.
import net from 'node:net';

export function encodePacket(id: number, type: number, body: string): Buffer {
  const b = Buffer.from(body, 'utf8');
  const buf = Buffer.alloc(14 + b.length);
  buf.writeInt32LE(10 + b.length, 0);
  buf.writeInt32LE(id, 4);
  buf.writeInt32LE(type, 8);
  b.copy(buf, 12);
  return buf;
}

export class Rcon {
  private sock: net.Socket | null = null;
  private pending: Buffer = Buffer.alloc(0);
  private waiters = new Map<number, (ok: boolean, body: string) => void>();
  private nextId = 1;
  private connecting: Promise<void> | null = null;

  private host: string;
  private port: number;
  private password: string;

  constructor(host: string, port: number, password: string) {
    this.host = host;
    this.port = port;
    this.password = password;
  }

  get connected(): boolean {
    return this.sock !== null;
  }

  // Connect and log in. Safe to call again after the server went away (a Minecraft restart closes the socket).
  connect(): Promise<void> {
    if (!this.connecting) this.connecting = this.open().finally(() => (this.connecting = null));
    return this.connecting;
  }

  private async open(): Promise<void> {
    const sock = net.createConnection({ host: this.host, port: this.port });
    this.sock = sock;
    this.pending = Buffer.alloc(0);
    sock.on('data', (d) => this.onData(d));
    sock.on('error', () => {}); // a 'close' always follows; without a listener an error would crash the bridge
    sock.on('close', () => {
      if (this.sock === sock) this.sock = null;
      for (const w of this.waiters.values()) w(false, '');
      this.waiters.clear();
    });
    try {
      await new Promise<void>((res, rej) => {
        sock.once('connect', () => res());
        sock.once('error', rej);
      });
      const ok = await this.send(3, this.password);
      if (!ok.ok) throw new Error('RCON auth failed');
    } catch (err) {
      sock.destroy();
      if (this.sock === sock) this.sock = null;
      throw err;
    }
  }

  private onData(d: Buffer) {
    this.pending = Buffer.concat([this.pending, d]);
    while (this.pending.length >= 4) {
      const len = this.pending.readInt32LE(0);
      if (this.pending.length < 4 + len) break;
      const id = this.pending.readInt32LE(4);
      const body = this.pending.subarray(12, 4 + len - 2).toString('utf8');
      this.pending = this.pending.subarray(4 + len);
      const w = this.waiters.get(id === -1 ? this.nextId - 1 : id);
      if (w) {
        this.waiters.delete(id === -1 ? this.nextId - 1 : id);
        w(id !== -1, body);
      }
    }
  }

  private send(type: number, body: string): Promise<{ ok: boolean; body: string }> {
    return new Promise((resolve, reject) => {
      if (!this.sock) return reject(new Error('RCON not connected'));
      const id = this.nextId++;
      const timer = setTimeout(() => {
        this.waiters.delete(id);
        reject(new Error('RCON timeout'));
      }, 5000);
      this.waiters.set(id, (ok, b) => {
        clearTimeout(timer);
        resolve({ ok, body: b });
      });
      this.sock.write(encodePacket(id, type, body));
    });
  }

  async command(cmd: string): Promise<string> {
    if (!this.sock) await this.connect(); // the server restarted: log in again, then send
    const r = await this.send(2, cmd);
    return r.body;
  }

  close() {
    this.sock?.end();
  }
}
