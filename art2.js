// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is Tea Valley a strategy game people play twice, that still teaches marginal product, the shutdown choice, entry and exit, and land rent through play?
// Date: 2026-12-18
// The full game's new pieces, drawn in code on top of art.js: growers' faces, the season deck and
// its card art, improvement icons, claim flags, the lease token and the almanac. No image files.
(function () {
  'use strict';
  const A = window.ART;
  const TAU = Math.PI * 2;
  const SKIN = ['#f1c9a5', '#e2b48e', '#c98e66', '#a8714c', '#8a5a3a', '#f5d6b8', '#d9a47c'];

  /** A grower's face under a conical hat. mood runs from -1 (glum) to 1 (beaming); face picks the features. */
  A.face = function (g, x, y, r, col, face, mood = 0, opts = {}) {
    g.save();
    if (opts.alpha != null) g.globalAlpha = opts.alpha;
    const skin = SKIN[face % SKIN.length];
    // shoulders in the grower's colour
    g.fillStyle = col[2]; g.beginPath(); g.ellipse(x, y + r * 1.15, r * 0.95, r * 0.5, 0, Math.PI, 0); g.fill();
    g.fillStyle = col[1]; g.beginPath(); g.ellipse(x, y + r * 1.18, r * 0.85, r * 0.42, 0, Math.PI, 0); g.fill();
    // head
    const hg = g.createRadialGradient(x - r * 0.25, y - r * 0.2, r * 0.1, x, y, r * 0.75);
    hg.addColorStop(0, A.mix(skin, '#ffffff', 0.25)); hg.addColorStop(1, A.mix(skin, '#000000', 0.12));
    g.fillStyle = hg; g.beginPath(); g.ellipse(x, y + r * 0.1, r * 0.62, r * 0.68, 0, 0, TAU); g.fill();
    // hair at the sides for some
    if (face % 3 === 1) { g.fillStyle = '#3a2a1a'; g.beginPath(); g.ellipse(x - r * 0.58, y + r * 0.05, r * 0.14, r * 0.3, 0.2, 0, TAU); g.ellipse(x + r * 0.58, y + r * 0.05, r * 0.14, r * 0.3, -0.2, 0, TAU); g.fill(); }
    if (face % 5 === 3) { g.fillStyle = '#6a6a6a'; g.beginPath(); g.ellipse(x - r * 0.58, y + r * 0.1, r * 0.12, r * 0.26, 0.2, 0, TAU); g.ellipse(x + r * 0.58, y + r * 0.1, r * 0.12, r * 0.26, -0.2, 0, TAU); g.fill(); }
    // cheeks
    g.fillStyle = 'rgba(230,110,90,' + (0.18 + Math.max(0, mood) * 0.2) + ')';
    g.beginPath(); g.arc(x - r * 0.36, y + r * 0.28, r * 0.13, 0, TAU); g.arc(x + r * 0.36, y + r * 0.28, r * 0.13, 0, TAU); g.fill();
    // eyes: closed happy arcs when beaming, dots otherwise
    g.strokeStyle = '#2a1a10'; g.fillStyle = '#2a1a10'; g.lineWidth = Math.max(1, r * 0.07); g.lineCap = 'round';
    const ey = y + r * 0.06;
    for (const s of [-1, 1]) {
      const ex = x + s * r * 0.24;
      if (mood > 0.6) { g.beginPath(); g.arc(ex, ey + r * 0.04, r * 0.09, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
      else { g.beginPath(); g.arc(ex, ey, r * 0.065, 0, TAU); g.fill(); }
      // brows: down at the middle when glum
      const tilt = -mood * 0.35 * s;
      g.beginPath(); g.moveTo(ex - r * 0.12, ey - r * 0.16 + tilt * r * 0.25); g.lineTo(ex + r * 0.12, ey - r * 0.16 - tilt * r * 0.25); g.stroke();
    }
    // glasses
    if (face % 4 === 1) { g.strokeStyle = '#3a3a3a'; g.lineWidth = Math.max(1, r * 0.05); for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * r * 0.24, ey, r * 0.14, 0, TAU); g.stroke(); } g.beginPath(); g.moveTo(x - r * 0.1, ey); g.lineTo(x + r * 0.1, ey); g.stroke(); }
    // mouth
    g.strokeStyle = '#6a2a1a'; g.lineWidth = Math.max(1, r * 0.07);
    const my = y + r * 0.42, mw = r * 0.2;
    g.beginPath(); g.moveTo(x - mw, my - mood * r * 0.04); g.quadraticCurveTo(x, my + mood * r * 0.16, x + mw, my - mood * r * 0.04); g.stroke();
    // moustache or beard
    if (face % 6 === 2) { g.fillStyle = '#4a3020'; g.beginPath(); g.ellipse(x - r * 0.12, my - r * 0.08, r * 0.14, r * 0.05, 0.25, 0, TAU); g.ellipse(x + r * 0.12, my - r * 0.08, r * 0.14, r * 0.05, -0.25, 0, TAU); g.fill(); }
    if (face % 7 === 4) { g.fillStyle = 'rgba(80,60,40,0.85)'; g.beginPath(); g.moveTo(x - r * 0.42, y + r * 0.35); g.quadraticCurveTo(x, y + r * 1.0, x + r * 0.42, y + r * 0.35); g.quadraticCurveTo(x, y + r * 0.62, x - r * 0.42, y + r * 0.35); g.fill(); }
    if (face % 4 === 3) { g.fillStyle = 'rgba(150,80,40,0.45)'; for (const [dx, dy] of [[-0.32, 0.2], [-0.26, 0.26], [-0.38, 0.27], [0.32, 0.2], [0.26, 0.26], [0.38, 0.27]]) { g.beginPath(); g.arc(x + dx * r, y + dy * r, r * 0.025, 0, TAU); g.fill(); } }
    // the hat: a wide cone in the grower's colour, with a band
    const hy = y - r * 0.38;
    g.fillStyle = 'rgba(0,0,0,0.18)'; g.beginPath(); g.ellipse(x, hy + r * 0.12, r * 1.02, r * 0.2, 0, 0, TAU); g.fill();
    const cg = g.createLinearGradient(x - r, 0, x + r, 0);
    cg.addColorStop(0, col[2]); cg.addColorStop(0.45, col[0]); cg.addColorStop(1, col[1]);
    g.fillStyle = cg; g.beginPath(); g.moveTo(x - r * 1.05, hy + r * 0.08); g.lineTo(x, hy - r * 0.62); g.lineTo(x + r * 1.05, hy + r * 0.08); g.quadraticCurveTo(x, hy + r * 0.26, x - r * 1.05, hy + r * 0.08); g.fill();
    g.strokeStyle = col[2]; g.lineWidth = Math.max(1, r * 0.05); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = Math.max(1, r * 0.04);
    for (const k of [0.35, 0.65]) { g.beginPath(); g.moveTo(x - r * 1.05 * (1 - k), hy - r * 0.62 * k + r * 0.08 * (1 - k)); g.lineTo(x, hy - r * 0.62); g.stroke(); }
    if (opts.cross) { g.strokeStyle = '#b53a2a'; g.lineWidth = r * 0.14; g.beginPath(); g.moveTo(x - r * 0.7, y - r * 0.5); g.lineTo(x + r * 0.7, y + r * 0.9); g.stroke(); }
    g.restore();
  };

  /** A round portrait medallion with a coloured rim. */
  A.portrait = function (g, x, y, r, col, face, mood = 0, opts = {}) {
    g.save();
    if (opts.alpha != null) g.globalAlpha = opts.alpha;
    g.fillStyle = 'rgba(20,10,0,0.3)'; g.beginPath(); g.arc(x + 1, y + 2, r + 2, 0, TAU); g.fill();
    g.fillStyle = col[1]; g.beginPath(); g.arc(x, y, r + 2, 0, TAU); g.fill();
    const bg = g.createRadialGradient(x, y - r * 0.3, 1, x, y, r);
    bg.addColorStop(0, '#fbf3df'); bg.addColorStop(1, '#e8d9b4');
    g.fillStyle = bg; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip();
    A.face(g, x, y + r * 0.12, r * 0.62, col, face, mood);
    g.restore();
    if (opts.dashed) { g.setLineDash([3, 3]); g.strokeStyle = col[2]; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r + 2, 0, TAU); g.stroke(); g.setLineDash([]); }
    if (opts.gone) { g.fillStyle = 'rgba(60,50,40,0.45)'; g.beginPath(); g.arc(x, y, r + 2, 0, TAU); g.fill(); }
    g.restore();
  };

  /** A small icon for a kind of season card. */
  A.cardIcon = function (g, x, y, s, kind, faded) {
    g.save();
    if (faded) g.globalAlpha = 0.35;
    const lw = Math.max(1.2, s * 0.12);
    g.lineCap = 'round'; g.lineJoin = 'round';
    if (kind === 'craze') { // a cup with steam
      g.fillStyle = '#b53a2a'; g.beginPath(); g.moveTo(x - s * 0.5, y - s * 0.1); g.lineTo(x + s * 0.5, y - s * 0.1); g.quadraticCurveTo(x + s * 0.45, y + s * 0.55, x, y + s * 0.55); g.quadraticCurveTo(x - s * 0.45, y + s * 0.55, x - s * 0.5, y - s * 0.1); g.fill();
      g.strokeStyle = '#b53a2a'; g.lineWidth = lw; for (const dx of [-0.18, 0.18]) { g.beginPath(); g.moveTo(x + dx * s, y - s * 0.25); g.quadraticCurveTo(x + dx * s - s * 0.15, y - s * 0.45, x + dx * s, y - s * 0.65); g.stroke(); }
    } else if (kind === 'slump') { // a falling arrow
      g.strokeStyle = '#6a5a70'; g.lineWidth = lw * 1.3; g.beginPath(); g.moveTo(x - s * 0.5, y - s * 0.45); g.lineTo(x - s * 0.05, y); g.lineTo(x + s * 0.12, y - s * 0.15); g.lineTo(x + s * 0.5, y + s * 0.4); g.stroke();
      g.fillStyle = '#6a5a70'; g.beginPath(); g.moveTo(x + s * 0.58, y + s * 0.5); g.lineTo(x + s * 0.2, y + s * 0.45); g.lineTo(x + s * 0.55, y + s * 0.12); g.fill();
    } else if (kind === 'blight') { // a wilted brown leaf
      g.fillStyle = '#8a6a30'; g.beginPath(); g.moveTo(x - s * 0.4, y - s * 0.3); g.quadraticCurveTo(x + s * 0.5, y - s * 0.4, x + s * 0.35, y + s * 0.5); g.quadraticCurveTo(x - s * 0.3, y + s * 0.3, x - s * 0.4, y - s * 0.3); g.fill();
      g.strokeStyle = '#5a3a10'; g.lineWidth = lw * 0.7; g.beginPath(); g.moveTo(x - s * 0.35, y - s * 0.25); g.quadraticCurveTo(x + s * 0.15, y, x + s * 0.32, y + s * 0.45); g.stroke();
      g.fillStyle = '#5a3a10'; for (const [dx, dy] of [[0.05, -0.1], [0.15, 0.2], [-0.12, 0.05]]) { g.beginPath(); g.arc(x + dx * s, y + dy * s, s * 0.06, 0, TAU); g.fill(); }
    } else if (kind === 'wage') { // a coin with an up arrow
      A.coin(g, x - s * 0.12, y + s * 0.1, s * 0.4);
      g.strokeStyle = '#b53a2a'; g.lineWidth = lw * 1.2; g.beginPath(); g.moveTo(x + s * 0.45, y + s * 0.45); g.lineTo(x + s * 0.45, y - s * 0.45); g.stroke();
      g.fillStyle = '#b53a2a'; g.beginPath(); g.moveTo(x + s * 0.45, y - s * 0.62); g.lineTo(x + s * 0.24, y - s * 0.3); g.lineTo(x + s * 0.66, y - s * 0.3); g.fill();
    } else if (kind === 'road') { // a wheel
      g.strokeStyle = '#6b4a2f'; g.lineWidth = lw; g.beginPath(); g.arc(x, y, s * 0.48, 0, TAU); g.stroke();
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * s * 0.48, y + Math.sin(a) * s * 0.48); g.stroke(); }
      g.fillStyle = '#6b4a2f'; g.beginPath(); g.arc(x, y, s * 0.1, 0, TAU); g.fill();
    } else if (kind === 'rains') { // a cloud with drops
      g.fillStyle = '#8fa6b8'; for (const [dx, dy, r] of [[-0.25, 0, 0.25], [0.05, -0.12, 0.3], [0.3, 0.02, 0.22]]) { g.beginPath(); g.arc(x + dx * s, y + dy * s - s * 0.1, r * s, 0, TAU); g.fill(); }
      g.strokeStyle = '#3d7fb8'; g.lineWidth = lw * 0.8; for (const dx of [-0.25, 0, 0.25]) { g.beginPath(); g.moveTo(x + dx * s, y + s * 0.25); g.lineTo(x + dx * s - s * 0.06, y + s * 0.5); g.stroke(); }
    } else { // fair weather: a sun
      g.fillStyle = '#e8b030'; g.beginPath(); g.arc(x, y, s * 0.28, 0, TAU); g.fill();
      g.strokeStyle = '#e8b030'; g.lineWidth = lw * 0.9; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.beginPath(); g.moveTo(x + Math.cos(a) * s * 0.38, y + Math.sin(a) * s * 0.38); g.lineTo(x + Math.cos(a) * s * 0.55, y + Math.sin(a) * s * 0.55); g.stroke(); }
    }
    g.restore();
  };

  /** The big art on a season card as it flies in. */
  A.cardArt = function (g, x, y, s, kind) {
    if (kind === 'craze') return A.eventArt(g, x, y, s, 'Tea craze');
    if (kind === 'slump') return A.eventArt(g, x, y, s, 'Slump');
    if (kind === 'rains') return A.eventArt(g, x, y, s, 'rain');
    if (kind === 'road') { // a road with caravans on it
      g.fillStyle = '#c8a870'; g.beginPath(); g.moveTo(x - s * 0.15, y - s * 0.6); g.lineTo(x + s * 0.15, y - s * 0.6); g.lineTo(x + s * 0.6, y + s * 0.6); g.lineTo(x - s * 0.6, y + s * 0.6); g.fill();
      g.strokeStyle = '#fbf5e4'; g.setLineDash([6, 6]); g.lineWidth = 3; g.beginPath(); g.moveTo(x, y - s * 0.55); g.lineTo(x, y + s * 0.6); g.stroke(); g.setLineDash([]);
      const cols = [['#c07fb8', '#87437f', '#4c1d47'], ['#f9d673', '#d9a12a', '#8f600c'], ['#6fd0c6', '#2f8f8a', '#15504d']];
      cols.forEach((c, i) => A.caravan(g, x - s * 0.1 + i * s * 0.12, y - s * 0.35 + i * s * 0.35, 0.5 + i * 0.25, c, i));
      return;
    }
    if (kind === 'blight') { A.drawTile(g, 'H', x, y + s * 0.1, s * 0.62, 0.74, 8, 3); A.cardIcon(g, x, y - s * 0.1, s * 0.6, 'blight'); return; }
    if (kind === 'wage') { A.picker(g, x - s * 0.3, y + s * 0.35, 1.6, ['#f08a62', '#c4462b', '#7a2212']); A.cardIcon(g, x + s * 0.25, y - s * 0.05, s * 0.6, 'wage'); return; }
    // fair weather: a sun over terraces
    g.fillStyle = '#7cb05a'; for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(x, y + s * 0.2 + i * s * 0.14, s * (0.6 - i * 0.05), s * 0.08, 0, 0, TAU); g.fill(); }
    A.cardIcon(g, x, y - s * 0.25, s * 0.8, 'fair');
  };

  /** The back of a season card: green, with a leaf. */
  A.cardBack = function (g, x, y, w, h, r = 8) {
    g.fillStyle = '#244a33'; A.rr(g, x, y, w, h, r); g.fill();
    g.strokeStyle = '#d9c38a'; g.lineWidth = 1.5; A.rr(g, x + 5, y + 5, w - 10, h - 10, r - 3); g.stroke();
    g.save(); A.rr(g, x + 5, y + 5, w - 10, h - 10, r - 3); g.clip();
    g.strokeStyle = 'rgba(217,195,138,0.18)'; g.lineWidth = 1;
    for (let i = -h; i < w + h; i += 9) { g.beginPath(); g.moveTo(x + i, y); g.lineTo(x + i - h, y + h); g.stroke(); }
    g.restore();
    A.leaf(g, x + w / 2, y + h / 2, Math.min(w, h) * 0.18, -0.6, '#8ac46a', '#d9c38a');
  };

  /** An improvement's icon: irr (irrigation), shed (drying shed), track (mule track). */
  A.impIcon = function (g, x, y, s, key, on = true) {
    g.save(); if (!on) g.globalAlpha = 0.45;
    g.lineCap = 'round'; g.lineJoin = 'round';
    if (key === 'irr') {
      g.fillStyle = '#7a5a30'; A.rr(g, x - s * 0.55, y + s * 0.1, s * 1.1, s * 0.3, s * 0.1); g.fill();
      g.fillStyle = '#4f9ad0'; A.rr(g, x - s * 0.48, y + s * 0.14, s * 0.96, s * 0.14, s * 0.06); g.fill();
      g.fillStyle = '#4f9ad0'; g.beginPath(); g.moveTo(x, y - s * 0.55); g.quadraticCurveTo(x + s * 0.28, y - s * 0.15, x, y - s * 0.02); g.quadraticCurveTo(x - s * 0.28, y - s * 0.15, x, y - s * 0.55); g.fill();
    } else if (key === 'shed') {
      g.fillStyle = '#8a5a30'; g.fillRect(x - s * 0.42, y - s * 0.1, s * 0.84, s * 0.55);
      g.fillStyle = '#5a3a1a'; g.beginPath(); g.moveTo(x - s * 0.6, y - s * 0.05); g.lineTo(x, y - s * 0.55); g.lineTo(x + s * 0.6, y - s * 0.05); g.fill();
      g.strokeStyle = '#7cb05a'; g.lineWidth = Math.max(1, s * 0.09); for (const k of [0.05, 0.25]) { g.beginPath(); g.moveTo(x - s * 0.32, y + s * k); g.lineTo(x + s * 0.32, y + s * k); g.stroke(); }
    } else {
      g.strokeStyle = '#6a6a72'; g.lineWidth = Math.max(2, s * 0.2); g.beginPath(); g.arc(x, y + s * 0.05, s * 0.36, Math.PI * 0.95, Math.PI * 2.05); g.stroke();
      g.fillStyle = '#3a3a42'; for (const a of [1.1, 1.4, 1.6, 1.9]) { g.beginPath(); g.arc(x + Math.cos(a * Math.PI) * s * 0.36, y + s * 0.05 + Math.sin(a * Math.PI) * s * 0.36, s * 0.05, 0, TAU); g.fill(); }
    }
    g.restore();
  };

  /** A pennant on a pole: a grower's claim waiting for the bell. */
  A.flag = function (g, x, y, s, col, letter, t = 0) {
    g.strokeStyle = '#4a3420'; g.lineWidth = 2 * s; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 34 * s); g.stroke();
    const wave = Math.sin(t * 4) * 2 * s;
    g.fillStyle = col[1]; g.beginPath(); g.moveTo(x, y - 34 * s); g.quadraticCurveTo(x + 12 * s, y - 32 * s + wave, x + 24 * s, y - 28 * s); g.quadraticCurveTo(x + 12 * s, y - 24 * s - wave, x, y - 20 * s); g.fill();
    g.strokeStyle = col[2]; g.lineWidth = 1; g.stroke();
    if (letter) A.text(g, letter, x + 9 * s, y - 27 * s, 9 * s, col[1] === '#e3d8bd' ? '#5a4a30' : '#ffffff', 'center', A.SLAB, 'bold');
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.ellipse(x, y, 5 * s, 2 * s, 0, 0, TAU); g.fill();
  };

  /** A brass lease token: the coins a season, with a pip for each season left. */
  A.leaseToken = function (g, x, y, r, amount, left, total, ask) {
    const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.3, 1, x, y, r);
    gr.addColorStop(0, ask ? '#fff5d8' : '#f3d98a'); gr.addColorStop(1, ask ? '#d8c8a0' : '#b88a2a');
    g.fillStyle = 'rgba(20,10,0,0.3)'; g.beginPath(); g.arc(x + 1, y + 2, r, 0, TAU); g.fill();
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    g.strokeStyle = ask ? '#9a8a6a' : '#7a5a1a'; g.lineWidth = 1.5; g.stroke();
    A.text(g, String(amount), x, y + 1, r * (String(amount).length > 2 ? 0.72 : 0.85), '#3a2410', 'center', A.SLAB, 'bold');
    for (let i = 0; i < total; i++) {
      const a = Math.PI * 0.62 + (i / Math.max(1, total - 1)) * Math.PI * 0.76, px = x + Math.cos(a) * r * 1.22, py = y + Math.sin(a) * r * 1.22;
      g.fillStyle = i < left ? '#b53a2a' : 'rgba(90,70,40,0.3)'; g.beginPath(); g.arc(px, py, Math.max(1.6, r * 0.13), 0, TAU); g.fill();
    }
  };

  /** The lease as a tag on the board: "lease 20" in words, with a pip for each season left. */
  A.leaseTag = function (g, x, y, amount, left, total) {
    const label = 'lease ' + amount; g.font = `bold 11px ${A.SLAB}`;
    const w = Math.ceil(g.measureText(label).width) + 12, h = 16, lx = x - w / 2, ly = y - h / 2;
    g.fillStyle = 'rgba(20,10,0,0.3)'; A.rr(g, lx + 1, ly + 2, w, h, 4); g.fill();
    const gr = g.createLinearGradient(0, ly, 0, ly + h); gr.addColorStop(0, '#f6e2a0'); gr.addColorStop(1, '#c99a3a');
    g.fillStyle = gr; A.rr(g, lx, ly, w, h, 4); g.fill(); g.strokeStyle = '#7a5a1a'; g.lineWidth = 1.2; g.stroke();
    A.text(g, label, x, y + 0.5, 11, '#3a2410', 'center', A.SLAB, 'bold');
    const sp = 6, x0 = x - (total - 1) * sp / 2;
    for (let i = 0; i < total; i++) { g.fillStyle = i < left ? '#b53a2a' : 'rgba(90,70,40,0.35)'; g.beginPath(); g.arc(x0 + i * sp, ly + h + 4, 2, 0, TAU); g.fill(); }
  };

  /** The grower's almanac: a small bound book. */
  A.book = function (g, x, y, s, glow = 0) {
    if (glow > 0) { const lg = g.createRadialGradient(x, y, 2, x, y, s * 1.4); lg.addColorStop(0, `rgba(255,220,120,${0.7 * glow})`); lg.addColorStop(1, 'rgba(255,220,120,0)'); g.fillStyle = lg; g.beginPath(); g.arc(x, y, s * 1.4, 0, TAU); g.fill(); }
    g.fillStyle = '#f3ead2'; A.rr(g, x - s * 0.62, y - s * 0.72, s * 1.3, s * 1.4, 3); g.fill();
    g.fillStyle = '#2f5a40'; A.rr(g, x - s * 0.7, y - s * 0.78, s * 1.3, s * 1.4, 4); g.fill();
    g.fillStyle = '#244a33'; g.fillRect(x - s * 0.7, y - s * 0.78, s * 0.2, s * 1.4);
    g.strokeStyle = '#d9c38a'; g.lineWidth = 1; A.rr(g, x - s * 0.42, y - s * 0.58, s * 0.92, s * 1.0, 2); g.stroke();
    A.leaf(g, x + s * 0.04, y - s * 0.08, s * 0.28, -0.6, '#8ac46a', '#d9c38a');
  };

  /** A small padlock for an almanac page not yet earned. */
  A.lock = function (g, x, y, s, c = '#8a7a5a') {
    g.strokeStyle = c; g.lineWidth = s * 0.18; g.beginPath(); g.arc(x, y - s * 0.15, s * 0.3, Math.PI, 0); g.stroke();
    g.fillStyle = c; A.rr(g, x - s * 0.45, y - s * 0.15, s * 0.9, s * 0.7, s * 0.1); g.fill();
  };
})();
