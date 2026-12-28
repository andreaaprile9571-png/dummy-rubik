// Dummy Rubik: modello del cubo, controlli e risolutore "a strati".
// Il cubo si tiene sempre con il giallo sopra e il bianco sotto.
// Stato: 54 colori, facce nell'ordine U R F D L B, 9 adesivi per faccia (righe, viste da fuori).
{
const V = {
  U: [[0,1,0],[1,0,0],[0,0,1]], R: [[1,0,0],[0,0,-1],[0,-1,0]], F: [[0,0,1],[1,0,0],[0,-1,0]],
  D: [[0,-1,0],[1,0,0],[0,0,-1]], L: [[-1,0,0],[0,0,1],[0,-1,0]], B: [[0,0,-1],[-1,0,0],[0,-1,0]]
}; // normale, verso destra, verso il basso
const FACES = 'URFDLB', SOLVED = 'YOGWRB'.split('').flatMap(c => Array(9).fill(c));
const dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
const FL = [...FACES].flatMap(f => [...Array(9).keys()].map(i => {
  const [n, r, d] = V[f], c = i % 3 - 1, w = Math.floor(i / 3) - 1;
  return { n, r, d, p: n.map((x, k) => x + r[k]*c + d[k]*w) };
}));
const key = (p, n) => p.join() + '|' + n.join();
const at = new Map(FL.map((f, i) => [key(f.p.map(x => x + 0), f.n.map(x => x + 0)), i]));
const cw = (v, a) => { const k = dot(a, v), c = cross(v, a); return v.map((_, i) => a[i]*k + c[i] + 0); };
const P = {};
for (const m of [...FACES, 'y']) {
  const a = m === 'y' ? [0,1,0] : V[m][0], one = FL.map((_, i) => i);
  FL.forEach((f, i) => { if (m === 'y' || dot(f.p, a) === 1) one[at.get(key(cw(f.p, a), cw(f.n, a)))] = i; });
  const two = one.map(i => one[i]);
  P[m] = one; P[m + '2'] = two; P[m + "'"] = two.map(i => one[i]);
}
const ap = (s, m) => P[m].map(i => s[i]);
const list = a => Array.isArray(a) ? a : a.split(' ').filter(Boolean);
const run = (s, a) => list(a).reduce(ap, s);
const inv = m => m[1] === "'" ? m[0] : m[1] === '2' ? m : m + "'";
const invAll = a => list(a).slice().reverse().map(inv);

const CORNERS = [[8,9,20],[6,18,38],[0,36,47],[2,45,11],[29,26,15],[27,44,24],[33,53,42],[35,17,51]];
const EDGES = [[5,10],[7,19],[3,37],[1,46],[32,16],[28,25],[30,43],[34,52],[23,12],[21,41],[50,39],[48,14]];
const NAME = { Y: 'giallo', W: 'bianco', G: 'verde', B: 'blu', O: 'arancione', R: 'rosso' };
const say = cs => { const n = cs.map(c => NAME[c]); return n.slice(0, -1).join(', ') + ' e ' + n[n.length - 1]; };
const id = cs => [...cs].sort().join('');
const find = (s, cs) => (cs.length === 3 ? CORNERS : EDGES).find(q => id(q.map(i => s[i])) === id(cs));

const mid = f => FACES.indexOf(f) * 9 + 4;
const ok = (s, L) => L.every(i => s[i] === s[Math.floor(i / 9) * 9 + 4]);
const X = [28,30,32,34,25,16,43,52];                                   // croce bianca
const C1 = [27,29,33,35,24,26,15,17,42,44,51,53];                      // angoli bianchi
const M = [21,23,12,14,39,41,48,50];                                   // secondo strato
const YE = [1,3,5,7], YS = [19,10,37,46];
const TESTS = [
  s => YE.every(i => s[i] === 'W') || ok(s, X), s => ok(s, X), s => ok(s, C1), s => ok(s, M), s => ok(s, YE), s => ok(s, YS),
  s => CORNERS.slice(0, 4).every(q => id(q.map(i => s[i])) === id(q.map(i => s[Math.floor(i / 9) * 9 + 4]))),
  s => ok(s, [0,2,6,8,18,20])
];
// quante tappe (0-8) sono già a posto
const stageOf = s => { let k = 0; if (ok(s, X)) k = 1; while (k < 8 && TESTS[k](s)) k++; return k; };

const SEXY = "R U R' U'", ALG = {
  destra: "U R U' R' U' F' U F", sinistra: "U' L' U L U F U' F'", croce: "F R U R' U' F'",
  lati: "R U R' U R U2 R' U", angoli: "U R U' L' U R' U' L", gira: "R' D' R D"
};

const petals = s => YE.filter(i => s[i] === 'W').length;
const DAISY = ['U','R','F','L','D'].flatMap(f => [f, f + "'", f + '2']);
function petalSearch(s) {
  const goal = petals(s) + 1, path = [];
  const dfs = (t, d) => {
    if (petals(t) >= goal) return true;
    if (!d) return false;
    for (const m of DAISY) {
      if (path.length && path[path.length - 1][0] === m[0]) continue;
      path.push(m); if (dfs(ap(t, m), d - 1)) return true; path.pop();
    }
    return false;
  };
  for (let d = 1; d < 7; d++) for (const y of ['', 'y', "y'", 'y2']) {
    if (y && d < 2) continue;
    path.length = 0; if (y) path.push(y);
    if (dfs(y ? ap(s, y) : s, y ? d - 1 : d)) return path.slice();
  }
}
// la combinazione più corta "gira il cubo + gira sopra" che soddisfa la condizione
function setup(s, test, spin = true, top = true) {
  let best;
  for (const y of spin ? ['', 'y', "y'", 'y2'] : ['']) for (const u of top ? ['', 'U', "U'", 'U2'] : ['']) {
    const mv = [y, u].filter(Boolean);
    if ((!best || mv.length < best.length) && test(run(s, mv))) best = mv;
  }
  return best;
}

function solve(start, upto = 8) {
  let s = start.slice(), guard = 0; const segs = [];
  const seg = (st, txt, mv, hl) => { mv = list(mv); if (mv.length) segs.push({ st, txt, mv, hl }); s = run(s, mv); };
  const tick = () => { if (++guard > 80) throw Error('irrisolvibile'); };
  const c = i => s[i], cen = f => s[mid(f)];

  if (upto > 0 && !ok(s, X)) while (petals(s) < 4) {
    tick();
    const had = YE.filter(i => c(i) === 'W').map((i) => s[{1:46,3:37,5:10,7:19}[i]]), mv = petalSearch(s), t = run(s, mv);
    const nu = YE.filter(i => t[i] === 'W').map(i => t[{1:46,3:37,5:10,7:19}[i]]).find(x => !had.includes(x));
    seg(0, `Porta in alto lo spigolo ${say(['W', nu])}: diventa il petalo numero ${petals(s) + 1}.`, mv, ['W', nu]);
  }
  if (upto > 1) while (!ok(s, X)) {
    tick();
    const mv = setup(s, t => t[7] === 'W' && t[19] === t[22]), t = run(s, mv), hl = ['W', t[19]];
    seg(1, `Allinea il petalo ${say(hl)} con il centro ${NAME[t[19]]}.`, mv, hl);
    seg(1, `I due adesivi ${{G:'verdi',B:'blu',O:'arancioni',R:'rossi'}[t[19]]} si toccano: gira due volte la faccia davanti e il bianco scende.`, 'F2', hl);
  }
  if (upto > 2) while (!ok(s, C1)) {
    tick();
    const fits = t => id([t[8], t[9], t[20]]) === id(['W', t[22], t[13]]);
    let mv = setup(s, fits), hl;
    const twisted = setup(s, t => id([t[29], t[26], t[15]]) === id(['W', t[22], t[13]]) && t[29] !== 'W', true, false);
    if (twisted && (!mv || twisted.length < mv.length)) mv = twisted;
    if (mv) {
      const t = run(s, mv); hl = ['W', t[22], t[13]];
      seg(2, `Porta l'angolo ${say(hl)} davanti a destra, ${mv === twisted ? 'dove sta il suo posto' : 'sopra il suo posto'}.`, mv, hl);
      let n = 0; for (let q = s; !(q[29] === 'W' && q[26] === q[22] && q[15] === q[13]); q = run(q, SEXY)) if (++n > 6) throw Error('irrisolvibile');
      seg(2, n === 1 ? "Fai la mossa magica una volta: l'angolo entra al suo posto." : `Ripeti la mossa magica ${n} volte: l'angolo entra e si raddrizza.`, Array(n).fill(SEXY).join(' '), hl);
    } else {
      mv = setup(s, t => [t[29], t[26], t[15]].includes('W') && !(t[29] === 'W' && t[26] === t[22] && t[15] === t[13]), true, false);
      const t = run(s, mv); hl = [t[29], t[26], t[15]];
      seg(2, `L'angolo ${say(hl)} è nel posto sbagliato. Portalo davanti a destra.`, mv, hl);
      seg(2, 'Una mossa magica lo fa uscire e salire in alto.', SEXY, hl);
    }
  }
  if (upto > 3) while (!ok(s, M)) {
    tick();
    let mv = setup(s, t => t[7] !== 'Y' && t[19] !== 'Y' && t[19] === t[22]);
    if (mv) {
      const t = run(s, mv), hl = [t[19], t[7]], right = t[7] === t[13];
      seg(3, `Allinea lo spigolo ${say(hl)} con il centro ${NAME[t[19]]} davanti.`, mv, hl);
      seg(3, `Sopra ha il ${NAME[t[7]]}, che sta a ${right ? 'destra' : 'sinistra'}: usa la formula verso ${right ? 'destra' : 'sinistra'}.`, right ? ALG.destra : ALG.sinistra, hl);
    } else {
      mv = setup(s, t => t[23] !== 'Y' && t[12] !== 'Y' && !(t[23] === t[22] && t[12] === t[13]), true, false);
      const t = run(s, mv), hl = [t[23], t[12]];
      seg(3, `Lo spigolo ${say(hl)} è incastrato male. Portalo davanti a destra.`, mv, hl);
      seg(3, 'La formula verso destra lo fa uscire in alto.', ALG.destra, hl);
    }
  }
  if (upto > 4) while (!ok(s, YE)) {
    tick();
    const n = YE.filter(i => c(i) === 'Y').length;
    const line = c(1) === c(7) && c(1) === 'Y' || c(3) === c(5) && c(3) === 'Y';
    if (n) seg(4, line ? 'Vedi una linea gialla: mettila orizzontale davanti a te.' : 'Vedi una L gialla: mettila in alto a sinistra.', setup(s, line ? t => t[3] === 'Y' && t[5] === 'Y' : t => t[1] === 'Y' && t[3] === 'Y', false));
    seg(4, !n ? 'Solo il centro è giallo: fai la formula una prima volta.' : line ? 'Fai la formula: la linea diventa una croce.' : 'Fai la formula: la L diventa una linea.', ALG.croce);
  }
  if (upto > 5) while (!ok(s, YS)) {
    tick();
    const good = t => YS.filter(i => t[i] === t[Math.floor(i / 9) * 9 + 4]).length;
    let mv = setup(s, t => good(t) === 4, false);
    if (mv) { seg(5, 'Gira sopra: tutti i lati combaciano con i centri.', mv); break; }
    mv = setup(s, t => good(t) === 2 && t[10] === t[13] && t[46] === t[49]);
    if (mv) { seg(5, 'Due lati vicini combaciano: tienili uno dietro e uno a destra.', mv); seg(5, 'Fai la formula: si scambiano gli altri due.', ALG.lati); }
    else {
      seg(5, 'Combaciano solo due lati opposti: mettili davanti e dietro.', setup(s, t => t[19] === t[22] && t[46] === t[49]));
      seg(5, 'Fai la formula una prima volta: poi ne avrai due vicini.', ALG.lati);
    }
  }
  if (upto > 6) while (!TESTS[6](s)) {
    tick();
    const mv = setup(s, t => id([t[8], t[9], t[20]]) === id(['Y', t[13], t[22]]), true, false);
    if (mv) {
      const t = run(s, mv), hl = ['Y', t[22], t[13]];
      seg(6, `L'angolo ${say(hl)} è già al suo posto: tienilo davanti a destra.`, mv, hl);
      seg(6, 'Fai la formula: gli altri tre angoli si scambiano di posto.', ALG.angoli, hl);
    } else seg(6, 'Nessun angolo è al suo posto: fai la formula una prima volta.', ALG.angoli);
  }
  if (upto > 7) {
    while (YE.concat(0, 2, 6, 8).some(i => c(i) !== 'Y')) {
      tick();
      const mv = setup(s, t => t[8] !== 'Y', false), t = run(s, mv), hl = [t[8], t[9], t[20]];
      seg(7, `Gira solo il piano di sopra e porta davanti a destra l'angolo da sistemare: ${say(hl)}.`, mv, hl);
      const n = run(s, ALG.gira + ' ' + ALG.gira)[8] === 'Y' ? 2 : 4;
      seg(7, `Ripeti la formula ${n} volte, finché il giallo guarda in alto. Se sotto sembra tutto rotto, è normale.`, Array(n).fill(ALG.gira).join(' '), hl);
      if (guard > 60) throw Error('irrisolvibile');
    }
    const mv = setup(s, t => FL.every((_, i) => ok(t, [i])), false);
    if (!mv) throw Error('irrisolvibile');
    seg(7, 'Ultimo giro del piano di sopra: cubo risolto!', mv);
  }
  return { segs, end: s };
}

function validate(s) {
  const bad = (txt, idx = []) => ({ txt, idx });
  for (const k of 'YWGBOR') { const n = s.filter(x => x === k).length; if (n !== 9) return bad(`Hai messo ${n} adesivi di colore ${NAME[k]}: devono essere 9. Ricontrolla le facce.`); }
  const info = {};
  for (const [kind, slots] of [['spigolo', EDGES], ['angolo', CORNERS]]) {
    const seen = {}, perm = []; let twist = 0;
    for (const q of slots) {
      const cs = q.map(i => s[i]), j = slots.findIndex(z => id(z.map(i => SOLVED[i])) === id(cs) && new Set(cs).size === q.length);
      if (j < 0) return bad(`Uno ${kind === 'angolo' ? 'degli angoli' : 'degli spigoli'} ha i colori ${say(cs)}, ma un pezzo così non esiste. È segnato in rosa: ricontrollalo.`, q);
      const home = slots[j].map(i => SOLVED[i]), r = cs.indexOf(home[0]);
      if (q.length === 3 && cs[(r + 1) % 3] !== home[1]) return bad(`L'angolo ${say(cs)} ha due colori scambiati fra loro. È segnato in rosa: ricontrollalo.`, q);
      if (seen[j]) return bad(`Il pezzo ${say(cs)} compare due volte. Le due copie sono segnate in rosa: una è sbagliata.`, [...q, ...seen[j]]);
      seen[j] = q; perm.push(j); twist += r;
    }
    let par = 0; perm.forEach((a, i) => { for (let k = i + 1; k < perm.length; k++) if (perm[k] < a) par ^= 1; });
    info[kind] = { par, twist };
  }
  const sure = ' Ricontrolla i colori. Se sono giusti, il cubo è stato smontato e rimontato male: va smontato e rimesso a posto.';
  if (info.angolo.twist % 3) return bad('Un angolo risulta ruotato su sé stesso, cosa impossibile girando le facce.' + sure);
  if (info.spigolo.twist % 2) return bad('Uno spigolo risulta capovolto, cosa impossibile girando le facce.' + sure);
  if (info.angolo.par !== info.spigolo.par) return bad('Due pezzi risultano scambiati fra loro, cosa impossibile girando le facce.' + sure);
  return null;
}
function scramble(n = 22) {
  const out = []; while (out.length < n) { const f = FACES[Math.random() * 6 | 0]; if (out.length && out[out.length - 1][0] === f) continue; out.push(f + ['', "'", '2'][Math.random() * 3 | 0]); }
  return out;
}
// cubo casuale con le prime k tappe già fatte
function practice(k) { for (;;) { const e = solve(run(SOLVED, scramble()), k).end; if (stageOf(e) === k) return e; } }

const api = { V, FACES, FL, SOLVED, ap, run, inv, invAll, list, CORNERS, EDGES, NAME, find, stageOf, solve, validate, scramble, practice, ALG, SEXY, cw, dot, TESTS };
if (typeof module !== 'undefined') module.exports = api; else window.E = api;
}
