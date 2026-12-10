// Dino-themed UI pieces (pixel art, written at 3x): jaw buttons with teeth, speckled letter eggs, hatched shells, spine crowns.
// node tools/pixel/ui_dino.js [outDir]
const fs = require("fs"), zlib = require("zlib");
const K = "#17120d", SC = 3;
const crcT = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc = (b) => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]), c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
function png(w, h, rgba) { const raw = Buffer.alloc((w * 4 + 1) * h); for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4); } const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 6; return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ih), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]); }
const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
const rnd = (i, k) => { const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return s - Math.floor(s); };
const grid = (w, h) => Array.from({ length: h }, () => Array(w).fill(null));
function outline(g) { const H = g.length, W = g[0].length, o = g.map((r) => r.slice()); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (g[y][x] === null) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const v = g[y + dy] && g[y + dy][x + dx]; if (v && v !== K) { o[y][x] = K; break; } } return o; }
function write(out, name, g) { const H = g.length, W = g[0].length, w = W * SC, h = H * SC, buf = Buffer.alloc(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = g[Math.floor(y / SC)][Math.floor(x / SC)]; if (c) { const v = hex(c), o = (y * w + x) * 4; buf[o] = v[0]; buf[o + 1] = v[1]; buf[o + 2] = v[2]; buf[o + 3] = 255; } } fs.writeFileSync(`${out}/${name}.png`, png(w, h, buf)); }
const RAMP = { green: ["#9bd8b0", "#5aa878", "#2c5e3f", "#123522"], lime: ["#eaffb0", "#b7f04a", "#78b21e", "#3b5e0c"], orange: ["#ffd29a", "#fb923c", "#c9611a", "#7a3410"] };
const TOOTH = ["#fffbe8", "#d3cbb0"];
// jaw button: 26 x 28 art px; borders: 7 left/right/bottom, 11 top (ring + teeth). The 12 px middle of the top edge tiles two teeth.
function jaw(ramp, fill) { const W = 26, H = 28, g = grid(W, H), [l, m, d, dd] = RAMP[ramp];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const dl = x, dr = W - 1 - x, dt = y, db = H - 1 - y, e = Math.min(dl, dr, dt, db), lit = Math.min(dl, dt) <= Math.min(dr, db), cx = Math.min(dl, dr), cy = Math.min(dt, db); if (cx + cy < 2) continue;
    let c; if (e === 0) c = K; else if (e < 6) c = lit ? [null, l, l, m, m, d][e] : [null, m, m, d, d, dd][e]; else if (y < 11 && y >= 4 && x >= 7 && x <= W - 8) c = d; else if (e === 6 && y >= 7) c = lit ? dd : l; else c = fill; g[y][x] = c; }
  for (let x = 7; x <= W - 8; x++) { const k = (x - 7) % 6; const rows = [[0, 5], [1, 4], [2, 3], [2, 3]]; rows.forEach(([a, b], r) => { if (k >= a && k <= b) g[4 + r][x] = k < 3 ? TOOTH[0] : TOOTH[1]; }); g[8][x] = k === 2 || k === 3 ? K : d; }
  for (let x = 7; x <= W - 8; x++) g[10][x] = dd;
  return outline(g); }
// egg for a letter tile: 31 x 36 art px, cel-shaded, speckled, with a clear middle for the letter
function egg(t, seed, glow) { const W = 33, H = 38, g = grid(W, H), cx = 16, cy = 18, rx = 14, ry = 17;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x - cx, v = y - cy, RX = rx + .5, RY = ry + .5, k = 1 + .16 * (v / RY), nx = u / (RX * k), ny = v / RY, d = nx * nx + ny * ny; if (Math.pow(Math.abs(nx), 2.25) + Math.pow(Math.abs(ny), 2.25) > 1) continue;
    const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, d))), lum = -(nx * .45 + ny * .6) + nz * .66; let tone = lum > .88 ? 0 : lum > .6 ? 1 : lum > .28 ? 2 : 3; if (d > .74 && nx * .6 + ny * .5 > .42) tone = Math.min(tone, 2); g[y][x] = t[tone]; }
  for (let i = 0; i < 16; i++) { const a = rnd(seed, i) * 6.283, r = Math.sqrt(rnd(seed, i + 40)) * .85, x = Math.round(cx + Math.cos(a) * r * rx), y = Math.round(cy + Math.sin(a) * r * ry); if (Math.hypot(x - cx, (y - cy) * .8) < 7) continue; if (g[y] && g[y][x]) { g[y][x] = t[3]; if (rnd(seed, i + 80) > .5 && g[y][x + 1]) g[y][x + 1] = t[3]; } }
  if (glow) { const pts = [[16, 3], [19, 8], [14, 12], [20, 17], [15, 22], [19, 27]]; for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let s = 0; s <= n; s++) { const x = Math.round(x0 + (x1 - x0) * s / n), y = Math.round(y0 + (y1 - y0) * s / n); g[y][x] = "#fff7a0"; if (g[y][x + 1]) g[y][x + 1] = "#ffb000"; } } }
  return outline(g); }
// hatched shell: lower half of the egg with a jagged rim and a dark inside, sitting in a bit of nest
function shell(t) { const W = 33, H = 38, g = grid(W, H), cx = 16, cy = 18, rx = 14, ry = 17;
  for (let y = 22; y < H; y++) for (let x = 0; x < W; x++) { const u = x - cx, v = y - cy, RX = rx + .5, RY = ry + .5, k = 1 + .16 * (v / RY), nx = u / (RX * k), ny = v / RY, d = nx * nx + ny * ny; if (Math.pow(Math.abs(nx), 2.25) + Math.pow(Math.abs(ny), 2.25) > 1) continue;
    const zig = 22 + (Math.abs(((x + 2) % 6) - 3)) * 1.5; if (y < zig) continue; const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, d))), lum = -(nx * .45 + ny * .6) + nz * .66; let tone = lum > .88 ? 0 : lum > .6 ? 1 : lum > .28 ? 2 : 3; g[y][x] = y < zig + 2 ? "#3a1c10" : t[tone]; }
  for (let x = 5; x < W - 5; x++) for (let y = 0; y < H; y++) if (g[y][x] && y < 27 && ((x + 2) % 6 !== 0)) { if (g[y][x] === "#3a1c10" || y < 26) {} }
  for (let x = 6; x < 27; x++) { const t0 = 22 + Math.abs(((x + 2) % 6) - 3) * 1.5; for (let y = Math.ceil(t0); y < Math.ceil(t0) + 2; y++) if (g[y] && g[y][x]) g[y][x] = "#4a2a18"; }
  return outline(g); }
// spine crown: n cone plates (tallest in the middle), written with the ramp tones
function crown(ramp, n) { const [l, m, d, dd] = RAMP[ramp], hs = n === 7 ? [5, 8, 11, 13, 11, 8, 5] : [6, 9, 6], ws = n === 7 ? [7, 9, 10, 11, 10, 9, 7] : [8, 10, 8], gap = n === 7 ? 11 : 12, W = (n - 1) * gap + 14, H = 16, g = grid(W, H);
  const baseY = H - 1;
  for (let i = 0; i < n; i++) { const cx = 7 + i * gap, h = hs[i], w = ws[i]; for (let j = 0; j < h; j++) { const half = Math.max(0, Math.round(w / 2 * Math.pow((j + 1) / h, .85))), y = baseY - h + j + 1; for (let x = -half; x <= half; x++) { let c = x < -half / 3 ? l : x > half * .45 ? d : m; if (x === half && half > 1) c = dd; if (j % 5 === 4 && j < h - 1 && x > -half / 2) c = c === l ? m : c === m ? d : dd; g[y][cx + x] = c; } } g[baseY - h + 1][cx] = "#ffffff"; }
  return outline(g); }
if (require.main === module) { const out = process.argv[2] || "assets/ui/dino"; fs.mkdirSync(out, { recursive: true });
  write(out, "jaw_lime", jaw("lime", "#a3e635")); write(out, "jaw_green", jaw("green", "#2c5e3f")); write(out, "jaw_orange", jaw("orange", "#fb923c"));
  const EGGS = { green: ["#e3ffd0", "#a6ea7c", "#5fc050", "#34903f"], blue: ["#e0f4ff", "#9fd4ff", "#5aa0f0", "#3469c8"], purple: ["#f0defb", "#d0a6f5", "#a070e0", "#6e44b0"], orange: ["#fff0d0", "#ffc680", "#ff9440", "#d95f20"] };
  Object.entries(EGGS).forEach(([n, t], i) => { write(out, `egg_${n}`, egg(t, i + 3, false)); write(out, `shell_${n}`, shell(t)); }); write(out, "egg_hot", egg(EGGS.orange, 9, true));
  write(out, "crown7_green", crown("green", 7)); write(out, "crown7_lime", crown("lime", 7)); write(out, "crown3_lime", crown("lime", 3)); write(out, "crown3_green", crown("green", 3)); console.log("ok", out); }
module.exports = { jaw, egg, shell, crown };
