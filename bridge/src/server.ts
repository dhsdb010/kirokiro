// HTTP server: static web page, live state over SSE, and a vote endpoint.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { isCommandName } from './commands.ts';
import type { State } from './state.ts';

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.log': 'text/plain; charset=utf-8',
};

export function createServer(opts: {
  webDir: string;
  replayDir: string;
  getState: () => State;
  onVote: (voter: string, choice: string) => boolean | Promise<boolean>;
  stdbHint: { host: string; db: string } | null;
}) {
  const clients = new Set<http.ServerResponse>();

  const server = http.createServer((req, res) => {
    const url = new URL(req.url ?? '/', 'http://localhost');
    if (url.pathname === '/events') {
      res.writeHead(200, {
        'content-type': 'text/event-stream',
        'cache-control': 'no-cache',
        connection: 'keep-alive',
      });
      res.write(`data: ${JSON.stringify(opts.getState())}\n\n`);
      clients.add(res);
      req.on('close', () => clients.delete(res));
      return;
    }
    if (url.pathname === '/api/config') {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ stdb: opts.stdbHint }));
      return;
    }
    if (url.pathname === '/api/state') {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify(opts.getState()));
      return;
    }
    if (url.pathname === '/api/vote' && req.method === 'POST') {
      let body = '';
      req.on('data', (d) => {
        body += d;
        if (body.length > 1000) req.destroy();
      });
      req.on('end', async () => {
        try {
          const j = JSON.parse(body);
          const ok = isCommandName(j.choice) && j.choice !== 'taunt' && (await opts.onVote(String(j.voter ?? 'anon').slice(0, 24), j.choice));
          res.writeHead(ok ? 200 : 400, { 'content-type': 'application/json' });
          res.end(JSON.stringify({ ok }));
        } catch {
          res.writeHead(400);
          res.end();
        }
      });
      return;
    }
    // Static files. Resolve inside the allowed dir only (no path traversal).
    const rel = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
    const [base, sub] = rel.startsWith('replay/') ? [opts.replayDir, rel.slice(7)] : [opts.webDir, rel];
    const file = path.resolve(base, sub);
    if (!file.startsWith(path.resolve(base) + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
      res.writeHead(404);
      res.end('not found');
      return;
    }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });

  return {
    server,
    broadcast() {
      const msg = `data: ${JSON.stringify(opts.getState())}\n\n`;
      for (const c of clients) c.write(msg);
    },
  };
}
