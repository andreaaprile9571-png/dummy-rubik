{
const $ = s => document.querySelector(s), { FL } = E;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const PAINT = { Y: '#ffd60a', W: '#ffffff', G: '#00a04a', B: '#0b45b8', O: '#ff7b00', R: '#c8102e', '.': '#59617a' };
const PINK = '#ff2e93', HOME = [-.62, .5];

/* ---------- disegno del cubo ---------- */
function camera(w, h, yaw, pitch, zoom = 1) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), D = 11, k = Math.min(w, h) / 5.5 * zoom;
  const view = ([x, y, z]) => { const X = x*cy + z*sy, Z = z*cy - x*sy; return [X, y*cp - Z*sp, y*sp + Z*cp]; };
  const flat = v => { const q = D / (D - v[2]) * k; return [w/2 + v[0]*q, h/2 - v[1]*q]; };
  return { view, to: p => flat(view(p)), sees: (n, p) => { const a = view(n), b = view(p); return a[2]*D - E.dot(a, b) > 0; },
    eye: a => D * view(a)[2] };
}
const spin = (v, a, t) => { // rotazione oraria di t radianti vista da fuori lungo a
  const k = E.dot(v, a) * (1 - Math.cos(t)), c = Math.cos(t), s = Math.sin(t);
  const q = [v[1]*a[2]-v[2]*a[1], v[2]*a[0]-v[0]*a[2], v[0]*a[1]-v[1]*a[0]];
  return v.map((x, i) => x*c + q[i]*s + a[i]*k);
};
const axis = m => m[0] === 'y' ? [0,1,0] : E.V[m[0]][0];
const turnOf = m => m[1] === "'" ? -1 : m[1] === '2' ? 2 : 1;
function poly(g, pts, r) { // poligono con angoli smussati
  g.beginPath();
  pts.forEach((p, i) => {
    const a = pts[(i + pts.length - 1) % pts.length], b = pts[(i + 1) % pts.length];
    const mix = q => [p[0] + (q[0]-p[0])*r, p[1] + (q[1]-p[1])*r];
    g[i ? 'lineTo' : 'moveTo'](...mix(a)); g.quadraticCurveTo(...p, ...mix(b));
  });
  g.closePath();
}
function drawCube(g, w, h, o) {
  const cam = camera(w, h, o.yaw, o.pitch, o.zoom), hits = [], hl = new Set(o.hl || []);
  const ax = o.anim && axis(o.anim.m), whole = o.anim && o.anim.m[0] === 'y';
  const ai = ax ? ax.findIndex(v => v) : -1, sg = ax ? ax[ai] : 1;
  const slab = (moving) => {
    const lo = [-1.5,-1.5,-1.5], hi = [1.5,1.5,1.5];
    if (ax && !whole) { if (moving === sg > 0) lo[ai] = .5 * sg; else hi[ai] = .5 * sg; }
    const rot = moving && ax ? v => spin(v, ax, o.anim.t) : v => v;
    for (const f of E.FACES) {
      const [n, r, d] = E.V[f], ni = n.findIndex(v => v), base = [0,0,0]; base[ni] = n[ni] > 0 ? hi[ni] : lo[ni];
      if (!cam.sees(rot(n), rot(base))) continue;
      const cor = [[-1,-1],[1,-1],[1,1],[-1,1]].map(([a, b]) => rot([0,1,2].map(i => {
        if (i === ni) return base[i]; const s = r[i]*a + d[i]*b; return s > 0 ? hi[i] : lo[i]; })));
      poly(g, cor.map(cam.to), .035); g.fillStyle = g.strokeStyle = '#14151b'; g.fill(); g.lineWidth = Math.min(w, h) * .012; g.lineJoin = 'round'; g.stroke();
      const lum = E.dot(cam.view(rot(n)), [-.25, .85, .46]);
      const shade = Math.max(0, .09 - lum * .1);
      FL.forEach((q, i) => {
        if (q.n !== n && E.dot(q.n, n) !== 1) return;
        if (ax && !whole && (E.dot(q.p, ax) === 1) !== moving) return;
        const c = q.p.map((v, j) => v + n[j] * .5), e = .435;
        const pts = [[-1,-1],[1,-1],[1,1],[-1,1]].map(([a, b]) => cam.to(rot(c.map((v, j) => v + (r[j]*a + d[j]*b) * e))));
        poly(g, pts, .17); g.fillStyle = PAINT[o.s[i]] || PAINT['.']; g.fill();
        if (shade > .01) { g.fillStyle = `rgba(6,10,40,${shade})`; g.fill(); }
        if (hl.has(i)) { g.lineWidth = Math.max(3, Math.min(w, h) * .014); g.strokeStyle = PINK; g.stroke(); }
        hits.push([i, pts]);
      });
    }
  };
  if (!ax || whole) slab(true);
  else if (cam.eye(ax) > .5) { slab(false); slab(true); } else { slab(true); slab(false); }
  if (o.arrow && !o.anim) arrow(g, cam, o.arrow, Math.min(w, h));
  return { hits, cam };
}
function arrow(g, cam, m, size) {
  const a = axis(m), t = turnOf(m), off = m[0] === 'y' ? 0 : 1;
  const sides = E.FACES.split('').map(f => E.V[f][0]).filter(n => E.dot(n, a) === 0);
  const vis = n => cam.sees(n, n.map((v, i) => v*1.5 + a[i]*off));
  const next = n => { const q = E.cw(n, a); return t < 0 ? q.map(v => -v + 0) : q; };
  const n1 = sides.find(n => vis(n) && vis(next(n))) || sides.find(vis); if (!n1) return;
  const n2 = next(n1), H = 1.56, P = (u, v) => cam.to([0,1,2].map(i => n1[i]*u + n2[i]*v + a[i]*off));
  const pts = []; for (let i = 0; i <= 10; i++) pts.push(P(H, -1.05 + i/10 * (H + 1.05)));
  if (vis(n2)) for (let i = 1; i <= 10; i++) pts.push(P(H - i/10 * (H + .75), H));
  const end = pts[pts.length - 1], pre = pts[pts.length - 4], ang = Math.atan2(end[1]-pre[1], end[0]-pre[0]), s = size * .062;
  const line = () => { g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.stroke(); };
  const head = (b, k) => { const p = [end[0] - Math.cos(ang)*b, end[1] - Math.sin(ang)*b];
    g.beginPath(); for (const [q, r] of [[0, 1.25], [2.35, 1], [-2.35, 1]]) g.lineTo(p[0] + Math.cos(ang+q)*s*r, p[1] + Math.sin(ang+q)*s*r); g.closePath(); if (k) g.stroke(); g.fill(); };
  g.lineCap = 'butt'; g.lineJoin = 'round';
  const heads = t === 2 ? [0, s * 1.5] : [0];
  g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = s * .8 + 6; line(); g.lineWidth = 6; heads.forEach(b => head(b, 1));
  g.strokeStyle = g.fillStyle = PINK; g.lineWidth = s * .8; line(); heads.forEach(b => head(b));
}

/* ---------- palco ---------- */
const cv = $('#cube'), ctx = cv.getContext('2d');
const view = { s: E.SOLVED.slice(), yaw: HOME[0], pitch: HOME[1], hl: [], arrow: null, anim: null };
let last, raf = 0, glide = null, bits = [], tween = null;
function paint(now) {
  raf = 0;
  const w = cv.clientWidth, h = cv.clientHeight, q = Math.min(devicePixelRatio || 1, 2);
  if (cv.width !== Math.round(w*q) || cv.height !== Math.round(h*q)) { cv.width = Math.round(w*q); cv.height = Math.round(h*q); }
  ctx.setTransform(q, 0, 0, q, 0, 0); ctx.clearRect(0, 0, w, h);
  if (glide) { const k = Math.min(1, (now - glide.t) / 380), e = 1 - (1-k)**3; view.yaw = glide.a[0] + (glide.b[0]-glide.a[0])*e; view.pitch = glide.a[1] + (glide.b[1]-glide.a[1])*e; if (k === 1) glide = null; }
  let fin;
  if (tween) { const k = Math.min(1, (now - tween.t) / tween.ms), e = k < .5 ? 2*k*k : 1 - (2-2*k)**2/2; view.anim = { m: tween.m, t: e * turnOf(tween.m) * Math.PI/2 }; if (k === 1) fin = true; }
  ctx.fillStyle = 'rgba(4,16,80,.28)'; ctx.beginPath(); ctx.ellipse(w/2, h/2 + Math.min(w,h)*.43, Math.min(w,h)*.33, Math.min(w,h)*.045, 0, 0, 7); ctx.fill();
  if (!fin) last = drawCube(ctx, w, h, view);
  if (bits.length) { bits = bits.filter(b => b.y < h + 20); for (const b of bits) { b.x += b.vx; b.y += b.vy; b.vy += .16; b.a += b.va; ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a); ctx.fillStyle = b.c; ctx.fillRect(-6, -6, 12, 12 * Math.abs(Math.cos(b.a * 1.7)) + 1); ctx.restore(); } }
  if (fin) { settle(); return; }
  if (glide || tween || bits.length) draw();
}
const draw = () => { raf = raf || requestAnimationFrame(paint); };
function settle() { const t = tween; tween = null; view.anim = null; if (t) { view.s = E.ap(view.s, t.m); t.cb && t.cb(); } draw(); }
const SPEED = { Lenta: 850, Normale: 480, Veloce: 230 };
function turn(m, cb) {
  if (tween) settle();
  view.arrow = null;
  if (calm.matches) { view.s = E.ap(view.s, m); cb && cb(); draw(); return; }
  tween = { m, cb, t: performance.now(), ms: SPEED[S.speed] * (m[1] === '2' ? 1.45 : 1) }; draw();
}
function look(yaw, pitch) {
  if (calm.matches) { view.yaw = yaw; view.pitch = pitch; } else glide = { a: [view.yaw, view.pitch], b: [yaw, pitch], t: performance.now() };
  draw();
}
function party() {
  if (calm.matches) return; const w = cv.clientWidth, h = cv.clientHeight, c = Object.values(PAINT).slice(0, 6);
  bits = Array.from({ length: 70 }, (_, i) => ({ x: w/2, y: h*.45, vx: (Math.random()-.5)*11, vy: -Math.random()*9 - 1, a: Math.random()*6, va: (Math.random()-.5)*.3, c: c[i % 6] })); draw();
}

/* ---------- dati salvati ---------- */
const FACE_IN = ['F', 'R', 'B', 'L', 'U', 'D'];
const blank = () => E.SOLVED.map((c, i) => i % 9 === 4 ? c : '.');
const S = { tab: 'impara', lesson: 0, kase: 0, done: [], speed: 'Normale', f: 0, cells: blank(), face: 0, color: 'W', run: null, pos: 0, gym: 'all', g: null, n: 0, hint: false, hist: [] };
try { Object.assign(S, JSON.parse(localStorage.getItem('dummy-rubik') || '{}')); } catch {}
if (!SPEED[S.speed]) S.speed = 'Normale';
const save = () => { try { localStorage.setItem('dummy-rubik', JSON.stringify(S)); } catch {} };
const markDone = i => { if (!S.done.includes(i)) S.done.push(i); save(); };

/* ---------- parole ---------- */
const LAYER = { R: ['Faccia destra', 'verso l\'alto', 'verso il basso'], L: ['Faccia sinistra', 'verso il basso', 'verso l\'alto'], U: ['Piano di sopra', 'verso sinistra', 'verso destra'],
  D: ['Piano di sotto', 'verso destra', 'verso sinistra'], F: ['Faccia davanti', 'in senso orario', 'in senso antiorario'], B: ['Faccia dietro', 'la riga in alto va a sinistra', 'la riga in alto va a destra'],
  y: ['Tutto il cubo', 'verso sinistra: ora davanti hai il lato destro', 'verso destra: ora davanti hai il lato sinistro'] };
const words = m => { const l = LAYER[m[0]]; return m[1] === '2' ? (m[0] === 'y' ? 'Tutto il cubo, mezzo giro: ora davanti hai il retro' : `${l[0]}, due volte (mezzo giro)`) : `${l[0]}, ${l[m[1] ? 2 : 1]}`; };
const chip = (m, c = '', at = '') => `<${at ? 'button' : 'span'} class="chip ${c}" ${at} title="${words(m)}" ${at ? `aria-label="Vai alla mossa ${m}: ${words(m)}"` : ''}>${m.replace("'", '′')}</${at ? 'button' : 'span'}>`;
const chips = a => `<span class="chips">${E.list(a).map(m => chip(m)).join('')}</span>`;
const I = { back: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', again: 'M5 12a7 7 0 1 0 2.2-5.1M5 4v4h4', play: 'M8 5l11 7-11 7z', stop: 'M8 5v14M16 5v14', check: 'M5 13l4 4L19 7', undo: 'M9 7L4 12l5 5M4 12h11a5 5 0 0 1 0 10' };
const ico = n => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n]}"/></svg>`;
const DUMMY = `<svg class="dummy" viewBox="0 0 64 64" aria-hidden="true"><rect x="3" y="3" width="58" height="58" rx="14" fill="#14151b"/><rect x="9" y="9" width="46" height="46" rx="10" fill="#ffd60a"/><ellipse cx="24" cy="28" rx="4" ry="6" fill="#14151b"/><ellipse cx="42" cy="28" rx="4" ry="6" fill="#14151b"/><circle cx="25.500" cy="25.500" r="1.500" fill="#fff"/><circle cx="43.500" cy="25.500" r="1.500" fill="#fff"/><path d="M23 40q10 9 19 0" fill="none" stroke="#14151b" stroke-width="3.500" stroke-linecap="round"/></svg>`;

/* ---------- lettore di mosse ---------- */
let P = null, auto = 0;
function load(start, segs, pos = 0) {
  halt(); if (tween) { tween = null; view.anim = null; }
  P = { start, segs, steps: segs.flatMap((g, gi) => g.mv.map((m, j) => ({ m, gi, j }))), pos: 0 };
  jump(pos);
}
function jump(i) { if (tween) { tween = null; view.anim = null; } P.pos = Math.max(0, Math.min(i, P.steps.length)); view.s = E.run(P.start, P.steps.slice(0, P.pos).map(x => x.m)); step(); }
const segNow = () => P.segs[P.pos < P.steps.length ? P.steps[P.pos].gi : P.segs.length - 1];
function step() {
  const st = P.steps[P.pos], g = segNow(), full = S.tab === 'risolvi';
  view.arrow = st ? st.m : null; view.hl = st && g && g.hl ? E.find(view.s, g.hl) || [] : [];
  if (full) { S.pos = P.pos; save(); }
  if (!st && full && P.steps.length) party();
  dock(); nowBox(); draw();
}
function fwd(cb) { if (tween) settle(); const st = P.steps[P.pos]; if (!st) return halt(); view.hl = []; turn(st.m, () => { P.pos++; step(); cb && cb(); }); }
function rew() { halt(); if (tween) settle(); if (!P.pos) return; const m = P.steps[P.pos - 1].m; view.hl = []; turn(E.inv(m), () => { P.pos--; step(); }); }
function halt() { if (auto) { clearTimeout(auto); auto = 0; } }
function play() {
  if (auto) { halt(); return dock(); }
  if (P.pos >= P.steps.length) jump(0);
  const go = () => { fwd(() => { auto = P.pos < P.steps.length && auto ? setTimeout(go, SPEED[S.speed] * .9) : 0; dock(); }); };
  auto = setTimeout(go, 60); dock();
}

/* ---------- comandi sotto il cubo ---------- */
function dock() {
  const el = $('#dock'), act = document.activeElement, keep = el.contains(act) && act.dataset.a;
  if (S.tab === 'risolvi' && !S.run) el.innerHTML = '<p class="cap"><span>Tocca gli adesivi per colorarli, trascina per girare il cubo</span></p>';
  else if (S.tab === 'palestra') {
    const h = S.hint && plan[0], won = E.stageOf(view.s) >= goal();
    el.innerHTML = `<div class="cap" aria-live="polite">${won ? `<b>${ico('check')}</b><span>Fatto in ${S.n} mosse!</span>` : h ? `<b>${h.m.replace("'", '′')}</b><span>${words(h.m)}</span>` : `<span>Mosse: ${S.n}. Trascina una faccia oppure usa i tasti.</span>`}</div>
    <div class="pad">${['', "'"].map(x => 'LRUDFBy'.split('').map(f => `<button data-a="mv" data-v="${f + x}" aria-label="${f + x}: ${words(f + x)}" class="${h && h.m[0] === f && (h.m[1] === '2' || (h.m[1] || '') === x) ? 'hot' : ''}">${f}${x && '′'}</button>`).join('')).join('')}</div>`;
  } else {
    const st = P.steps[P.pos], n = P.steps.length;
    el.innerHTML = `<div class="cap" aria-live="${auto ? 'off' : 'polite'}">${!n ? '<span>Trascina il cubo per guardarlo da ogni lato</span>' : st ? `<b>${st.m.replace("'", '′')}</b><span>${words(st.m)}<small>Mossa ${P.pos + 1} di ${n}</small></span>` : `<b>${ico('check')}</b><span>Fatto<small>${n} ${n === 1 ? 'mossa' : 'mosse'}</small></span>`}</div>
    ${n ? `<div class="keys"><button data-a="restart" aria-label="Ricomincia">${ico('again')}</button><button data-a="rew" aria-label="Mossa indietro" ${P.pos ? '' : 'disabled'}>${ico('back')}</button>
      <button class="go" data-a="fwd" ${st ? '' : 'disabled'}>Avanti${ico('next')}</button>
      <button data-a="play" aria-label="${auto ? 'Pausa' : 'Riproduci tutto'}">${ico(auto ? 'stop' : 'play')}</button><button data-a="speed" class="spd" aria-label="Velocità: ${S.speed}">${S.speed}</button></div>` : ''}`;
  }
  if (keep) { const b = el.querySelector(`[data-a="${keep}"]${act.dataset.v ? `[data-v="${act.dataset.v}"]` : ''}`); b && b.focus({ preventScroll: true }); }
}

/* ---------- miniature ---------- */
const KEEP = (() => { const c = [4,13,22,31,40,49], x = [28,30,32,34,25,16,43,52], a = [27,29,33,35,24,26,15,17,42,44,51,53], m = [21,23,12,14,39,41,48,50], y = [1,3,5,7], l = [19,10,37,46];
  const two = [...c, ...x, ...a, ...m]; return [[...c, ...x], [...c, ...x], [...c, ...x, ...a], two, [...two, ...y], [...two, ...y, ...l]]; })();
const masked = k => k > 5 ? E.SOLVED.slice() : E.SOLVED.map((c, i) => KEEP[k].includes(i) ? c : '.');
const kaseSegs = c => c[2].map(([txt, a]) => ({ txt, mv: E.list(a) }));
function base(k) { return k === 0 ? E.run(masked(0), 'F2 R2 B2 L2') : masked(k); }
function goalState(L) { return L.k === undefined ? (L.moves ? E.run(E.SOLVED, 'R') : E.SOLVED) : L.k === 6 ? E.run(E.SOLVED, E.invAll(kaseSegs(LESSONS[9].cases[0]).flatMap(g => g.mv))) : base(L.k); }
function minis() { document.querySelectorAll('canvas[data-l]').forEach(c => { const L = LESSONS[c.dataset.l], g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); drawCube(g, c.width, c.height, { s: goalState(L), yaw: HOME[0], pitch: L.below ? -.55 : .55, zoom: 1.08 }); }); }

/* ---------- pannelli ---------- */
function showKase(i) {
  S.kase = i; const L = LESSONS[S.lesson], c = L.cases[i], segs = kaseSegs(c); if (L.k > 1 && L.k < 6 && L.k !== 4 && L.k !== 5) segs.forEach(g => g.hl = null);
  load(E.run(base(L.k), E.invAll(segs.flatMap(g => g.mv))), segs);
}
function nowBox() {
  const el = $('#now'); if (!el) return;
  const g = segNow(), s0 = P.steps.findIndex(x => P.segs[x.gi] === g), cur = P.pos - s0;
  const row = (g, s) => `<div class="chips">${g.mv.map((m, j) => chip(m, s + j < P.pos ? 'old' : s + j === P.pos ? 'cur' : '', `data-a="jump" data-v="${s + j}"`)).join('')}</div>`;
  if (S.tab === 'risolvi') {
    if (P.pos >= P.steps.length) { el.innerHTML = `<h1>${P.steps.length ? 'Cubo risolto!' : 'Questo cubo è già risolto'}</h1><p class="lead">${P.steps.length ? `Ce l'hai fatta in ${P.steps.length} mosse. Mescolalo di nuovo e prova a fare da solo le prime tappe.` : 'Mescolalo e inserisci i nuovi colori.'}</p>`; }
    else { const k = g.st; el.innerHTML = `<div class="bar" role="img" aria-label="Tappa ${k + 1} di 8">${LESSONS.slice(2).map((_, i) => { const n = P.steps.filter(x => P.segs[x.gi].st === i).length, d = P.steps.slice(0, P.pos).filter(x => P.segs[x.gi].st === i).length; return `<i class="${i === k ? 'on' : ''}"><u style="width:${n ? d / n * 100 : i < k ? 100 : 0}%"></u></i>`; }).join('')}</div>
      <h1>${LESSONS[k + 2].t}</h1><p class="sub">Tappa ${k + 1} di 8. ${LESSONS[k + 2].goal}</p><p class="lead">${g.txt}</p>${row(g, s0)}
      <p class="links"><button data-a="jump" data-v="${s0}" ${cur ? '' : 'disabled'}>Ripeti questo passaggio</button><button data-a="lesson" data-v="${k + 2}">Apri la lezione</button></p>`; }
  } else {
    let s = 0; el.innerHTML = P.segs.map(g => { const h = (g.txt ? `<p>${g.txt}</p>` : '') + row(g, s); s += g.mv.length; return h; }).join('');
  }
}
const tipBox = L => `<div class="tip">${DUMMY}<p>${L.tip}</p></div><p class="err"><b>Attenzione.</b> ${L.err}</p>`;
function impara() {
  const i = S.lesson, L = LESSONS[i];
  const strip = `<nav class="strip" aria-label="Lezioni">${LESSONS.map((l, j) => `<button data-a="lesson" data-v="${j}" ${j === i ? 'aria-current="step"' : ''}><canvas width="112" height="112" data-l="${j}"></canvas><span>${l.t}</span>${S.done.includes(j) ? `<em aria-label="completata">${ico('check')}</em>` : ''}</button>`).join('')}</nav>`;
  let mid = '';
  if (L.parts) mid = `<div class="tabs">${L.parts.map((p, j) => `<button data-a="part" data-v="${j}" aria-pressed="${j === S.kase}">${p[0]}</button>`).join('')}</div><p class="case">${L.parts[S.kase][1]}</p>`;
  else if (L.moves) mid = `<div class="moves">${'RLUDFB'.split('').map(f => `<div><b>${LAYER[f][0]}</b>${['', "'", '2'].map(x => `<button data-a="demo" data-v="${f + x}" aria-label="${words(f + x)}">${f}${x.replace("'", '′')}</button>`).join('')}</div>`).join('')}</div>`;
  else mid = `<h2>Che cosa vedi sul tuo cubo?</h2><div class="tabs">${L.cases.map((c, j) => `<button data-a="kase" data-v="${j}" aria-pressed="${j === S.kase}">${c[0]}</button>`).join('')}</div><p class="case">${L.cases[S.kase][1]}</p><div id="now"></div>`;
  $('#panel').innerHTML = `${strip}<article><h1>${L.t}</h1><p class="sub">${L.k === undefined ? 'Per cominciare.' : `Tappa ${L.k + 1} di 8.`} ${L.goal}</p>${L.text.map(p => `<p>${p}</p>`).join('')}${mid}${tipBox(L)}
    <div class="acts">${L.k === undefined ? '' : `<button data-a="train" data-v="${L.k}">Prova tu</button>`}<button class="go" data-a="learned">${i < 9 ? 'Ho capito, avanti' : 'Ora risolvo il mio cubo'}</button></div></article>`;
  minis();
  const s = $('.strip'), c = s.querySelector('[aria-current]'); s.scrollLeft = c.offsetLeft - s.clientWidth / 2 + c.offsetWidth / 2;
}
const SIDE = { F: ['Il verde davanti', 'Giallo sopra, verde verso di te.', 'U', 'R', 'D', 'L'], R: ['Il lato arancione', 'Giallo sempre sopra. Gira tutto il cubo verso sinistra: arriva l\'arancione.', 'U', 'B', 'D', 'F'],
  B: ['Il lato blu', 'Gira ancora verso sinistra: arriva il blu.', 'U', 'L', 'D', 'R'], L: ['Il lato rosso', 'Gira ancora verso sinistra: arriva il rosso.', 'U', 'F', 'D', 'B'],
  U: ['La faccia gialla', 'Torna con il verde davanti, poi inclina il cubo verso di te: il blu resta in alto, il verde in basso.', 'B', 'R', 'F', 'L'], D: ['La faccia bianca', 'Torna con il verde davanti, poi inclina il cubo all\'indietro: il verde resta in alto, il blu in basso.', 'F', 'R', 'B', 'L'] };
const CAM = { F: [-.3, .3], R: [-Math.PI/2 + .3, .3], B: [-Math.PI + .3, .3], L: [-Math.PI*1.5 + .3, .3], U: [-.25, 1.15], D: [-.25, -1.15] };
const ccol = f => E.SOLVED[E.FACES.indexOf(f) * 9 + 4];
function risolvi() {
  if (S.run) { $('#panel').innerHTML = `<article><div id="now"></div><div class="acts"><button data-a="lost">Il mio cubo è diverso</button><button data-a="newcube">Inserisci un altro cubo</button></div>
    <p class="note">Tieni sempre il centro giallo sopra. Fai la mossa rosa sul tuo cubo, poi premi Avanti e controlla che siano uguali. Se chiudi la pagina, riprendi da qui.</p></article>`; return; }
  const f = FACE_IN[S.face], b = E.FACES.indexOf(f) * 9, [t, how, ...nb] = SIDE[f], left = c => 9 - S.cells.filter(x => x === c).length, tot = S.cells.filter(c => c === '.').length;
  $('#panel').innerHTML = `<article><h1>Copia qui il tuo cubo</h1><p class="sub">Scegli un colore, poi tocca gli adesivi. I centri sono già a posto.</p>
    <div class="faces" role="group" aria-label="Facce">${FACE_IN.map((g, i) => { const k = E.FACES.indexOf(g) * 9, miss = S.cells.slice(k, k + 9).filter(c => c === '.').length; return `<button data-a="face" data-v="${i}" aria-pressed="${i === S.face}" aria-label="Faccia ${E.NAME[ccol(g)]}, ${miss ? `mancano ${miss} adesivi` : 'completa'}"><i style="background:${PAINT[ccol(g)]}"></i>${miss ? miss : ico('check')}</button>`; }).join('')}</div>
    <div class="edit"><div class="net" style="${['t','r','b','l'].map((k, i) => `--${k}:${PAINT[ccol(nb[i])]}`).join(';')}">${[...Array(9).keys()].map(i => { const c = S.cells[b + i]; return `<button data-a="cell" data-v="${b + i}" ${i === 4 ? 'disabled' : ''} class="${c === '.' ? 'no' : ''}" style="background:${c === '.' ? '' : PAINT[c]}" aria-label="Riga ${(i / 3 | 0) + 1}, colonna ${i % 3 + 1}: ${E.NAME[c] || 'vuoto'}"></button>`; }).join('')}</div>
    <div><h2>${t}</h2><p>${how}</p><p class="note">Le strisce intorno mostrano i centri delle facce vicine.</p></div></div>
    <div class="pal" role="group" aria-label="Colori">${[...'WYGBOR'].map(c => `<button data-a="color" data-v="${c}" aria-pressed="${S.color === c}" aria-label="${E.NAME[c]}, ne restano ${left(c)}"><i style="background:${PAINT[c]}"></i>${left(c)}</button>`).join('')}</div>
    <p class="err" id="msg" role="alert" hidden></p>
    <div class="acts">${S.face < 5 ? '<button data-a="nextface">Faccia successiva</button>' : ''}<button class="go" data-a="solve">${tot ? `Mancano ${tot} adesivi` : 'Risolvi passo passo'}</button></div>
    <p class="links"><button data-a="random">Usa un cubo mescolato a caso</button><button data-a="clear">Svuota tutto</button></p></article>`;
}
const goal = () => S.gym === 'all' ? 8 : +S.gym + 1;
let plan = [];
const replan = () => { try { plan = E.solve(view.s, goal()).segs.flatMap(g => g.mv.map(m => ({ m, g }))); } catch { plan = []; } };
function palestra() {
  const won = E.stageOf(view.s) >= goal(), L = S.gym === 'all' ? null : LESSONS[+S.gym + 2], h = S.hint && plan[0];
  $('#panel').innerHTML = `<article><h1>${won ? 'Ben fatto!' : 'Prova tu'}</h1>
    <p class="sub">${won ? (L ? `Hai completato "${L.t}" in ${S.n} mosse.` : `Hai risolto tutto il cubo in ${S.n} mosse.`) : L ? L.goal + ' Le tappe precedenti sono già fatte.' : 'Il cubo è tutto mescolato: riportalo in ordine.'}</p>
    <label for="gym">Che cosa vuoi allenare?</label><select id="gym"><option value="all">Il cubo intero</option>${LESSONS.slice(2).map((l, i) => `<option value="${i}" ${String(S.gym) === String(i) ? 'selected' : ''}>${i + 1}. ${l.t}</option>`).join('')}</select>
    ${h && !won ? `<div class="tip">${DUMMY}<p>${h.g ? h.g.txt : 'Torna indietro di una mossa: così riprendi la strada giusta.'}</p></div>` : ''}
    <div class="acts">${won ? '' : `<button data-a="hint" aria-pressed="${S.hint}">${S.hint ? 'Nascondi i suggerimenti' : 'Dammi un suggerimento'}</button><button data-a="undo" ${S.hist.length ? '' : 'disabled'}>Annulla mossa</button>`}<button class="${won ? 'go' : ''}" data-a="fresh">${won ? 'Un altro cubo' : 'Mescola di nuovo'}</button>
    ${won && L && +S.gym < 7 ? `<button data-a="lesson" data-v="${+S.gym + 3}">Prossima lezione</button>` : !won && L ? `<button data-a="lesson" data-v="${+S.gym + 2}">Rivedi la lezione</button>` : ''}</div>
    ${L && L.f && !won ? `<h2>Formula utile</h2>${[L.f, L.f2].filter(Boolean).map(f => `<p>${f[0]}</p>${chips(f[1])}`).join('')}` : ''}
    <p class="note">Trascina gli adesivi per girare le facce, lo sfondo per girare il cubo. Da tastiera: L R U D F B y, con Maiusc per il verso contrario.</p></article>`;
}
function guide() { const h = S.hint && E.stageOf(view.s) < goal() && plan[0]; view.arrow = h ? h.m : null; view.hl = h && h.g && h.g.hl ? E.find(view.s, h.g.hl) || [] : []; dock(); draw(); }
function fresh() { const s = S.gym === 'all' ? E.run(E.SOLVED, E.scramble()) : E.practice(+S.gym); view.s = s; S.g = s; S.n = 0; S.hist = []; replan(); save(); palestra(); guide(); }
const quarter = m => (turnOf(m) + 4) % 4, name = (f, q) => f + ['', '', '2', "'"][q];
function move(m, back) {
  if (tween) settle();
  const was = E.stageOf(view.s) >= goal(); view.hl = [];
  turn(m, () => {
    S.g = view.s; if (back) { S.n = Math.max(0, S.n - 1); } else { S.hist.push(m); S.n += m[0] !== 'y'; }
    const p = plan[0];
    if (p && p.m[0] === m[0]) { const q = (quarter(p.m) - quarter(m) + 4) % 4; if (q) p.m = name(m[0], q); else plan.shift(); }
    else if (E.stageOf(view.s) >= goal() - 1 || plan.filter(x => !x.g).length > 5) replan();
    else plan.unshift({ m: E.inv(m), g: null });
    const won = E.stageOf(view.s) >= goal(); if (!won && !plan.length) replan();
    if (won && !was) { if (S.gym === 'all') party(); else markDone(+S.gym + 2); }
    save(); if (won || was || S.hint || S.hist.length < 2) palestra(); guide();
  });
}
const FORM = LESSONS.flatMap((L, i) => [L.f, L.f2].filter(Boolean).map((f, j) => ({ f, i, j })));
function formule() {
  $('#panel').innerHTML = `<article><h1>Le formule da ricordare</h1><p class="sub">Sono ${FORM.length}, e la mossa magica torna anche dentro la croce gialla. Tocca "Guarda" per vederle sul cubo.</p>
    ${FORM.map(({ f, i }, n) => `<section class="${n === S.f ? 'sel' : ''}"><div><h2>${f[0]}</h2><button data-a="form" data-v="${n}" aria-pressed="${n === S.f}">Guarda</button></div><p>${f[2]}</p>${chips(f[1])}</section>`).join('')}
    <p class="note">Tieni sempre il giallo sopra.</p></article>`;
}
function showForm(n) { S.f = n; const { f, i } = FORM[n], k = LESSONS[i].k, mv = E.list(f[1]); load(E.run(base(k), E.invAll(mv)), [{ txt: '', mv }]); }

/* ---------- navigazione ---------- */
function go(tab, top = true) {
  halt(); if (tween) { tween = null; view.anim = null; } bits = []; S.tab = tab; view.hl = []; view.arrow = null;
  document.body.dataset.tab = tab + (tab === 'risolvi' && !S.run ? '-edit' : '');
  document.querySelectorAll('header [data-a=tab]').forEach(b => b.dataset.v === tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  let cam = HOME;
  if (tab === 'impara') {
    const L = LESSONS[S.lesson]; S.kase = Math.min(S.kase, (L.cases || L.parts || [0]).length - 1); impara();
    if (L.cases) showKase(S.kase); else { load(E.SOLVED.slice(), []); if (L.parts) part(S.kase); }
  } else if (tab === 'risolvi') {
    risolvi();
    if (S.run) load(S.run, E.solve(S.run).segs, S.pos); else { view.s = S.cells; cam = CAM[FACE_IN[S.face]]; dock(); }
  } else if (tab === 'palestra') { if (S.g) { view.s = S.g; replan(); palestra(); guide(); } else fresh(); }
  else { formule(); showForm(S.f); }
  look(...cam); save(); if (top) scrollTo(0, 0);
}
function part(j) { S.kase = j; const n = [0, 1, 2, 3][LESSONS[0].parts[j][2]]; view.hl = n === 1 ? [4,13,22,31,40,49] : (n === 2 ? E.EDGES : E.CORNERS).flat(); draw(); }
function editFace(i) { S.face = i; view.hl = []; const p = scrollY; risolvi(); scrollTo(0, p); look(...CAM[FACE_IN[i]]); save(); }
function cell(i) {
  if (i % 9 === 4) return;
  S.cells = S.cells.slice(); S.cells[i] = S.cells[i] === S.color ? '.' : S.color; view.s = S.cells; view.hl = [];
  S.face = FACE_IN.indexOf(E.FACES[i / 9 | 0]); const f = document.activeElement?.dataset?.v; risolvi(); save(); draw();
  if (f) $(`.net [data-v="${f}"]`)?.focus({ preventScroll: true });
}
const homeward = s => { for (let i = 0; i < 4 && s[22] !== 'G'; i++) s = E.ap(s, 'y'); return s; };
const DO = {
  tab: v => go(v), lesson: v => { S.lesson = +v; S.kase = 0; go('impara'); },
  kase: v => { S.kase = +v; const p = scrollY; impara(); showKase(+v); scrollTo(0, p); save(); $(`[data-a=kase][data-v="${v}"]`).focus({ preventScroll: true }); },
  part: v => { S.kase = +v; const p = scrollY; impara(); part(+v); scrollTo(0, p); $(`[data-a=part][data-v="${v}"]`).focus({ preventScroll: true }); },
  demo: v => { load(E.SOLVED.slice(), [{ txt: '', mv: [v] }]); setTimeout(() => S.lesson === 1 && P.pos === 0 && P.steps[0]?.m === v && fwd(), 550); },
  learned: () => { markDone(S.lesson); if (S.lesson < 9) DO.lesson(S.lesson + 1); else go('risolvi'); },
  train: v => { S.gym = v; S.g = null; S.hint = false; go('palestra'); },
  form: v => { showForm(+v); const p = scrollY; formule(); scrollTo(0, p); play(); $(`[data-a=form][data-v="${v}"]`).focus({ preventScroll: true }); },
  jump: v => { halt(); jump(+v); }, restart: () => { halt(); jump(0); }, rew, fwd: () => { halt(); fwd(); }, play,
  speed: () => { const k = Object.keys(SPEED); S.speed = k[(k.indexOf(S.speed) + 1) % 3]; save(); dock(); },
  face: v => editFace(+v), nextface: () => editFace(S.face + 1), cell: v => cell(+v),
  color: v => { S.color = v; const p = scrollY; risolvi(); scrollTo(0, p); save(); $(`.pal [data-v="${v}"]`).focus({ preventScroll: true }); },
  clear: () => { S.cells = blank(); view.s = S.cells; editFace(0); },
  random: () => { S.cells = E.run(E.SOLVED, E.scramble()); view.s = S.cells; editFace(S.face); },
  solve: () => {
    const say = (t, idx = []) => { const m = $('#msg'); m.textContent = t; m.hidden = false; view.hl = idx; draw(); m.scrollIntoView({ block: 'nearest' }); };
    const miss = S.cells.indexOf('.');
    if (miss >= 0) { editFace(FACE_IN.indexOf(E.FACES[miss / 9 | 0])); return say('In questa faccia ci sono ancora adesivi vuoti.'); }
    const e = E.validate(S.cells); if (e) { if (e.idx.length) editFace(FACE_IN.indexOf(E.FACES[e.idx[0] / 9 | 0])); return say(e.txt, e.idx); }
    S.run = S.cells; S.pos = 0; go('risolvi');
  },
  lost: () => { S.cells = homeward(view.s); S.run = null; S.face = 0; go('risolvi'); }, newcube: () => { S.cells = blank(); S.run = null; S.face = 0; go('risolvi'); },
  mv: v => move(v), undo: () => { if (tween) settle(); const m = S.hist.pop(); if (m) move(E.inv(m), true); }, fresh,
  hint: () => { S.hint = !S.hint; save(); palestra(); guide(); }, straight: () => look(...(S.tab === 'risolvi' && !S.run ? CAM[FACE_IN[S.face]] : HOME))
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) DO[b.dataset.a](b.dataset.v); });
document.addEventListener('change', e => { if (e.target.id === 'gym') { S.gym = e.target.value; S.hint = false; fresh(); $('#gym').focus({ preventScroll: true }); } });
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || /SELECT|INPUT/.test(e.target.tagName)) return;
  if (S.tab === 'palestra') { const k = e.key.toLowerCase(), f = k === 'y' ? 'y' : k.toUpperCase(); if (f.length === 1 && 'LRUDFBy'.includes(f)) move(f + (e.shiftKey ? "'" : '')); }
  else if (P && P.steps.length && !(S.tab === 'risolvi' && !S.run)) { if (e.key === 'ArrowRight') { halt(); fwd(); } if (e.key === 'ArrowLeft') rew(); }
});

/* ---------- dita e mouse sul cubo ---------- */
let drag = null;
const inside = ([x, y], p) => { let c = false; for (let i = 0, j = 3; i < 4; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0]-p[i][0]) * (y-p[i][1]) / (p[j][1]-p[i][1]) + p[i][0]) c = !c; return c; };
const spot = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
cv.addEventListener('pointerdown', e => { const p = spot(e); if (tween && S.tab === 'palestra') return; cv.setPointerCapture(e.pointerId); const h = last.hits.find(h => inside(p, h[1])); drag = { p, o: p, i: h ? h[0] : -1, mode: '' }; });
cv.addEventListener('pointermove', e => {
  if (!drag) return; const p = spot(e), dx = p[0] - drag.o[0], dy = p[1] - drag.o[1];
  if (!drag.mode) {
    if (Math.hypot(dx, dy) < 9) return; drag.mode = 'orbit';
    if (S.tab === 'palestra' && drag.i >= 0) {
      const q = FL[drag.i], c = q.p.map((v, j) => v + q.n[j]*.5), a0 = last.cam.to(c);
      const best = [q.r, q.r.map(v => -v), q.d, q.d.map(v => -v)].map(t => { const b = last.cam.to(c.map((v, j) => v + t[j])), x = b[0]-a0[0], y = b[1]-a0[1]; return { t, s: (x*dx + y*dy) / Math.hypot(x, y) }; }).sort((a, b) => b.s - a.s)[0].t;
      const n = q.n, ax = [n[1]*best[2]-n[2]*best[1], n[2]*best[0]-n[0]*best[2], n[0]*best[1]-n[1]*best[0]], k = E.dot(q.p, ax);
      if (k) { const w = ax.map(v => v * k + 0), f = [...E.FACES].find(f => E.dot(E.V[f][0], w) === 1); drag = null; return move(f + (k > 0 ? "'" : '')); }
    }
  }
  glide = null; view.yaw += (p[0] - drag.p[0]) * .009; view.pitch = Math.max(-1.4, Math.min(1.4, view.pitch + (p[1] - drag.p[1]) * .009)); drag.p = p; draw();
});
cv.addEventListener('pointerup', () => { if (drag && !drag.mode && drag.i >= 0 && S.tab === 'risolvi' && !S.run) cell(drag.i); drag = null; });
cv.addEventListener('pointercancel', () => { drag = null; });
const ro = new ResizeObserver(() => draw()); ro.observe(cv);
$('#logo').innerHTML = DUMMY + $('#logo').innerHTML;
go(S.tab, false);
}
