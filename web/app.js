// Live mode: SSE from the bridge. Replay mode (?replay=1): fold replay/sample.log in the browser.
// The tiny parser/reducer below mirrors bridge/src/parser.ts and state.ts.
const $ = (id) => document.getElementById(id);
const LINE = /\[ZG\] (\w+)((?: \w+=[^\s=]+)*)\s*$/;

function parseLine(line) {
  const m = LINE.exec(line);
  if (!m) return null;
  const data = {};
  for (const p of m[2].matchAll(/(\w+)=([^\s=]+)/g)) data[p[1]] = p[2];
  return { type: m[1], data };
}

function fresh() { return { wave: 0, running: false, players: {}, feed: [], votes: {}, skipped: 0 }; }

function apply(s, e) {
  const p = e.data.p;
  const add = (type, text) => { s.feed.push({ type, text }); if (s.feed.length > 40) s.feed.shift(); };
  const pl = (n) => (s.players[n] ??= { kills: 0, deaths: 0 });
  if (e.type === 'round') { s.running = e.data.state === 'start'; add('round', 'round ' + (e.data.state || '')); }
  else if (e.type === 'wave') { s.wave = Number(e.data.n) || s.wave + 1; add('wave', 'wave ' + s.wave + ' begins'); }
  else if (e.type === 'kill') { if (p) pl(p).kills++; add('kill', (p || '?') + ' killed a ' + (e.data.mob || 'mob')); }
  else if (e.type === 'death') { if (p) pl(p).deaths++; add('death', (p || '?') + ' died'); }
  else if (e.type === 'cmd') add('cmd', 'command ' + (e.data.name || ''));
  else s.skipped++;
}

// Build DOM with textContent only: player names come from the game and are not trusted.
function render(s) {
  $('wave').textContent = s.wave;
  $('running').textContent = s.running ? 'round live' : 'idle';
  $('running').classList.toggle('on', s.running);
  const tb = $('players').tBodies[0];
  tb.replaceChildren();
  for (const [name, v] of Object.entries(s.players)) {
    const tr = tb.insertRow();
    tr.insertCell().textContent = name;
    tr.insertCell().textContent = v.kills;
    tr.insertCell().textContent = v.deaths;
  }
  for (const c of ['spawn_boss', 'drop_loot', 'heal_all']) $('v-' + c).textContent = s.votes[c] || 0;
  const ul = $('feed');
  ul.replaceChildren();
  for (const f of s.feed.slice().reverse()) {
    const li = document.createElement('li');
    li.className = f.type;
    li.textContent = f.text;
    ul.appendChild(li);
  }
}

const replay = new URLSearchParams(location.search).has('replay');

async function startReplay() {
  $('mode').textContent = 'replay';
  const text = await (await fetch('/replay/sample.log')).text();
  const s = fresh();
  const lines = text.split('\n');
  let i = 0;
  const step = () => {
    if (i >= lines.length) return;
    const e = parseLine(lines[i++]);
    if (e) apply(s, e);
    render(s);
    setTimeout(step, 700);
  };
  step();
  document.querySelectorAll('.votes button').forEach((b) =>
    b.addEventListener('click', () => { s.votes[b.dataset.c] = (s.votes[b.dataset.c] || 0) + 1; render(s); }));
}

function startLive() {
  const es = new EventSource('/events');
  es.onopen = () => { $('mode').textContent = 'live'; };
  es.onerror = () => { $('mode').textContent = 'reconnecting'; };
  es.onmessage = (m) => render(JSON.parse(m.data));
  document.querySelectorAll('.votes button').forEach((b) =>
    b.addEventListener('click', async () => {
      const r = await fetch('/api/vote', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ voter: 'viewer', choice: b.dataset.c }),
      });
      $('votemsg').textContent = r.ok ? 'vote counted' : 'vote rejected';
    }));
}

replay ? startReplay() : startLive();
