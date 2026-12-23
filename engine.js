// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is Tea Valley a strategy game people play twice, that still teaches marginal product, the shutdown choice, entry and exit, and land rent through play?
// Date: 2026-12-18
// The rules of Tea Valley with no drawing in them: the valley, the market, the deck, a season's
// resolution, the rivals' decisions. Seeded and deterministic: a valley code gives the same map,
// the same deck and the same rivals, so the same choices always give the same game. The game
// (index.html) draws from it; evidence/sim.js plays it thousands of times. Numbers come from
// config.js; nothing here is tuned by hand.
(function (root) {
  'use strict';

  // ---- Valley codes: six letters, consonant-vowel three times --------------------------------
  const CONS = 'BDGHKLMNPRST', VOW = 'AEIOU', CODES = 216000; // 60 syllables, cubed
  /** The code for valley number n (0 to 215999). */
  function encode(n) {
    n = ((n % CODES) + CODES) % CODES;
    let s = '';
    for (let i = 0; i < 3; i++) { const d = n % 60; n = Math.floor(n / 60); s += CONS[Math.floor(d / 5)] + VOW[d % 5]; }
    return s;
  }
  /** The valley number for a code, or null when it is not one. */
  function decode(code) {
    code = String(code || '').toUpperCase().replace(/[^A-Z]/g, '');
    if (code.length !== 6) return null;
    let n = 0;
    for (let i = 2; i >= 0; i--) {
      const c = CONS.indexOf(code[i * 2]), w = VOW.indexOf(code[i * 2 + 1]);
      if (c < 0 || w < 0) return null;
      n = n * 60 + c * 5 + w;
    }
    return n;
  }
  const SHAPES = ['gorge', 'plain', 'rivers'];
  const shapeOf = n => SHAPES[n % 3];

  function prng(seed) { // mulberry32
    let s = seed | 0;
    return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), s | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const mix = n => { n = Math.imul(n ^ (n >>> 16), 0x45d9f3b); n = Math.imul(n ^ (n >>> 16), 0x45d9f3b); return (n ^ (n >>> 16)) | 0; };

  // ---- Hex grid: pointy hexes, odd rows shifted half a tile right ------------------------------
  const ROWS = 11, COLS = 13;
  const offsets = r => (r & 1) ? [[0, -1], [0, 1], [-1, 0], [-1, 1], [1, 0], [1, 1]] : [[0, -1], [0, 1], [-1, -1], [-1, 0], [1, -1], [1, 0]];
  const cube = (r, c) => { const x = c - (r - (r & 1)) / 2; return [x, -x - r, r]; };
  const hexDist = (a, b) => { const p = cube(a[0], a[1]), q = cube(b[0], b[1]); return Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2])); };

  /** Make valley number n's map: kinds row by row, its rivers, market, bridge and starting land. */
  function makeMap(n, data) {
    const rnd = prng(mix(n * 7919 + 1013));
    const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
    const shape = shapeOf(n);
    const kind = [];
    for (let r = 0; r < ROWS; r++) { kind.push([]); for (let c = 0; c < COLS; c++) kind[r].push((r === 0 || r === ROWS - 1 || c === 0 || c === COLS - 1) ? '~' : 'H'); }
    const inside = (r, c) => r >= 1 && r <= ROWS - 2 && c >= 1 && c <= COLS - 2;
    const nb = (r, c) => offsets(r).map(([dr, dc]) => [r + dr, c + dc]);
    const same = (a, b) => a[0] === b[0] && a[1] === b[1];
    function path(from, to) {
      const out = [from]; let cur = from, guard = 0;
      while (!same(cur, to) && guard++ < 80) {
        const d = hexDist(cur, to);
        const opts = nb(cur[0], cur[1]).filter(p => inside(p[0], p[1]) && hexDist(p, to) === d - 1);
        const down = opts.filter(p => p[0] > cur[0]);
        const pool = down.length && rnd() < 0.7 ? down : opts;
        cur = pool[Math.floor(rnd() * pool.length)];
        out.push(cur);
      }
      return out;
    }
    const join = (...parts) => parts.reduce((a, p) => a.concat(a.length ? p.slice(1) : p), []);
    let rivers;
    if (shape === 'gorge') {
      const top = [1, ri(5, 6)], mid = [5, ri(4, 7)], bot = [ROWS - 2, ri(5, 7)];
      rivers = [{ pts: join(path(top, mid), path(mid, bot)), top: true, bottom: true }];
    } else if (shape === 'plain') {
      const top = [1, ri(2, 4)], w1 = [4, ri(6, 8)], w2 = [6, ri(3, 5)], bot = [ROWS - 2, ri(6, 8)];
      rivers = [{ pts: join(path(top, w1), path(w1, w2), path(w2, bot)), top: true, bottom: true }];
    } else {
      const conf = [5, ri(5, 7)], a = [1, ri(2, 3)], b = [1, ri(9, 10)], bot = [ROWS - 2, ri(5, 7)];
      rivers = [{ pts: path(a, conf), top: true, bottom: false }, { pts: path(b, conf), top: true, bottom: false }, { pts: path(conf, bot), top: false, bottom: true }];
    }
    const riverSet = new Set();
    for (const rv of rivers) for (const [r, c] of rv.pts) { riverSet.add(r + ',' + c); kind[r][c] = (r === 1 || r === ROWS - 2) ? 'r' : 'R'; }
    const riverList = [...riverSet].map(s => s.split(',').map(Number));
    const distRiver = (r, c) => Math.min(...riverList.map(p => hexDist([r, c], p)));
    for (let r = 1; r < ROWS - 1; r++) for (let c = 1; c < COLS - 1; c++) {
      if (kind[r][c] !== 'H') continue;
      const d = distRiver(r, c);
      const p = shape === 'gorge' ? (d === 1 ? 0.5 : 0) : shape === 'plain' ? (d === 1 ? 1 : d === 2 ? 0.6 : 0) : (d === 1 ? 0.85 : d === 2 ? 0.12 : 0);
      if (rnd() < p) kind[r][c] = 'V';
    }
    // the market: a valley-floor tile beside the river, near the middle
    const cands = [];
    for (let r = 3; r <= 7; r++) for (let c = 2; c < COLS - 2; c++) if (kind[r][c] === 'V' && nb(r, c).some(([a, b]) => kind[a][b] === 'R')) cands.push([r, c, hexDist([r, c], [5, 6]) + rnd() * 0.5]);
    if (!cands.length) for (let r = 3; r <= 7; r++) for (let c = 2; c < COLS - 2; c++) if (kind[r][c] !== '~' && kind[r][c] !== 'r' && kind[r][c] !== 'R' && nb(r, c).some(([a, b]) => kind[a][b] === 'R')) cands.push([r, c, hexDist([r, c], [5, 6]) + rnd() * 0.5]);
    cands.sort((a, b) => a[2] - b[2]);
    const market = cands[0].slice(0, 2);
    kind[market[0]][market[1]] = 'M';
    const bridge = nb(market[0], market[1]).filter(([a, b]) => kind[a][b] === 'R').sort((a, b) => a[0] - b[0])[0];
    // your first terrace: valley floor beside the market (made so if there is none)
    let mine = nb(market[0], market[1]).filter(([a, b]) => kind[a][b] === 'V');
    if (!mine.length) { mine = nb(market[0], market[1]).filter(([a, b]) => kind[a][b] === 'H'); if (mine.length) kind[mine[0][0]][mine[0][1]] = 'V'; }
    mine.sort((a, b) => (a[0] - b[0]) || (a[1] - b[1]));
    const you = mine[Math.floor(rnd() * mine.length)];
    // forest on some hillside, never beside the market
    for (let r = 1; r < ROWS - 1; r++) for (let c = 1; c < COLS - 1; c++) if (kind[r][c] === 'H' && hexDist([r, c], market) > 1 && rnd() < 0.13) kind[r][c] = 'F';
    return { kind, rivers, market, bridge, you, shape };
  }

  // ---- The deck ---------------------------------------------------------------------------------
  /**
   * The season deck, built so its rules always hold: the first `quiet` seasons are fair weather;
   * crazes and slumps are at least `gap` seasons apart and never on the last two seasons; and one
   * slump falls on season `late` or after, when the valley is crowded and a slump bites.
   * Card i is drawn in season i + 1.
   */
  function makeDeck(n, data, seasons, quiet, gap, late) {
    const rnd = prng(mix(n * 104729 + 77));
    const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    let cards = [];
    for (const d of data.DECK) for (let i = 0; i < d.n; i++) cards.push({ kind: d.kind, title: d.title, line: d.line });
    while (cards.length < seasons) cards.push({ ...data.DECK.find(d => d.kind === 'fair'), n: undefined });
    while (cards.length > seasons) { const i = cards.map(c => c.kind).lastIndexOf('fair'); cards.splice(i >= 0 ? i : cards.length - 1, 1); }
    const isBig = c => c.kind === 'craze' || c.kind === 'slump';
    const big = shuffle(cards.filter(isBig)), fair = cards.filter(c => c.kind === 'fair'), other = shuffle(cards.filter(c => !isBig(c) && c.kind !== 'fair'));
    // Every set of slots for the big cards that keeps the spacing; one picked at random.
    const lo = Math.min(quiet, seasons - 1), hi = Math.max(lo, seasons - 3), sets = [];
    (function pick(from, got) {
      if (got.length === big.length) { if (!late || !big.some(c => c.kind === 'slump') || got[got.length - 1] + 1 >= late) sets.push(got.slice()); return; }
      for (let s = from; s <= hi; s++) { got.push(s); pick(s + gap, got); got.pop(); }
    })(lo, []);
    let slots = sets.length ? sets[Math.floor(rnd() * sets.length)] : null;
    if (!slots) { slots = []; const step = big.length > 1 ? (hi - lo) / (big.length - 1) : 0; for (let i = 0; i < big.length; i++) slots.push(Math.round(lo + i * step)); }
    // The late slump: when no slump landed on a late slot, swap one into the last big slot.
    if (late && big.some(c => c.kind === 'slump') && !big.some((c, i) => c.kind === 'slump' && slots[i] + 1 >= late)) {
      const s = big.map(c => c.kind).lastIndexOf('slump'), e = big.length - 1;
      [big[s], big[e]] = [big[e], big[s]];
    }
    const out = new Array(seasons).fill(null);
    slots.forEach((s, i) => { out[s] = big[i]; });
    const open = shuffle(out.map((c, i) => (c || i < quiet ? -1 : i)).filter(i => i >= 0));
    other.forEach(c => { const s = open.length ? open.pop() : out.indexOf(null); out[s] = c; });
    for (let i = 0; i < seasons; i++) if (!out[i]) out[i] = fair.pop() || { ...data.DECK.find(d => d.kind === 'fair'), n: undefined };
    return out.map((c, i) => ({ ...c, id: i }));
  }

  // ---- A game ------------------------------------------------------------------------------------
  /**
   * Make a game. data = { CONFIG, YIELDS, TEMPERS, GROWERS, DECK, TILE_NAMES }.
   * opts.code (six letters) or opts.seed picks the valley.
   */
  function create(data, opts) {
    opts = opts || {};
    const C = data.CONFIG, Y = data.YIELDS, TEMP = data.TEMPERS;
    const v = k => C[k].value;
    let num = opts.code != null ? decode(opts.code) : null;
    if (num == null) num = (((opts.seed != null ? opts.seed : C.seed) | 0) % CODES + CODES) % CODES;
    const code = encode(num), map = makeMap(num, data);
    const base = land => v(land === 'R' ? 'leaseR' : land === 'V' ? 'leaseV' : 'leaseH');
    const ask = { R: base('R'), V: base('V'), H: base('H') };
    /** The asking lease for a kind of land this season. */
    const reserve = land => ask[land];

    // ---- the board ----
    const tiles = [], byId = {};
    const use = { R: 0, V: 0, H: 0 }, N = data.TILE_NAMES;
    function nameFor(land) {
      const i = use[land]++;
      if (land === 'H') return N.H.first[i % N.H.first.length] + ' ' + N.H.second[(i * 5 + Math.floor(i / N.H.first.length)) % N.H.second.length];
      return N[land][i % N[land].length];
    }
    map.kind.forEach((row, r) => row.forEach((ch, c) => {
      const land = (ch === 'R' || ch === 'V' || ch === 'H') ? ch : null;
      const t = { id: r + ',' + c, r, c, kind: ch, land, owner: null, leaseLeft: 0, lease: 0, pickers: 0, imp: {}, name: land ? nameFor(land) : null, flag: null, since: 0 };
      tiles.push(t); byId[t.id] = t;
    }));
    const tileAt = (r, c) => byId[r + ',' + c] || null;
    const tileById = id => byId[id] || null;
    const neighbours = t => offsets(t.r).map(([dr, dc]) => tileAt(t.r + dr, t.c + dc)).filter(Boolean);
    const free = () => tiles.filter(t => t.land && !t.owner);
    const held = who => tiles.filter(t => t.owner === who);

    // ---- the growers ----
    const growers = {}, order = [];
    data.GROWERS.forEach((g, i) => {
      growers[g.id] = {
        id: g.id, name: g.name, colour: g.colour, you: !!g.you, face: g.face || 0, index: i,
        temper: g.temper || null, T: g.temper ? TEMP[g.temper] : null,
        lines: { up: g.up, down: g.down, out: g.out },
        purse: g.you ? v('startPurse') : g.purse, startPurse: g.you ? v('startPurse') : g.purse,
        status: (g.you || g.start) ? 'settled' : 'waiting', // waiting, road, settled, gone
        arrived: (g.you || g.start) ? 1 : 0, left: 0, bust: false, busts: 0, turned: false, roadLeft: 0,
        last: null, history: [], peak: 0, everHill: false, landSeasons: { R: 0, V: 0, H: 0 },
      };
      order.push(g.id);
    });
    const G = id => growers[id];
    function lease(t, who, amount, season) {
      t.owner = who; t.leaseLeft = v('leaseSeasons'); t.lease = amount; t.pickers = 0; t.since = season; t.flag = null;
      if (t.land === 'H') G(who).everHill = true;
    }
    function release(t) { t.owner = null; t.leaseLeft = 0; t.lease = 0; t.pickers = 0; t.flag = null; }
    lease(tileAt(map.you[0], map.you[1]), 'you', reserve('V'), 1);
    { // starting rivals: two on the upper river, one on the lower
      const rs = tiles.filter(t => t.land === 'R').sort((a, b) => (a.r - b.r) || (a.c - b.c));
      for (const g of data.GROWERS) {
        if (!g.start) continue;
        const want = g.start;
        const pool = g.id === data.GROWERS.find(x => x.start).id ? rs.filter(t => !t.owner) : rs.filter(t => !t.owner).reverse();
        let got = 0;
        for (const t of pool) { if (got >= want) break; if (got && !neighbours(t).some(x => x.owner === g.id)) continue; lease(t, g.id, reserve('R'), 1); t.leaseLeft = v('leaseSeasons') - got; got++; }
      }
    }

    // ---- the numbers of one terrace ----
    const S = {
      code, num, shape: map.shape, rivers: map.rivers, market: map.market, bridge: map.bridge,
      season: 0, price: 0, level: 0, wage: v('wage'), wageAdd: 0, card: null,
      deck: makeDeck(num, data, v('seasons'), v('quietStart'), v('bigGap'), C.lateSlump ? v('lateSlump') : 0), discard: [], effects: [],
      lastBaskets: v('openingBaskets'), supply: v('openingBaskets') / v('basketsPerCoin'), ask, asks: [],
      prices: [], history: [], phase: 'plan', over: false, exits: [],
      mods: { blight: null, rains: 0 }, roadNow: 0,
      pending: [], myClaim: null, built: [], contests: [],
      bench: { filled: v('startPurse'), rule: v('startPurse') }, startTile: map.you[0] + ',' + map.you[1],
      youTerraces: {}, landKept: { R: [0, 0], V: [0, 0], H: [0, 0] }, ledger: null,
    };
    /** Baskets the k-th picker (1-based) brings on tile t (improvements and this season's card included when mods given). */
    function tileMp(t, k, mods) {
      const base = Y[t.land][k - 1] || 0;
      let b = base + (t.imp.irr ? 1 : 0);
      if (mods && mods.blight === t.land) b = Math.floor(b / 2);
      if (mods && mods.rains) b += mods.rains;
      return b;
    }
    const sellAt = (t, P) => P + (t.imp.shed ? 1 : 0);
    const wageOn = t => S.wage - (t.imp.track ? v('trackSave') : 0);
    /** The picker rule: send another while her baskets fetch more than her wage. */
    function rule(t, P, mods) {
      let n = 0;
      while (n < v('maxPickers') && tileMp(t, n + 1, mods) * sellAt(t, P) > wageOn(t)) n++;
      return n;
    }
    /** Takings less wages for n pickers at price P. */
    function operating(t, P, n, mods) { let s = 0; for (let k = 1; k <= n; k++) s += tileMp(t, k, mods) * sellAt(t, P) - wageOn(t); return s; }
    /** One terrace's season: what it picked, took, paid and kept. */
    function terrace(t, n, P, mods) {
      let b = 0; for (let k = 1; k <= n; k++) b += tileMp(t, k, mods);
      const claimed = !t.owner && S.myClaim && S.myClaim.tile === t.id;
      const takings = b * sellAt(t, P), wages = n * wageOn(t), ls = claimed ? S.myClaim.bid : t.owner ? t.lease : askFor(t);
      return { land: t.land, pickers: n, baskets: b, takings, wages, lease: ls, kept: takings - wages - ls };
    }
    /** A tile's asking lease: its land's, plus the landlord's share of what its improvements add at this price. */
    function askFor(t) {
      if (!t.imp || !(t.imp.irr || t.imp.shed || t.imp.track)) return reserve(t.land);
      const P = S.price, plain = { land: t.land, imp: {} };
      const extra = operating(t, P, rule(t, P), null) - operating(plain, P, rule(plain, P), null);
      return reserve(t.land) + Math.max(0, Math.round(v('leaseShare') * extra));
    }
    /** What a tile would keep in a season at price P, worked by the rule, at its asking lease. */
    function wouldKeep(t, P, mods) { return operating(t, P, rule(t, P, mods), mods) - askFor(t); }
    /** The same for plain land of a kind, no improvements. */
    function landKeep(land, P) { const t = { land, imp: {} }; return operating(t, P, rule(t, P), null) - reserve(land); }
    function avgPrice() { const w = S.prices.slice(-v('avgWindow')); return w.length ? w.reduce((a, b) => a + b, 0) / w.length : S.price; }
    function forecast(g) {
      const P = S.price, avg = avgPrice(), prev = S.prices.length > 1 ? S.prices[S.prices.length - 2] : P;
      switch (g.T.forecast) {
        case 'low': return Math.min(P, avg);
        case 'trend': return P + Math.max(0, P - prev);
        case 'avg': return avg;
        default: return (P + avg) / 2;
      }
    }
    /** A rival's view of a tile: takings less wages a season at its forecast, and that less the asking lease. */
    function valueFor(g, t) {
      const f = forecast(g), op = operating(t, f, rule(t, f), null);
      return { op, keep: op - askFor(t) };
    }
    function bidFor(g, t, op) {
      const step = v('bidStep'), share = g.T.bid * (g.T.love && t.land === g.T.love ? 1.15 : 1);
      return Math.max(askFor(t), Math.floor(op * share / step) * step);
    }
    function bestFor(g, filter) {
      const mine = held(g.id);
      let best = null;
      for (const t of free()) {
        if (t.flag || (S.myClaim && S.myClaim.tile === t.id)) continue;
        if (g.T.lands.indexOf(t.land) < 0) continue;
        if (filter && !filter(t)) continue;
        const val = valueFor(g, t), near = mine.some(m => neighbours(m).includes(t)) ? 1 : 0;
        const love = g.T.love && t.land === g.T.love ? 12 : 0;
        const score = val.keep + love + near * 3;
        if (!best || score > best.score || (score === best.score && (t.r - best.t.r || t.c - best.t.c) < 0)) best = { t, ...val, score };
      }
      return best;
    }

    // ---- posting a season: the card, the price, the rivals' moves at the new price ----
    function post() {
      const ev = [];
      S.season++;
      S.mods = { blight: null, rains: 0 }; S.roadNow = 0;
      S.card = S.deck.shift() || { kind: 'fair', title: 'Fair weather', line: 'Nothing new.', id: -1 };
      S.discard.push(S.card);
      const k = S.card.kind;
      if (k === 'craze') S.effects.push({ kind: 'craze', shift: v('crazeShift'), left: v('crazeSeasons') });
      if (k === 'slump') S.effects.push({ kind: 'slump', shift: -v('slumpShift'), left: v('slumpSeasons') });
      if (k === 'blight') S.mods.blight = 'H';
      if (k === 'rains') S.mods.rains = 1;
      if (k === 'wage') S.wageAdd += v('wageRise');
      if (k === 'road') S.roadNow = v('roadCaravans');
      S.wage = v('wage') + S.wageAdd;
      S.level = v('demandBase') + S.effects.reduce((a, e) => a + e.shift, 0);
      // The market remembers: the weight of harvests moves part way toward last season's each season.
      if (S.season > 1) S.supply += v('supplyDrift') * (S.lastBaskets / v('basketsPerCoin') - S.supply);
      // A slump's first season cuts demand deeper when needed, so the price falls to slumpPrice:
      // the season the shutdown choice is real. Its later seasons fall back to slumpShift.
      if (k === 'slump' && C.slumpPrice && Math.round(S.level - S.supply) > v('slumpPrice')) {
        const deeper = Math.round(S.level - S.supply) - v('slumpPrice');
        S.effects[S.effects.length - 1].extra = -deeper; S.level -= deeper;
      }
      S.price = Math.max(v('priceMin'), Math.min(v('priceMax'), Math.round(S.level - S.supply)));
      S.prices.push(S.price);
      // Landlords ask more for land that earns more: part way toward a share of what it would
      // keep before the lease at this season's price, never below the base.
      if (S.season > 1) {
        for (const land of ['R', 'V', 'H']) {
          const plain = { land, imp: {} }, target = Math.max(base(land), v('leaseShare') * operating(plain, S.price, rule(plain, S.price), null));
          ask[land] = Math.max(base(land), Math.round(ask[land] + v('leaseDrift') * (target - ask[land])));
        }
      }
      S.asks.push({ ...ask });
      S.effectsNow = S.effects.map(e => ({ kind: e.kind, left: e.left }));
      for (const e of S.effects) { e.left--; e.extra = 0; }
      S.effects = S.effects.filter(e => e.left > 0);
      S.myClaim = null; S.built = []; S.contests = [];
      if (S.season === 1) { setRivalPickers(); S.phase = 'plan'; return ev; }
      for (const id of order) { // a grower who left may try again, with fresh savings
        const g = G(id);
        if (g.you || g.status !== 'gone' || !g.left || S.season - g.left < v('returnSeasons')) continue;
        g.status = 'waiting'; g.purse = Math.round(g.startPurse * v('returnPurse')); g.returns = (g.returns || 0) + 1;
      }

      // 1. Leases that ran out: each rival renews land worth keeping at the price it now expects.
      for (const id of order) {
        const g = G(id);
        if (g.you || g.status !== 'settled') continue;
        for (const t of held(id).filter(t => t.leaseLeft <= 0)) {
          // The coming season is at the price already posted; the rest of the lease at its forecast.
          const now = operating(t, S.price, rule(t, S.price, S.mods), S.mods) - askFor(t), val = valueFor(g, t), L = v('leaseSeasons');
          val.keep = (now + (L - 1) * val.keep) / L;
          if (val.keep >= g.T.renew && g.purse >= 0) { t.leaseLeft = v('leaseSeasons'); t.lease = askFor(t); ev.push({ type: 'renew', who: id, tile: t.id }); }
          else { release(t); ev.push({ type: 'letgo', who: id, tile: t.id, keep: Math.round(val.keep) }); S.exits.push({ season: S.season, who: id, price: S.price, card: S.card.kind, keepNow: Math.round(now) }); }
        }
        if (!held(id).length) { g.status = 'gone'; g.left = S.season; ev.push({ type: 'leave', who: id, hill: g.everHill }); lastRow().departures.push(id); }
      }
      S.pending = held('you').filter(t => t.leaseLeft <= 0).map(t => t.id);
      // 2. Caravans on the road arrive and choose land.
      for (const id of order) {
        const g = G(id);
        if (g.status !== 'road') continue;
        if (--g.roadLeft > 0) continue;
        const b = bestFor(g);
        if (!b || b.keep <= 0) { g.status = 'gone'; g.turned = true; g.left = S.season; ev.push({ type: 'turnback', who: id }); continue; }
        g.status = 'settled'; g.arrived = S.season; g.bust = false;
        b.t.flag = { who: id, bid: bidFor(g, b.t, b.op), arrival: true };
        ev.push({ type: 'arrive', who: id, tile: b.t.id });
        lastRow().arrivals.push(id);
      }
      // 3. Settled rivals with coins to spare eye more land, and build where it pays.
      for (const id of order) {
        const g = G(id);
        if (g.you || g.status !== 'settled' || g.arrived === S.season) continue;
        for (let k2 = 0; k2 < g.T.claims; k2++) {
          if (held(id).length + flagsOf(id) >= g.T.maxTiles) break;
          if (g.T.slumpOnly && S.price > avgPrice()) break;
          const b = bestFor(g);
          if (!b || b.keep <= g.T.margin || g.purse < askFor(b.t) + g.T.buffer + flagsOf(id) * 20) break;
          b.t.flag = { who: id, bid: bidFor(g, b.t, b.op) };
          ev.push({ type: 'claim', who: id, tile: b.t.id, keep: Math.round(b.keep) });
        }
        const bd = rivalBuild(g);
        if (bd) ev.push(bd);
      }
      // 4. Word of land that pays sets caravans on the road.
      const P = S.price;
      let bestKeep = -1e9;
      for (const t of free()) if (!t.flag) bestKeep = Math.max(bestKeep, wouldKeep(t, P));
      let want = S.roadNow ? S.roadNow : bestKeep > 0 ? Math.min(v('maxCaravans'), 1 + Math.floor(bestKeep / v('caravanPer'))) : 0;
      const room = free().filter(t => !t.flag).length;
      let going = 0;
      for (const id of order) {
        if (want <= 0 || going >= room - 1) break;
        const g = G(id);
        if (g.status !== 'waiting') continue;
        if (!S.roadNow) {
          if (g.T.slumpOnly && !(S.prices.length >= 3 && P < avgPrice() - 0.5)) continue;
          const b = bestFor(g);
          if (!b || b.keep <= g.T.enter) continue;
        }
        g.status = 'road'; g.roadLeft = v('roadSeasons'); want--; going++;
        ev.push({ type: 'road', who: id, keep: Math.round(bestKeep), byRoad: !!S.roadNow });
      }
      setRivalPickers();
      S.phase = 'plan';
      return ev;
    }
    const flagsOf = id => tiles.filter(t => t.flag && t.flag.who === id).length;
    function rivalBuild(g) {
      const f = forecast(g);
      let best = null;
      for (const t of held(g.id)) {
        if (t.leaseLeft < 2) continue;
        const base = operating(t, f, rule(t, f), null);
        for (const [key, cost] of [['irr', v('irrCost')], ['shed', v('shedCost')], ['track', v('trackCost')]]) {
          if (t.imp[key]) continue;
          t.imp[key] = true; const withIt = operating(t, f, rule(t, f), null); delete t.imp[key];
          const gain = (withIt - base) * t.leaseLeft - cost * g.T.build;
          if (gain > 0 && g.purse >= cost + g.T.buffer + 20 && (!best || gain > best.gain)) best = { t, key, cost, gain };
        }
      }
      if (!best) return null;
      best.t.imp[best.key] = true; g.purse -= best.cost;
      return { type: 'build', who: g.id, tile: best.t.id, what: best.key, cost: best.cost };
    }
    function setRivalPickers() {
      for (const t of tiles) {
        if (t.owner && t.owner !== 'you') t.pickers = rule(t, S.price, S.mods);
        if (t.flag) t.flag.pickers = rule(t, S.price, S.mods);
      }
    }
    const lastRow = () => S.history[S.history.length - 1] || { arrivals: [], departures: [] };

    // ---- your moves ----
    const planning = () => S.phase === 'plan';
    const yours = t => t && (t.owner === 'you' || (S.myClaim && S.myClaim.tile === t.id));
    function setPickers(id, n) {
      const t = tileById(id);
      if (!planning() || !yours(t)) return false;
      t.pickers = Math.max(0, Math.min(v('maxPickers'), n));
      return true;
    }
    /** 'ok', or why not: 'no' (not free land), 'one' (one claim a season), 'purse'. */
    function canClaim(id) {
      const t = tileById(id);
      if (!planning() || !t || !t.land || t.owner) return 'no';
      if (S.myClaim) return 'one';
      if (G('you').purse < askFor(t)) return 'purse';
      return 'ok';
    }
    function claim(id, bid) {
      if (canClaim(id) !== 'ok') return false;
      const t = tileById(id);
      S.myClaim = { tile: id, bid: Math.max(askFor(t), bid || askFor(t)) };
      t.pickers = 0;
      return true;
    }
    function setBid(bid) {
      if (!planning() || !S.myClaim) return false;
      const t = tileById(S.myClaim.tile);
      S.myClaim.bid = Math.max(askFor(t), Math.min(askFor(t) + 200, bid));
      return true;
    }
    function unclaim() {
      if (!planning() || !S.myClaim) return false;
      const t = tileById(S.myClaim.tile); t.pickers = 0; S.myClaim = null;
      return true;
    }
    const IMPS = { irr: 'irrCost', shed: 'shedCost', track: 'trackCost' };
    function canBuild(id, key) {
      const t = tileById(id);
      if (!planning() || !t || t.owner !== 'you' || t.imp[key]) return 'no';
      if (G('you').purse < v(IMPS[key])) return 'purse';
      return 'ok';
    }
    function build(id, key) {
      if (canBuild(id, key) !== 'ok') return false;
      const t = tileById(id); t.imp[key] = true; G('you').purse -= v(IMPS[key]); S.built.push({ tile: id, key });
      return true;
    }
    function unbuild(id, key) {
      const i = S.built.findIndex(b => b.tile === id && b.key === key);
      if (!planning() || i < 0) return false;
      const t = tileById(id); delete t.imp[key]; G('you').purse += v(IMPS[key]); S.built.splice(i, 1);
      return true;
    }
    function decideLease(id, renew) {
      const t = tileById(id);
      if (!planning() || !S.pending.includes(id)) return false;
      if (renew) { t.leaseLeft = v('leaseSeasons'); t.lease = askFor(t); } else release(t);
      S.pending = S.pending.filter(x => x !== id);
      return true;
    }

    // ---- the bell ----
    function ring() {
      if (!planning() || S.pending.length) return null;
      const P = S.price, contests = [];
      // Claims: a contested tile goes to the higher sealed offer; a tie stays with the rival.
      if (S.myClaim) {
        const t = tileById(S.myClaim.tile), fl = t.flag, mine = S.myClaim.bid;
        const n = t.pickers;
        if (fl && fl.bid >= mine) {
          contests.push({ tile: t.id, you: mine, them: fl.bid, who: fl.who, won: false });
          t.pickers = 0;
        } else {
          if (fl) {
            contests.push({ tile: t.id, you: mine, them: fl.bid, who: fl.who, won: true });
            t.flag = null;
            const g = G(fl.who), b = bestFor(g);
            if (b && b.keep > (fl.arrival ? 0 : g.T.margin)) b.t.flag = { who: fl.who, bid: bidFor(g, b.t, b.op), arrival: fl.arrival, moved: t.id };
            else if (fl.arrival) { g.status = 'gone'; g.turned = true; g.left = S.season; if (S.nextRow) S.nextRow.arrivals = S.nextRow.arrivals.filter(x => x !== fl.who); contests[contests.length - 1].turned = true; }
          }
          lease(t, 'you', fl ? mine : askFor(t), S.season); t.pickers = n;
        }
      }
      for (const t of tiles) if (t.flag) { const who = t.flag.who; lease(t, who, askFor(t), S.season); }
      S.contests = contests;
      setRivalPickers();
      // The harvest.
      const rows = {};
      let total = 0;
      for (const id of order) {
        const g = G(id);
        if (g.status !== 'settled') continue;
        const ts = held(id).map(t => {
          const res = terrace(t, t.pickers, P, S.mods);
          res.tile = t.id; res.idleKept = -t.lease; res.ruleN = rule(t, P, S.mods);
          res.ruleKept = terrace(t, res.ruleN, P, S.mods).kept;
          total += res.baskets;
          S.landKept[t.land][0] += res.kept; S.landKept[t.land][1]++;
          g.landSeasons[t.land]++;
          return res;
        });
        const sum = ts.reduce((a, r) => a + r.kept, 0);
        g.purse += sum; g.last = { kept: sum, terraces: ts };
        rows[id] = g.last;
      }
      // Benchmarks on the same seasons: your land with every slot filled; the rule on your first terrace.
      const st = tileById(S.startTile), plain = { land: st.land, imp: {} };
      S.bench.filled += held('you').reduce((a, t) => a + terrace(t, v('maxPickers'), P, S.mods).kept, 0);
      S.bench.rule += operating(plain, P, rule(plain, P, S.mods), S.mods) - reserve(st.land);
      for (const r of (rows.you ? rows.you.terraces : [])) {
        const yt = S.youTerraces[r.tile] || (S.youTerraces[r.tile] = { land: r.land, kept: 0, seasons: 0 });
        yt.kept += r.kept; yt.seasons++;
      }
      for (const t of tiles) if (t.owner) t.leaseLeft--;
      S.lastBaskets = total;
      const settled = order.filter(id => G(id).status === 'settled').length;
      S.history.push({
        season: S.season, price: P, card: S.card.kind, baskets: total, growers: settled, arrivals: [], departures: [],
        keep: { R: landKeep('R', P), V: landKeep('V', P), H: landKeep('H', P) },
        op: { R: landKeep('R', P) + reserve('R'), V: landKeep('V', P) + reserve('V'), H: landKeep('H', P) + reserve('H') }, ask: { ...ask },
        idleH: rule({ land: 'H', imp: {} }, P, S.mods) === 0, workR: rule({ land: 'R', imp: {} }, P, S.mods) > 0,
        wage: S.wage, effect: (S.effectsNow || []).map(e => e.kind).join(',') || null,
      });
      // carry this season's arrivals into its row (they were noted on the row before)
      S.ledger = { season: S.season, price: P, wage: S.wage, rows, contests, baskets: total };
      S.phase = 'ledger';
      return S.ledger;
    }

    /** After the ledger: busts, then the next season posted and the rivals' moves at its price. */
    function rivals() {
      if (S.phase !== 'ledger') return null;
      const ev = [], row = S.history[S.history.length - 1];
      for (const id of order) {
        const g = G(id);
        if (g.status !== 'settled') continue;
        g.history.push({ season: S.season, kept: g.last ? g.last.kept : 0, purse: g.purse });
        g.peak = Math.max(g.peak, g.purse);
        if (!g.you && g.purse < 0) {
          const ts = held(id).map(t => t.id);
          for (const t of held(id)) release(t);
          g.status = 'gone'; g.left = S.season; g.bust = true; g.busts++; row.departures.push(id);
          ev.push({ type: 'bust', who: id, tiles: ts, purse: g.purse, hill: g.everHill });
        }
      }
      if (S.season >= v('seasons')) { S.phase = 'over'; S.over = true; ev.push({ type: 'end' }); return ev; }
      // the next season's row collects arrivals and departures as they happen
      S.history.push({ season: S.season + 1, pendingRow: true, arrivals: [], departures: [] });
      const ev2 = post();
      const pr = S.history.pop();
      S.nextRow = { arrivals: pr.arrivals, departures: pr.departures };
      return ev.concat(ev2);
    }
    // arrivals and departures noted during post() belong to the season they happen in
    const ring0 = ring;
    function ringWithRow() {
      const led = ring0();
      if (led && S.nextRow) { const row = S.history[S.history.length - 1]; row.arrivals.push(...S.nextRow.arrivals); row.departures.push(...S.nextRow.departures); S.nextRow = null; }
      return led;
    }

    /** Every grower who ever farmed here, richest first. */
    function standings() {
      return order.map(G).filter(g => g.arrived > 0).sort((a, b) => b.purse - a.purse)
        .map((g, i) => ({ id: g.id, purse: g.purse, rank: i + 1, status: g.status, bust: g.bust }));
    }
    function score() { return { you: G('you').purse, filled: S.bench.filled, rule: S.bench.rule }; }

    post(); // season 1
    return {
      S, tiles, growers, order, G, tileById, tileAt, neighbours, held, free,
      tileMp, rule, operating, terrace, wouldKeep, landKeep, reserve, askFor, forecast, avgPrice, valueFor,
      bestFor, bidFor,
      setPickers, canClaim, claim, setBid, unclaim, canBuild, build, unbuild, decideLease,
      ring: ringWithRow, rivals, standings, score, v, code, num, shape: map.shape,
      remaining: () => S.deck.map(c => c.kind),
    };
  }

  const api = { create, encode, decode, shapeOf, CODES };
  root.TeaEngine = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
