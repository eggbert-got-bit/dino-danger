// Meteor Storm card scenes (70x64, 32 frames, seamless loop). Five variants to choose from.
const W = 70, H = 64, N = 32, TAU = Math.PI * 2;
function mk() {
  const g = Array.from({ length: H }, () => Array(W).fill('.'));
  const o = { g,
    px(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && x < W && y >= 0 && y < H) g[y][x] = c; },
    bpx(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && x < W && y >= 0 && y < H && g[y][x] === '.') g[y][x] = c; },
    rect(x0, y0, x1, y1, c) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) o.px(x, y, c); },
    disc(cx, cy, r, c) { cx = Math.round(cx); cy = Math.round(cy); for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * .6) o.px(cx + x, cy + y, c); },
  };
  return o;
}
const rnd = (i, k) => { const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return s - Math.floor(s); };
function dline(o, x0, y0, x1, y1, c) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let i = 0; i <= n; i++) o.px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c); }

// glowing rock with a flame tail. (vx,vy) unit direction of travel.
function fireball(o, x, y, r, vx, vy, len, C) {
  for (let t = len; t >= 0; t--) {
    const fr = t / len, w = r * (1 - fr) * .95 + .3, cx = x - vx * t, cy = y - vy * t;
    const col = fr < .25 ? C.trail[0] : fr < .6 ? C.trail[1] : C.trail[2];
    if (fr > .55 && (Math.round(cx) + Math.round(cy)) % 2) continue;
    if (w < .9) o.px(cx, cy, col); else o.disc(cx, cy, Math.round(w), col);
  }
  o.disc(x, y, r, C.head[0]); if (r >= 2) o.disc(x, y, r - 1, C.head[1]); o.px(x, y, C.head[2]);
  if (r >= 2) { o.px(x - vx, y - vy, C.head[2]); o.px(x + vx * r, y + vy * r, C.trail[2]); o.px(x + vx * (r - 1) + 1, y + vy * (r - 1), C.trail[2]); }
  if (r >= 3) { o.px(x - vx * 1.5 + 1, y - vy * 1.5, C.trail[2]); o.px(x + 1, y - 1, C.head[2]); }
}
// shower of meteors on diagonal lanes. Big = near = fast, small = far = slow (parallax).
function shower(o, f, a) {
  const hits = [], late = [];
  for (let i = 0; i < a.n; i++) {
    const near = rnd(i, 1), r = a.rmin + Math.round(near * (a.rmax - a.rmin)), K = near > .6 ? 2 : 1;
    const p = ((f / N) * K + rnd(i, 2) + i / a.n) % 1, gy = a.ground[i % a.ground.length];
    const s = a.slope, vl = Math.hypot(s, 1), vx = s / vl, vy = 1 / vl;
    const x0 = a.x0 + rnd(i, 3) * a.xspan, ytop = -16, ybot = H + 16;
    const yy = ytop + p * (ybot - ytop), xx = x0 + s * (yy - ytop);
    const hitY = gy + (a.stopAt || 0), pHit = (hitY - ytop) / (ybot - ytop);
    if (p < pHit) fireball(o, xx, yy, r, vx, vy, a.len + r * 3, a.C);
    else if (p < pHit + .14) hits.push({ x: x0 + s * (hitY - ytop), y: gy, r, b: (p - pHit) / .14 });
    else if (p < pHit + .55) late.push({ x: x0 + s * (hitY - ytop), y: gy, r, l: (p - pHit - .14) / .41 });
  }
  hits.late = late;
  return hits;
}
function burst(o, h, C) {
  const { x, y, r, b } = h, R = 2 + b * (3 + r * 1.6);
  if (b < .3) o.disc(x, y - 1, Math.round(1 + r * .6), C.flash);
  for (let k = 0; k < 14; k++) { const ang = Math.PI + (k / 13) * Math.PI, px = x + Math.cos(ang) * R * 1.5, py = y + Math.sin(ang) * R * .7;
    if (b < .75 || k % 2) o.px(px, py, b < .35 ? C.trail[0] : b < .6 ? C.trail[1] : C.dust); }
  for (let k = 0; k < 4; k++) { const dx = (k - 1.5) * 4 * b, dy = -b * 9 + b * b * 10; o.px(x + dx, y + dy, k % 2 ? C.trail[1] : C.trail[2]); }
  if (b > .2) o.px(x - 1, y, C.dust), o.px(x + 1, y, C.dust);
}
function bands(o, cols, ys) { for (let y = 0; y < H; y++) { let c = cols[0]; for (let i = 0; i < ys.length; i++) if (y >= ys[i]) c = cols[i + 1]; if (c !== '.') for (let x = 0; x < W; x++) o.px(x, y, c); }
  for (let i = 0; i < ys.length; i++) for (let x = 0; x < W; x++) if ((x + 0) % 2 === 0) o.px(x + (i % 2), ys[i] - 1 + 0, cols[i + 1]); }
function hills(o, base, amp, ph, col, hi) { for (let x = 0; x < W; x++) { const y = Math.round(base - amp * (Math.sin(x / 9 + ph) * .6 + Math.sin(x / 4.3 + ph * 2) * .4)); for (let yy = y; yy < 56; yy++) o.px(x, yy, col); if (hi) o.px(x, y, hi); } }
function stars(o, f, list, cols) { list.forEach(([x, y], i) => { if (((f + i * 5) % 14) >= 3) o.px(x, y, cols[i % cols.length]); if (i % 4 === 0 && ((f + i) % 14) >= 7) { o.px(x + 1, y, cols[0]); o.px(x - 1, y, cols[0]); o.px(x, y + 1, cols[0]); o.px(x, y - 1, cols[0]); } }); }
const STARS = [[4, 4], [12, 9], [20, 3], [27, 12], [44, 2], [52, 7], [60, 4], [66, 12], [3, 17], [9, 24], [18, 14], [62, 20], [67, 28], [48, 14], [14, 30], [57, 31], [24, 6], [40, 9], [2, 36], [66, 38], [34, 18], [36, 4]];
function cloud(o, cx, cy, top, mid, low) { const m = new Set(); for (const [dx, dy, r] of [[0, 0, 4], [6, 1, 4], [-6, 2, 3], [11, 3, 3], [-11, 3, 2]]) for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * .6) m.add((cx + dx + x) + ',' + (cy + dy + y)); for (let x = cx - 12; x <= cx + 13; x++) for (let y = cy + 3; y <= cy + 5; y++) if (m.has(x + ',' + (y - 1)) || m.has(x + ',' + y)) m.add(x + ',' + y); for (const q of m) { const [x, y] = q.split(',').map(Number); o.px(x, y, y <= cy - 1 ? top : y >= cy + 4 ? low : mid); } }
function frame(o, c) { return o.g; }

// ---- 1: DAY STRIKE -- sunny sky, fireballs rain down on the grass, dust puffs
function m1(f = 0) {
  const o = mk(); bands(o, ['b', 'q', 'z'], [30, 42]);
  const cd = Math.round(1.6 * Math.sin((f / N) * TAU)); cloud(o, 54 + cd, 10, 'U', 'S', 'g'); cloud(o, 18 - cd, 20, 'U', 'S', 'g');
  hills(o, 42, 6, 1, 'm'); hills(o, 47, 5, 4, 'T', 'l');
  for (let x = 0; x < W; x += 3) o.px(x + 1, 47 + ((x * 7) % 5), 't');
  const C = { head: ['O', 'Y', 'W'], trail: ['Y', 'O', 'R'], dust: 'e', flash: 'W' };
  const hits = shower(o, f, { n: 7, rmin: 1, rmax: 4, slope: -.55, x0: 40, xspan: 70, len: 9, ground: [52, 55, 53, 57, 51], C });
  o.rect(0, 50, W - 1, 55, 'T'); for (let x = 0; x < W; x += 2) o.px(x, 50, 'l'); for (let x = 1; x < W; x += 5) o.px(x, 53, 't');
  o.rect(0, 56, W - 1, H - 1, 'B'); for (let x = 0; x < W; x += 4) o.px(x + (x * 3 % 3), 59, 'D'); for (let x = 2; x < W; x += 7) o.px(x, 62, 'D');
  [[8, 52], [58, 53], [27, 54]].forEach(([x, y]) => { for (const [dx, dy] of [[-2, -2], [0, -3], [2, -2]]) dline(o, x, y, x + dx, y + dy, 'l'); });
  hits.forEach((h) => { o.rect(h.x - 2, h.y, h.x + 2, h.y, 'c'); burst(o, h, C); });
  return o.g;
}
// ---- 2: NIGHT SHOWER -- starry sky, bright shooting stars, moon, dark hills
function m2(f = 0) {
  const o = mk(); bands(o, ['b', 'q', 'p'], [24, 38]);
  stars(o, f, STARS, ['W', 'Y', 'W', 'm']);
  o.disc(56, 13, 7, 'M'); o.disc(59, 11, 5, 'b'); for (let y = 6; y < 21; y++) for (let x = 49; x < 64; x++) if ((x - 56) ** 2 + (y - 13) ** 2 <= 50 && (x - 59) ** 2 + (y - 11) ** 2 > 28 && ((x * 3 + y * 5) % 9 === 0)) o.px(x, y, 'm');
  hills(o, 46, 7, 2, 'E'); hills(o, 51, 5, 5, 'F');
  const C = { head: ['Y', 'W', 'W'], trail: ['W', 'Y', 'O'], dust: 'm', flash: 'W' };
  const hits = shower(o, f, { n: 9, rmin: 1, rmax: 3, slope: -.45, x0: 30, xspan: 80, len: 14, ground: [48, 50, 52, 49], stopAt: 2, C });
  o.rect(0, 53, W - 1, H - 1, 'F'); for (let x = 0; x < W; x += 4) o.px(x, 58, 'E'); for (const [x, h] of [[4, 10], [10, 7], [63, 9], [67, 6]]) for (let i = 0; i < h; i++) { const w = (i >> 1) + 1; o.rect(x - w, 53 - h + i, x + w, 53 - h + i, 'F'); }
  hits.forEach((h) => burst(o, h, C));
  return o.g;
}
// ---- 3: DUSK DIRECT HIT -- one huge fireball falls, impact flash, shockwave, dust cloud
function m3(f = 0) {
  const o = mk(); bands(o, ['b', 'q', 'p', 'r', 's'], [10, 22, 34, 44]);
  stars(o, f, STARS.slice(0, 9), ['W', 'Y']);
  hills(o, 47, 6, 1, 'E'); const C = { head: ['O', 'Y', 'W'], trail: ['Y', 'O', 'R'], dust: 'a', flash: 'W' };
  const T = 20, p = f / T;
  if (f < T) { const ease = p * p * .4 + p * .6, x = 62 - ease * 28, y = -4 + ease * 54, vx = -28 / Math.hypot(28, 78), vy = 78 / Math.hypot(28, 78); fireball(o, x, y, 5 + Math.round(ease * 3), vx, vy, 30, C); }
  o.rect(0, 50, W - 1, H - 1, 'F'); for (let x = 0; x < W; x += 3) o.px(x, 50 + (x * 7 % 3), 'E'); for (let x = 0; x < W; x += 5) o.px(x, 58, 'E');
  if (f >= T) { const b = (f - T) / (N - T);
    if (b < .3) { o.disc(34, 47, Math.round(9 - b * 12), 'W'); o.disc(34, 47, Math.round(6 - b * 10), 'Y'); for (let k = 0; k < 8; k++) { const a = k * TAU / 8; dline(o, 34 + Math.cos(a) * 10, 47 + Math.sin(a) * 10, 34 + Math.cos(a) * (14 + b * 10), 47 + Math.sin(a) * (14 + b * 10), 'Y'); } }
    for (let k = 0; k <= 40; k++) { const ang = Math.PI + (k / 40) * Math.PI, R = 4 + b * 36; const px = 34 + Math.cos(ang) * R * 1.4, py = 51 + Math.sin(ang) * R * .22; if (b < .8 || k % 2) o.px(px, py, b < .4 ? 'W' : b < .7 ? 'Y' : 'O'); }
    for (let k = 0; k < 14; k++) { const a2 = Math.PI * (.1 + .8 * rnd(k, 7)), sp = 10 + 16 * rnd(k, 8), t = b * 1.1; o.px(34 + Math.cos(a2) * sp * t * 1.3 * (k % 2 ? 1 : -1), 50 - Math.sin(a2) * sp * t + 22 * t * t, k % 3 ? 'O' : 'Y'); }
    const cr = 4 + b * 14; for (let y = -12; y <= 0; y++) for (let x = -20; x <= 20; x++) { const d = (x / (cr * 1.2)) ** 2 + ((y + 5 + b * 4) / (cr * .6)) ** 2; if (d <= 1 && (b < .5 || (x + y) % 2) && o.g[50 + y] && o.g[50 + y][34 + x] === '.') o.px(34 + x, 50 + y, d > .55 ? 'a' : 'm'); }
    for (let x = 28; x <= 40; x++) { const d = Math.abs(x - 34); if (d <= 6 - Math.round(b * 2)) o.px(x, 51, d < 3 ? 'R' : 'O'); }
  }
  return o.g;
}
// ---- 4: SPACE VIEW -- planet below, tumbling asteroids rush past, near ones big
const ROCK = [['.GG.', 'GSSG', 'GGkG', '.GG.'], ['GSG', 'SGG', 'Gkk'], ['.G.', 'GSG', '.k.']];
function m4(f = 0) {
  const o = mk(); o.rect(0, 0, W - 1, H - 1, 'b');
  stars(o, f, STARS.concat([[30, 28], [46, 24], [12, 38], [56, 40], [26, 44], [64, 48]]), ['W', 'Y', 'W', 'm']);
  // planet
  for (let y = 38; y < H; y++) for (let x = 0; x < W; x++) { const d = (x - 35) ** 2 + (y - 98) ** 2; if (d > 62 ** 2) continue; const rim = d > 59 ** 2, lit = x < 38 ? 1 : 0, rot = Math.floor(f * 0.4 + x * .6); const land = Math.sin((x + f * .5) / 5) + Math.cos(y / 3.7 + x / 9) > .9; let c = land ? (lit ? 'T' : 't') : (lit ? 'n' : 'N'); if (rim) c = 'v'; if (y > 40 && (Math.sin((x - f * 1.0) / 4 + y / 2.4) > .86) && !rim) c = lit ? 'U' : 'u'; o.px(x, y, c); }
  for (let x = 0; x < W; x++) { const yy = Math.round(98 - Math.sqrt(Math.max(0, 62 ** 2 - (x - 35) ** 2))); o.px(x, yy - 1, 'v'); }
  const C = { head: ['O', 'Y', 'W'], trail: ['Y', 'O', 'R'] };
  for (let i = 0; i < 4; i++) {
    const near = rnd(i, 1), sz = near > .66 ? 0 : near > .33 ? 1 : 2, K = near > .5 ? 2 : 1, p = ((f / N) * K + rnd(i, 2)) % 1;
    const ang = -.55 - rnd(i, 4) * .35, vx = Math.cos(ang) * -1, vy = -Math.sin(ang) * -1;
    const x = 80 - p * 100 - rnd(i, 9) * 12, y = -10 + p * 70 * (.7 + rnd(i, 5) * .5) + rnd(i, 6) * 6 * 0;
    const tail = (3 - sz) * 7 + 4;
    for (let t = tail; t > 0; t--) { const fr = t / tail, cx = x + t * .9, cy = y - t * .55; if (fr > .5 && (Math.round(cx) + Math.round(cy)) % 2) continue; o.px(cx, cy, fr < .3 ? 'Y' : fr < .65 ? 'O' : 'R'); }
    const SC = sz === 0 ? 3 : sz === 1 ? 2 : 1, spr = ROCK[sz], tum = Math.floor((f * K + i * 3) / 4) % 4;
    for (let yy = 0; yy < spr.length; yy++) for (let xx = 0; xx < spr[yy].length; xx++) { const c = spr[yy][xx]; if (c === '.') continue; let X = xx, Y = yy; const w = spr[0].length; if (tum & 1) X = w - 1 - xx; if (tum & 2) Y = spr.length - 1 - yy; for (let a = 0; a < SC; a++) for (let b = 0; b < SC; b++) o.px(x + X * SC + a, y + Y * SC + b, c); }
  }
  return o.g;
}
// ---- 5: STORM CLOUD -- angry red cloud deck, lightning, meteors burst out of it
function m5(f = 0) {
  const o = mk(); bands(o, ['b', 'q', 'p', 'r'], [14, 26, 38]);
  const flash = (f % 16) >= 6 && (f % 16) <= 7;
  for (let x = 0; x < W; x++) { const base = 13 + Math.round(2.5 * Math.sin(x / 5 + f * TAU / N) + 2 * Math.sin(x / 2.6)); for (let y = 0; y <= base; y++) o.px(x, y, y > base - 2 ? 'c' : 'd'); for (let y = base + 1; y <= base + 3; y++) if ((x + y) % 2 === 0) o.px(x, y, 'w'); }
  if (flash) { for (let x = 0; x < W; x += 2) { for (let y = 0; y < 16; y++) if (o.g[y][x] === 'd') o.px(x, y, 'c'); } }
  hills(o, 49, 5, 3, 'E');
  const C = { head: ['O', 'Y', 'W'], trail: ['Y', 'O', 'R'], dust: 'a', flash: 'W' };
  const hits = shower(o, f, { n: 8, rmin: 1, rmax: 4, slope: -.3, x0: 20, xspan: 70, len: 11, ground: [53, 55, 52, 56], C });
  if (f % 16 >= 5 && f % 16 <= 8) { const lx = f < 16 ? 24 : 49; let x = lx, y = 14; for (let i = 0; i < 34; i++) { const j = Math.floor(rnd(i, f < 16 ? 11 : 12) * 5) - 2; o.px(x, y, 'W'); o.px(x + 1, y, 'Y'); x += j; for (let q = Math.min(0, j); q <= Math.max(0, j); q++) o.px(x - q + (j < 0 ? j : 0) + (j < 0 ? -j : 0) * 0, y, 'W'); y++; if (i % 9 === 8) { dline(o, x, y, x + 6, y + 5, 'Y'); } } }
  o.rect(0, 52, W - 1, H - 1, 'F'); for (let x = 0; x < W; x += 3) o.px(x, 52, 'E'); for (let x = 0; x < W; x += 6) o.px(x, 58, 'E');
  hits.forEach((h) => burst(o, h, C));
  return o.g;
}
const FIRE = { K: '#2b0f08', R: '#e03a1e', O: '#ff8a1f', Y: '#ffd23f', W: '#fff4dc', e: '#e8cfa6', c: '#3a2216' };
const PAL = [
  { ...FIRE, bg: '#7fd4ff', b: '#7fd4ff', q: '#a6e3ff', z: '#c9f0ff', m: '#6fa0c8', T: '#4caf50', t: '#2e7d32', l: '#9be37d', B: '#7a3b22', D: '#4a2214', U: '#f4f0f4', S: '#dcd3da', g: '#bdb4c0' },
  { ...FIRE, bg: '#0d0b2e', b: '#0d0b2e', q: '#16124a', p: '#241a63', E: '#150f3a', F: '#08061c', M: '#e8e4ff', m: '#b5b0dd' },
  { ...FIRE, bg: '#3a1c71', b: '#3a1c71', q: '#7b2d8b', p: '#c2406f', r: '#f0703d', s: '#ffb15c', E: '#4a1a3a', F: '#1e0b1e', a: '#8a4a5a', m: '#b36a6a' },
  { ...FIRE, bg: '#05030f', b: '#05030f', n: '#2a6fd8', N: '#173e86', T: '#4caf50', t: '#2e7d32', U: '#f4f0f4', u: '#a9b3d6', v: '#7fd4ff', G: '#8a7f86', S: '#cfc6cd', k: '#5c5560', m: '#b5b0dd' },
  { ...FIRE, bg: '#2a1530', b: '#2a1530', q: '#4a1f3a', p: '#7a2e3c', r: '#c2503a', d: '#1d0f26', c: '#3a1d44', w: '#ff6a2a', E: '#2a0e1a', F: '#150810', a: '#8a4a5a' },
];
module.exports = { helpers: { mk, shower, burst, bands, hills, fireball, dline, rnd, stars, STARS }, W, H, N, sprites: [m1, m2, m3, m4, m5], PAL, names: ['1', '2', '3', '4', '5'], prefix: 'meteor_' };
