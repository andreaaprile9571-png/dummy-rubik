// Esegui con: node --test
const test = require('node:test'), assert = require('node:assert');
const E = require('../engine.js');

test('risolve cubi mescolati a caso', () => {
  for (let i = 0; i < 500; i++) {
    const s = E.run(E.SOLVED, E.scramble());
    assert.equal(E.validate(s), null);
    const moves = E.solve(s).segs.flatMap(g => g.mv);
    assert.equal(E.stageOf(E.run(s, moves)), 8);
  }
});
test('ogni tappa di allenamento si completa', () => {
  for (let k = 0; k < 8; k++) for (let i = 0; i < 20; i++) assert.ok(E.stageOf(E.solve(E.practice(k), k + 1).end) > k);
});
test('riconosce i cubi impossibili', () => {
  const swap = (a, b) => { const s = E.SOLVED.slice(); [s[a], s[b]] = [s[b], s[a]]; return s; };
  assert.match(E.validate(swap(7, 19)).txt, /capovolto/);
  assert.match(E.validate(swap(10, 19)).txt, /scambiati/);
  const t = E.SOLVED.slice(); [t[8], t[9], t[20]] = [t[9], t[20], t[8]];
  assert.match(E.validate(t).txt, /ruotato/);
});
