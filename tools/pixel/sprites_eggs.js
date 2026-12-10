// +1..+5 point cards: dino eggs in a woven nest on Dino Island. 70x64, 32 frames, seamless loop.
// One egg per point, one colour per value. Eggs rock and hop with rotated pixel shading; patterns turn with each egg.
const W = 70, H = 64, N = 32, TAU = Math.PI * 2;
function mk() {
  const g = Array.from({ length: H }, () => Array(W).fill('.'));
  const o = { g,
    px(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && x < W && y >= 0 && y < H) g[y][x] = c; },
    bpx(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && x < W && y >= 0 && y < H && g[y][x] === '.') g[y][x] = c; },
    outline(c = 'K') { const add = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (g[y][x] === '.') for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X >= 0 && X < W && Y >= 0 && Y < H && g[Y][X] !== '.' && g[Y][X] !== c) { add.push([x, y]); break; } } for (const [x, y] of add) g[y][x] = c; },
  };
  return o;
}
const rnd = (i, k) => { const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return s - Math.floor(s); };
function line(o, x0, y0, x1, y1, c) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let i = 0; i <= n; i++) o.px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c); }
function disc(o, cx, cy, r, c, set = 'px') { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * .6) o[set](cx + x, cy + y, c); }

// one egg: rotated shading + pattern (kind 0 speckles, 1 band, 2 big spots, 3 two-tone cap, 4 scales)
const EGGCACHE = {};
// Egg texture drawn once in local coords (so it never shimmers): clean cel shading, then a pattern.
// kinds: 0 speckled, 1 zigzag band, 2 big spots, 3 scalloped cap, 4 scales, 5 curved stripes
function eggCells(rx, ry, kind, seed) {
  const key = [rx, ry, kind, seed].join(); if (EGGCACHE[key]) return EGGCACHE[key];
  const cells = [], lean = (rnd(seed, 9) - .5) * .12;
  for (let y = -Math.ceil(ry) - 2; y <= Math.ceil(ry) + 2; y++) for (let x = -Math.ceil(rx) - 3; x <= Math.ceil(rx) + 3; x++) {
    const RX = rx + .5, RY = ry + .5, v = y, u = x, k = 1 + .16 * (v / RY) + lean * (v / RY) * (u / RX), nx = u / (RX * k), ny = v / RY, d = nx * nx + ny * ny;
    if (Math.pow(Math.abs(nx), 2.25) + Math.pow(Math.abs(ny), 2.25) > 1) continue;
    const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, d))), lum = -(nx * .45 + ny * .6) + nz * .66;
    let tone = lum > .88 ? 0 : lum > .6 ? 1 : lum > .28 ? 2 : 3;
    if ((x + y + 100) % 2 === 0) { if (Math.abs(lum - .6) < .05) tone = tone === 1 ? 2 : 1; else if (Math.abs(lum - .28) < .05) tone = tone === 2 ? 3 : 2; }        // one-pixel stipple on the main terminator
    if (d > .74 && nx * .6 + ny * .5 > .42) tone = Math.min(tone, 2);       // soft bounce light on the lower right
    if (d > .86 && lum < .45) tone = 3;
    if (kind >= 6) { if (d > .55 && nx * .5 + ny * .6 > .3 && lum < .6) tone = Math.min(tone, 1); if (nx > -.56 && nx < -.38 && ny > -.55 && ny < .15) tone = 0; }                                      // shadow rim
    const iu = u + 30, iv = v + 30, acc = (t) => (t <= 1 ? "x0" : t === 2 ? "xm" : "x1");
    let c = "t" + tone;
    if (kind === 0) { const h = rnd(iu * 5 + seed, iv * 3 + 1); if (h > .92) c = "t" + Math.min(3, tone + 1); else if (h < .03 && tone < 3) c = acc(tone); const h2 = rnd(Math.floor(iu / 2) + seed * 3, Math.floor(iv / 2) + 7); if (h2 > .9 && tone < 3) c = "t" + Math.min(3, tone + 1); }
    else if (kind === 1) { const s0 = v + ry * .1 + 1.6 * Math.sin(u * 1.0 + seed), w = ry * .17; if (Math.abs(s0) < w) c = acc(tone); else if (Math.abs(s0) < w + 1.1 && tone < 3) c = "t" + (tone + 1); }
    else if (kind === 2) { for (const [sx, sy, sr] of [[-.38, -.28, .26], [.36, .1, .23], [-.06, .55, .2], [.3, -.55, .14]]) { const q = ((nx - sx) / sr) ** 2 + ((ny - sy) / sr) ** 2; if (q < 1) c = q < .5 ? acc(tone) : "t" + Math.min(3, tone + 1); } }
    else if (kind === 3) { const edge = -ry * .2 + 1.5 * Math.sin(u * 1.2 + seed); if (v < edge) c = acc(tone); else if (v < edge + 1.2 && tone < 3) c = "t" + (tone + 1); }
    else if (kind === 4) { const row = Math.floor((v + 40) / 3), off = (row % 2) * 2, lu = ((u + 40 + off) % 5 + 5) % 5, lv = ((v + 40) % 3 + 3) % 3; if (((lv === 2 && lu >= 1 && lu <= 3) || (lv === 1 && (lu === 0 || lu === 4))) && tone < 3) c = "t" + (tone + 1); else if (lv === 0 && lu === 2 && tone < 2) c = "t0"; }
    else if (kind === 6) { const b0 = Math.abs(v - ry * .05); if (b0 < 2.2) { c = b0 < 1.1 ? 't1' : 't3'; if (b0 < 1.6) { const g = ((u + 40) % 6 + 6) % 6; if (g < 2) c = ['jr', 'jb', 'jg'][Math.abs(Math.floor((u + 40) / 6)) % 3]; if (g === 0 && b0 < .6) c = 'W'; } } else if (b0 < 3.2 && tone < 3) c = 't0'; }
    else if (kind === 7) { const a = ((u + v) % 6 + 6) % 6, b = ((u - v) % 6 + 6) % 6; if (a === 0 || b === 0) c = tone <= 1 ? 't3' : 't4'; else if (a === 3 && b === 3) c = 't0'; }
    else if (kind === 8) { const sx0 = u, sy0 = v + ry * .12, rr = Math.hypot(sx0, sy0 * .9), th = Math.atan2(sy0, sx0) + Math.PI / 2, R = rx * .78, lim = R * (.42 + .58 * Math.pow(Math.abs(Math.cos(2.5 * th)), 1.6)); if (rr < lim) c = rr < lim - 1.1 ? (rr < 1.8 ? 'jr' : 't0') : 't3'; }
    else if (kind === 9) { const rr = Math.hypot(u, v * .85), th = Math.atan2(v, u); const ph = ((rr * .95 - th * 1.3) % 4 + 4) % 4; if (ph < 1.1 && rr > 2) c = 't3'; else if (ph > 1.1 && ph < 1.8 && rr > 2) c = 't0'; }
    else if (kind === 5) { const w = Math.floor(nx * 3.2 + 8 + ny * ny * 1.4 * Math.sign(nx || 1)), st = ((w % 2) + 2) % 2 === 0; if (st && Math.abs(ny) < .8) c = acc(tone); }
    cells.push([x, y, c]);
  }
  return (EGGCACHE[key] = cells);
}
// stamp the cached egg with an integer row-shear; draws a contact shadow on the nest and a dark edge only where it overlaps something
function egg(o, cx, cy, rx, ry, sh, kind, seed, sx = 1, sy = 1, mdx = 0, air = 0) {
  const gy = cy + air, shr = Math.max(.55, 1 - air * .06);
  for (let y = gy + ry - 3; y <= gy + ry + 2; y++) for (let x = cx - rx; x <= cx + rx + 3; x++) { const dx = (x - cx - 2) / (rx * 1.05 * shr), dy = (y - gy - ry + 1) / (3.2 * shr); if (dx * dx + dy * dy <= 1 && "DBhb2".split(" ").length && ['D', 'B', 'h', 'b2'].includes(o.g[y] && o.g[y][x])) o.px(x, y, 'D2'); }
  const cells = eggCells(rx, ry, kind, seed), mask = new Set();
  if (sx === 1 && sy === 1) { for (const [x, y, c] of cells) { const dx = Math.round(sh * Math.max(0, -y / ry)) + mdx; o.px(cx + x + dx, cy + y, c); mask.add((cx + x + dx) + "," + (cy + y)); } }
  else { const mp = new Map(cells.map(([x, y, c]) => [x + "," + y, c])), cy2 = Math.round(cy + (ry + .5) * (1 - sy)); for (let y = Math.floor(-(ry + 3) * sy); y <= Math.ceil((ry + 3) * sy); y++) for (let x = Math.floor(-(rx + 4) * sx); x <= Math.ceil((rx + 4) * sx); x++) { const c = mp.get(Math.round(x / sx) + "," + Math.round(y / sy)); if (!c) continue; o.px(cx + x + mdx, cy2 + y, c); mask.add((cx + x + mdx) + "," + (cy2 + y)); } }
  for (const q of mask) { const [x, y] = q.split(",").map(Number); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (!mask.has(X + "," + Y) && o.g[Y] && o.g[Y][X] !== "." && o.g[Y][X] !== "K") o.g[Y][X] = "K"; } }
}
function nestBack(o) { for (let y = 40; y <= 58; y++) for (let x = 8; x <= 62; x++) { const dx = (x - 35) / 26, dy = (y - 51) / 7.5; if (dx * dx + dy * dy <= 1) o.px(x, y, y < 50 && (x * 3 + y * 5) % 11 === 0 ? 'B' : 'D'); }
  for (let x = 10; x <= 60; x++) { const k = (x - 35) / 25; if (Math.abs(k) > 1) continue; const yy = 51 - 7 * Math.sqrt(1 - k * k); o.px(x, yy, 'h'); o.px(x, yy + 1, (x * 5) % 3 ? 'B' : 'b2'); } }
function nestFront(o) {
  for (let x = 9; x <= 61; x++) { const k = (x - 35) / 26; if (Math.abs(k) > 1) continue; const yy = Math.round(51 + 7.5 * Math.sqrt(1 - k * k));
    for (let y = yy - 4; y <= yy; y++) { const idx = (x * 2 + y * 3 + Math.floor(x / 5) * 4) % 9, c = ['h', 'b2', 'B', 'b2', 'D', 'B', 'h', 'b2', 'B'][idx]; o.px(x, y, y === yy ? 'D' : y === yy - 4 ? (idx % 2 ? 'h' : 'b2') : c); } }
  line(o, 9, 51, 4, 46, 'B'); line(o, 10, 49, 6, 43, 'b2'); line(o, 61, 51, 66, 45, 'B'); line(o, 60, 49, 64, 43, 'b2');
}
const LAY = { 1: [[35, 39, 13, 16]], 2: [[25, 41, 11, 14], [45, 41, 11, 14]], 3: [[21, 43, 9, 12], [35, 44, 9, 12], [49, 43, 9, 12]], 4: [[20, 46, 8, 10], [35, 47, 8, 10], [50, 46, 8, 10], [35, 38, 8, 10]], 5: [[19, 47, 8, 10], [35, 45, 10, 13], [51, 47, 8, 10], [26, 36, 7, 9], [44, 36, 7, 9]] };
function sparkle(o, x, y, ph, c1, c2) { const t = ph % 14; if (t < 2) return; o.px(x, y, c1); if (t >= 5 && t < 11) { o.px(x + 1, y, c2); o.px(x - 1, y, c2); o.px(x, y + 1, c2); o.px(x, y - 1, c2); } if (t >= 7 && t < 9) { o.px(x + 2, y, c2); o.px(x - 2, y, c2); o.px(x, y + 2, c2); o.px(x, y - 2, c2); } }
function cloud(o, cx, cy) { const m = new Set(); for (const [dx, dy, r] of [[0, 0, 3], [4, 1, 3], [-4, 1, 2], [8, 2, 2]]) for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * .6) m.add((cx + dx + x) + ',' + (cy + dy + y)); for (const q of m) { const [x, y] = q.split(',').map(Number); o.bpx(x, y, y <= cy - 1 ? 'U' : y >= cy + 2 ? 'cg' : 'S'); } }
function frond(o, x, y, ang, len, sway, c1, c2) { const a0 = ang + sway * .05; for (let d = 0; d <= len; d += .6) { const a = a0 + (d / len) * .5 * (ang < -1.57 ? -1 : 1), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d + d * d * .02; o.bpx(px, py, c1); if (d > 2 && Math.round(d * 1.7) % 2 === 0) { o.bpx(px, py + 1, c2); } } }
function palm(o, x, yb, h, lean, f, ph) { const sw = Math.sin(f / N * TAU + ph); for (let i = 0; i <= h; i++) { const t = i / h, tx = x + lean * t * t + sw * t * t; o.bpx(tx, yb - i, 'pD'); o.bpx(tx + 1, yb - i, 'pD'); }
  const tx = x + lean + sw, ty = yb - h; for (let k = 0; k < 6; k++) frond(o, tx, ty, -3.1 + k * .62, 11 + (k % 2) * 3, sw, 'pT', 'pt'); }

function goldFx(o, f) {
  // glint sweep across the gold (once per loop), twinkling stars on the eggs, treasure on the nest rim, orbiting sparkles
  if (f >= 12 && f <= 26) { const b = (f - 12) / 14 * (W + 40) - 20; for (let y = 20; y < 56; y++) for (let x = 0; x < W; x++) if (Math.abs((x + y * .8) - b) <= 1.4) { const c = o.g[y][x]; if (c === 't1' || c === 't2') o.g[y][x] = 't0'; else if (c === 't0') o.g[y][x] = 'W'; } }
  [[19, 34, 0], [47, 32, 5], [35, 28, 10], [57, 44, 3], [12, 42, 8]].forEach(([x, y, ph]) => { const t = (f + ph * 3) % 16; if (t < 5) { o.px(x, y, 'W'); if (t >= 1 && t <= 3) { o.px(x + 1, y, 'W'); o.px(x - 1, y, 'W'); o.px(x, y + 1, 'W'); o.px(x, y - 1, 'W'); } if (t === 2) { o.px(x + 2, y, 'Y'); o.px(x - 2, y, 'Y'); o.px(x, y + 2, 'Y'); o.px(x, y - 2, 'Y'); } } });
  [[11, 53, 'jr'], [60, 53, 'jb'], [23, 57, 'jg'], [47, 57, 'jr'], [35, 58, 'jb']].forEach(([x, y, c], i) => { for (const [dx, dy] of [[-1, 0], [2, 0], [0, -1], [1, -1], [0, 1], [1, 1]]) o.px(x + dx, y + dy, 'K'); o.px(x, y, c); o.px(x + 1, y, c); if ((f + i * 5) % 12 < 2) o.px(x, y - 1, 'W'); });
  for (let k = 0; k < 6; k++) { const a = (f / N + k / 6) * TAU, x = 35 + Math.cos(a) * 30, y = 38 + Math.sin(a) * 15; if (Math.sin(a) < 0 || ['s0', 's1', 's2', 's3', 'gl', '.'].includes((o.g[Math.round(y)] || [])[Math.round(x)])) { o.px(x, y, k % 2 ? 'W' : 'Y'); o.px(x + 1, y, 'Y'); } }
}
function scene(n, f, mode = 'D') {
  const o = mk(), L = LAY[n], bigR = L.length;
  nestBack(o);
  const KINDS = [0, 1, 2, 3, 4, 5];
  const post = [], order = L.map((e, i) => ({ e, i })).sort((p, q) => p.e[1] - q.e[1] || p.e[0] - q.e[0]), dust = [];
  const turn = L.map((e, i) => i).sort((p, q) => L[p][0] - L[q][0] || L[p][1] - L[q][1]);   // left to right
  order.forEach(({ e: [cx, cy, rx, ry], i }) => {
    const kind = n === 5 ? [6, 8, 7, 9, 6][i] : KINDS[(i + n * 2) % 6], seed = i * 3 + n;
    if (mode === 'hop') { const ph = f + i * 7, hopT = ph % 32, hop = hopT < 6 ? Math.round(3 * Math.sin(Math.PI * hopT / 6)) : 0, sh = hopT < 6 ? 0 : Math.round(1.4 * Math.sin(f / N * TAU * 2 + i * 1.7) * (hopT < 14 ? 1 : .6)); egg(o, cx, cy - hop, rx, ry, sh, kind, seed); }
    else if (mode === 'D') {   // each egg in turn: shakes (winding up), crouches, jumps, lands with a squash, dust and a sparkle
      const slot = turn.indexOf(i), t = ((f - Math.round(slot * 32 / L.length)) % 32 + 32) % 32, hmax = Math.round(ry * .55); let h = 0, sx = 1, sy = 1, rat = 0;
      if (t < 5) rat = t % 2 ? 1 : -1; else if (t === 5) { sy = .92; sx = 1.05; } else if (t <= 11) { h = Math.round(hmax * Math.sin(Math.PI * (t - 5.5) / 6.5)); if (t === 6) { sy = 1.05; sx = .97; } } else if (t === 12 || t === 13) { sy = .9; sx = 1.08; } else if (t === 14) { sy = .96; sx = 1.03; }
      if (t >= 12 && t <= 16) dust.push([cx, cy + ry, rx, t - 12]);
      if (t >= 12 && t <= 15) post.push(() => sparkle(o, cx + Math.round(rx * .6), cy - Math.round(ry * .7), 5 + (t - 12) * 2, 'W', 'Y'));
      egg(o, cx, cy - h, rx, ry, 0, kind, seed, sx, sy, rat, h); }
    else if (mode === 'A') {   // slow breathing: eggs gently stretch and settle, nothing else moves
      const sy = 1 + .05 * Math.sin(f / N * TAU + i * .9), sx = 1 - .02 * Math.sin(f / N * TAU + i * .9); egg(o, cx, cy, rx, ry, 0, kind, seed, Math.round(sx * 100) / 100, Math.round(sy * 100) / 100); }
    else if (mode === 'B') {   // one egg at a time: crouch, jump, land with a squash and a puff of dust
      const slot = turn.indexOf(i), per = 32 / L.length, win = Math.min(14, Math.floor(per)), t = ((f - Math.round(slot * per)) % 32 + 32) % 32;
      let h = 0, sx = 1, sy = 1;
      if (t < win) { if (t === 0) { sy = .93; sx = 1.05; } else if (t < win - 3) h = Math.round(6 * Math.sin(Math.PI * (t - 1) / (win - 4))); else if (t === win - 3 || t === win - 2) { sy = .9; sx = 1.08; } else { sy = .96; sx = 1.03; } if (t >= win - 3 && t <= win) dust.push([cx, cy + ry, rx, t - (win - 3)]); }
      egg(o, cx, cy - h, rx, ry, 0, kind, seed, sx, sy); }
    else {   // C: something stirs inside: the egg rattles, a glowing crack opens, sparks drift out, then it calms
      const tgt = L.length === 1 ? 0 : L.length === 2 ? 1 : L.length === 3 ? 1 : L.length === 4 ? 1 : 1;
      if (i !== tgt) { egg(o, cx, cy, rx, ry, 0, kind, seed); return; }
      const rat = f >= 5 && f <= 12 ? (f % 2 ? 1 : -1) : 0, grow = Math.max(0, Math.min(1, (f - 8) / 6)) * (f > 24 ? Math.max(0, 1 - (f - 24) / 6) : 1);
      egg(o, cx, cy, rx, ry, 0, kind, seed, 1, 1, rat);
      const sc = Math.max(1, Math.round(rx / 6)), pts = [[0, -.72], [2, -.46], [-1, -.2], [2, .06], [0, .32]].map(([x, y]) => [cx + rat + x * sc * 1.5, cy + Math.round(y * ry)]), m = Math.max(0, Math.round((pts.length - 1) * grow)), glow = (f >> 1) % 2;
      for (let q = 0; q < m; q++) { const [x0, y0] = pts[q], [x1, y1] = pts[q + 1], nn = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let t = 0; t <= nn; t++) { const x = Math.round(x0 + (x1 - x0) * t / nn), y = Math.round(y0 + (y1 - y0) * t / nn); for (const sd of [1, 2]) if (o.g[y][x + sd] !== 'K') o.px(x + sd, y, glow ? 'Y' : 'O'); } }
      for (let q = 0; q < m; q++) { const [x0, y0] = pts[q], [x1, y1] = pts[q + 1], nn = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let t = 0; t <= nn; t++) o.px(Math.round(x0 + (x1 - x0) * t / nn), Math.round(y0 + (y1 - y0) * t / nn), 'K'); }
      if (grow > .3) post.push(() => { for (let k = 0; k < 5; k++) { const p = ((f / N) * 2 + k / 5) % 1; o.px(cx + Math.sin(p * TAU + k * 2) * 5, cy - ry * .6 - p * 14, p < .6 ? 'Y' : 'W'); } });
    }
  });
  nestFront(o);
  post.push(() => { for (const [x, y, rx, k] of dust) for (const sd of [-1, 1]) { const px = x + sd * (rx - 2 + k * 2), py = y - 4 - k * .7, r = k < 2 ? 1 : 0; if (k >= 4 && k % 2) continue; disc(o, px, py, r, k < 2 ? 'N' : k < 4 ? 'n' : 'm'); if (k < 3) o.px(px + sd, py + 1, 'n'); } });
  o.outline('K'); post.forEach((fn) => fn());
  if (n === 5) goldFx(o, f);
  // ---- background layer (empty cells only)
  if (n === 5) { const pr = 15 + Math.round(1.5 * Math.sin(f / N * TAU * 2)); for (let y = 0; y < 56; y++) for (let x = 0; x < W; x++) { const d = Math.hypot(x - 35, (y - 40) * 1.05); if (d < pr && d > pr - 8 && (x + y) % 2 === 0) o.bpx(x, y, 'gl'); else if (d < pr - 8 && (x + y) % 4 === 0) o.bpx(x, y, 'gl'); } }
  // sun, glow
  disc(o, 58, 10, 5, 'sun', 'bpx'); disc(o, 58, 10, 3, 'sun2', 'bpx');
  for (let y = 0; y < 24; y++) for (let x = 44; x < 70; x++) { const d = Math.hypot(x - 58, y - 10); if (d > 5 && d < 9 && (x + y) % 2 === 0) o.bpx(x, y, 's3'); }
  // far mountains and a tiny volcano with a smoke wisp
  for (let x = 0; x < W; x++) { const y = Math.round(44 - 4 * Math.sin(x / 9 + 1) - 2 * Math.sin(x / 3.7)); for (let yy = y; yy < 52; yy++) o.bpx(x, yy, 'm0'); }
  for (let y = 30; y < 46; y++) { const w = Math.round((y - 30) * .9); for (let x = 14 - w; x <= 14 + w; x++) o.bpx(x, y, x > 14 ? 'm2' : 'm1'); }
  o.bpx(13, 30, (f >> 1) % 2 ? 'Y' : 'Y'); o.bpx(14, 30, (f >> 1) % 2 ? 'Y' : 'W'); o.bpx(15, 30, 'Y');
  for (let j = 0; j < 5; j++) { const p = ((f / N) + j / 5) % 1; if (p > .85) continue; disc(o, 14 + p * 20 + Math.sin(p * TAU + j) * 1.2, 30 - p * 12, p < .3 ? 1 : 2, p < .45 ? 'sm' : 'sm2', 'bpx'); }
  const cd = Math.round(1.6 * Math.sin(f / N * TAU)); cloud(o, 24 + cd, 12); cloud(o, 50 - cd, 21);
  palm(o, 5, 52, 24, -4, f, 0); palm(o, 66, 52, 22, 3, f, 2);
  for (let y = 0; y < 52; y++) for (let x = 0; x < W; x++) { const ti = Math.min(2.999, y / 52 * 3.4), i = Math.floor(ti), fr = ti - i, up = fr > .65 || (fr > .35 && (x + y) % 2 === 0); o.bpx(x, y, 's' + Math.min(3, i + (up ? 1 : 0))); }
  // ground + shadow
  for (let y = 52; y < H; y++) for (let x = 0; x < W; x++) o.bpx(x, y, y >= 58 ? 'B' : 'T');
  for (let x = 0; x < W; x += 2) if (o.g[52][x] === 'T') o.g[52][x] = 'l'; for (let x = 1; x < W; x += 5) if (o.g[55][x] === 'T') o.g[55][x] = 't'; for (let x = 0; x < W; x += 4) if (o.g[60][x] === 'B') o.g[60][x] = 'D';
  for (let y = 53; y <= 58; y++) for (let x = 6; x <= 64; x++) { const dx = (x - 35) / 29, dy = (y - 55) / 3; if (dx * dx + dy * dy <= 1 && o.g[y][x] === 'T') o.g[y][x] = 't'; }
  // foreground grass tufts
  const sw = Math.sin(f / N * TAU);
  [[2, 58], [8, 60], [62, 59], [67, 58], [30, 62], [44, 62]].forEach(([x, y], i) => { const s = Math.round(sw + (i % 2 ? .6 : -.4)); for (const [dx, dy, c] of [[0, 0, 't'], [-1, -2, 'T'], [1, -3, 'l'], [s, -4, 'l'], [-2, -1, 'T']]) o.px(x + dx + (dy < -2 ? s : 0), y + dy, c); });
  // sparkles = value, drifting pollen
  [[12, 26], [58, 24], [20, 14], [52, 12], [35, 8]].slice(0, n).forEach(([x, y], i) => sparkle(o, x, y, f + i * 3, 'W', 'Y'));
  for (let j = 0; j < 6; j++) { const p = ((f / N) + j / 6) % 1, x = 8 + (j * 11) % 56 + Math.sin(p * TAU + j) * 3, y = 54 - p * 34; if (o.g[Math.round(y)] && ['s0', 's1', 's2', 'm0'].includes(o.g[Math.round(y)][Math.round(x)])) o.px(x, y, j % 2 ? 'W' : 'Y'); }
  return o.g;
}
const TIERS = [
  { t: ['#e3ffd0', '#a6ea7c', '#5fc050', '#34903f', '#1d5a32'], x: ['#ff9ec0', '#c85a86'], sky: ['#9fe0ff', '#bdeaff', '#d9f4ff', '#e9fbff'] },
  { t: ['#e0f4ff', '#9fd4ff', '#5aa0f0', '#3469c8', '#223f8a'], x: ['#ffe27a', '#d9a020'], sky: ['#a4e8d8', '#c0f0e4', '#d8f8f0', '#ecfffa'] },
  { t: ['#f0defb', '#d0a6f5', '#a070e0', '#6e44b0', '#3f2670'], x: ['#8ff0c8', '#40b08a'], sky: ['#cdb8ff', '#dccdff', '#eadfff', '#f6f0ff'] },
  { t: ['#fff0d0', '#ffc680', '#ff9440', '#d95f20', '#8a3414'], x: ['#8fe0ff', '#3a90c8'], sky: ['#ffc08a', '#ffd3aa', '#ffe4c8', '#fff2e4'] },
  { t: ['#fff7c4', '#ffd23a', '#e59a14', '#a8600e', '#5c3208'], x: ['#fff2c0', '#d9962a'], sky: ['#5f4bb0', '#8a64cc', '#c07ed8', '#f0b0d8'] },
];
const COMMON = { jr: '#e8284e', jb: '#3a8cf0', jg: '#2fd080', N: '#ecdcb4', n: '#cdb284', m: '#a08660', O: '#ff9a2a', K: '#2b1a10', W: '#fffbe8', Y: '#ffd23f', h: '#d9a95f', b2: '#b5803f', B: '#8a5a2e', D: '#4a2e1a', T: '#4caf50', t: '#2e7d32', l: '#9be37d', U: '#f6f2f6', S: '#e0d8e0', cg: '#c4bccc', pT: '#2f8a3c', pt: '#1f6a30', pD: '#5a3a1c', m0: '#8fb4d8', m1: '#4a74a4', m2: '#6a92bf', sm: '#9a9098', sm2: '#c4bccc', sun: '#ffe27a', sun2: '#fff6c0' };
const mix = (a, b) => '#' + [1, 3, 5].map((i) => Math.round((parseInt(a.slice(i, i + 2), 16) + parseInt(b.slice(i, i + 2), 16)) / 2).toString(16).padStart(2, '0')).join('');
const PAL = [], sprites = [], names = [];
for (let n = 1; n <= 5; n++) { const T = TIERS[n - 1]; PAL.push({ ...COMMON, bg: T.sky[0], t0: T.t[0], t1: T.t[1], t2: T.t[2], t3: T.t[3], t4: T.t[4], xm: mix(T.x[0], T.x[1]), D2: '#2e1a0e', x0: T.x[0], x1: T.x[1], s0: T.sky[0], s1: T.sky[1], s2: T.sky[2], s3: T.sky[3], gl: n === 5 ? '#f7d27a' : T.sky[3] }); sprites.push((f = 0) => scene(n, f)); names.push(String(n)); }
for (const m of ['A', 'B', 'C']) for (let n = 1; n <= 5; n++) { PAL.push(PAL[n - 1]); sprites.push((f = 0) => scene(n, f, m)); names.push(m + n); }
module.exports = { W, H, N, sprites, PAL, names, prefix: 'egg_', exportCount: 5 };
