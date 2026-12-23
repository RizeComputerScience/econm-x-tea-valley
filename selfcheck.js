// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is Tea Valley a strategy game people play twice, that still teaches marginal product, the shutdown choice, entry and exit, and land rent through play?
// Date: 2026-12-23
// The health monitor's self-check (rize-interactive-health, SELFCHECK.md). window.__selfCheck() runs
// these checks on the live page. They read the game and build a separate valley with the engine; they
// never touch the valley being played, start sound or advance the game. Expected numbers come from the
// engine as it stood on 2026-12-23 (config.js unchanged since iteration 8): change them only with a
// deliberate change to config.js or engine.js.

/* ===================================================================
   selfcheck.js -- the health-check harness (rize-interactive-health template, verbatim).
   =================================================================== */
window.SelfCheck = (function () {
  const checks = [];
  return {
    register(name, fn) { checks.push({ name, fn }); },
    async run() {
      const out = [];
      for (const c of checks) {
        try {
          const r = await c.fn();
          if (r === true || r === undefined) out.push({ name: c.name, ok: true });
          else if (r === false) out.push({ name: c.name, ok: false, detail: 'returned false' });
          else out.push({ name: c.name, ok: !!r.ok, detail: r.detail });
        } catch (e) {
          out.push({ name: c.name, ok: false, detail: String(e) });
        }
      }
      return { ok: out.every((c) => c.ok), checks: out };
    },
  };
})();
window.__selfCheck = () => window.SelfCheck.run();

(function () {
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  SelfCheck.register('game scripts loaded', () => {
    const missing = ['CONFIG', 'YIELDS', 'TEMPERS', 'GROWERS', 'DECK', 'TILE_NAMES', 'VALLEYS', 'TeaEngine', 'ART', 'game'].filter(k => !window[k]);
    if (missing.length) return { ok: false, detail: 'missing after load: ' + missing.join(', ') + ' (a script failed to load or threw)' };
    const deck = DECK.reduce((a, d) => a + d.n, 0), seasons = CONFIG.seasons && CONFIG.seasons.value;
    if (deck !== 20 || seasons !== 20 || VALLEYS.length !== 3) return { ok: false, detail: `expected a 20-card deck, 20 seasons and 3 named valleys; got ${deck}, ${seasons}, ${VALLEYS.length}` };
    return true;
  });

  SelfCheck.register('board is drawn', () => {
    const c = document.getElementById('game');
    if (!c) return { ok: false, detail: 'no canvas#game on the page' };
    const r = c.getBoundingClientRect();
    if (r.width < 50 || r.height < 50) return { ok: false, detail: `canvas is ${Math.round(r.width)}x${Math.round(r.height)} px on screen` };
    const off = document.createElement('canvas'); off.width = 64; off.height = 36;
    const g = off.getContext('2d'); g.drawImage(c, 0, 0, 64, 36);
    const d = g.getImageData(0, 0, 64, 36).data, seen = new Set();
    for (let i = 0; i < d.length; i += 4) seen.add(`${d[i] >> 4},${d[i + 1] >> 4},${d[i + 2] >> 4}`);
    return seen.size >= 8 || { ok: false, detail: `canvas shows only ${seen.size} colours: the title or board never painted` };
  });

  SelfCheck.register('game is running', () => {
    const s = window.game.scene;
    return ['title', 'play', 'results'].includes(s) || { ok: false, detail: `game scene is ${s}, expected title, play or results` };
  });

  SelfCheck.register('valley codes decode', () => {
    for (const v of VALLEYS) {
      const back = TeaEngine.encode(TeaEngine.decode(v.code));
      if (back !== v.code) return { ok: false, detail: `${v.name} code ${v.code} comes back as ${back}, so it would open a different valley` };
    }
    return TeaEngine.decode('XXXXXX') === null || { ok: false, detail: 'a nonsense code XXXXXX decoded to a valley' };
  });

  SelfCheck.register('Heron Gorge builds the same valley and terrace numbers', () => {
    const v = TeaEngine.create({ CONFIG, YIELDS, TEMPERS, GROWERS, DECK, TILE_NAMES }, { code: 'RABABA' });
    const lands = ['R', 'V', 'H'].map(l => v.tiles.filter(t => t.land === l).length);
    if (v.tiles.length !== 143 || !same(lands, [7, 9, 72]) || v.shape !== 'gorge')
      return { ok: false, detail: `expected 143 tiles (7 riverside, 9 valley floor, 72 hillside) in a gorge; got ${v.tiles.length} (${lands.join(', ')}) in a ${v.shape}` };
    if (v.S.season !== 1 || v.S.price !== 8 || v.order.length !== 14)
      return { ok: false, detail: `expected season 1 at a price of 8 with 14 growers; got season ${v.S.season}, price ${v.S.price}, ${v.order.length} growers` };
    const r = v.tileById('2,6');
    if (!r || r.land !== 'R') return { ok: false, detail: 'tile 2,6 is not riverside any more' };
    const mp = [1, 2, 3, 4].map(k => v.tileMp(r, k)), n = v.rule(r, 8), op = v.operating(r, 8, n);
    if (!same(mp, [14, 10, 7, 4]) || n !== 4 || op !== 200)
      return { ok: false, detail: `riverside terrace at a price of 8: expected baskets 14, 10, 7, 4 per picker, 4 pickers by the rule, 200 coins kept; got ${mp.join(', ')}, ${n}, ${op}` };
    const keep = ['R', 'V', 'H'].map(l => Math.round(v.landKeep(l, 8) * 100) / 100);
    if (!same(keep, [170, 80, 34])) return { ok: false, detail: `land kept at a price of 8 (riverside, floor, hillside): expected 170, 80, 34; got ${keep.join(', ')}` };
    return true;
  });
})();
