// High-resolution (70x64) volcano scenes: A = sunny day, B = night eruption. Each takes a frame index 0..N-1.
const W = 70, H = 64, N = 32;
const TAU = Math.PI * 2;
function mk() {
  const g = Array.from({ length: H }, () => Array(W).fill('.'));
  const o = {
    g,
    px(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && x < W && y >= 0 && y < H) g[y][x] = c; },
    bpx(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && x < W && y >= 0 && y < H && g[y][x] === '.') g[y][x] = c; },
    rect(x0, y0, x1, y1, c) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) o.px(x, y, c); },
    disc(cx, cy, r, c, set = 'px') { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * .6) o[set](cx + x, cy + y, c); },
    outline(c = 'K') {
      const add = [];
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (g[y][x] === '.') {
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const X = x + dx, Y = y + dy;
          if (X >= 0 && X < W && Y >= 0 && Y < H && g[Y][X] !== '.' && g[Y][X] !== c) { add.push([x, y]); break; }
        }
      }
      for (const [x, y] of add) g[y][x] = c;
    },
    cone(topY, baseY, lx, rx, slope, shade, jit) {
      for (let y = topY; y <= baseY; y++) {
        const d = Math.floor((y - topY) * slope), j = jit ? jit(y) : [0, 0], l = lx - d - j[0], r = rx + d + j[1];
        for (let x = l; x <= r; x++) o.px(x, y, shade(x, y, l, r));
      }
    },
  };
  return o;
}
function smoke(o, f, a) {
  const k = a.k;
  for (let j = 0; j < k; j++) {
    const p = ((f / N) + j / k) % 1;
    if (p > .96) continue;
    const x = a.x + Math.sin((p * 2 + j * .7) * Math.PI) * a.drift + (a.spread ? (j % 2 ? 1 : -1) * p * p * a.spread : 0);
    const y = a.y0 - p * a.rise;
    const r = a.r0 + Math.round(p * a.grow) - (p > .82 ? 1 : 0);
    const col = p < .33 ? a.c[0] : p < .66 ? a.c[1] : a.c[2];
    if (a.sh) o.disc(Math.round(x) + 1, Math.round(y) + 1, r, a.sh[col] || col);
    o.disc(Math.round(x), Math.round(y), r - (a.sh && r > 2 ? 1 : 0), col);
    if (r >= 3 && a.hi && col !== a.c[2]) o.disc(Math.round(x) - 1, Math.round(y) - 1, r - 2, a.hi);
  }
}
// Shaded particle smoke for the day scene: drawn per pixel, lit from the upper left, older puffs paler.
function smokeBG(o, f, a) {
  const parts = [];
  for (let j = 0; j < a.k; j++) parts.push({ j, p: ((f / N) + j / a.k) % 1 });
  parts.sort((u, v) => v.p - u.p);
  for (const { j, p } of parts) {
    if (p > .97 || p < .06) continue;
    const side = j % 2 ? 1 : -1;
    const cx = a.x + a.wind * Math.pow(p, a.windPow || 2) + side * a.spread * p * p + Math.sin((p * 2 + j * .8) * Math.PI) * a.drift;
    const cy = a.y0 - a.rise * Math.pow(p, .8);
    const r = a.r0 + a.grow * Math.sqrt(p) + (p > .5 ? (p - .5) * 7 : 0) - (p > .88 ? (p - .88) * 14 : 0);
    const tone = p < .25 ? 0 : p < .6 ? 1 : 2;
    const puff = (px, py, pr) => {
      for (let y = Math.floor(py - pr); y <= Math.ceil(py + pr); y++) for (let x = Math.floor(px - pr); x <= Math.ceil(px + pr); x++) {
        const dx = (x - px) / pr, dy = (y - py) / pr, d = dx * dx + dy * dy;
        if (d > 1) continue;
        if (p > .7 && d > .55 && (x + y) % 2 === 0) continue;
        const lum = -(dx * .55 + dy * .8);
        const bucket = d > .7 && lum < .15 ? 2 : lum > .35 ? 0 : lum > -.2 ? 1 : 2;
        if (a.mask && o.g[y] && o.g[y][x] === '.') a.mask.add(x + ',' + y);
        let col = a.pal[tone][bucket];
        o.bpx(x, y, col);
      }
    };
    if (r >= 3.5) for (let i = 0; i < 3; i++) { const ang = p * 3 + j + i * 2.1; puff(cx + Math.cos(ang) * r * .72, cy + Math.sin(ang) * r * .6, r * .55); }
    puff(cx, cy, r * (r >= 3.5 ? .82 : 1));
  }
}
function bombs(o, f, a) {
  for (let j = 0; j < a.n; j++) {
    const dir = j % 2 ? 1 : -1;
    const at = (p) => [a.cx + dir * (6 + (j * 5) % 13) * p * 2.4, a.cy - (16 + (j * 7) % 14) * 4 * p * (1 - p) + 13 * p];
    const p = ((f / N) * 2 + j / a.n) % 1;
    for (const [dp, c] of [[.025, a.cols[1]], [.05, a.cols[1]], [.075, a.trail], [.1, a.trail]]) { if (p - dp > 0) { const [tx, ty] = at(p - dp); o.px(tx, ty, c); } }
    const [x, y] = at(p), rise = p < .45, c = rise ? a.cols[0] : a.cols[1], edge = p < .7 ? a.cols[1] : a.cols[2];
    if (j % 3 === 0) { o.rect(Math.round(x) - 1, Math.round(y) - 1, Math.round(x) + 1, Math.round(y) + 1, edge); o.px(x, y, c); o.px(x - 1, y - 1, a.cols[0]); }
    else { o.px(x, y, c); o.px(x + 1, y, edge); o.px(x, y + 1, edge); if (rise) o.px(x + 1, y + 1, edge); }
  }
}
function river(o, y0, y1, x0, drift, amp, wob, w, f = 0, crust = false) {
  for (let y = y0; y <= y1; y++) {
    const x = Math.round(x0 + (y - y0) * drift + amp * Math.sin((y - y0) / wob));
    const band = (((y - f) % 8) + 8) % 8 < 3;
    o.px(x - 1, y, 'R'); for (let i = 0; i < w; i++) o.px(x + i, y, band && i === Math.floor(w / 2) ? 'Y' : 'O'); o.px(x + w, y, 'R');
    if (band) o.px(x + Math.floor(w / 2) + 1, y, 'Y'); else o.px(x + Math.floor(w / 2), y, 'O');
    if (crust && (x * 3 + y * 5) % 13 === 0) { o.px(x, y, 'R'); o.px(x + 1, y, 'R'); }
  }
}
function flicker(o, f, x0, x1, y0, y1) {
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const c = o.g[y][x];
    if (c === 'Y' || c === 'O') o.g[y][x] = ((x * 2 + y + Math.floor(f / 2)) % 5 === 0) ? 'Y' : 'O';
  }
}
function line(o, x0, y0, x1, y1, c) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) o.px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c); }
function palm(o, x, yb, h, f) {
  const sway = Math.round(Math.sin((f / N) * TAU));
  for (let i = 0; i <= h; i++) { const t = i / h, tx = Math.round(x - 4 * t * t + sway * t * t); o.px(tx, yb - i, 'B'); o.px(tx + 1, yb - i, i % 3 === 0 ? 'D' : 'B'); }
  const tx = Math.round(x - 4 + sway), ty = yb - h;
  for (const [dx, dy] of [[-7, 4], [-6, -1], [-3, -4], [3, -4], [7, -1], [8, 4], [0, -6]]) { line(o, tx, ty, tx + dx, ty + dy, 'T'); line(o, tx + Math.round(dx * .5), ty + Math.round(dy * .5) + 1, tx + dx, ty + dy + 2, 't'); }
  o.px(tx, ty + 1, 'B'); o.px(tx + 1, ty + 1, 'B');
}
function fern(o, x, yb, h) { for (const [dx, dy] of [[-4, -h + 1], [-2, -h], [0, -h - 2], [2, -h], [4, -h + 1]]) line(o, x, yb, x + dx, yb + dy, 'T'); o.px(x, yb, 't'); }
function boulder(o, cx, cy, r) {
  for (let y = -r; y <= 1; y++) for (let x = -r - 1; x <= r + 1; x++) {
    if (x * x / ((r + 1) * (r + 1)) + y * y / (r * r) > 1) continue;
    const t = (x + y * 1.2) / (r * 1.6);
    o.px(cx + x, cy + y, t < -.35 ? 'S' : t < .25 ? 'G' : 'k');
  }
  o.px(cx - 1, cy - r + 1, 'U'); o.px(cx - 2, cy - r + 2, 'U');
}
function cycad(o, x, yb, h, f) {
  const sway = Math.round(Math.sin((f / N) * TAU + x));
  for (let i = 0; i < h - 3; i++) { o.px(x, yb - i, 'B'); o.px(x + 1, yb - i, i % 2 ? 'D' : 'B'); }
  const ty = yb - h + 3;
  for (const [dx, dy] of [[-8, 3], [-6, -2], [-3, -5], [0, -6], [3, -5], [7, -2], [9, 3]]) { line(o, x, ty, x + dx + sway, ty + dy, 'T'); line(o, x, ty + 1, x + Math.round(dx * .7) + sway, ty + dy + 2, 't'); }
}
function pine(o, x, yb, h, dark, light) {
  for (let i = 0; i < h; i++) { const w = Math.floor(i / 2) + 1, y = yb - h + i; o.rect(x - w, y, x + w, y, i % 4 < 2 ? light : dark); }
  o.rect(x - 1, yb, x, yb + 1, 'B');
}
const DINO = [
  '..................TTTT....',
  '.................TTTTTT...',
  '.................TTKTTTT..',
  '.................TTTTTTT..',
  '..................TTTTT...',
  '..................TTTT....',
  '.................TTTT.....',
  '................TTTT......',
  '...............TTTT.......',
  '......TTTTTTTTTTTTT.......',
  '....TTTTTTTTTTTTTTTT......',
  '..TTTTTTtTTTTTTtTTTTT.....',
  '.TTTTTTTTTTTTTTTTTTTTT....',
  'TTTTTTTTTTTTTTTTTTTTTt....',
  '.ttllllllllllllllllt......',
];
const LEGS = ['...TT..TT.....TT..TT......', '..TT..TT.....TT..TT.......'];
function dino(o, x0, y0, f) {
  const blink = f >= 20 && f <= 21, wag = Math.floor(f / 8) % 2, mask = new Set();
  const put = (x, y, c) => { o.px(x, y, c); mask.add(x + ',' + y); };
  DINO.forEach((r, i) => { for (let j = 0; j < r.length; j++) { let c = r[j]; if (c === '.') continue; if (c === 'K' && blink) c = 'T'; if (c === 'l') c = 'l'; put(x0 + j, y0 + i, c); } });
  if (wag) { put(x0 - 1, y0 + 12, 'T'); mask.delete(x0 + ',' + (y0 + 13)); o.px(x0, y0 + 13, 'T'); put(x0, y0 + 13, 'T'); }
  const L = LEGS[Math.floor(f / 4) % 2];
  for (let j = 0; j < L.length; j++) if (L[j] !== '.') { put(x0 + j, y0 + DINO.length, 'T'); put(x0 + j, y0 + DINO.length + 1, 'T'); put(x0 + j, y0 + DINO.length + 2, 't'); }
  const ring = [];
  for (const k of mask) { const [x, y] = k.split(',').map(Number); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!mask.has((x + dx) + ',' + (y + dy))) ring.push([x + dx, y + dy]); }
  for (const [x, y] of ring) o.px(x, y, 'K');
}
// ---------- A: sunny day
function sA(f = 0) {
  const o = mk();
  // foreground
  for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) {
    if (x * x + y * y > 42) continue;
    const t = (x + y) / 8;
    o.px(11 + x, 11 + y, t > .55 ? 'O' : t > .1 ? 'Y' : t > -.45 ? 'Y' : 'W');
  }
  o.px(12, 8, 'U'); o.px(11, 8, 'U'); o.px(10, 9, 'U'); o.px(9, 10, 'U');
  o.cone(35, 55, 14, 17, .72, (x, y, l, r) => {
    if (x <= l + 1) return 'h';
    if (x >= r - 4) return ((x + y) % 2 === 0) ? 'D' : 'B';
    return (((y + Math.floor(x / 4)) % 6 === 0) ? 'B' : (((x * 5 + y * 3) % 13 === 0) ? 'h' : 'b'));
  }, (y) => [((y * 5) % 4 === 0 ? 1 : 0), ((y * 3) % 5 === 0 ? 1 : 0)]);
  o.cone(26, 55, 27, 43, .64, (x, y, l, r) => {
    if (x <= l + 1) return 'h';
    if (x >= r - 5) return ((x + y) % 2 === 0 || x >= r - 3) ? 'D' : 'B';
    const m = (l + r) / 2;
    if (x < m) return (((y + Math.floor(x / 5)) % 7 === 0) ? 'B' : (((x * 5 + y * 3) % 17 === 0) ? 'h' : 'b'));
    return ((x * 7 + y * 3) % 11 === 0) ? 'D' : 'B';
  }, (y) => [((y * 7) % 5 === 0 ? 1 : 0) + ((y * 5) % 11 === 0 ? 1 : 0), ((y * 3) % 7 === 0 ? 1 : 0) + ((y * 9) % 13 === 0 ? 1 : 0)]);
  // crater: one continuous elliptical rim around an oval lava surface
  const CX = 35, CY = 26.6;
  for (let y = 21; y <= 31; y++) for (let x = 24; x <= 46; x++) {
    const eo = ((x - CX) / 9.6) ** 2 + ((y - CY) / 3.7) ** 2, ei = ((x - CX) / 7) ** 2 + ((y - (CY + .4)) / 2.2) ** 2;
    if (eo > 1) continue;
    if (ei <= 1) { o.px(x, y, ei <= .45 ? 'Y' : 'O'); continue; }
    const back = y < CY - .3, left = x < CX - 2, right = x > CX + 3;
    let c;
    if (back) c = (y <= 22 + (left ? 1 : 0)) ? 'b' : (right ? 'D' : 'B');   // inner back wall, in shade
    else c = left ? 'h' : right ? 'B' : 'b';                                // lit front lip
    o.px(x, y, c);
  }
  for (let y = 23; y <= 30; y++) for (let x = 25; x <= 45; x++) {   // lava glow on the inner edge of the rim
    if (!'hbBD'.includes(o.g[y][x]) || (x + y) % 2) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const c = (o.g[y + dy] || [])[x + dx]; if (c === 'O' || c === 'Y') { o.g[y][x] = 'w'; break; } }
  }
  for (let x = 31; x <= 39; x++) if (((x * 5 + 3) % 4) === 0) o.px(x, 27 + (x % 2), 'R');
  [[32, 0], [37, 7], [40, 12]].forEach(([bx, off]) => {
    const ph = (f + off) % 14;
    if (ph < 5) { const by = 28 - (ph >> 1); o.px(bx, by, 'W'); if (ph >= 3) { o.px(bx - 1, by + 1, 'O'); o.px(bx + 1, by + 1, 'O'); } }
  });
  for (const [x0, y0, x1, y1] of [[31, 30, 27, 42], [29, 37, 21, 49], [26, 33, 22, 41], [24, 44, 17, 52], [47, 36, 51, 47], [44, 31, 47, 38]]) line(o, x0, y0, x1, y1, 'D');
  for (const [x, y, c] of [[25, 41, 'h'], [20, 46, 'h'], [29, 47, 'h'], [23, 36, 'h'], [49, 43, 'B']]) { o.px(x, y, c); o.px(x + 1, y, c); o.px(x, y + 1, 'D'); }
  river(o, 28, 54, 34, .06, 3, 4.2, 3, f, true);
  river(o, 28, 54, 40, .42, 2, 3.1, 2, f, true);
  river(o, 41, 54, 32, -.45, 1, 3, 1, f + 3, false);
  for (let x = 23; x <= 55; x++) { const t = (x - 39) / 16.5, h = Math.round(4 * Math.sqrt(Math.max(0, 1 - t * t))); for (let y = 55 - h; y <= (h > 1 ? 56 : 55); y++) { if (h < 1 && y === 55 && (x + f) % 2) continue; o.px(x, y, 'O'); } }
  for (let x = 27; x < 52; x += 4) o.px(x + ((f >> 1) % 3), 53, 'Y');
  for (let x = 25; x < 54; x += 5) o.px(x + ((f >> 2) % 2), 55, 'R');
  const near = [];
  for (let y = 22; y < 55; y++) for (let x = 20; x < 60; x++) {
    if (!'BbDh'.includes(o.g[y][x]) || (x + y) % 3) continue;
    let hot = false;
    for (let dy = -1; dy <= 1 && !hot; dy++) for (let dx = -1; dx <= 1; dx++) { const c = (o.g[y + dy] || [])[x + dx]; if (c === 'O' || c === 'Y') { hot = true; break; } }
    if (hot) near.push([x, y]);
  }
  for (const [x, y] of near) o.g[y][x] = 'w';
  const shx = 42 + Math.round(2 * Math.sin((f / N) * TAU));
  for (let y = 27; y < 42; y++) for (let x = 24; x < 62; x++) {
    const e = ((x - shx) / 10) ** 2 + ((y - 33) / 5.5) ** 2;
    if (e > 1 || (x + y) % 2) continue;
    const c = o.g[y][x];
    if (c === 'B') o.g[y][x] = 'D'; else if (c === 'b') o.g[y][x] = 'B'; else if (c === 'h') o.g[y][x] = 'b';
  }
  for (let y = 8; y < 26; y++) for (let x = 24; x < 47; x++) {
    const c = o.g[y][x], d = (x - 35) ** 2 + (y - 25) ** 2;
    if (d < 90) { if (c === 'U' || c === 'S') o.g[y][x] = 'e'; else if (c === 'g' || c === 'G') o.g[y][x] = 'f'; }
    else if (d < 150 && (x + y) % 2 === 0) { if (c === 'U') o.g[y][x] = 'e'; else if (c === 'S') o.g[y][x] = 'e'; }
  }
  flicker(o, f, 23, 55, 50, 56); flicker(o, f, 28, 42, 23, 27);
  const poolMask = (x, y) => o.g[y][x] === 'O' || o.g[y][x] === 'Y' || o.g[y][x] === 'R';
  const pool = []; for (let y = 50; y <= 56; y++) for (let x = 20; x <= 58; x++) if (poolMask(x, y)) pool.push([x, y, o.g[y][x]]);
  o.rect(0, 55, 69, 56, 'T'); o.rect(0, 57, 69, 58, 't'); o.rect(0, 59, 69, 63, 'B');
  for (const [x, y, c] of pool) o.px(x, y, c);
  for (let y = 53; y <= 58; y++) for (let x = 20; x <= 58; x++) { if (!'Tt'.includes(o.g[y][x]) || (x * 3 + y) % 2) continue; let hot = false; for (let dy = -1; dy <= 1 && !hot; dy++) for (let dx = -1; dx <= 1; dx++) { const c = (o.g[y + dy] || [])[x + dx]; if (c === 'O' || c === 'Y') { hot = true; break; } } if (hot) o.g[y][x] = 'D'; }
  for (let x = 0; x < W; x += 3) o.px(x, 60, 'D'); for (let x = 1; x < W; x += 5) { o.px(x, 62, 'D'); o.px(x + 1, 61, 'D'); }
  for (let x = 2; x < W; x += 4) { const sw = (Math.floor(f / 4) + x) % 3 === 0 ? 1 : 0; o.px(x + sw, 54, 'T'); o.px(x + sw, 53, 'T'); if (x % 8 === 2) o.px(x + sw, 52, 'l'); }
  for (let x = 1; x < W; x += 6) o.px(x, 55, 'l');
  for (const [x, y] of [[30, 61], [31, 61], [32, 61], [33, 61], [34, 61], [35, 61], [36, 61], [37, 61], [29, 60], [29, 62], [38, 60], [38, 62], [30, 60], [37, 60], [30, 62], [37, 62]]) o.px(x, y, 'U');
  o.px(50, 61, 'k'); o.px(51, 61, 'k'); o.px(11, 62, 'k'); o.px(62, 60, 'k'); o.px(63, 60, 'k');
  for (let x = 42; x <= 69; x++) { o.px(x, 55, 't'); if (x > 46) o.px(x, 56, 't'); }
  palm(o, 63, 54, 16, f);
  fern(o, 68, 54, 6); fern(o, 52, 55, 4); fern(o, 26, 55, 3);
  for (const [x, y, r] of [[54, 55, 2], [20, 55, 1], [12, 56, 1]]) { o.disc(x, y, r, 'G'); o.px(x - 1, y - 1, 'S'); }
  for (const [x, y, c] of [[8, 57, 'P'], [24, 57, 'Y'], [31, 58, 'P'], [45, 58, 'Y'], [58, 58, 'P'], [15, 58, 'Y']]) { o.px(x, y, c); o.px(x, y + 1, 'T'); }
  o.disc(18, 54, 3, 'T'); o.px(17, 53, 't'); o.disc(56, 55, 2, 'T');
  boulder(o, 46, 54, 1); boulder(o, 24, 54, 1); boulder(o, 57, 55, 1);
  cycad(o, 6, 55, 15, f); boulder(o, 14, 55, 4); boulder(o, 22, 56, 2); boulder(o, 3, 56, 3);
  for (const x of [10, 19, 28]) { o.px(x, 54, 'T'); o.px(x + 1, 53, 'T'); o.px(x - 1, 53, 'T'); }
  for (let y = 30; y < 54; y++) {
    for (let x = 62; x > 36; x--) { if (o.g[y][x] === 'D' && (o.g[y][x + 1] === '.' || o.g[y][x + 1] === undefined)) { if (y % 2 === 0) o.g[y][x] = 'w'; break; } if (o.g[y][x] !== '.' && 'DBbh'.indexOf(o.g[y][x]) < 0) break; }
  }
  o.outline();
  // background layer (only on empty cells)
  const smokeMask = new Set();
  const flecks = [];
  for (let j = 0; j < 9; j++) { const q = ((f / N) + j / 9) % 1; flecks.push([Math.round(37 + q * (36 + j * 1.5) + Math.sin(q * TAU + j) * 1.5), Math.round(16 - q * 13 + (j % 3)), q]); }
  smokeBG(o, f, { mask: smokeMask, x: 35, y0: 22, rise: 21, k: 24, drift: 2, spread: 3, wind: 46, windPow: 1.6, r0: 3, grow: 3, pal: [['G', 'k', 'N'], ['g', 'G', 'k'], ['S', 'g', 'G']] });
  const mt = (cx, ap, hw) => { for (let y = ap; y <= 55; y++) { const d = Math.round((y - ap) * hw / (55 - ap)); for (let x = cx - d; x <= cx + d; x++) o.bpx(x, y, x > cx ? 'n' : 'm'); } };
  const snow = (cx, ap) => { for (let y = ap; y < ap + 5; y++) { const d = Math.round((y - ap) * 0.5); for (let x = cx - d; x <= cx + d; x++) o.bpx(x, y, 'U'); } };
  mt(52, 33, 16); snow(52, 33); mt(16, 35, 14); snow(16, 35);
  mt(8, 40, 22); mt(62, 42, 20);
  const cloud = (cx, cy, k = 1) => {
    const m = new Set();
    for (const [dx, dy, r] of [[0, 0, 4], [6, 1, 4], [-6, 2, 3], [11, 3, 3], [-11, 3, 2]]) for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * .6) m.add((cx + dx + x) + ',' + (cy + dy + y));
    for (let x = cx - 12; x <= cx + 13; x++) for (let y = cy + 3; y <= cy + 5; y++) if (m.has(x + ',' + (y - 1)) || m.has(x + ',' + y)) m.add(x + ',' + y);
    for (const q of m) { const [x, y] = q.split(',').map(Number); o.bpx(x, y, y <= cy - 1 ? 'U' : y >= cy + 4 ? 'g' : 'S'); }
  };
  const cd = Math.round(1.6 * Math.sin((f / N) * TAU)); cloud(56 + cd, 10); cloud(22 - cd, 22); cloud(65 + cd, 29);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const d = (x - 11) ** 2 + (y - 11) ** 2; if (d > 50 && d < 120 && (x + y) % 2 === 0) o.bpx(x, y, 'q'); }
  for (let y = 26; y < 55; y++) for (let x = 0; x < W; x++) {
    const c = y >= 47 ? 'z' : y >= 38 ? 'q' : y >= 34 ? ((x + y) % 2 === 0 ? 'q' : '.') : y >= 30 ? ((x + y) % 4 === 0 ? 'q' : '.') : ((x * 3 + y) % 8 === 0 ? 'q' : '.');
    if (c !== '.') o.bpx(x, y, c);
  }
  for (const [x, y, q] of flecks) if (q < .85) o.bpx(x, y, q < .5 ? 'G' : 'g');
  // two birds; size shrinks as one flies away, grows as the other approaches (L / M / S sprites)
  const WING = [
    [['XX.......XX', '.XXX...XXX.', '...XXXXX...', '....XXX....', '.....X.....'], ['.....X.....', '....XXX....', '..XXXXXXX..', '.XXX...XXX.', 'XX.......XX']],
    [['XX...XX', '.XXXXX.', '...X...'], ['...X...', '.XXXXX.', 'XX...XX']],
    [['X...X', '.XXX.'], ['.XXX.', 'X...X']]];
  [[0, 0, 7, 17, 0], [0.5, 1, 22, 8, 3]].forEach(([ph, dir, ya, yb, off]) => {
    const t = ((f / N) + ph) % 1, d = dir ? 1 - t : t;            // d = distance 0 near .. 1 far
    const sz = d < .4 ? 0 : d < .72 ? 1 : 2, spr = WING[sz][Math.floor((f + off) / 2) % 2];
    const bx = Math.round(-12 + t * 94), by = Math.round(ya + (yb - ya) * t + Math.sin(t * TAU * 2));
    spr.forEach((r, dy) => { for (let dx = 0; dx < r.length; dx++) if (r[dx] === 'X') o.px(bx + dx, by + dy, 'K'); });
  });
  for (let j = 0; j < 9; j++) {
    const p = ((f / N) + j / 9) % 1, ex = 27 + (j * 7) % 22 + Math.sin(p * TAU + j) * 2, ey = 53 - p * 17;
    if (p < .9) o.px(ex, ey, p < .45 ? 'Y' : p < .75 ? 'O' : 'R');
  }
  bombs(o, f, { cx: 35, cy: 24, n: 10, cols: ['Y', 'O', 'R'], trail: 'R' });
  return o.g;
}
// ---------- B: night eruption
function sB(f = 0) {
  const o = mk();
  smoke(o, f, { x: 35, y0: 24, rise: 22, k: 9, drift: 5, r0: 2, grow: 4, c: ['r', 'G', 'a'], hi: null });
  o.cone(26, 55, 27, 43, .78, (x, y, l, r) => {
    if (x <= l + 1) return 'h';
    if (x >= r - 5) return ((x + y) % 2 === 0 || x >= r - 3) ? 'K' : 'D';
    const m = (l + r) / 2;
    if (x < m) return (((y + Math.floor(x / 5)) % 7 === 0) ? 'D' : (((x * 5 + y * 3) % 17 === 0) ? 'h' : 'B'));
    return ((x * 7 + y * 3) % 11 === 0) ? 'K' : 'D';
  });
  const L = 0.82 + 0.18 * Math.sin((f / N) * 2 * TAU);
  const fan = [[35, 25, 35, 6], [35, 25, 28, 9], [35, 25, 42, 9], [35, 25, 22, 15], [35, 25, 48, 15], [35, 25, 31, 4], [35, 25, 39, 4], [35, 25, 18, 20], [35, 25, 52, 20]];
  for (const [x0, y0, x1, y1] of fan) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)), m = Math.round(n * L);
    for (let i = 0; i <= m; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n, c = i < n * .4 ? 'Y' : i < n * .75 ? 'O' : 'R';
      o.px(x, y, c); if (i < n * .55) o.px(x + 1, y, c);
    }
    o.px(x0 + (x1 - x0) * m / n, y0 + (y1 - y0) * m / n, 'W');
  }
  o.rect(28, 25, 42, 27, 'O'); o.rect(30, 24, 40, 24, 'O'); o.rect(31, 25, 39, 26, 'Y'); if ((f >> 1) % 2) { o.px(32, 25, 'O'); o.px(38, 26, 'O'); }
  river(o, 28, 54, 34, .06, 3, 4.2, 3);
  river(o, 28, 54, 40, .42, 2, 3.1, 2);
  river(o, 28, 54, 29, -.4, 1.5, 3.4, 2);
  o.rect(14, 54, 56, 55, 'O'); for (let x = 16; x < 55; x += 4) o.px(x + ((f >> 1) % 3), 54, 'Y');
  flicker(o, f, 14, 56, 23, 55);
  o.rect(0, 55, 13, 55, 'F'); o.rect(57, 55, 69, 55, 'F'); o.rect(0, 56, 69, 63, 'F');
  for (let x = 0; x < W; x += 4) o.px(x, 58, 'D'); for (let x = 2; x < W; x += 6) o.px(x, 61, 'D');
  for (const [x, h] of [[3, 13], [9, 9], [64, 12], [68, 8], [58, 7]]) pine(o, x, 55, h, 'F', 'F');
  o.outline('K');
  // background layer
  const gp = Math.floor(f / 3) % 2;
  for (let y = 10; y < 36; y++) for (let x = 14; x < 57; x++) { const d = (x - 35) ** 2 + (y - 26) ** 2; if (d < 220 && (x + y + gp) % 2 === 0) o.bpx(x, y, 'R'); else if (d < 420 && d >= 220 && (x + y + gp) % 4 === 0) o.bpx(x, y, 'R'); }
  const stars = [[4, 4], [12, 9], [20, 3], [27, 12], [44, 2], [52, 7], [60, 4], [66, 12], [3, 17], [9, 24], [18, 14], [62, 20], [67, 28], [48, 14], [14, 30], [57, 31], [24, 6], [40, 9], [2, 36], [66, 38]];
  stars.forEach(([x, y], i) => { if (((f + i * 5) % 14) >= 3) { o.bpx(x, y, i % 4 === 0 ? 'Y' : 'W'); if (i % 5 === 0 && ((f + i) % 14) >= 6) { o.bpx(x + 1, y, 'W'); o.bpx(x - 1, y, 'W'); o.bpx(x, y + 1, 'W'); o.bpx(x, y - 1, 'W'); } } });
  for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) { if (x * x + y * y <= 40 && (x - 3) ** 2 + (y + 2) ** 2 > 30) o.bpx(58 + x, 12 + y, 'M'); }
  for (let y = 0; y < 56; y++) for (let x = 0; x < W; x++) { if (y >= 44 || (y >= 34 && (x + y) % 2 === 0)) o.bpx(x, y, 'p'); else if (y >= 22 && (y >= 30 || (x + y) % 2 === 0)) o.bpx(x, y, 'q'); }
  o.px(55, 14, 'm'); o.px(56, 9, 'm'); o.px(54, 11, 'm');
  if (f >= 14 && f <= 16) for (const [x, y] of [[30, 8], [31, 9], [31, 10], [32, 11], [31, 12], [32, 13], [33, 14], [32, 15], [33, 16], [34, 17], [33, 18]]) { o.px(x - 1, y, 'Y'); o.px(x, y, 'W'); o.px(x + 1, y, 'W'); o.px(x + 2, y, 'Y'); }
  bombs(o, f, { cx: 35, cy: 24, n: 12, cols: ['W', 'Y', 'R'], trail: 'R' });
  return o.g;
}
const PAL = [
  { bg: '#7fd4ff', q: '#a6e3ff', m: '#6fa0c8', n: '#5c8fb8', g: '#b9b0bd', K: '#2b0f08', B: '#7a3b22', b: '#b5602f', h: '#d9894d', D: '#4a2214', R: '#e03a1e', O: '#ff8a1f', Y: '#ffd23f', W: '#fff4dc', G: '#8a7f86', S: '#dcd3da', T: '#4caf50', t: '#2e7d32', l: '#9be37d', U: '#f4f0f4', g: '#bdb4c0', z: '#c9f0ff', P: '#ff7aa8', w: '#e0762b', k: '#6d6470', e: '#f7d2ae', f: '#c99a84', N: '#4a4250' },
  { bg: '#140f3a', q: '#1d1650', p: '#2a1b6b', K: '#07041a', B: '#5b3a8a', h: '#9a76d0', D: '#2f1d52', F: '#0f0b2a', R: '#c0392b', O: '#ff8a1f', Y: '#ffd23f', W: '#fff4dc', G: '#7d7396', r: '#a24a5a', a: '#4a4066', M: '#e8e4ff', m: '#b5b0dd' },
];
module.exports = { W, H, N, sprites: [sA, sB], PAL, names: ['a_hd', 'b_hd'] };

module.exports.frames = 64;   // sheets are rendered at half-frame steps (16 fps) for smoother motion
