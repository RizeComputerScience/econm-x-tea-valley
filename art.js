// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does a player come to understand marginal product, the shutdown choice, entry and exit, and land rent by growing tea against rivals for twelve seasons?
// Date: 2026-12-18
// Everything Tea Valley draws: the table, the painted hex tiles, the wooden pieces, cards, coins
// and the bell. All drawn in code on a 2D canvas; no images, no emoji, no font symbols.
// Texture randomness comes from a fixed hash so every frame and every run looks the same.
(function () {
  'use strict';
  const A = {};
  A.SLAB = 'Rockwell, "Roboto Slab", "Rockwell Nova", Georgia, serif';
  A.SERIF = '"Iowan Old Style", Palatino, "Palatino Linotype", Georgia, serif';
  A.HAND = '"Bradley Hand", Noteworthy, "Segoe Print", "Comic Sans MS", cursive';
  A.SANS = 'system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';

  // ---- helpers -------------------------------------------------------------------------------
  function hash(n) { n = (n ^ 61) ^ (n >>> 16); n = n + (n << 3); n = n ^ (n >>> 4); n = Math.imul(n, 0x27d4eb2d); n = n ^ (n >>> 15); return (n >>> 0) / 4294967296; }
  function prng(seed) { let s = seed | 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), s | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  A.hash = hash; A.prng = prng;
  function mk(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }
  A.mk = mk;
  function rr(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  A.rr = rr;
  function mix(a, b, t) {
    const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
    const r = Math.round(((pa >> 16) & 255) * (1 - t) + ((pb >> 16) & 255) * t);
    const g = Math.round(((pa >> 8) & 255) * (1 - t) + ((pb >> 8) & 255) * t);
    const bl = Math.round((pa & 255) * (1 - t) + (pb & 255) * t);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1);
  }
  A.mix = mix;
  A.font = (size, fam, weight = '', style = '') => `${style} ${weight} ${size}px ${fam}`;
  A.text = function (ctx, s, x, y, size, color, align = 'center', fam = A.SERIF, weight = '', style = '', base = 'middle') {
    ctx.font = A.font(size, fam, weight, style); ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = base;
    ctx.fillText(s, x, y);
  };
  /** Text that shrinks to fit maxW. */
  A.fitText = function (ctx, s, x, y, size, color, maxW, align = 'center', fam = A.SERIF, weight = '', style = '') {
    let sz = size; ctx.font = A.font(sz, fam, weight, style);
    while (sz > 9 && ctx.measureText(s).width > maxW) { sz -= 0.5; ctx.font = A.font(sz, fam, weight, style); }
    A.text(ctx, s, x, y, sz, color, align, fam, weight, style);
    return sz;
  };
  A.wrap = function (ctx, s, maxW, size, fam = A.SERIF, weight = '', style = '') {
    ctx.font = A.font(size, fam, weight, style);
    const out = []; let line = '';
    for (const w of s.split(' ')) {
      const t = line ? line + ' ' + w : w;
      if (ctx.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t;
    }
    if (line) out.push(line);
    return out;
  };

  // ---- grain ----------------------------------------------------------------------------------
  let grainCanvas = null;
  A.grain = function (ctx) {
    if (!grainCanvas) {
      grainCanvas = mk(128, 128); const g = grainCanvas.getContext('2d'); const id = g.createImageData(128, 128); const R = prng(9);
      for (let i = 0; i < id.data.length; i += 4) { const v = R() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 22; }
      g.putImageData(id, 0, 0);
    }
    return ctx.createPattern(grainCanvas, 'repeat');
  };

  // ---- the table -------------------------------------------------------------------------------
  const tableCache = {};
  A.table = function (ctx, w, h, scale) {
    const key = w + 'x' + h + '@' + scale;
    if (!tableCache[key]) {
      const c = mk(w * scale, h * scale), g = c.getContext('2d'); g.scale(scale, scale);
      const R = prng(3), plank = 92;
      for (let y = -20, i = 0; y < h + plank; y += plank, i++) {
        const base = ['#8a5a32', '#93623a', '#7f5230', '#8f5e36'][i % 4];
        const gr = g.createLinearGradient(0, y, 0, y + plank); gr.addColorStop(0, mix(base, '#b07a48', 0.25)); gr.addColorStop(0.5, base); gr.addColorStop(1, mix(base, '#4a2c16', 0.35));
        g.fillStyle = gr; g.fillRect(0, y, w, plank);
        // grain lines
        for (let k = 0; k < 26; k++) {
          const yy = y + R() * plank, amp = 2 + R() * 5, ph = R() * 6;
          g.strokeStyle = `rgba(${R() < 0.5 ? '60,34,16' : '190,140,90'},${0.08 + R() * 0.14})`; g.lineWidth = 0.6 + R() * 1.4;
          g.beginPath();
          for (let x = 0; x <= w; x += 16) { const yv = yy + Math.sin(x / (120 + k * 9) + ph) * amp; x ? g.lineTo(x, yv) : g.moveTo(x, yv); }
          g.stroke();
        }
        // knots
        for (let k = 0; k < 2; k++) {
          const kx = R() * w, ky = y + 20 + R() * (plank - 40);
          const kg = g.createRadialGradient(kx, ky, 1, kx, ky, 14); kg.addColorStop(0, 'rgba(50,25,10,0.55)'); kg.addColorStop(1, 'rgba(50,25,10,0)');
          g.fillStyle = kg; g.beginPath(); g.ellipse(kx, ky, 22, 9, 0, 0, Math.PI * 2); g.fill();
        }
        g.fillStyle = 'rgba(30,15,5,0.55)'; g.fillRect(0, y + plank - 2, w, 2);
      }
      const v = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.8);
      v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(20,8,0,0.5)');
      g.fillStyle = v; g.fillRect(0, 0, w, h);
      tableCache[key] = c;
    }
    ctx.drawImage(tableCache[key], 0, 0, w, h);
  };

  // ---- hexes ----------------------------------------------------------------------------------
  A.hexPts = function (x, y, R, SQ, inset = 0) {
    const r = R - inset, hw = r * Math.sqrt(3) / 2;
    return [[x, y - r * SQ], [x + hw, y - r / 2 * SQ], [x + hw, y + r / 2 * SQ], [x, y + r * SQ], [x - hw, y + r / 2 * SQ], [x - hw, y - r / 2 * SQ]];
  };
  A.hexPath = function (ctx, x, y, R, SQ, inset = 0) {
    const p = A.hexPts(x, y, R, SQ, inset); ctx.beginPath(); p.forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.closePath();
  };

  const LAND = {
    V: { top: '#a3cf62', mid: '#86bb4a', low: '#5f9a35', side: '#5b7d2c', side2: '#3f5a1c' },
    R: { top: '#93cc6a', mid: '#72b552', low: '#4f9438', side: '#4f7a2c', side2: '#36561c' },
    H: { top: '#ecc970', mid: '#d6ab52', low: '#b98a3c', side: '#9c7032', side2: '#6a4a20' },
    F: { top: '#7fb357', mid: '#5f9a3e', low: '#3f7a2a', side: '#456b26', side2: '#2c4818' },
    M: { top: '#a3cf62', mid: '#86bb4a', low: '#5f9a35', side: '#5b7d2c', side2: '#3f5a1c' },
    r: { top: '#b9b2a0', mid: '#9a917c', low: '#7a705c', side: '#6b6250', side2: '#463f32' },
    '~': { top: '#b8cfd2', mid: '#a0bcc0', low: '#8aa7ad', side: '#6f8f95', side2: '#527076' },
  };
  A.LAND = LAND;

  /** Draws one tile's top and its thickness at (x,y), its centre. */
  A.drawTile = function (g, kind, x, y, R, SQ, T, seed) {
    const L = LAND[kind] || LAND.V, rnd = prng(seed * 7 + 3);
    const p = A.hexPts(x, y, R, SQ, 1.6);
    // thickness: the two lower faces
    for (const [a, b, col] of [[2, 3, L.side], [3, 4, L.side2]]) {
      g.fillStyle = col; g.beginPath();
      g.moveTo(p[a][0], p[a][1]); g.lineTo(p[b][0], p[b][1]); g.lineTo(p[b][0], p[b][1] + T); g.lineTo(p[a][0], p[a][1] + T); g.closePath(); g.fill();
    }
    g.fillStyle = 'rgba(0,0,0,0.18)'; g.beginPath(); g.moveTo(p[4][0], p[4][1] + T); g.lineTo(p[3][0], p[3][1] + T); g.lineTo(p[2][0], p[2][1] + T); g.lineTo(p[2][0], p[2][1] + T + 2); g.lineTo(p[3][0], p[3][1] + T + 2); g.lineTo(p[4][0], p[4][1] + T + 2); g.fill();
    // top
    g.save();
    A.hexPath(g, x, y, R, SQ, 1.6); g.clip();
    const gr = g.createLinearGradient(x - R * 0.6, y - R * SQ, x + R * 0.5, y + R * SQ);
    gr.addColorStop(0, L.top); gr.addColorStop(0.55, L.mid); gr.addColorStop(1, L.low);
    g.fillStyle = gr; g.fillRect(x - R, y - R, R * 2, R * 2);
    const hw = R * 0.87;
    if (kind === 'H') {
      // terraced slope: curved steps across the tile, each a warm tread over a darker riser
      const n = 7, top = y - R * SQ, step = (2 * R * SQ) / n, bend = R * SQ * 0.32, tilt = (rnd() - 0.5) * 6;
      const curve = (i) => [top + i * step, bend * (0.6 + 0.4 * Math.sin(i * 1.3 + seed))];
      for (let i = 0; i < n; i++) {
        const [y0, b0] = curve(i), [y1, b1] = curve(i + 1);
        g.fillStyle = i % 2 ? mix(L.top, '#f8e3a2', 0.2) : mix(L.mid, '#b9b062', 0.35);
        g.beginPath(); g.moveTo(x - hw - 2, y0 + tilt); g.quadraticCurveTo(x, y0 - b0, x + hw + 2, y0 - tilt);
        g.lineTo(x + hw + 2, y1 - tilt); g.quadraticCurveTo(x, y1 - b1, x - hw - 2, y1 + tilt); g.closePath(); g.fill();
        // riser: a shadowed lip with a sage-green edge of grass
        g.strokeStyle = 'rgba(110,78,30,0.55)'; g.lineWidth = 2;
        g.beginPath(); g.moveTo(x - hw - 2, y1 + tilt); g.quadraticCurveTo(x, y1 - b1, x + hw + 2, y1 - tilt); g.stroke();
        g.strokeStyle = 'rgba(140,168,80,0.75)'; g.lineWidth = 1.4;
        g.beginPath(); g.moveTo(x - hw - 2, y1 + tilt - 2); g.quadraticCurveTo(x, y1 - b1 - 2, x + hw + 2, y1 - tilt - 2); g.stroke();
      }
      for (let i = 0; i < 10; i++) { // sage shrubs sitting on the steps
        const sx = x + (rnd() - 0.5) * hw * 1.5, sy = y + (rnd() - 0.5) * R * SQ * 1.4;
        g.fillStyle = 'rgba(60,40,10,0.25)'; g.beginPath(); g.ellipse(sx + 1, sy + 1.5, 3.2, 1.4, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = rnd() < 0.5 ? '#8fa84e' : '#a2b45a'; g.beginPath(); g.arc(sx, sy, 2.4, 0, Math.PI * 2); g.fill();
      }
      for (let i = 0; i < 4; i++) {
        const sx = x + (rnd() - 0.5) * hw * 1.3, sy = y + (rnd() - 0.3) * R * SQ * 0.9, sr = 1.5 + rnd() * 1.6;
        g.fillStyle = '#8c8578'; g.beginPath(); g.ellipse(sx, sy, sr * 1.3, sr, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#d6cfbf'; g.beginPath(); g.ellipse(sx - 0.5, sy - 0.6, sr * 0.8, sr * 0.55, 0, 0, Math.PI * 2); g.fill();
      }
      for (let i = 0; i < 7; i++) { // wildflowers
        const fx = x + (rnd() - 0.5) * hw * 1.4, fy = y + (rnd() - 0.4) * R * SQ;
        g.fillStyle = ['#f3f0e0', '#e9b44c', '#d98a7a'][i % 3]; g.beginPath(); g.arc(fx, fy, 1.3, 0, Math.PI * 2); g.fill();
      }
      if (rnd() < 0.45) A.pine(g, x + (rnd() - 0.5) * hw, y - R * SQ * 0.3, 6 + rnd() * 3);
    } else if (kind === 'V' || kind === 'R' || kind === 'M') {
      for (let i = 0; i < 40; i++) { // meadow texture: grass strokes
        const tx = x + (rnd() - 0.5) * hw * 2, ty = y + (rnd() - 0.5) * R * SQ * 2;
        g.strokeStyle = rnd() < 0.5 ? 'rgba(60,110,30,0.35)' : 'rgba(200,235,140,0.35)'; g.lineWidth = 1;
        g.beginPath(); g.moveTo(tx, ty); g.lineTo(tx + (rnd() - 0.5) * 3, ty - 3 - rnd() * 3); g.stroke();
      }
      for (let i = 0; i < (kind === 'V' ? 3 : 2); i++) { // little shrubs
        const sx = x + (rnd() - 0.5) * hw * 1.3, sy = y + (rnd() - 0.4) * R * SQ * 1.2;
        A.shrub(g, sx, sy, 3 + rnd() * 2);
      }
      for (let i = 0; i < 8; i++) {
        const fx = x + (rnd() - 0.5) * hw * 1.6, fy = y + (rnd() - 0.5) * R * SQ * 1.4;
        g.fillStyle = ['#ffffff', '#f4d35e', '#f2a0b8'][i % 3]; g.beginPath(); g.arc(fx, fy, 1.2, 0, Math.PI * 2); g.fill();
      }
    } else if (kind === 'F') {
      const n = 6 + Math.floor(rnd() * 3), trees = [];
      for (let i = 0; i < n; i++) trees.push([x + (rnd() - 0.5) * hw * 1.4, y + (rnd() - 0.55) * R * SQ * 1.3, 7 + rnd() * 4]);
      trees.sort((a, b) => a[1] - b[1]);
      for (const [tx, ty, s] of trees) A.tree(g, tx, ty, s, rnd());
    } else if (kind === 'r') {
      for (let i = 0; i < 12; i++) {
        const sx = x + (rnd() - 0.5) * hw * 1.6, sy = y + (rnd() - 0.5) * R * SQ * 1.5, sr = 2 + rnd() * 4;
        g.fillStyle = '#6e6656'; g.beginPath(); g.ellipse(sx, sy + 1, sr * 1.3, sr, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#c4bcaa'; g.beginPath(); g.ellipse(sx - 0.6, sy - 0.6, sr, sr * 0.7, 0, 0, Math.PI * 2); g.fill();
      }
    } else if (kind === '~') {
      g.strokeStyle = 'rgba(230,240,240,0.55)'; g.lineWidth = 1.5; A.hexPath(g, x, y, R * 0.72, SQ); g.stroke();
      A.leafEmblem(g, x, y, R * 0.22, SQ);
    }
    g.fillStyle = A.grain(g); g.fillRect(x - R, y - R, R * 2, R * 2);
    // light from the upper left
    const lg = g.createLinearGradient(x - hw, y - R * SQ, x + hw, y + R * SQ);
    lg.addColorStop(0, 'rgba(255,250,220,0.18)'); lg.addColorStop(0.5, 'rgba(255,255,255,0)'); lg.addColorStop(1, 'rgba(0,0,0,0.12)');
    g.fillStyle = lg; g.fillRect(x - R, y - R, R * 2, R * 2);
    g.restore();
    // edge highlight
    g.strokeStyle = 'rgba(255,255,230,0.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(p[4][0], p[4][1]); g.lineTo(p[5][0], p[5][1]); g.lineTo(p[0][0], p[0][1]); g.lineTo(p[1][0], p[1][1]); g.stroke();
    g.strokeStyle = 'rgba(40,30,10,0.35)'; g.beginPath(); g.moveTo(p[1][0], p[1][1]); g.lineTo(p[2][0], p[2][1]); g.lineTo(p[3][0], p[3][1]); g.lineTo(p[4][0], p[4][1]); g.stroke();
  };
  A.leafEmblem = function (g, x, y, s, SQ) {
    g.fillStyle = 'rgba(235,242,240,0.7)'; g.beginPath(); g.ellipse(x, y, s * 1.3, s * 1.3 * SQ, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(95,120,125,0.8)';
    g.beginPath(); g.moveTo(x, y - s * 0.9 * SQ); g.quadraticCurveTo(x + s * 0.7, y, x, y + s * 0.9 * SQ); g.quadraticCurveTo(x - s * 0.7, y, x, y - s * 0.9 * SQ); g.fill();
    g.strokeStyle = 'rgba(235,242,240,0.9)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y - s * 0.8 * SQ); g.lineTo(x, y + s * 0.8 * SQ); g.stroke();
  };
  A.shrub = function (g, x, y, s) {
    g.fillStyle = 'rgba(0,0,0,0.18)'; g.beginPath(); g.ellipse(x + 1, y + s * 0.6, s * 1.2, s * 0.45, 0, 0, Math.PI * 2); g.fill();
    for (const [dx, dy, k, c] of [[-s * 0.5, 0, 0.8, '#3f7a2a'], [s * 0.5, 0, 0.8, '#3f7a2a'], [0, -s * 0.35, 0.9, '#4f8e33'], [-s * 0.15, -s * 0.55, 0.55, '#7cb55a']]) {
      g.fillStyle = c; g.beginPath(); g.arc(x + dx, y + dy, s * k, 0, Math.PI * 2); g.fill();
    }
  };
  A.pine = function (g, x, y, s) {
    g.fillStyle = 'rgba(0,0,0,0.22)'; g.beginPath(); g.ellipse(x + s * 0.4, y + s * 0.3, s * 0.9, s * 0.3, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#5a3a1e'; g.fillRect(x - s * 0.1, y - s * 0.2, s * 0.2, s * 0.5);
    for (let i = 0; i < 3; i++) { const w = s * (0.9 - i * 0.22), yy = y - s * 0.2 - i * s * 0.55; g.fillStyle = i % 2 ? '#3f7a3a' : '#356a30'; g.beginPath(); g.moveTo(x - w, yy); g.lineTo(x, yy - s * 0.9); g.lineTo(x + w, yy); g.closePath(); g.fill(); }
    g.fillStyle = 'rgba(160,210,120,0.5)'; g.beginPath(); g.moveTo(x - s * 0.15, y - s * 1.6); g.lineTo(x, y - s * 2.3); g.lineTo(x + s * 0.05, y - s * 1.6); g.fill();
  };
  A.tree = function (g, x, y, s, v) {
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.ellipse(x + s * 0.3, y + s * 0.9, s * 1.1, s * 0.4, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#5a3a1e'; g.fillRect(x - s * 0.12, y, s * 0.24, s * 0.9);
    const dark = v < 0.5 ? '#2f6a2a' : '#356f22', mid = v < 0.5 ? '#4a8f3a' : '#5a9a30', light = v < 0.5 ? '#7fc160' : '#93c94c';
    const lobes = [[0, -s * 0.2, 0.75], [-s * 0.5, s * 0.05, 0.6], [s * 0.5, s * 0.05, 0.6], [0, -s * 0.75, 0.55]];
    g.fillStyle = dark; for (const [dx, dy, k] of lobes) { g.beginPath(); g.arc(x + dx, y + dy, s * k, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = mid; for (const [dx, dy, k] of lobes) { g.beginPath(); g.arc(x + dx - s * 0.08, y + dy - s * 0.1, s * k * 0.78, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = light; g.beginPath(); g.arc(x - s * 0.25, y - s * 0.65, s * 0.25, 0, Math.PI * 2); g.fill();
  };

  /** Rows of tea bushes over a terrace. worked: 0..1, how lush they look. */
  A.teaRows = function (g, x, y, R, SQ, land, seed, lush = 1) {
    const rnd = prng(seed * 13 + 1), hw = R * 0.87;
    g.save(); A.hexPath(g, x, y, R, SQ, 6); g.clip();
    const rows = land === 'H' ? 5 : 5;
    for (let i = 0; i < rows; i++) {
      const ty = y - R * SQ * 0.62 + i * R * SQ * 0.33, bend = land === 'H' ? R * SQ * 0.16 : R * SQ * 0.07;
      for (let k = -5; k <= 5; k++) {
        const t = k / 5, bx = x + t * hw * 0.95, by = ty + (1 - t * t) * -bend + (land === 'H' ? 0 : Math.sin(k + seed) * 0.6);
        const s = 3.4 + rnd() * 0.8;
        g.fillStyle = 'rgba(20,50,10,0.35)'; g.beginPath(); g.ellipse(bx + 0.8, by + 2, s, s * 0.5, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = mix('#2f6b25', '#5a7a2a', 1 - lush); g.beginPath(); g.arc(bx, by, s, 0, Math.PI * 2); g.fill();
        g.fillStyle = mix('#5aa040', '#8a9a4a', 1 - lush); g.beginPath(); g.arc(bx - 0.8, by - 1, s * 0.62, 0, Math.PI * 2); g.fill();
      }
    }
    g.restore();
  };

  /** The river: a wide ribbon through the given points (world space). */
  A.river = function (g, pts, w) {
    if (pts.length < 2) return;
    const path = () => {
      g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; g.quadraticCurveTo(pts[i][0], pts[i][1], mx, my); }
      g.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
    };
    g.lineCap = 'round'; g.lineJoin = 'round';
    path(); g.strokeStyle = '#6b5a3a'; g.lineWidth = w + 7; g.stroke();
    path(); g.strokeStyle = '#3f74a8'; g.lineWidth = w; g.stroke();
    path(); g.strokeStyle = '#5b97c9'; g.lineWidth = w * 0.62; g.stroke();
    path(); g.strokeStyle = 'rgba(200,230,250,0.55)'; g.lineWidth = 1.5; g.setLineDash([7, 11]); g.stroke(); g.setLineDash([]);
  };
  A.bridge = function (g, x, y, s, ang) {
    g.save(); g.translate(x, y); g.rotate(ang);
    g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(-s * 1.4, -s * 0.3 + 4, s * 2.8, s * 0.7);
    g.fillStyle = '#9a6a3a'; g.fillRect(-s * 1.4, -s * 0.35, s * 2.8, s * 0.7);
    g.strokeStyle = '#6a4220'; g.lineWidth = 1;
    for (let i = -6; i <= 6; i++) { g.beginPath(); g.moveTo(i * s * 0.22, -s * 0.35); g.lineTo(i * s * 0.22, s * 0.35); g.stroke(); }
    g.fillStyle = '#5a3418'; g.fillRect(-s * 1.4, -s * 0.42, s * 2.8, 2.5); g.fillRect(-s * 1.4, s * 0.35, s * 2.8, 2.5);
    g.restore();
  };
  A.market = function (g, x, y, s) {
    g.fillStyle = 'rgba(0,0,0,0.28)'; g.beginPath(); g.ellipse(x + 4, y + s * 0.55, s * 1.3, s * 0.4, 0, 0, Math.PI * 2); g.fill();
    // walls
    g.fillStyle = '#efe0c0'; g.fillRect(x - s, y - s * 0.4, s * 2, s * 0.9);
    g.fillStyle = '#d4c09a'; g.fillRect(x + s * 0.3, y - s * 0.4, s * 0.7, s * 0.9);
    g.fillStyle = '#6b4424'; g.fillRect(x - s * 0.3, y, s * 0.45, s * 0.5);
    // roof
    g.fillStyle = '#b23a2a'; g.beginPath(); g.moveTo(x - s * 1.2, y - s * 0.35); g.lineTo(x - s * 0.6, y - s * 1.05); g.lineTo(x + s * 0.8, y - s * 1.05); g.lineTo(x + s * 1.2, y - s * 0.35); g.closePath(); g.fill();
    g.fillStyle = '#8a2a1c'; g.beginPath(); g.moveTo(x + s * 0.8, y - s * 1.05); g.lineTo(x + s * 1.2, y - s * 0.35); g.lineTo(x + s * 0.5, y - s * 0.35); g.closePath(); g.fill();
    g.strokeStyle = '#e0a070'; g.lineWidth = 1; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(x - s * 1.05 + i * s * 0.12, y - s * 0.45 - i * s * 0.12); g.lineTo(x + s * 0.95 + i * s * 0.04, y - s * 0.45 - i * s * 0.12); g.stroke(); }
    // sign
    g.fillStyle = '#f7ecd0'; g.fillRect(x - s * 0.75, y - s * 0.32, s * 1.1, s * 0.26);
    A.text(g, 'MARKET', x - s * 0.2, y - s * 0.19, Math.max(6, s * 0.2), '#5a2a1a', 'center', A.SLAB, 'bold');
    // awning stalls
    for (let i = 0; i < 3; i++) { g.fillStyle = i % 2 ? '#f4efe0' : '#c4462b'; g.fillRect(x - s * 1.15 + i * s * 0.3, y + s * 0.05, s * 0.3, s * 0.14); }
  };

  // ---- wooden pieces ---------------------------------------------------------------------------
  /** A picker: a wooden figure in a conical hat. s ~ height/30. */
  A.picker = function (g, x, y, s, col, opts = {}) {
    const [li, ba, da] = col, lift = opts.lift || 0, alpha = opts.alpha == null ? 1 : opts.alpha;
    g.save(); g.globalAlpha *= alpha;
    // shadow stays on the ground and spreads as the piece lifts
    g.fillStyle = `rgba(20,10,0,${0.35 - lift * 0.15})`; g.beginPath(); g.ellipse(x + 2 + lift * 6, y + 1, s * (9 + lift * 4), s * (3.2 + lift), 0, 0, Math.PI * 2); g.fill();
    g.translate(x, y - lift * 18 * s);
    if (opts.ghost) { g.setLineDash([3, 3]); g.strokeStyle = da; g.lineWidth = 1.4; }
    const body = () => {
      g.beginPath(); g.moveTo(-s * 8, 0); g.quadraticCurveTo(-s * 7, -s * 12, -s * 4.2, -s * 16); g.lineTo(s * 4.2, -s * 16); g.quadraticCurveTo(s * 7, -s * 12, s * 8, 0);
      g.quadraticCurveTo(0, s * 2.6, -s * 8, 0); g.closePath();
    };
    const gr = g.createLinearGradient(-s * 8, 0, s * 8, 0); gr.addColorStop(0, li); gr.addColorStop(0.45, ba); gr.addColorStop(1, da);
    // basket on the back
    if (!opts.ghost) {
      g.fillStyle = '#a47442'; rr(g, s * 3.5, -s * 15, s * 5.5, s * 7, s * 1.5); g.fill();
      g.strokeStyle = '#6e4a24'; g.lineWidth = 0.8; for (let i = 1; i < 3; i++) { g.beginPath(); g.moveTo(s * 3.5, -s * 15 + i * s * 2.3); g.lineTo(s * 9, -s * 15 + i * s * 2.3); g.stroke(); }
    }
    body(); if (opts.ghost) { g.fillStyle = 'rgba(255,250,235,0.35)'; g.fill(); g.stroke(); } else { g.fillStyle = gr; g.fill(); g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 0.7; g.stroke(); }
    // head
    g.beginPath(); g.arc(0, -s * 18.5, s * 3.6, 0, Math.PI * 2);
    if (opts.ghost) { g.fillStyle = 'rgba(255,250,235,0.35)'; g.fill(); g.stroke(); } else { const hg = g.createRadialGradient(-s, -s * 19.5, 0.5, 0, -s * 18.5, s * 3.8); hg.addColorStop(0, li); hg.addColorStop(1, ba); g.fillStyle = hg; g.fill(); }
    // conical hat
    g.beginPath(); g.moveTo(-s * 9.5, -s * 20); g.quadraticCurveTo(0, -s * 18, s * 9.5, -s * 20); g.lineTo(s * 0.6, -s * 27.5); g.lineTo(-s * 0.6, -s * 27.5); g.closePath();
    if (opts.ghost) { g.fillStyle = 'rgba(255,250,235,0.35)'; g.fill(); g.stroke(); }
    else {
      const hat = g.createLinearGradient(-s * 9, 0, s * 9, 0); hat.addColorStop(0, mix(li, '#fff6dc', 0.2)); hat.addColorStop(0.5, ba); hat.addColorStop(1, da);
      g.fillStyle = hat; g.fill(); g.strokeStyle = da; g.lineWidth = 0.8; g.stroke();
      g.strokeStyle = 'rgba(255,255,255,0.25)'; g.beginPath(); g.moveTo(-s * 6, -s * 20.5); g.lineTo(-s * 0.4, -s * 27); g.stroke();
    }
    g.setLineDash([]);
    g.restore();
  };
  /** A grower's drying hut, with a round badge carrying the initial. */
  A.hut = function (g, x, y, s, col, letter, opts = {}) {
    const [li, ba, da] = col;
    g.save(); g.globalAlpha *= (opts.alpha == null ? 1 : opts.alpha);
    g.translate(x, y - (opts.lift || 0) * 20); if (opts.tilt) g.rotate(opts.tilt);
    g.fillStyle = 'rgba(20,10,0,0.3)'; g.beginPath(); g.ellipse(2, 1, s * 9, s * 3, 0, 0, Math.PI * 2); g.fill();
    // front and side
    g.fillStyle = ba; g.fillRect(-s * 7, -s * 8, s * 9, s * 8);
    g.fillStyle = da; g.beginPath(); g.moveTo(s * 2, -s * 8); g.lineTo(s * 7, -s * 10); g.lineTo(s * 7, -s * 2); g.lineTo(s * 2, 0); g.closePath(); g.fill();
    // roof
    g.fillStyle = mix(da, '#000000', 0.2); g.beginPath(); g.moveTo(-s * 8.5, -s * 7.5); g.lineTo(-s * 2.5, -s * 14); g.lineTo(s * 3.5, -s * 7.5); g.closePath(); g.fill();
    g.fillStyle = mix(da, '#000000', 0.4); g.beginPath(); g.moveTo(-s * 2.5, -s * 14); g.lineTo(s * 3, -s * 16); g.lineTo(s * 8.5, -s * 9.5); g.lineTo(s * 3.5, -s * 7.5); g.closePath(); g.fill();
    g.fillStyle = li; g.beginPath(); g.moveTo(-s * 8.5, -s * 7.5); g.lineTo(-s * 2.5, -s * 14); g.lineTo(-s * 2, -s * 13); g.lineTo(-s * 7.5, -s * 7.4); g.closePath(); g.fill();
    g.fillStyle = 'rgba(40,20,5,0.7)'; g.fillRect(-s * 3.6, -s * 5, s * 2.6, s * 5);
    if (letter) {
      g.fillStyle = '#fbf3df'; g.beginPath(); g.arc(-s * 2.5, -s * 20, s * 4.6, 0, Math.PI * 2); g.fill();
      g.strokeStyle = ba; g.lineWidth = s * 1.3; g.stroke();
      A.text(g, letter, -s * 2.5, -s * 19.7, s * 6, da, 'center', A.SLAB, 'bold');
    }
    g.restore();
  };
  /** A covered wagon in a grower's colour; t turns the wheels. */
  A.caravan = function (g, x, y, s, col, t = 0, flip = false) {
    const [li, ba, da] = col;
    g.save(); g.translate(x, y); if (flip) g.scale(-1, 1);
    g.fillStyle = 'rgba(20,10,0,0.3)'; g.beginPath(); g.ellipse(0, 2, s * 16, s * 3.5, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#7a4e28'; g.fillRect(-s * 13, -s * 9, s * 24, s * 4);
    g.fillStyle = '#5c381a'; g.fillRect(-s * 13, -s * 6, s * 24, s * 1.4);
    g.strokeStyle = '#5c381a'; g.lineWidth = s * 1.2; g.beginPath(); g.moveTo(s * 11, -s * 7); g.lineTo(s * 17, -s * 4); g.stroke();
    // canopy
    const cg = g.createLinearGradient(0, -s * 24, 0, -s * 9); cg.addColorStop(0, '#fffaf0'); cg.addColorStop(1, '#d9ccb0');
    g.fillStyle = cg; g.beginPath(); g.moveTo(-s * 12, -s * 9); g.bezierCurveTo(-s * 13, -s * 27, s * 11, -s * 27, s * 10, -s * 9); g.closePath(); g.fill();
    g.strokeStyle = '#a89c80'; g.lineWidth = 0.8; g.stroke();
    g.fillStyle = ba; for (const k of [-6, 0, 6]) { g.beginPath(); g.moveTo(k * s - s * 1.3, -s * 9); g.bezierCurveTo(k * s - s * 1.6, -s * 20, k * s + s * 1.6, -s * 20, k * s + s * 1.3, -s * 9); g.closePath(); g.fill(); }
    g.fillStyle = da; g.beginPath(); g.ellipse(-s * 12, -s * 15, s * 1.6, s * 5.5, 0, 0, Math.PI * 2); g.fill();
    // wheels
    for (const wx of [-s * 8, s * 6]) {
      g.fillStyle = '#4a2c12'; g.beginPath(); g.arc(wx, -s * 3, s * 4.5, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#b08050'; g.beginPath(); g.arc(wx, -s * 3, s * 3.4, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#4a2c12'; g.lineWidth = s * 0.8;
      for (let k = 0; k < 4; k++) { const a = t * 6 + k * Math.PI / 4; g.beginPath(); g.moveTo(wx + Math.cos(a) * s * 3.4, -s * 3 + Math.sin(a) * s * 3.4); g.lineTo(wx - Math.cos(a) * s * 3.4, -s * 3 - Math.sin(a) * s * 3.4); g.stroke(); }
      g.fillStyle = '#4a2c12'; g.beginPath(); g.arc(wx, -s * 3, s * 1, 0, Math.PI * 2); g.fill();
    }
    g.restore();
  };
  A.coin = function (g, x, y, r) {
    g.fillStyle = '#8a6410'; g.beginPath(); g.ellipse(x, y + r * 0.28, r, r * 0.42, 0, 0, Math.PI * 2); g.fill();
    const cg = g.createLinearGradient(x - r, y, x + r, y); cg.addColorStop(0, '#fbe08a'); cg.addColorStop(0.5, '#e0b23c'); cg.addColorStop(1, '#a87a18');
    g.fillStyle = cg; g.beginPath(); g.ellipse(x, y, r, r * 0.42, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(120,80,10,0.7)'; g.lineWidth = 0.8; g.beginPath(); g.ellipse(x, y, r * 0.7, r * 0.28, 0, 0, Math.PI * 2); g.stroke();
  };
  A.coinStack = function (g, x, y, n, r) {
    g.fillStyle = 'rgba(20,10,0,0.35)'; g.beginPath(); g.ellipse(x + 3, y + r * 0.5, r * 1.2, r * 0.5, 0, 0, Math.PI * 2); g.fill();
    for (let i = 0; i < n; i++) A.coin(g, x + Math.sin(i * 2.3) * 0.8, y - i * r * 0.28, r);
  };
  A.basket = function (g, x, y, s) {
    g.fillStyle = '#a47442'; g.beginPath(); g.moveTo(x - s, y - s * 0.6); g.lineTo(x + s, y - s * 0.6); g.lineTo(x + s * 0.75, y + s * 0.6); g.lineTo(x - s * 0.75, y + s * 0.6); g.closePath(); g.fill();
    g.strokeStyle = '#6e4a24'; g.lineWidth = 0.9; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x - s * 0.9 + i * 0.05, y - s * 0.25 + i * s * 0.3); g.lineTo(x + s * 0.9, y - s * 0.25 + i * s * 0.3); g.stroke(); }
    g.fillStyle = '#4f8e33'; g.beginPath(); g.ellipse(x, y - s * 0.62, s * 0.95, s * 0.3, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#7cb55a'; g.beginPath(); g.ellipse(x - s * 0.3, y - s * 0.7, s * 0.4, s * 0.14, 0, 0, Math.PI * 2); g.fill();
  };
  A.leaf = function (g, x, y, s, rot = -0.5, c1 = '#4f9a3a', c2 = '#2f6b25') {
    g.save(); g.translate(x, y); g.rotate(rot);
    g.fillStyle = c1; g.beginPath(); g.moveTo(0, -s); g.quadraticCurveTo(s * 0.75, 0, 0, s); g.quadraticCurveTo(-s * 0.75, 0, 0, -s); g.fill();
    g.strokeStyle = c2; g.lineWidth = Math.max(1, s * 0.09); g.beginPath(); g.moveTo(0, -s * 0.9); g.lineTo(0, s * 0.95); g.stroke();
    g.restore();
  };

  // ---- the bell -------------------------------------------------------------------------------
  A.bell = function (g, x, y, s, wob = 0, glow = 0) {
    g.fillStyle = 'rgba(20,10,0,0.4)'; g.beginPath(); g.ellipse(x + 4, y + s * 0.62, s * 1.25, s * 0.32, 0, 0, Math.PI * 2); g.fill();
    // wooden base
    g.fillStyle = '#5a3418'; g.beginPath(); g.ellipse(x, y + s * 0.5, s * 1.15, s * 0.3, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#8a5a30'; g.beginPath(); g.ellipse(x, y + s * 0.4, s * 1.15, s * 0.3, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#a86e3c'; g.beginPath(); g.ellipse(x, y + s * 0.36, s * 1.0, s * 0.24, 0, 0, Math.PI * 2); g.fill();
    if (glow > 0) { const gg = g.createRadialGradient(x, y - s * 0.2, s * 0.2, x, y - s * 0.2, s * 1.6); gg.addColorStop(0, `rgba(255,230,140,${0.5 * glow})`); gg.addColorStop(1, 'rgba(255,230,140,0)'); g.fillStyle = gg; g.beginPath(); g.arc(x, y - s * 0.2, s * 1.6, 0, Math.PI * 2); g.fill(); }
    g.save(); g.translate(x, y + s * 0.35); g.rotate(wob * 0.12);
    const bg = g.createLinearGradient(-s, 0, s, 0); bg.addColorStop(0, '#f8e08a'); bg.addColorStop(0.35, '#e6b23a'); bg.addColorStop(0.75, '#a8761a'); bg.addColorStop(1, '#6e4a0c');
    g.fillStyle = bg; g.beginPath(); g.moveTo(-s * 0.95, 0); g.bezierCurveTo(-s * 0.95, -s * 1.0, s * 0.95, -s * 1.0, s * 0.95, 0); g.closePath(); g.fill();
    g.fillStyle = '#c8962a'; g.beginPath(); g.ellipse(0, 0, s * 0.98, s * 0.12, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255,255,230,0.6)'; g.beginPath(); g.ellipse(-s * 0.42, -s * 0.48, s * 0.16, s * 0.3, -0.5, 0, Math.PI * 2); g.fill();
    g.fillStyle = bg; g.beginPath(); g.ellipse(0, -s * 0.8, s * 0.13, s * 0.1, 0, 0, Math.PI * 2); g.fill();
    g.fillRect(-s * 0.05, -s * 0.95, s * 0.1, s * 0.15);
    g.beginPath(); g.arc(0, -s * 1.0, s * 0.14, 0, Math.PI * 2); g.fillStyle = '#e6b23a'; g.fill();
    g.restore();
  };

  // ---- paper, plaques and cards ----------------------------------------------------------------
  A.paper = function (g, x, y, w, h, opts = {}) {
    g.save();
    g.shadowColor = 'rgba(20,8,0,0.55)'; g.shadowBlur = opts.flat ? 6 : 16; g.shadowOffsetX = 3; g.shadowOffsetY = opts.flat ? 3 : 8;
    g.fillStyle = opts.color || '#f6efdc'; rr(g, x, y, w, h, opts.r == null ? 6 : opts.r); g.fill();
    g.restore();
    g.save(); rr(g, x, y, w, h, opts.r == null ? 6 : opts.r); g.clip();
    const pg = g.createLinearGradient(x, y, x + w, y + h); pg.addColorStop(0, 'rgba(255,255,255,0.35)'); pg.addColorStop(1, 'rgba(150,110,60,0.18)');
    g.fillStyle = pg; g.fillRect(x, y, w, h);
    g.fillStyle = A.grain(g); g.fillRect(x, y, w, h);
    if (opts.lines) { g.strokeStyle = 'rgba(90,130,170,0.25)'; g.lineWidth = 1; for (let ly = y + opts.lines; ly < y + h - 4; ly += opts.lines) { g.beginPath(); g.moveTo(x, ly); g.lineTo(x + w, ly); g.stroke(); } }
    if (opts.margin) { g.strokeStyle = 'rgba(200,80,70,0.45)'; g.beginPath(); g.moveTo(x + opts.margin, y); g.lineTo(x + opts.margin, y + h); g.stroke(); }
    g.restore();
    if (opts.border !== false) {
      g.strokeStyle = opts.borderColor || '#3e6a4a'; g.lineWidth = 1.6; rr(g, x + 6, y + 6, w - 12, h - 12, 3); g.stroke();
      g.strokeStyle = 'rgba(62,106,74,0.45)'; g.lineWidth = 0.8; rr(g, x + 9, y + 9, w - 18, h - 18, 2); g.stroke();
    }
  };
  A.plaque = function (g, x, y, w, h) {
    g.save(); g.shadowColor = 'rgba(10,5,0,0.6)'; g.shadowBlur = 12; g.shadowOffsetY = 6;
    g.fillStyle = '#1f3d2c'; rr(g, x, y, w, h, 8); g.fill(); g.restore();
    const pg = g.createLinearGradient(x, y, x, y + h); pg.addColorStop(0, '#2f5a40'); pg.addColorStop(1, '#183224');
    g.fillStyle = pg; rr(g, x + 3, y + 3, w - 6, h - 6, 6); g.fill();
    g.strokeStyle = '#c9a75a'; g.lineWidth = 2; rr(g, x + 6, y + 6, w - 12, h - 12, 4); g.stroke();
  };
  A.ribbon = function (g, x, y, w, h, col = '#b53a2a') {
    const n = h * 0.45;
    g.fillStyle = A.mix(col, '#000000', 0.35);
    g.beginPath(); g.moveTo(x - n, y + 4); g.lineTo(x + 6, y + 4); g.lineTo(x + 6, y + h + 4); g.lineTo(x - n, y + h + 4); g.lineTo(x - n + n * 0.7, y + h / 2 + 4); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(x + w + n, y + 4); g.lineTo(x + w - 6, y + 4); g.lineTo(x + w - 6, y + h + 4); g.lineTo(x + w + n, y + h + 4); g.lineTo(x + w + n - n * 0.7, y + h / 2 + 4); g.closePath(); g.fill();
    const rg = g.createLinearGradient(x, y, x, y + h); rg.addColorStop(0, A.mix(col, '#ffffff', 0.15)); rg.addColorStop(1, A.mix(col, '#000000', 0.15));
    g.fillStyle = rg; g.fillRect(x, y, w, h);
  };
  A.woodDisc = function (g, x, y, r) {
    g.save(); g.shadowColor = 'rgba(10,5,0,0.55)'; g.shadowBlur = 10; g.shadowOffsetY = 6;
    g.fillStyle = '#6e4420'; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.restore();
    const wg = g.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r); wg.addColorStop(0, '#c08a52'); wg.addColorStop(1, '#8a5a30');
    g.fillStyle = wg; g.beginPath(); g.arc(x, y, r * 0.94, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#f6efdc'; g.beginPath(); g.arc(x, y, r * 0.78, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#8a5a30'; g.lineWidth = 1.2; g.setLineDash([2, 3]); g.beginPath(); g.arc(x, y, r * 0.7, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
  };
  /** A yield chip: a green chip with the basket count. state: 'on' | 'next' | 'off' | 'dim'. */
  A.chip = function (g, x, y, r, n, state = 'on') {
    const on = state === 'on' || state === 'next';
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.arc(x + 1, y + 1.5, r, 0, Math.PI * 2); g.fill();
    g.fillStyle = on ? '#2f7a4a' : '#9ab8a0'; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    g.strokeStyle = on ? '#e9f3e0' : '#eef3ea'; g.lineWidth = Math.max(1, r * 0.16); g.setLineDash([r * 0.35, r * 0.3]); g.beginPath(); g.arc(x, y, r * 0.82, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
    g.fillStyle = on ? '#1f5a35' : '#7a9a80'; g.beginPath(); g.arc(x, y, r * 0.62, 0, Math.PI * 2); g.fill();
    A.text(g, String(n), x, y + 0.5, r * 0.95, '#ffffff', 'center', A.SLAB, 'bold');
  };
  A.tick = function (g, x, y, s, c = '#2f7a4a') {
    g.strokeStyle = c; g.lineWidth = Math.max(2, s * 0.22); g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(x - s * 0.5, y); g.lineTo(x - s * 0.12, y + s * 0.4); g.lineTo(x + s * 0.55, y - s * 0.45); g.stroke();
  };
  A.cross = function (g, x, y, s, c = '#b53a2a') {
    g.strokeStyle = c; g.lineWidth = Math.max(2, s * 0.22); g.lineCap = 'round';
    g.beginPath(); g.moveTo(x - s * 0.4, y - s * 0.4); g.lineTo(x + s * 0.4, y + s * 0.4); g.moveTo(x + s * 0.4, y - s * 0.4); g.lineTo(x - s * 0.4, y + s * 0.4); g.stroke();
  };
  A.dash = function (g, x, y, s, c = '#8a7a50') {
    g.strokeStyle = c; g.lineWidth = Math.max(2, s * 0.22); g.lineCap = 'round'; g.beginPath(); g.moveTo(x - s * 0.4, y); g.lineTo(x + s * 0.4, y); g.stroke();
  };
  A.speaker = function (g, x, y, s, muted, c = '#f6efdc') {
    g.fillStyle = c; g.beginPath(); g.moveTo(x - s * 0.6, y - s * 0.25); g.lineTo(x - s * 0.3, y - s * 0.25); g.lineTo(x + s * 0.05, y - s * 0.55); g.lineTo(x + s * 0.05, y + s * 0.55); g.lineTo(x - s * 0.3, y + s * 0.25); g.lineTo(x - s * 0.6, y + s * 0.25); g.closePath(); g.fill();
    g.strokeStyle = c; g.lineWidth = Math.max(1.5, s * 0.1); g.lineCap = 'round';
    if (muted) { g.beginPath(); g.moveTo(x + s * 0.25, y - s * 0.25); g.lineTo(x + s * 0.65, y + s * 0.25); g.moveTo(x + s * 0.65, y - s * 0.25); g.lineTo(x + s * 0.25, y + s * 0.25); g.stroke(); }
    else { for (const k of [0.3, 0.55]) { g.beginPath(); g.arc(x + s * 0.05, y, s * k, -0.7, 0.7); g.stroke(); } }
  };
  /** A pointing hand for the first-time hint. */
  A.hand = function (g, x, y, s, t) {
    const b = Math.sin(t * 5) * 4;
    g.save(); g.translate(x, y + b); g.rotate(-0.35);
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.ellipse(4, s * 1.6, s * 0.6, s * 0.2, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fbe3c8'; g.strokeStyle = '#8a5a3a'; g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(-s * 0.12, 0); g.quadraticCurveTo(0, -s * 0.12, s * 0.12, 0); g.lineTo(s * 0.14, s * 0.55);
    g.quadraticCurveTo(s * 0.5, s * 0.45, s * 0.55, s * 0.7); g.quadraticCurveTo(s * 0.62, s * 1.3, s * 0.3, s * 1.45);
    g.lineTo(-s * 0.3, s * 1.45); g.quadraticCurveTo(-s * 0.5, s * 1.1, -s * 0.45, s * 0.75); g.quadraticCurveTo(-s * 0.3, s * 0.6, -s * 0.14, s * 0.7); g.closePath();
    g.fill(); g.stroke();
    g.restore();
  };
  A.button = function (g, x, y, w, h, label, style = 'red', size = 20, enabled = true) {
    const col = { red: ['#d4573f', '#a8321f', '#6e1c10'], green: ['#4f9a68', '#2f7a4a', '#1a4a2c'], wood: ['#c79058', '#9a6838', '#5c3a1a'], cream: ['#fbf5e4', '#e9dfc4', '#a89c80'] }[style];
    g.save(); g.globalAlpha *= enabled ? 1 : 0.5;
    g.shadowColor = 'rgba(10,5,0,0.5)'; g.shadowBlur = 8; g.shadowOffsetY = 4;
    g.fillStyle = col[2]; rr(g, x, y + 3, w, h, 7); g.fill(); g.restore();
    g.save(); g.globalAlpha *= enabled ? 1 : 0.5;
    const bg = g.createLinearGradient(x, y, x, y + h); bg.addColorStop(0, col[0]); bg.addColorStop(1, col[1]);
    g.fillStyle = bg; rr(g, x, y, w, h, 7); g.fill();
    g.strokeStyle = style === 'cream' ? 'rgba(90,70,40,0.6)' : 'rgba(255,235,200,0.65)'; g.lineWidth = 1.2; rr(g, x + 3, y + 3, w - 6, h - 6, 5); g.stroke();
    A.fitText(g, label, x + w / 2, y + h / 2 + 1, size, style === 'cream' ? '#3a2a14' : '#fff6e6', w - 16, 'center', A.SLAB, 'bold');
    g.restore();
  };
  /** Event card art: slump (a lantern gone dark), still slow (rain), craze (cups with steam), recovery (a lit lantern). */
  A.eventArt = function (g, x, y, s, kind) {
    if (kind === 'Tea craze') {
      for (const [dx, k] of [[-s * 0.45, 0.8], [s * 0.4, 1]]) {
        const cx = x + dx, cy = y + s * 0.15;
        g.fillStyle = '#f4efe0'; g.beginPath(); g.moveTo(cx - s * 0.32 * k, cy - s * 0.2 * k); g.lineTo(cx + s * 0.32 * k, cy - s * 0.2 * k); g.quadraticCurveTo(cx + s * 0.28 * k, cy + s * 0.25 * k, cx, cy + s * 0.27 * k); g.quadraticCurveTo(cx - s * 0.28 * k, cy + s * 0.25 * k, cx - s * 0.32 * k, cy - s * 0.2 * k); g.fill();
        g.strokeStyle = '#3e6a4a'; g.lineWidth = 2; g.stroke();
        g.fillStyle = '#7a9a3a'; g.beginPath(); g.ellipse(cx, cy - s * 0.2 * k, s * 0.3 * k, s * 0.07 * k, 0, 0, Math.PI * 2); g.fill();
        g.strokeStyle = 'rgba(120,120,120,0.7)'; g.lineWidth = 2; g.lineCap = 'round';
        for (const sx of [-0.1, 0.1]) { g.beginPath(); g.moveTo(cx + sx * s, cy - s * 0.3 * k); g.bezierCurveTo(cx + sx * s - s * 0.1, cy - s * 0.45, cx + sx * s + s * 0.1, cy - s * 0.55, cx + sx * s, cy - s * 0.7); g.stroke(); }
      }
    } else if (kind === 'Slump' || kind === 'Recovery') {
      const lit = kind === 'Recovery';
      g.strokeStyle = '#5a3a1a'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y - s * 0.65); g.lineTo(x, y - s * 0.45); g.stroke();
      if (lit) { const lg = g.createRadialGradient(x, y, 2, x, y, s * 0.7); lg.addColorStop(0, 'rgba(255,200,90,0.8)'); lg.addColorStop(1, 'rgba(255,200,90,0)'); g.fillStyle = lg; g.beginPath(); g.arc(x, y, s * 0.7, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = lit ? '#e2563a' : '#8a6a60'; g.beginPath(); g.ellipse(x, y, s * 0.34, s * 0.42, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = lit ? '#a8321f' : '#5a4a44'; g.lineWidth = 1.5; for (const k of [-0.2, 0, 0.2]) { g.beginPath(); g.ellipse(x, y, s * 0.34 * (1 - Math.abs(k) * 2.5), s * 0.42, 0, -Math.PI / 2, Math.PI / 2, k < 0); g.stroke(); }
      g.fillStyle = '#3a2a1a'; g.fillRect(x - s * 0.18, y - s * 0.47, s * 0.36, s * 0.07); g.fillRect(x - s * 0.18, y + s * 0.4, s * 0.36, s * 0.07);
    } else {
      g.fillStyle = '#9aa8b0'; for (const [dx, dy, r] of [[-0.25, 0, 0.25], [0.05, -0.12, 0.3], [0.32, 0.02, 0.22]]) { g.beginPath(); g.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); g.fill(); }
      g.fillRect(x - s * 0.5, y, s * 1.0, s * 0.18);
      g.strokeStyle = '#5b97c9'; g.lineWidth = 2; g.lineCap = 'round'; for (let i = 0; i < 5; i++) { const rx = x - s * 0.4 + i * s * 0.2; g.beginPath(); g.moveTo(rx, y + s * 0.3); g.lineTo(rx - s * 0.06, y + s * 0.5); g.stroke(); }
    }
  };
  window.ART = A;
})();
