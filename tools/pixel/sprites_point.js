// Point cards +1..+5: four design variants, each value has its own picture and colour.
// Variants: 1 = eggs in a nest (count = value), 2 = island treasure, 3 = fossils, 4 = growing plants.
// Sprite index = (variant-1)*5 + (value-1).  70x64, 32 frames, seamless loop.
const W = 70, H = 64, N = 32, TAU = Math.PI * 2;
function mk() {
  const g = Array.from({ length: H }, () => Array(W).fill('.'));
  const o = { g,
    px(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && x < W && y >= 0 && y < H) g[y][x] = c; },
    bpx(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && x < W && y >= 0 && y < H && g[y][x] === '.') g[y][x] = c; },
    rect(x0, y0, x1, y1, c) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) o.px(x, y, c); },
    outline(c = 'K') { const add = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (g[y][x] === '.') for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X >= 0 && X < W && Y >= 0 && Y < H && g[Y][X] !== '.' && g[Y][X] !== c) { add.push([x, y]); break; } } for (const [x, y] of add) g[y][x] = c; },
  };
  return o;
}
const rnd = (i, k) => { const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return s - Math.floor(s); };
function line(o, x0, y0, x1, y1, c) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let i = 0; i <= n; i++) o.px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c); }
// shaded ellipse; light from upper-left. ramp = [light, mid, dark, darkest]. egg>0 narrows the top.
function ell(o, cx, cy, rx, ry, ramp, egg = 0, only) {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx * 1.2); x <= Math.ceil(cx + rx * 1.2); x++) {
    const dy = (y - cy) / ry, k = 1 + egg * dy, dx = (x - cx) / (rx * k), d = dx * dx + dy * dy; if (d > 1) continue;
    if (only && !only(x, y)) continue;
    const lum = -(dx * .55 + dy * .8); o.px(x, y, d > .72 && lum < .1 ? ramp[3] : lum > .5 ? ramp[0] : lum > -.05 ? ramp[1] : ramp[2]);
  }
}
function tri(o, a, b, c, col) { const mnx = Math.floor(Math.min(a[0], b[0], c[0])), mxx = Math.ceil(Math.max(a[0], b[0], c[0])), mny = Math.floor(Math.min(a[1], b[1], c[1])), mxy = Math.ceil(Math.max(a[1], b[1], c[1]));
  const s = (p, q, r) => (p[0] - r[0]) * (q[1] - r[1]) - (q[0] - r[0]) * (p[1] - r[1]);
  for (let y = mny; y <= mxy; y++) for (let x = mnx; x <= mxx; x++) { const p = [x, y], d1 = s(p, a, b), d2 = s(p, b, c), d3 = s(p, c, a); if (!((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0))) o.px(x, y, col); } }
function sparkle(o, x, y, ph, c1, c2) { const t = ph % 14; if (t < 2) return; o.px(x, y, c1); if (t >= 5 && t < 11) { o.px(x + 1, y, c2); o.px(x - 1, y, c2); o.px(x, y + 1, c2); o.px(x, y - 1, c2); } if (t >= 7 && t < 9) { o.px(x + 2, y, c2); o.px(x - 2, y, c2); o.px(x, y + 2, c2); o.px(x, y - 2, c2); } }
const SPOTS = [[12, 26], [58, 24], [20, 14], [52, 12], [35, 10]];
function shine(o, f, letters) { if (f < 8 || f > 21) return; const b = (f - 8) / 13 * (W + 30) - 10; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (Math.abs((x + y * .7) - b) <= 1.6 && letters.includes(o.g[y][x])) o.g[y][x] = 'W'; }
function cloud(o, cx, cy) { const m = new Set(); for (const [dx, dy, r] of [[0, 0, 3], [4, 1, 3], [-4, 1, 2], [8, 2, 2]]) for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * .6) m.add((cx + dx + x) + ',' + (cy + dy + y)); for (const q of m) { const [x, y] = q.split(',').map(Number); o.bpx(x, y, y <= cy - 1 ? 'U' : y >= cy + 2 ? 'g' : 'S'); } }

// ---------- subjects. Each draws into o centred around x=35 on the ground at y~50. t = tier ramp letters.
const A = ['a', 'b', 'c', 'd'], G = ['i', 'j', 'k', 'l2'], NR = ['N', 'n', 'm', 'p'];
function eggs(o, f, n) {
  const L = { 1: [[35, 40, 11, 14]], 2: [[27, 42, 9, 12], [44, 42, 9, 12]], 3: [[22, 43, 7, 10], [35, 44, 7, 10], [48, 43, 7, 10]], 4: [[20, 46, 6, 8], [35, 47, 6, 8], [50, 46, 6, 8], [35, 37, 6, 8]], 5: [[20, 46, 6, 8], [35, 47, 6, 8], [50, 46, 6, 8], [27, 37, 6, 8], [43, 37, 6, 8]] }[n];
  ell(o, 35, 50, 24, 6, ['b2', 'B', 'D', 'D']); ell(o, 35, 50, 20, 4, ['D', 'D', 'D', 'D']);
  L.slice().sort((p, q) => p[1] - q[1]).forEach(([cx, cy, rx, ry], i) => {
    const gold = n === 5 && cx === 35 && cy === 47, ramp = gold ? G : A, j = L.findIndex((e) => e[0] === cx && e[1] === cy);
    const by = Math.round(Math.sin(f / N * TAU * 2 + j * 1.3) * 1), y0 = cy + by - (n === 1 ? 0 : 0);
    ell(o, cx, y0, rx, ry, ramp, .18);
    const kind = j % 3;
    for (let y = y0 - ry; y <= y0 + ry; y++) for (let x = cx - rx - 1; x <= cx + rx + 1; x++) { if (o.g[y] === undefined || !ramp.includes(o.g[y][x])) continue; const dy = y - y0;
      if (kind === 0 && ((x - cx) * 7 + dy * 5 + j * 11) % 17 === 0) o.px(x, y, ramp[3]);
      if (kind === 1 && Math.abs(dy - 1) <= 0 && ((x + Math.floor(dy)) % 4 < 2)) o.px(x, y, ramp[0]);
      if (kind === 2 && (Math.abs(dy + 2) < 1 || Math.abs(dy - 3) < 1) && (x + j) % 3 !== 0) o.px(x, y, ramp[3]); }
    if (gold) o.px(cx - 2, y0 - 4, 'W');
  });
  // front rim of nest
  for (let x = 11; x <= 59; x++) { const k = (x - 35) / 24, y = Math.round(50 + 6 * Math.sqrt(Math.max(0, 1 - k * k))); if (y >= 52) { o.px(x, y - 1, 'b2'); o.px(x, y, (x * 3) % 4 === 0 ? 'D' : 'B'); o.px(x, y - 2, (x % 3 === 0) ? 'h' : 'b2'); } }
}
function shell(o, f) { const by = Math.round(Math.sin(f / N * TAU)); for (let a = -80; a <= 80; a += 4) { const r = 17 + 1.5 * Math.cos(a * .12), ang = (a - 90) * Math.PI / 180; for (let d = 3; d <= r; d += .5) o.px(35 + Math.cos(ang) * d * .9, 49 + by + Math.sin(ang) * d * .95, Math.floor((a + 80) / 8) % 2 ? 'b' : 'a'); }
  for (let a = -80; a <= 80; a += 4) { const ang = (a - 90) * Math.PI / 180, r = 17 + 1.5 * Math.cos(a * .12); o.px(35 + Math.cos(ang) * r * .9, 49 + by + Math.sin(ang) * r * .95, 'c'); }
  o.rect(31, 48 + by, 39, 51 + by, 'd'); o.rect(33, 47 + by, 37, 47 + by, 'c'); }
function coins(o, f, n) { const pos = n === 2 ? [[26, 0], [45, .5]] : [[35, 0]]; pos.forEach(([cx, ph]) => { const a = Math.cos((f / N + ph) * TAU), rx = Math.max(3, Math.round(Math.abs(a) * 12)), cy = 38 + Math.round(Math.sin(f / N * TAU * 2 + cx) * 1), ry = 13;
  for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) { if ((x / rx) ** 2 + (y / ry) ** 2 > 1) continue; const edge = Math.abs(x) >= rx - 1, inner = (x / (rx * .68)) ** 2 + (y / (ry * .68)) ** 2 < 1; o.px(cx + x, cy + y, edge ? 'k' : inner ? (a > 0 ? 'i' : 'j') : 'j'); }
  if (rx > 5) { for (let k = 0; k < 5; k++) { const ang = -Math.PI / 2 + k * TAU / 5 * 2; o.px(cx + Math.cos(ang) * rx * .4, cy + Math.sin(ang) * 6, 'k'); } o.px(cx, cy, 'k'); } }); ell(o, 35, 51, 22, 3, ['D', 'D', 'D', 'D']); }
function gem(o, f) { const by = Math.round(Math.sin(f / N * TAU)), cy = 38 + by, P = { tl: [23, cy - 6], tr: [47, cy - 6], t1: [29, cy - 14], t2: [41, cy - 14], bot: [35, cy + 16], l: [18, cy - 6], r: [52, cy - 6], m: [35, cy - 6] };
  tri(o, P.l, P.tl, P.t1, 'b'); tri(o, P.tl, P.t1, P.t2, 'a'); tri(o, P.tl, P.t2, P.tr, 'a'); tri(o, P.t2, P.tr, P.r, 'c'); tri(o, P.l, P.tl, P.bot, 'b'); tri(o, P.tl, P.m, P.bot, 'a'); tri(o, P.tr, P.m, P.bot, 'b'); tri(o, P.tr, P.r, P.bot, 'c'); tri(o, P.l, P.r, [35, cy + 16], 'b');
  tri(o, P.tl, P.tr, P.bot, 'a'); tri(o, P.tl, [35, cy - 6], [29, cy + 4], 'W'); tri(o, P.l, P.tl, [24, cy + 2], 'b'); tri(o, P.tr, P.r, [46, cy + 2], 'c'); tri(o, P.m, P.tr, P.bot, 'b'); tri(o, P.tl, P.m, P.bot, 'a'); tri(o, P.l, P.bot, [30, cy + 6], 'c'); for (const y of [cy - 6]) line(o, 18, y, 52, y, 'd'); ell(o, 35, 54, 16, 2, ['D', 'D', 'D', 'D']); }
function chest(o, f) { const glow = 1 + Math.round(Math.sin(f / N * TAU * 2));
  o.rect(17, 40, 53, 51, 'B'); o.rect(17, 40, 53, 41, 'b2'); for (let x = 17; x <= 53; x += 4) o.px(x, 44 + (x % 8 ? 1 : 0), 'D'); o.rect(17, 47, 53, 48, 'D'); o.rect(32, 41, 38, 50, 'k'); o.rect(34, 45, 36, 47, 'D');
  o.rect(17, 24, 53, 33, 'B'); o.rect(17, 24, 53, 25, 'b2'); o.rect(17, 30, 53, 31, 'D'); o.rect(32, 24, 38, 33, 'k');
  o.rect(19, 34, 51, 39, 'D'); for (let x = 20; x <= 50; x++) { const h = 3 + Math.round(2 * Math.sin(x * .7) + glow * .6); for (let y = 0; y < h; y++) o.px(x, 38 - y, y > 1 ? 'i' : x % 3 === 0 ? 'j' : 'k'); }
  for (let k = 0; k < 5; k++) { const x = 22 + k * 6, ph = (f + k * 6) % 16, y = 33 - ph * 1.4; if (ph < 12) o.px(x, y, ph % 2 ? 'W' : 'i'); }
  ell(o, 35, 53, 22, 2, ['D', 'D', 'D', 'D']); }
function crown(o, f) { const by = Math.round(Math.sin(f / N * TAU)), y0 = 39 + by;
  o.rect(19, y0, 51, y0 + 9, 'j'); o.rect(19, y0, 51, y0 + 2, 'i'); o.rect(19, y0 + 7, 51, y0 + 9, 'k');
  for (const [x, h] of [[19, 11], [27, 15], [35, 19], [43, 15], [51, 11]]) { tri(o, [x - 4, y0], [x + 4, y0], [x, y0 - h], 'j'); line(o, x - 2, y0, x, y0 - h + 2, 'i'); o.px(x, y0 - h - 1, 'R'); o.px(x, y0 - h - 2, 'W'); o.px(x - 1, y0 - h - 1, 'R'); o.px(x + 1, y0 - h - 1, 'R'); }
  [[24, 'a'], [35, 'R'], [46, 'a']].forEach(([x, c]) => { o.rect(x - 2, y0 + 3, x + 2, y0 + 6, c); o.px(x - 1, y0 + 3, 'W'); });
  ell(o, 35, 54, 20, 4, ['R', 'R', 'D', 'D']); o.rect(17, 50, 53, 53, 'R'); }
function slab(o, ramp) { ell(o, 35, 48, 25, 11, ramp); for (let x = 12; x < 58; x += 5) o.px(x + (x % 3), 55 + (x % 2), ramp[3]); }
function footprint(o, f) { slab(o, A); const stamp = (x0, y0, x1, y1, r0, r1) => { const n = 20; for (let i = 0; i <= n; i++) { const t = i / n, r = r0 + (r1 - r0) * t, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; for (let yy = -r; yy <= r; yy++) for (let xx = -r; xx <= r; xx++) if (xx * xx + yy * yy <= r * r + .5) o.px(x + xx, y + yy, 'd'); } };
  stamp(35, 51, 35, 48, 5, 5); stamp(31, 47, 22, 36, 3, 2); stamp(35, 46, 35, 30, 3.4, 2.4); stamp(39, 47, 48, 36, 3, 2);
  for (const [x, y] of [[22, 33], [35, 27], [48, 33]]) { o.px(x, y, 'W'); o.px(x, y + 1, 'W'); }
  for (let x = 30; x <= 40; x++) o.px(x, 54, 'c'); }
function bone(o, f) { slab(o, A); const by = Math.round(Math.sin(f / N * TAU)); const bd = (x0, y0, x1, y1) => { line(o, x0, y0 - 1, x1, y1 - 1, 'N'); line(o, x0, y0, x1, y1, 'N'); line(o, x0, y0 + 1, x1, y1 + 1, 'n'); line(o, x0, y0 + 2, x1, y1 + 2, 'm'); }; bd(22, 48 + by, 48, 36 + by);
  for (const [x, y] of [[21, 47], [22, 52], [48, 36], [49, 40]]) { ell(o, x, y + by - 1, 3.4, 3.2, NR); } for (const [x, y] of [[20, 47], [49, 37]]) ell(o, x, y + by - 2, 3, 3, NR); }
function ammonite(o, f) { slab(o, A); const rot = f / N * TAU * 0; for (let th = 0; th < 11; th += .08) { const r = 1.2 + th * 1.3, x = 35 + Math.cos(th + rot) * r, y = 42 + Math.sin(th + rot) * r * .9, w = Math.max(1, Math.round(th * .5));
  for (let k = -w; k <= w; k++) { const lx = x + Math.cos(th + 1.57) * k * .8, ly = y + Math.sin(th + 1.57) * k * .8; o.px(lx, ly, Math.floor(th * 3.3) % 2 ? 'N' : 'n'); } o.px(x + Math.cos(th - 1.57) * w, y + Math.sin(th - 1.57) * w, 'm'); }
  o.px(35, 42, 'p'); }
function amber(o, f) { slab(o, A); const by = Math.round(Math.sin(f / N * TAU)); for (let y = -15; y <= 12; y++) for (let x = -14; x <= 14; x++) { const d = (x / 14) ** 4 + (y / 14) ** 4; if (d > 1) continue; const lum = -(x * .5 + y * .8) / 14; o.px(35 + x, 38 + by + y, d > .8 && lum < 0 ? 'k' : lum > .45 ? 'i' : lum > -.1 ? 'j' : 'k'); }
  const lf = [[0, 4], [1, 3], [2, 2], [3, 1], [4, 0], [3, -1], [2, -2], [1, -3], [0, -4], [-1, -3], [-2, -2], [-3, -1], [-3, 0], [-2, 1], [-1, 2], [0, 3]]; for (const [x, y] of lf) o.px(33 + x, 38 + by + y, 'l2'); line(o, 33, 38 + by + 4, 30, 38 + by + 9, 'l2'); o.px(33, 38 + by, 'k'); for (const [x, y] of [[-9, -10], [-8, -11], [-9, -9]]) o.px(35 + x, 38 + by + y, 'W'); }
function crystals(o, f) { slab(o, ['N', 'n', 'm', 'p'].map((_, i) => A[i])); const sh = [[35, 52, 7, 34], [25, 52, 5, 24], [45, 52, 5, 26], [18, 52, 4, 14], [52, 52, 4, 16]];
  sh.sort((p, q) => q[3] - p[3]).reverse().forEach(([cx, by, hw, h], i) => { for (let y = by - h; y <= by; y++) { const w = y < by - h + 5 ? Math.round(hw * (y - (by - h)) / 5) : hw; for (let x = cx - w; x <= cx + w; x++) o.px(x, y, x < cx - w * .35 ? 'a' : x < cx + w * .3 ? 'b' : 'c'); } o.px(cx - 1, by - h + 2, 'W'); for (let y = by - h + 5; y <= by; y++) { o.px(cx - hw, y, 'd'); o.px(cx + hw, y, 'd'); } line(o, cx - hw, by - h + 5, cx, by - h, 'd'); line(o, cx + hw, by - h + 5, cx, by - h, 'd'); });
  ell(o, 35, 54, 20, 2, ['D', 'D', 'D', 'D']); }
function flowers(o, n, f) { const xs = [10, 58, 17, 51, 35].slice(0, n); xs.forEach((x, i) => { const sw = Math.round(Math.sin(f / N * TAU + i)); o.px(x, 51, 'T'); o.px(x + sw, 49, 'T'); o.px(x + sw, 48, 'T'); for (const [dx, dy] of [[0, -2], [-1, -1], [1, -1], [0, 0]]) o.px(x + sw + dx, 46 + dy + 1, 'b'); o.px(x + sw, 46, 'Y'); }); }
function frond(o, x, y, ang, len, sway) { const a0 = ang + sway * .06; for (let d = 0; d <= len; d += .6) { const a = a0 + (d / len) * .5 * (ang < -1.57 ? -1 : 1), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d + d * d * .014; o.px(px, py, 'T'); if (d > 2 && Math.round(d * 1.7) % 2 === 0) { o.px(px, py + 1, 't'); o.px(px, py - 1, 'l'); } } }
function sprout(o, f) { const sw = Math.sin(f / N * TAU); for (let i = 0; i <= 12; i++) o.px(35 + Math.round(sw * i / 12 * 1.5), 50 - i, 'T'); const tx = 35 + Math.round(sw * 1.5); ell(o, tx - 7, 38, 7, 3.5, ['l', 'T', 'T', 't'], 0, (x, y) => true); ell(o, tx + 7, 36, 7, 3.5, ['l', 'T', 'T', 't']); ell(o, tx, 36, 2, 5, ['l', 'T', 't', 't']); }
function fern(o, f) { const sw = Math.sin(f / N * TAU); [-2.6, -2.1, -1.57, -1.05, -.55].forEach((a, i) => frond(o, 35, 50, a, 22 - Math.abs(i - 2) * 2, sw)); }
function palm(o, f, h, nf, gold) { const sw = Math.sin(f / N * TAU); for (let i = 0; i <= h; i++) { const t = i / h, tx = Math.round(35 - 4 * t * t + sw * t * t * 1.5); o.px(tx, 52 - i, 'B'); o.px(tx + 1, 52 - i, i % 3 === 0 ? 'D' : 'B'); o.px(tx - 1, 52 - i, i % 3 === 1 ? 'b2' : 'B'); }
  const tx = Math.round(31 + sw * 1.5), ty = 52 - h; for (let k = 0; k < nf; k++) frond(o, tx, ty, -3.1 + k * (3.1 / (nf - 1)) * 1.02, 15 + (k % 2) * 3, sw);
  for (const [dx, dy] of [[-2, 2], [1, 3], [3, 2]].slice(0, gold ? 3 : 2)) { ell(o, tx + dx, ty + dy + 1, 2.4, 2.4, gold ? G : ['h', 'b2', 'B', 'D']); } }
const SUBJ = [
  [(o, f, n) => eggs(o, f, 1), (o, f, n) => eggs(o, f, 2), (o, f, n) => eggs(o, f, 3), (o, f, n) => eggs(o, f, 4), (o, f, n) => eggs(o, f, 5)],
  [shell, (o, f) => coins(o, f, 2), gem, chest, crown],
  [footprint, bone, ammonite, amber, crystals],
  [sprout, fern, (o, f) => palm(o, f, 12, 5, false), (o, f) => palm(o, f, 22, 7, false), (o, f) => palm(o, f, 28, 8, true)],
];
function scene(v, n, f) {
  const o = mk(); SUBJ[v][n - 1](o, f, n);
  const SH = { 0: ['a', 'b', 'c', 'd', 'i', 'j', 'W'], 1: ['a', 'i', 'W'], 2: ['a', 'N', 'i'], 3: [] }[v];
  o.outline('K'); shine(o, f, SH);
  // background (empty cells only)
  if (v === 3) flowers(o, n, f);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = y >= 56 ? 'B' : y >= 50 ? 'T' : y >= 38 ? 'z' : y >= 28 ? ((x + y) % 2 ? 'q' : 'z') : y >= 20 ? ((x + y) % 2 ? 'bg' : 'q') : 'bg'; o.bpx(x, y, c); }
  // sparkles = value
  for (let i = 0; i < n; i++) sparkle(o, SPOTS[i][0], SPOTS[i][1], f + i * 3, 'W', 'Y');
  for (let x = 0; x < W; x += 2) if (o.g[50][x] === 'T') o.g[50][x] = 'l';
  for (let x = 1; x < W; x += 5) if (o.g[53][x] === 'T') o.g[53][x] = 't';
  for (let x = 0; x < W; x += 4) if (o.g[59][x] === 'B') o.g[59][x] = 'D';
  const cd = Math.round(1.5 * Math.sin(f / N * TAU)); cloud(o, 14 + cd, 11); cloud(o, 55 - cd, 18);
  return o.g;
}
const TIER = [
  { A: ['#b9f6a0', '#6fd45a', '#3fa83f', '#226b2e'], sky: ['#8fdcff', '#aee6ff', '#cdf2ff'] },
  { A: ['#bfe6ff', '#5fb4ff', '#2f7fe0', '#1d4fa0'], sky: ['#9fe8dc', '#bff1e8', '#d8f8f2'] },
  { A: ['#e5c9ff', '#b27cf0', '#7f48c8', '#4a2a8a'], sky: ['#cdb8ff', '#ddcdff', '#ebe0ff'] },
  { A: ['#ffd7a0', '#ff9a3c', '#e0601e', '#9a3010'], sky: ['#ffc08a', '#ffd3aa', '#ffe4c8'] },
  { A: ['#fff3a0', '#ffd23f', '#e0a020', '#a06a10'], sky: ['#ffe27a', '#ffeb9c', '#fff3bd'] },
];
const COMMON = { K: '#2b1a10', W: '#fffbe8', Y: '#ffd23f', R: '#e03a1e', N: '#f3e6c8', n: '#d9c49a', m: '#b39a6c', p: '#7d6a48', B: '#8a5a2e', D: '#5a3a1c', b: '#b5803f', h: '#d9a95f', T: '#4caf50', t: '#2e7d32', l: '#9be37d', i: '#fff3a0', j: '#ffd23f', k: '#c98a14', l2: '#8a5a10', b2: '#b5803f', U: '#f4f0f4', S: '#dcd3da', g: '#bdb4c0' };
const PAL = [], sprites = [], names = [];
for (let v = 0; v < 4; v++) for (let n = 1; n <= 5; n++) {
  const T = TIER[n - 1]; PAL.push({ ...COMMON, l: '#9be37d', a: T.A[0], b: T.A[1], c: T.A[2], d: T.A[3], bg: T.sky[0], q: T.sky[1], z: T.sky[2], k: '#c98a14', b2: '#b5803f' });
  sprites.push((f = 0) => scene(v, n, f)); names.push(`${v + 1}_${n}`);
}
module.exports = { W, H, N, sprites, PAL, names, prefix: 'point_' };
