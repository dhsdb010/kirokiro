// Boss model preview: draws the rig's boxes with the generated keyframes, using the same maths the game uses for a
// display entity (vertex -> scale -> left_rotation -> + translation). Painter's algorithm, flat shading, no libraries.
// URL options: ?state=attack&t=8 freezes a state at a tick (used for the screenshots). ?rig=rotgut picks the rig.
const q = new URLSearchParams(location.search);
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
let rig, state = q.get('state') || 'idle', t = Number(q.get('t') ?? -1), frozen = t >= 0, start = performance.now();

const qrot = ([x, y, z, w], [vx, vy, vz]) => {
  const tx = 2 * (y * vz - z * vy), ty = 2 * (z * vx - x * vz), tz = 2 * (x * vy - y * vx);
  return [vx + w * tx + (y * tz - z * ty), vy + w * ty + (z * tx - x * tz), vz + w * tz + (x * ty - y * tx)];
};
const lerp = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
function slerp(a, b, k) {
  let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
  if (d < 0) { b = b.map((v) => -v); d = -d; }
  if (d > 0.9995) { const r = lerp(a, b, k); const n = Math.hypot(...r); return r.map((v) => v / n); }
  const th = Math.acos(d), s = Math.sin(th);
  return a.map((v, i) => (Math.sin((1 - k) * th) * v + Math.sin(k * th) * b[i]) / s);
}

// The transform each part has at tick `tick`: the last keyframe started, interpolated from the one before (like the game).
function poseAt(st, tick) {
  const frames = st.frames;
  let cur = 0;
  for (let i = 0; i < frames.length; i++) if (frames[i].at <= tick) cur = i;
  const fr = frames[cur];
  const prev = cur > 0 ? frames[cur - 1] : (st.loop ? frames[frames.length - 1] : (rig.states.idle.frames[0]));
  const k = fr.dur === 0 ? 1 : Math.min(1, (tick - fr.at) / fr.dur);
  const out = {};
  for (const p of Object.keys(fr.parts)) {
    const a = prev.parts[p], b = fr.parts[p];
    out[p] = { translation: lerp(a.translation, b.translation, k), left_rotation: slerp(a.left_rotation, b.left_rotation, k), scale: b.scale };
  }
  return out;
}

function shade(c, l) { return `rgb(${c.map((v) => Math.round(Math.max(0, Math.min(255, v * l)))).join(',')})`; }

function draw(pose) {
  const W = canvas.width, H = canvas.height, S = 78; // pixels per block (fits a 6.5 block raised arm)
  const yaw = 0.62, pitch = 0.32;
  const view = ([x, y, z]) => {
    const cx = x * Math.cos(yaw) + z * Math.sin(yaw), cz = -x * Math.sin(yaw) + z * Math.cos(yaw);
    const vy = y * Math.cos(pitch) - cz * Math.sin(pitch), vz = y * Math.sin(pitch) + cz * Math.cos(pitch);
    return [W / 2 + cx * S, H - 60 - vy * S, vz];
  };
  ctx.clearRect(0, 0, W, H);
  // ground grid, 1 block squares
  ctx.strokeStyle = '#24323a';
  for (let i = -3; i <= 3; i++) {
    for (const [a, b] of [[[i, 0, -3], [i, 0, 3]], [[-3, 0, i], [3, 0, i]]]) {
      const p = view(a), r = view(b);
      ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(r[0], r[1]); ctx.stroke();
    }
  }
  const faces = [];
  const light = [0.4, 0.8, 0.45];
  for (const [name, part] of Object.entries(rig.parts)) {
    const tr = pose[name];
    for (const e of part.elements) {
      const col = rig.palette[e.tile];
      const [x0, y0, z0] = e.from.map((v) => (v - 8) / 16), [x1, y1, z1] = e.to.map((v) => (v - 8) / 16);
      const corners = [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]
        .map((v) => { const s = v.map((c, i) => c * tr.scale[i]); const r = qrot(tr.left_rotation, s); return r.map((c, i) => c + tr.translation[i]); });
      const quads = [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [3, 7, 6, 2], [1, 2, 6, 5], [0, 4, 7, 3]];
      for (const qd of quads) {
        const w = qd.map((i) => corners[i]);
        const u = w[1].map((v, i) => v - w[0][i]), v2 = w[3].map((v, i) => v - w[0][i]);
        const n = [u[1] * v2[2] - u[2] * v2[1], u[2] * v2[0] - u[0] * v2[2], u[0] * v2[1] - u[1] * v2[0]];
        const nl = Math.hypot(...n) || 1;
        const lum = 0.55 + 0.45 * Math.max(0, (n[0] * light[0] + n[1] * light[1] + n[2] * light[2]) / nl);
        const p = w.map(view);
        faces.push({ p, depth: p.reduce((s, x) => s + x[2], 0) / 4, fill: shade(col, lum) });
      }
    }
  }
  faces.sort((a, b) => a.depth - b.depth);
  for (const fc of faces) {
    ctx.beginPath();
    fc.p.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.fillStyle = fc.fill; ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.stroke();
  }
}

function frame(now) {
  const st = rig.states[state];
  const tick = frozen ? t : Math.floor(((now - start) / 50) % st.length);
  draw(poseAt(st, tick));
  document.getElementById('state').textContent = state;
  document.getElementById('tick').textContent = `tick ${tick} of ${st.length}${st.loop ? ' (loops)' : ''}`;
  if (!frozen) requestAnimationFrame(frame);
}

fetch(`rig/${q.get('rig') || 'rotgut'}.json`).then((r) => r.json()).then((data) => {
  rig = data;
  document.querySelector('h1').textContent = rig.title || rig.name;
  fetch('rig/list.json').then((r) => r.json()).then((list) => {
    const nav = document.getElementById('rigs');
    for (const r of list) {
      const a = document.createElement('a');
      a.href = `?rig=${r.name}`;
      a.textContent = r.title;
      a.className = r.name === rig.name ? 'on' : '';
      nav.appendChild(a);
    }
  }).catch(() => {});
  const box = document.getElementById('buttons');
  for (const s of Object.keys(rig.states)) {
    const b = document.createElement('button');
    b.textContent = s;
    b.onclick = () => { state = s; frozen = false; start = performance.now(); document.querySelectorAll('#buttons button').forEach((x) => x.classList.toggle('on', x === b)); requestAnimationFrame(frame); };
    if (s === state) b.classList.add('on');
    box.appendChild(b);
  }
  requestAnimationFrame(frame);
});
