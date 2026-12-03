// Three data sources, one renderer:
//  1. live: subscribe to SpacetimeDB over WebSocket (JSON protocol), no polling
//  2. fallback: SSE from the bridge if SpacetimeDB is unreachable
//  3. replay (?replay=1): fold replay/sample.log in the browser, no server needed
// All DOM output uses textContent only: player names come from the game and are not trusted.
const $ = (id) => document.getElementById(id);
const CHOICES = ['spawn_boss', 'drop_loot', 'heal_all'];
const LINE = /\[ZG\] (\w+)((?: \w+=[^\s=]+)*)\s*$/;

// ---- view model -------------------------------------------------------------
// { wave, running, startedAt, lastAction, players:{name:{kills,deaths,gold}}, feed:[{type,text}], votes:{choice:n} }
let view = { wave: 0, running: false, startedAt: 0, lastAction: '', players: {}, feed: [], votes: {} };
let shownWave = 0;

function render() {
  const s = view;
  $('wave').textContent = s.wave;
  $('running').textContent = s.running ? 'round live' : 'idle';
  $('running').classList.toggle('on', s.running);
  $('director').textContent = s.lastAction || 'waiting...';
  if (s.wave !== shownWave && s.wave > 0) banner('WAVE ' + s.wave);
  shownWave = s.wave;
  const tb = $('players').tBodies[0];
  tb.replaceChildren();
  for (const [name, v] of Object.entries(s.players)) {
    const tr = tb.insertRow();
    tr.insertCell().textContent = name;
    tr.insertCell().textContent = v.kills;
    tr.insertCell().textContent = v.deaths;
    tr.insertCell().textContent = v.gold;
  }
  for (const c of CHOICES) $('v-' + c).textContent = s.votes[c] || 0;
  const ul = $('feed');
  ul.replaceChildren();
  for (const f of s.feed.slice().reverse()) {
    const li = document.createElement('li');
    li.className = f.type;
    li.textContent = f.text;
    ul.appendChild(li);
  }
}

function banner(text) {
  const b = $('banner');
  b.textContent = text;
  b.classList.remove('show');
  void b.offsetWidth; // restart the CSS animation
  b.classList.add('show');
}

setInterval(() => {
  const el = $('timer');
  if (view.running && view.startedAt) {
    const sec = Math.max(0, Math.floor((Date.now() - view.startedAt) / 1000));
    el.textContent = String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0');
  } else if (!view.running) el.textContent = '00:00';
}, 500);

// ---- source 1: SpacetimeDB ---------------------------------------------------
const KEYS = { round: 'id', player: 'name', event: 'id', vote: 'id', command: 'id' };
const tables = { round: new Map(), player: new Map(), event: new Map(), vote: new Map(), command: new Map() };

// Initial rows arrive as JSON objects, later updates as positional arrays. Normalise both.
const COLS = {
  round: ['id', 'wave', 'running', 'started_at_ms', 'last_action'],
  player: ['name', 'kills', 'deaths', 'gold'],
  event: ['id', 'kind', 'text', 'ts_ms'],
  vote: ['id', 'wave', 'voter', 'choice'],
  command: ['id', 'cmd', 'phrase', 'source', 'status'],
};
function rowOf(table, json) {
  const v = JSON.parse(json);
  return Array.isArray(v) ? Object.fromEntries(COLS[table].map((c, i) => [c, v[i]])) : v;
}

function applyTables(list) {
  for (const t of list || []) {
    const store = tables[t.table_name];
    if (!store) continue;
    for (const u of t.updates || []) {
      for (const d of u.deletes || []) store.delete(String(rowOf(t.table_name, d)[KEYS[t.table_name]]));
      for (const i of u.inserts || []) {
        const row = rowOf(t.table_name, i);
        store.set(String(row[KEYS[t.table_name]]), row);
      }
    }
  }
}

function fromTables() {
  const r = tables.round.get('1') || {};
  const players = {};
  for (const p of tables.player.values()) players[p.name] = { kills: p.kills, deaths: p.deaths, gold: p.gold };
  const events = [...tables.event.values()].sort((a, b) => a.id - b.id).slice(-40);
  const votes = {};
  for (const v of tables.vote.values()) votes[v.choice] = (votes[v.choice] || 0) + 1;
  const cmds = [...tables.command.values()].sort((a, b) => b.id - a.id);
  const last = cmds[0] ? cmds[0].cmd + ' (' + cmds[0].source + ')' : r.last_action || '';
  view = {
    wave: r.wave || 0,
    running: !!r.running,
    startedAt: r.started_at_ms || 0,
    lastAction: last,
    players,
    feed: events.map((e) => ({ type: e.kind, text: e.text })),
    votes,
  };
  render();
}

function connectStdb(cfg) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(cfg.host + '/v1/database/' + cfg.db + '/subscribe', ['v1.json.spacetimedb']);
    const timer = setTimeout(() => { ws.close(); reject(new Error('timeout')); }, 3000);
    ws.onopen = () => ws.send(JSON.stringify({ Subscribe: { request_id: 1, query_strings: Object.keys(KEYS).map((t) => 'SELECT * FROM ' + t) } }));
    ws.onerror = () => { clearTimeout(timer); reject(new Error('ws error')); };
    ws.onmessage = (m) => {
      const msg = JSON.parse(m.data);
      if (msg.InitialSubscription) { clearTimeout(timer); applyTables(msg.InitialSubscription.database_update.tables); fromTables(); resolve(); }
      const tu = msg.TransactionUpdate || msg.TransactionUpdateLight;
      if (tu) {
        const committed = tu.status && tu.status.Committed;
        applyTables(committed ? committed.tables : tu.update && tu.update.tables);
        fromTables();
      }
    };
    ws.onclose = () => { $('mode').textContent = 'reconnecting'; setTimeout(() => location.reload(), 3000); };
  });
}

// ---- source 2: SSE fallback --------------------------------------------------
function startSse() {
  const es = new EventSource('/events');
  es.onopen = () => { $('mode').textContent = 'live (bridge)'; };
  es.onerror = () => { $('mode').textContent = 'reconnecting'; };
  es.onmessage = (m) => {
    const s = JSON.parse(m.data);
    view = { wave: s.wave, running: s.running, startedAt: s.startedAt, lastAction: s.lastAction, players: s.players, feed: s.feed, votes: s.votes };
    render();
  };
}

// ---- source 3: replay --------------------------------------------------------
function parseLine(line) {
  const m = LINE.exec(line);
  if (!m) return null;
  const data = {};
  for (const p of m[2].matchAll(/(\w+)=([^\s=]+)/g)) data[p[1]] = p[2];
  return { type: m[1], data };
}

function applyReplay(e) {
  const s = view;
  const p = e.data.p;
  const add = (type, text) => { s.feed.push({ type, text }); if (s.feed.length > 40) s.feed.shift(); };
  const pl = (n) => (s.players[n] ??= { kills: 0, deaths: 0, gold: 0 });
  if (e.type === 'round') {
    s.running = e.data.state === 'start';
    if (s.running) { s.wave = 0; s.startedAt = Date.now(); for (const k of Object.keys(s.players)) s.players[k] = { kills: 0, deaths: 0, gold: 0 }; }
    add('round', 'round ' + (e.data.state || ''));
  } else if (e.type === 'wave') { s.wave = Number(e.data.n) || s.wave + 1; add('wave', 'wave ' + s.wave + ' begins'); }
  else if (e.type === 'kill') { if (p) pl(p).kills++; add('kill', (p || '?') + ' killed a zombie'); }
  else if (e.type === 'gold') { const a = Number(e.data.a); if (p && Number.isInteger(a) && a >= 0 && a <= 10000) pl(p).gold += a; }
  else if (e.type === 'death') { if (p) pl(p).deaths++; add('death', (p || '?') + ' died'); }
  else if (e.type === 'buy') { const n = Number(e.data.n); const names = ['a medkit', 'a shield', 'a sharp sword', 'a speed boost', 'a heat shield']; if (p && n >= 1 && n <= 5) add('buy', p + ' bought ' + names[n - 1]); }
  else if (e.type === 'cmd') { s.lastAction = (e.data.name || '') + ' (director)'; add('cmd', 'command ' + (e.data.name || '')); }
}

async function startReplay() {
  $('mode').textContent = 'replay';
  // Relative path, so the page also works from a sub-path (GitHub Pages: /kirokiro/).
  const text = await (await fetch('replay/sample.log')).text();
  const lines = text.split('\n');
  let i = 0;
  const step = () => {
    if (i >= lines.length) {
      // Loop the round for judges: pause on the final state, then start over.
      setTimeout(() => { view = { wave: 0, running: false, startedAt: 0, lastAction: '', players: {}, feed: [], votes: {} }; i = 0; step(); }, 6000);
      return;
    }
    const e = parseLine(lines[i++]);
    if (e) applyReplay(e);
    render();
    setTimeout(step, 700);
  };
  step();
  document.querySelectorAll('.votes button').forEach((b) =>
    b.addEventListener('click', () => { view.votes[b.dataset.c] = (view.votes[b.dataset.c] || 0) + 1; render(); }));
}

// ---- boot --------------------------------------------------------------------
function wireVotes() {
  document.querySelectorAll('.votes button').forEach((b) =>
    b.addEventListener('click', async () => {
      const voter = (localStorage.arenaVoter ||= 'viewer' + Math.floor(Math.random() * 1e6));
      const r = await fetch('/api/vote', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ voter, choice: b.dataset.c }) });
      $('votemsg').textContent = r.ok ? 'vote counted' : 'one vote per wave, or rejected';
    }));
}

async function boot() {
  // ?replay=1, or a static copy of the page (no bridge behind it) marked with <meta name="arena-mode" content="replay">.
  const staticReplay = document.querySelector('meta[name="arena-mode"]')?.getAttribute('content') === 'replay';
  if (staticReplay || new URLSearchParams(location.search).has('replay')) return startReplay();
  wireVotes();
  try {
    const cfg = (await (await fetch('/api/config')).json()).stdb;
    if (!cfg) throw new Error('no db');
    await connectStdb(cfg);
    $('mode').textContent = 'live (SpacetimeDB)';
  } catch {
    startSse();
  }
}
boot();
