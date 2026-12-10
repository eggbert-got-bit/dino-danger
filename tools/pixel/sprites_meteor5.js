// Meteor Storm, concept 5 (storm cloud) in four treatments. 70x64, 32 frames, seamless.
const { helpers: { mk, shower, burst, bands, hills, fireball, dline, rnd, stars, STARS }, W, H, N } = require('./sprites_meteor.js');
const TAU = Math.PI * 2;
const FIRE = { K: '#2b0f08', R: '#e03a1e', O: '#ff8a1f', Y: '#ffd23f', W: '#fff4dc' };

// bumpy cloud deck: overlapping circles; lit top, shaded belly, glowing underside edge
function deck(o, f, a) {
  const cs = [];
  for (let i = -1; i < 9; i++) cs.push([i * 9 + 3 + Math.round(1.5 * Math.sin(f / N * TAU + i)), a.y + Math.round(3 * Math.sin(i * 2.1)), 7 + (i * 5) % 5]);
  const inside = (x, y) => y <= a.y - 3 || cs.some(([cx, cy, r]) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r);
  for (let y = 0; y <= a.y + 11; y++) for (let x = 0; x < W; x++) {
    if (!inside(x, y)) continue;
    const below = !inside(x, y + 1), below2 = !inside(x, y + 2);
    let c = y < a.y - 8 ? a.c[0] : y < a.y - 1 ? a.c[1] : a.c[2];
    if (((x * 3 + y * 5) % 11 === 0) && y < a.y - 2) c = a.c[1];
    if (below) c = a.glow; else if (below2 && (x + y) % 2 === 0) c = a.glow;
    o.px(x, y, c);
  }
}
function bolt(o, f, a) {   // jagged bolt, shown for 3 frames at a.f0
  const t = (f - a.f0 + N) % N; if (t > 2) return;
  let x = a.x, y = a.y0, k = a.f0;
  for (let i = 0; y < a.y1; i++) {
    const j = Math.floor(rnd(i + a.f0, 5) * 5) - 2, nx = x + j;
    dline(o, x, y, nx, y + 2, a.cols[1]); dline(o, x + 1, y, nx + 1, y + 2, a.cols[1]); o.px(x, y, a.cols[0]); o.px(nx, y + 2, a.cols[0]);
    if (i % 5 === 4 && t < 2) dline(o, nx, y + 2, nx + (i % 2 ? 6 : -6), y + 8, a.cols[1]);
    x = nx; y += 2;
  }
}
function ground(o, g) { o.rect(0, g.y, W - 1, H - 1, g.c); for (let x = 0; x < W; x += 3) o.px(x, g.y, g.e); for (let x = 0; x < W; x += 6) o.px(x, g.y + 6, g.e); }
function scene(f, c) {
  const o = mk(), fl = c.bolts.some((b) => { const t = (f - b.f0 + N) % N; return t <= 1; });
  bands(o, fl ? c.skyFlash : c.sky, c.ys);
  if (c.stars) stars(o, f, STARS.slice(0, 10), ['W', 'Y']);
  if (c.deck) deck(o, f, c.deck);
  hills(o, c.hillY, 5, 3, c.hill);
  const C = { head: ['O', 'Y', 'W'], trail: ['Y', 'O', 'R'], dust: c.dust, flash: 'W' };
  const hits = shower(o, f, { n: 8, rmin: 1, rmax: 4, slope: c.slope, x0: 20, xspan: 70, len: 11, ground: [c.gY + 1, c.gY + 3, c.gY, c.gY + 4], C });
  c.bolts.forEach((b) => bolt(o, f, b));
  if (c.rain) for (let i = 0; i < 44; i++) { const x = Math.floor(rnd(i, 1) * 90) - 10, y = (Math.floor(rnd(i, 2) * H) + f * 4 * (1 + i % 2)) % H; if (y < c.gY) { o.bpx(x - (y >> 2) % 5, y, 'r'); o.bpx(x - (y >> 2) % 5 - 1, y + 1, 'r'); } }
  ground(o, { y: c.gY, c: c.ground, e: c.groundE });
  if (c.puddle) for (const [x, w] of [[8, 9], [30, 12], [52, 8]]) { o.rect(x, c.gY + 3, x + w, c.gY + 3, 'r'); if (fl) o.rect(x + 1, c.gY + 3, x + w - 1, c.gY + 3, 'W'); }
  hits.forEach((h) => burst(o, h, C));
  return o.g;
}
// ---- C: vortex -- spinning storm with a glowing eye, meteors burst out towards the viewer
function vortex(f) {
  const o = mk(), cx = 35, cy = 12;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = (x - cx) / 1.6, dy = y - cy, r = Math.hypot(dx, dy), th = Math.atan2(dy, dx);
    const v = Math.sin(3 * th + r * .42 - (f / N) * TAU) + .6 * Math.sin(5 * th - r * .3 + (f / N) * TAU * 2);
    let c = y < 36 ? (v > .9 ? 'c' : v > 0 ? 'd' : v > -.9 ? 'e' : 'd') : 'q';
    if (y >= 30 && y < 36) c = (x + y) % 2 ? c : 'p';
    if (r < 5) c = r < 2.5 ? 'W' : r < 3.8 ? 'Y' : 'O'; else if (r < 7 && y < 36) c = (x + y) % 2 ? 'O' : 'R';
    o.px(x, y, c);
  }
  hills(o, 46, 4, 2, 'E');
  const C = { head: ['O', 'Y', 'W'], trail: ['Y', 'O', 'R'], dust: 'a', flash: 'W' }, hits = [];
  for (let i = 0; i < 9; i++) {
    const K = i % 2 + 1, p = ((f / N) * K + i / 9) % 1, ang = Math.PI * (.12 + .76 * rnd(i, 3)), dist = 44 + rnd(i, 4) * 6;
    const vx = Math.cos(ang), vy = Math.sin(ang), x = cx + vx * p * dist * 1.3, y = cy + vy * p * dist * 1.1 + 4, r = 1 + Math.round(p * 3);
    const gy = 53 + (i % 3); if (y < gy) { const n = Math.hypot(vx * 1.3, vy * 1.1); fireball(o, x, y, r, vx * 1.3 / n, vy * 1.1 / n, 4 + Math.round(p * 9), C); }
    else if (y < gy + 8) hits.push({ x, y: gy, r: Math.max(1, r), b: Math.min(.99, (y - gy) / 8) });
  }
  o.rect(0, 53, W - 1, H - 1, 'F'); for (let x = 0; x < W; x += 3) o.px(x, 53, 'E'); for (let x = 0; x < W; x += 6) o.px(x, 59, 'E');
  hits.forEach((h) => burst(o, h, C));
  return o.g;
}
const A = (f = 0) => scene(f, { sky: ['b', 'q', 'p', 'r'], skyFlash: ['q', 'p', 'r', 's'], ys: [14, 26, 38], deck: { y: 12, c: ['d', 'c', 'c'], glow: 'w' }, hillY: 49, hill: 'E', gY: 52, ground: 'F', groundE: 'E', dust: 'a', slope: -.3, bolts: [{ f0: 5, x: 24, y0: 15, y1: 52, cols: ['W', 'Y'] }, { f0: 21, x: 49, y0: 15, y1: 52, cols: ['W', 'Y'] }] });
const B = (f = 0) => scene(f, { sky: ['b', 'q', 'p'], skyFlash: ['p', 'x', 'x'], ys: [20, 36], deck: { y: 13, c: ['d', 'c', 'c'], glow: 'i' }, hillY: 49, hill: 'E', gY: 52, ground: 'F', groundE: 'E', dust: 'm', slope: -.25, rain: true, puddle: true, stars: false, bolts: [{ f0: 8, x: 18, y0: 15, y1: 52, cols: ['W', 'Z'] }, { f0: 24, x: 52, y0: 15, y1: 52, cols: ['W', 'Z'] }] });
const D = (f = 0) => scene(f, { sky: ['b', 'q', 'p', 'r'], skyFlash: ['q', 'p', 'r', 's'], ys: [16, 28, 40], deck: { y: 24, c: ["d", "d", "c"], glow: "w" }, hillY: 48, hill: 'E', gY: 52, ground: 'F', groundE: 'E', dust: 'a', slope: -.35, bolts: [{ f0: 10, x: 30, y0: 16, y1: 52, cols: ['Y', 'O'] }] });
module.exports = { W, H, N, sprites: [A, B, vortex, D], names: ['5a', '5b', '5c', '5d'], prefix: 'meteor_',
  PAL: [
    { ...FIRE, bg: '#2a1530', b: '#2a1530', q: '#4a1f3a', p: '#7a2e3c', r: '#c2503a', s: '#e07a50', d: '#1d0f26', c: '#3a1d44', w: '#ff6a2a', E: '#2a0e1a', F: '#150810', a: '#8a4a5a' },
    { ...FIRE, bg: '#0b0a26', b: '#0b0a26', q: '#15124a', p: '#221c6a', x: '#5a54b8', r: '#7f88d8', d: '#0d0b2b', c: '#1a1650', i: '#6f7cff', Z: '#9fe8ff', E: '#120e3a', F: '#07061a', m: '#8a8fd0' },
    { ...FIRE, bg: '#2a1530', b: '#2a1530', q: '#4a1f3a', p: '#7a2e3c', c: '#521f45', d: '#2d1136', e: '#3d1840', E: '#2a0e1a', F: '#150810', a: '#8a4a5a' },
    { ...FIRE, bg: '#3a5a2a', b: '#3a5a2a', q: '#6b8f2e', p: '#a8b83a', r: '#d4c84a', s: '#f0e070', d: '#e9e4ea', c: '#b9b2c4', w: '#6e5f8a', E: '#2d4a22', F: '#1a2c14', a: '#9bb060' }] };

// ================= 5a refined: "Red storm" =================
const GRAD = ['g0', 'g1', 'g2', 'g3', 'g4', 'g5'];
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
function storm(f = 0) {
  const o = mk();
  const fl = [5, 21].some((b) => { const t = (f - b + N) % N; return t <= 1; });
  // smooth sky gradient with ordered dither
  for (let y = 0; y < 56; y++) for (let x = 0; x < W; x++) {
    const t = Math.min(.999, y / 54) * (GRAD.length - 1), i = Math.floor(t), fr = t - i;
    const c = fr < .38 ? i : fr > .62 ? i + 1 : ((x + y) % 2 ? i + 1 : i);
    o.px(x, y, fl && y < 30 ? GRAD[Math.min(5, c + 1)] : GRAD[c]);
  }
  // distant lava-lit haze on the horizon
  for (let y = 40; y < 52; y++) for (let x = 0; x < W; x++) if ((x + y) % 2 === 0 && (y - 40) * 1.3 > BAYER[y & 3][x & 3] + 2 && o.g[y][x] !== 'W') o.px(x, y, 'g5');
  // two cloud layers (back one paler and slower, front one dark with glowing belly)
  const layer = (yBase, drift, rBase, cols, belly, seed) => {
    const cs = []; for (let i = -1; i < 9; i++) cs.push([i * 9 + 4 + Math.round(drift * Math.sin(f / N * TAU + i * 1.3 + seed)), yBase + Math.round(3 * Math.sin(i * 2.1 + seed)), rBase + ((i * 5 + seed) % 5)]);
    const inside = (x, y) => y <= yBase - 4 || cs.some(([cx, cy, r]) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r);
    for (let y = 0; y <= yBase + 12; y++) for (let x = 0; x < W; x++) {
      if (!inside(x, y)) continue;
      const bel = !inside(x, y + 1), bel2 = !inside(x, y + 2), top = y > 0 && !inside(x, y - 1);
      let c = y < yBase - 9 ? cols[0] : y < yBase - 3 ? cols[1] : cols[2];
      if ((x * 3 + y * 7) % 13 === 0 && y > 1) c = cols[1];
      if (top) c = cols[2];
      if (fl && !bel && (x * 7 + y * 3) % 5 === 0) c = cols[2] === 'c3' ? 'c4' : 'd3';
      if (bel) c = belly[0]; else if (bel2 && (x + y) % 2 === 0) c = belly[1];
      o.px(x, y, c);
    }
  };
  layer(13, 1, 6, ['c1', 'c2', 'c3'], ['c3', 'c3', 'c3'], 3);
  layer(9, 2, 7, ['d0', 'd1', 'd2'], ['w', 'wo', 'w'], 0);
  // far silhouette ridge + near hills
  for (let x = 0; x < W; x++) { const y = Math.round(47 - 4 * Math.sin(x / 7 + 1) - 2 * Math.sin(x / 3.1)); for (let yy = y; yy < 56; yy++) o.px(x, yy, yy === y ? (x % 2 ? 'wo' : 'E') : 'E'); }
  // meteors
  const C = { head: ['O', 'Y', 'W'], trail: ['Y', 'O', 'R'], dust: 'a', flash: 'W' };
  const hits = shower(o, f, { n: 8, rmin: 1, rmax: 4, slope: -.3, x0: 20, xspan: 70, len: 11, ground: [53, 55, 52, 56], C });
  // lightning with glow and forks
  [[5, 24], [21, 49]].forEach(([f0, bx]) => {
    const t = (f - f0 + N) % N; if (t > 2) return;
    let x = bx, y = 12; const pts = [];
    for (let i = 0; y < 52; i++) { const j = Math.floor(rnd(i + f0, 5) * 5) - 2, nx = x + j; pts.push([x, y, nx]); x = nx; y += 2; }
    pts.forEach(([x0, y0, nx], i) => { if (t < 2) { o.px(x0 - 1, y0, 'Y'); o.px(x0 + 2, y0, 'Y'); } dline(o, x0, y0, nx, y0 + 2, 'W'); if (t < 1) dline(o, x0 + 1, y0, nx + 1, y0 + 2, 'W'); if (i % 6 === 5 && t < 2) dline(o, nx, y0 + 2, nx + (i % 2 ? 7 : -7), y0 + 9, 'Y'); });
  });
  // ground: scorched earth with glowing cracks, silhouette ferns + boulders
  o.rect(0, 52, W - 1, H - 1, 'F'); for (let x = 0; x < W; x += 3) o.px(x, 52, 'E'); for (let x = 1; x < W; x += 5) o.px(x, 55, 'E');
  [[6, 1], [22, 0], [41, 1], [60, 0]].forEach(([x, k], i) => { const ph = (f + i * 5) % 12; const y = 57 + (i * 3) % 4; o.px(x, y, ph < 6 ? 'R' : 'wo'); o.px(x + 1, y, 'R'); o.px(x + 2, y + 1, ph < 6 ? 'wo' : 'R'); o.px(x - 1, y + 1, 'R'); });
  const fern = (x, h) => { for (const [dx, dy] of [[-4, -h + 2], [-2, -h], [0, -h - 2], [2, -h], [4, -h + 2]]) dline(o, x, 52, x + dx, 52 + dy, 'F'); o.px(x, 51, 'F'); };
  fern(4, 8); fern(10, 5); fern(65, 8); fern(59, 5);
  for (const [cx, r] of [[16, 2], [52, 3]]) for (let y = -r; y <= 0; y++) for (let x = -r - 1; x <= r + 1; x++) if (x * x / ((r + 1) ** 2) + y * y / (r * r) <= 1) o.px(cx + x, 52 + y, x < 0 && y < -r + 2 ? 'E' : 'F');
  hits.late.forEach((h) => { const k = Math.round(h.l * 10); o.rect(h.x - 2, h.y, h.x + 2, h.y, 'F'); if (h.l < .7) { o.px(h.x - 1, h.y, 'R'); o.px(h.x + 1, h.y, h.l < .35 ? 'O' : 'R'); o.px(h.x, h.y, h.l < .2 ? 'Y' : 'O'); } if ((k + h.x) % 2 === 0) o.px(h.x + ((k % 3) - 1), h.y - 2 - Math.round(h.l * 6), 'a'); });
  hits.forEach((h) => { o.rect(h.x - 2, h.y, h.x + 2, h.y, 'F'); burst(o, h, C); });
  // rising embers
  for (let j = 0; j < 10; j++) { const p = ((f / N) + j / 10) % 1, x = 4 + (j * 13) % 62 + Math.sin(p * TAU + j) * 2, y = 54 - p * 30; if (o.g[Math.round(y)] && (o.g[Math.round(y)][Math.round(x)] || '').length && !'WYOR'.includes(o.g[Math.round(y)][Math.round(x)])) o.px(x, y, p < .5 ? 'O' : 'R'); }
  return o.g;
}
module.exports.sprites[0] = storm;
module.exports.PAL[0] = { ...FIRE, bg: '#1d0f26', g0: '#1d0f26', g1: '#3b1a3c', g2: '#6a2a45', g3: '#a8424a', g4: '#d9684a', g5: '#f09a58', c1: '#2e1633', c2: '#3b1c40', c3: '#4e2548', c4: '#7a3a5e', d3: '#4a2a52', d0: '#150a1c', d1: '#22112b', d2: '#2e1638', w: '#ff6a2a', wo: '#c2402a', E: '#2a0e1a', F: '#120610', a: '#8a4a5a' };

module.exports.frames = 64;
