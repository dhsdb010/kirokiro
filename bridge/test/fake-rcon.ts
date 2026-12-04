// A fake Minecraft RCON server for tests: checks the password, records every command.
import net from 'node:net';

export function startFakeRcon(password: string, port: number) {
  const commands: string[] = [];
  const socks = new Set<net.Socket>();
  const server = net.createServer((sock) => {
    socks.add(sock);
    sock.on('close', () => socks.delete(sock));
    let buf = Buffer.alloc(0);
    sock.on('data', (d) => {
      buf = Buffer.concat([buf, d]);
      while (buf.length >= 4) {
        const len = buf.readInt32LE(0);
        if (buf.length < 4 + len) break;
        const id = buf.readInt32LE(4);
        const type = buf.readInt32LE(8);
        const body = buf.subarray(12, 4 + len - 2).toString('utf8');
        buf = buf.subarray(4 + len);
        const reply = (rid: number, rtype: number, text: string) => {
          const b = Buffer.from(text);
          const out = Buffer.alloc(14 + b.length);
          out.writeInt32LE(10 + b.length, 0);
          out.writeInt32LE(rid, 4);
          out.writeInt32LE(rtype, 8);
          b.copy(out, 12);
          sock.write(out);
        };
        if (type === 3) reply(body === password ? id : -1, 2, '');
        else if (type === 2) {
          commands.push(body);
          reply(id, 0, 'ok');
        }
      }
    });
  });
  // kick(): drop every open connection, like a Minecraft server restart does
  const kick = () => { for (const s of socks) s.destroy(); };
  return new Promise<{ commands: string[]; close: () => void; kick: () => void }>((res) =>
    server.listen(port, '127.0.0.1', () => res({ commands, kick, close: () => { kick(); server.close(); } })),
  );
}
