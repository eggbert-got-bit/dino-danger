// Pixel-art volcano sprites. Each sprite function takes a frame index 0..N-1 and returns a grid of palette letters.
const W = 35, H = 32, N = 32;
function mk() {
  const g = Array.from({ length: H }, () => Array(W).fill('.'));
  const o = {
    g,
    px(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && x < W && y >= 0 && y < H) g[y][x] = c; },
    rect(x0, y0, x1, y1, c) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) o.px(x, y, c); },
    disc(cx, cy, r, c) { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * .6) o.px(cx + x, cy + y, c); },
    pts(a, c) { for (const [x, y] of a) o.px(x, y, c); },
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
    cone(topY, baseY, lx, rx, slope, shade) {
      for (let y = topY; y <= baseY; y++) {
        const d = Math.floor((y - topY) * slope), l = lx - d, r = rx + d;
        for (let x = l; x <= r; x++) o.px(x, y, shade(x, y, l, r));
      }
    },
  };
  return o;
}
// Smoke puffs rise from the crater, grow, darken and vanish, one full cycle per loop.
function smoke(o, f, a) {
  const k = a.k || 6;
  for (let j = 0; j < k; j++) {
    const p = ((f / N) + j / k) % 1;
    if (p > .96) continue;
    const x = a.x + Math.sin((p * 2 + j * .7) * Math.PI) * (a.drift || 3);
    const y = a.y0 - p * a.rise;
    o.disc(Math.round(x), Math.round(y), 1 + Math.round(p * (a.grow || 2.2)), p < .5 ? a.light : a.dark);
  }
}
// Lava bombs launch from the crater and arc down; two launches per loop.
function bombs(o, f, a) {
  const n = a.n || 6;
  for (let j = 0; j < n; j++) {
    const p = ((f / N) * 2 + j / n) % 1, dir = j % 2 ? 1 : -1;
    const x = a.cx + dir * (4 + (j * 3) % 7) * p * 2.4;
    const y = a.cy - (9 + (j * 5) % 8) * 4 * p * (1 - p) + 7 * p;
    const c = a.cols[p < .3 ? 0 : p < .65 ? 1 : 2];
    o.px(x, y, c);
    if (p < .5 && j % 2 === 0) o.px(x + 1, y, c);
  }
}
const lava = (o, f, x0, x1, y0, y1) => {
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    if (o.g[y][x] === 'Y' || o.g[y][x] === 'O') o.g[y][x] = ((x + y + Math.floor(f / 2)) % 3 === 0) ? 'Y' : 'O';
  }
};
// ---------- 1 day
function s1(f = 0) {
  const o = mk();
  o.disc(5, 5, 3, 'Y'); o.pts([[4, 4], [5, 4]], 'W');
  if (f % 16 < 8) o.pts([[5, 0], [5, 10], [0, 5], [10, 5]], 'Y');
  const cb = f % 16 < 8 ? 0 : 1;
  o.disc(27, 4 + cb, 2, 'S'); o.disc(30, 5 + cb, 2, 'S'); o.rect(26, 5 + cb, 31, 6 + cb, 'S');
  smoke(o, f, { x: 17, y0: 12, rise: 13, k: 6, drift: 3, light: 'S', dark: 'G' });
  o.cone(14, 27, 13, 21, .85, (x, y, l, r) => { const m = (l + r) / 2; if (x >= r - 2) return 'D'; if (x < m) return ((x + y) % 7 === 0) ? 'B' : 'b'; return ((x * 3 + y) % 9 === 0) ? 'D' : 'B'; });
  o.rect(14, 13, 20, 14, 'O'); o.rect(15, 12, 19, 12, 'O'); o.pts([[16, 13], [17, 13], [18, 13], [17, 12]], 'Y');
  o.pts([[17, 15], [18, 15], [17, 16], [18, 16], [18, 17], [19, 17], [18, 18], [19, 18], [19, 19], [20, 19], [19, 20], [20, 20], [19, 21], [20, 21], [18, 22], [19, 22], [18, 23], [19, 23], [17, 24], [18, 24], [16, 25], [17, 25], [18, 25]], 'O');
  o.pts([[17, 15], [17, 16], [18, 17], [18, 18], [19, 19], [19, 20], [19, 21], [18, 22], [18, 23], [17, 24], [17, 25]], 'Y');
  o.rect(14, 26, 22, 27, 'O'); o.pts([[16, 26], [17, 26], [18, 26], [19, 26]], 'Y');
  lava(o, f, 14, 22, 15, 26);
  o.rect(0, 27, 12, 27, 'T'); o.rect(23, 27, 34, 27, 'T'); o.rect(0, 28, 34, 29, 't'); o.rect(0, 30, 34, 31, 'B');
  for (let x = 0; x < W; x += 3) o.px(x, 30, 'D'); for (let x = 1; x < W; x += 4) o.px(x, 31, 'D');
  o.rect(0, 28, 34, 28, 'T');
  o.disc(4, 26, 2, 'T'); o.pts([[3, 25], [4, 24]], 't'); o.disc(30, 26, 2, 'T'); o.px(31, 26, 't');
  o.outline();
  bombs(o, f, { cx: 17, cy: 12, n: 6, cols: ['Y', 'O', 'R'] });
  return o.g;
}
// ---------- 2 night
function s2(f = 0) {
  const o = mk();
  [[3, 3], [8, 6], [28, 3], [31, 9], [22, 2], [5, 11], [33, 14], [2, 17], [26, 8], [12, 2]].forEach(([x, y], i) => { if (((f + i * 5) % 14) >= 3) o.px(x, y, 'W'); });
  [[10, 9], [30, 6], [6, 15], [19, 2]].forEach(([x, y], i) => { if (((f + i * 7) % 10) >= 2) o.px(x, y, 'Y'); });
  o.disc(29, 5, 3, 'S'); o.disc(30, 4, 2, '.'); o.pts([[29, 3], [30, 3]], '.');
  o.cone(15, 27, 13, 21, .85, (x, y, l, r) => { const m = (l + r) / 2; if (x < m) return ((x + y) % 6 === 0) ? 'D' : 'B'; return ((x * 3 + y) % 8 === 0) ? 'K' : 'D'; });
  const ph = Math.floor(f / 3) % 2;
  for (let y = 8; y < 15; y++) for (let x = 10; x < 25; x++) { if ((x + y + ph) % 2 === 0 && ((x - 17) ** 2 + (y - 14) ** 2) < 40 && o.g[y][x] === '.') o.px(x, y, 'R'); }
  const L = 0.8 + 0.2 * Math.sin((f / N) * 4 * Math.PI);
  const fan = [[17, 13, 17, 4], [17, 13, 13, 6], [17, 13, 21, 6], [17, 13, 10, 10], [17, 13, 24, 10], [17, 13, 15, 3], [17, 13, 19, 3]];
  for (const [x0, y0, x1, y1] of fan) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)), m = Math.round(n * L);
    for (let i = 0; i <= m; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; o.px(x, y, i < n * .45 ? 'Y' : 'O'); }
    o.px(x0 + (x1 - x0) * m / n, y0 + (y1 - y0) * m / n, 'W');
  }
  o.rect(14, 13, 20, 14, 'O'); o.rect(16, 13, 18, 14, 'Y'); if (Math.floor(f / 2) % 2) o.pts([[15, 13], [19, 13]], 'Y');
  o.pts([[14, 15], [14, 16], [13, 17], [13, 18], [12, 19], [12, 20], [11, 21]], 'O'); o.pts([[20, 15], [20, 16], [21, 17], [21, 18], [22, 19], [22, 20], [23, 21]], 'O');
  o.pts([[17, 15], [17, 16], [17, 17], [18, 18], [18, 19], [18, 20], [18, 21], [17, 22], [17, 23], [17, 24], [17, 25]], 'O'); o.pts([[17, 16], [18, 19], [18, 21], [17, 24]], 'Y');
  o.rect(15, 26, 19, 27, 'O');
  lava(o, f, 11, 23, 15, 26);
  o.rect(0, 27, 34, 27, 'D'); o.rect(0, 28, 34, 31, 'K'); for (let x = 0; x < W; x += 4) o.px(x, 29, 'D');
  o.outline('K');
  bombs(o, f, { cx: 17, cy: 12, n: 8, cols: ['W', 'Y', 'R'] });
  return o.g;
}
// ---------- 3 angry face
function s3(f = 0) {
  const o = mk();
  o.disc(6, 5, 2, 'Y'); o.disc(28, 6, 2, 'W'); o.disc(31, 7, 2, 'W'); o.rect(27, 7, 32, 8, 'W');
  smoke(o, f, { x: 17, y0: 10, rise: 9, k: 5, drift: 2, grow: 1.6, light: 'S', dark: 'G' });
  o.cone(11, 28, 11, 23, .62, (x, y, l, r) => { const m = (l + r) / 2; if (x > r - 3) return 'D'; if (x < m - 4) return 'b'; return 'R'; });
  for (let y = 11; y <= 28; y++) for (let x = 0; x < W; x++) { if (o.g[y][x] === 'R' && x < 14) o.g[y][x] = 'b'; }
  o.rect(12, 10, 22, 11, 'O'); o.rect(13, 9, 21, 9, 'O'); o.pts([[15, 10], [16, 10], [17, 9], [18, 9], [19, 10]], 'Y');
  const drip = f % 16 < 8 ? 0 : 1;
  o.pts([[11, 12], [11, 13], [11, 14], [10, 14], [10, 15], [10, 16]], 'O'); o.pts([[23, 12], [23, 13], [24, 13], [24, 14], [24, 15]], 'O'); o.pts([[10, 15], [10, 16], [24, 14], [24, 15]], 'Y');
  if (drip) { o.px(10, 17, 'O'); o.px(24, 16, 'O'); }
  // eyes: look left, centre, right, centre, blink once per loop
  o.rect(12, 17, 15, 20, 'W'); o.rect(19, 17, 22, 20, 'W');
  if (f >= 20 && f <= 22) {
    for (let y = 17; y <= 20; y++) for (const x of [12, 13, 14, 15, 19, 20, 21, 22]) o.px(x, y, y === 19 ? 'K' : (x < 14 ? 'b' : 'R'));
  } else {
    const px = f < 6 ? -1 : f < 12 ? 0 : f < 16 ? 1 : 0;
    o.rect(14 + px, 18, 15 + px, 20, 'K'); o.rect(19 + px, 18, 20 + px, 20, 'K');
  }
  const br = (f >= 24 && f <= 27) ? -1 : 0;
  o.pts([[11, 15 + br], [12, 16 + br], [13, 16 + br], [14, 17 + br]], 'K'); o.pts([[23, 15 + br], [22, 16 + br], [21, 16 + br], [20, 17 + br]], 'K');
  o.rect(14, 23, 20, 26, 'K'); o.rect(15, 23, 19, 23, 'W'); o.pts([[15, 26], [16, 26], [18, 26], [19, 26]], 'W'); o.rect(16, 25, 18, 25, 'R');
  o.rect(0, 28, 34, 29, 'T'); o.rect(0, 30, 34, 31, 'B'); for (let x = 1; x < W; x += 3) o.px(x, 30, 'D');
  o.disc(3, 27, 2, 'T'); o.disc(31, 27, 2, 'T');
  o.outline();
  bombs(o, f, { cx: 17, cy: 8, n: 4, cols: ['Y', 'O', 'R'] });
  return o.g;
}
// ---------- 4 gameboy
function s4(f = 0) {
  const o = mk();
  smoke(o, f, { x: 17, y0: 11, rise: 10, k: 5, drift: 2, grow: 1.8, light: '1', dark: '1' });
  o.cone(13, 28, 12, 22, .8, (x, y, l, r) => { const m = (l + r) / 2; if (x < m) return '2'; if (x > r - 3) return '3'; return '2'; });
  for (let y = 13; y <= 28; y++) for (let x = 0; x < W; x++) { if (o.g[y][x] === '2' && (x + y) % 5 === 0) o.g[y][x] = '3'; }
  o.rect(13, 12, 21, 13, '0'); o.rect(14, 11, 20, 11, '0'); o.rect(15, 12, 19, 12, '1'); if (Math.floor(f / 2) % 2) o.rect(16, 12, 18, 12, '0');
  o.pts([[17, 14], [17, 15], [18, 16], [18, 17], [18, 18], [19, 19], [19, 20], [18, 21], [18, 22], [17, 23], [17, 24], [16, 25]], '0'); o.pts([[18, 14], [19, 17], [19, 18], [20, 19], [19, 21], [18, 23], [18, 24]], '0');
  o.rect(0, 28, 34, 31, '3'); for (let x = 0; x < W; x += 2) o.px(x, 29, '2');
  o.outline('3');
  bombs(o, f, { cx: 17, cy: 10, n: 6, cols: ['0', '0', '0'] });
  return o.g;
}
const PAL = [
  { bg: '#7fd4ff', K: '#2b0f08', B: '#7a3b22', b: '#b5602f', D: '#4a2214', R: '#e03a1e', O: '#ff8a1f', Y: '#ffd23f', W: '#fff4dc', G: '#8a7f86', S: '#dcd3da', T: '#4caf50', t: '#2e7d32' },
  { bg: '#1b1447', K: '#0b0720', B: '#5b3a8a', b: '#7a52b0', D: '#2f1d52', R: '#7a2230', O: '#ff8a1f', Y: '#ffd23f', W: '#fff4dc', G: '#8a7f86', S: '#c9c0e0', T: '#4caf50', t: '#2e7d32' },
  { bg: '#5fe3d0', K: '#2b0f08', B: '#7a3b22', b: '#ff8a5c', D: '#b3361a', R: '#e4572e', O: '#ff8a1f', Y: '#ffd23f', W: '#fff4dc', G: '#8a7f86', S: '#ffffff', T: '#4caf50', t: '#2e7d32' },
  { bg: '#9bbc0f', K: '#0f380f', '0': '#0f380f', '1': '#9bbc0f', '2': '#8bac0f', '3': '#306230' },
];
module.exports = { W, H, N, sprites: [s1, s2, s3, s4], PAL };
if (require.main === module) { module.exports.sprites.forEach((f, i) => { console.log('=== ' + (i + 1)); console.log(f(8).map(r => r.join('')).join('\n')); }); }
