// Fossil letter tiles: stone slabs with a fossil in relief, a "hot" glowing slab, and a dug-out pit for used letters.
// node tools/pixel/ui_fossil.js [outDir]  -> fossil_<name>_<stone>.png, fossil_hot.png, fossil_dug.png (33x33 art px, written at 3x)
const fs = require("fs"), zlib = require("zlib");
const K = "#17120d", SC = 3, N = 33;
const crcT = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc = (b) => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]), c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
function png(w, h, rgba) { const raw = Buffer.alloc((w * 4 + 1) * h); for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4); } const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 6; return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ih), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]); }
const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
const rnd = (i, k) => { const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return s - Math.floor(s); };
function write(out, name, g) { const w = N * SC, buf = Buffer.alloc(w * w * 4); for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const c = g[Math.floor(y / SC)][Math.floor(x / SC)]; if (c) { const v = hex(c), o = (y * w + x) * 4; buf[o] = v[0]; buf[o + 1] = v[1]; buf[o + 2] = v[2]; buf[o + 3] = 255; } } fs.writeFileSync(`${out}/${name}.png`, png(w, w, buf)); }
const STONE = { sand: ["#ecdcae", "#d6c08a", "#b09860", "#6e5a34"], clay: ["#e8b890", "#cc8e5e", "#9c6238", "#5e3a1c"], slate: ["#b7bcc4", "#8d939e", "#646a76", "#383d48"], moss: ["#c4d08a", "#9aaa5c", "#6e7e3c", "#3e4a20"] };
// --- fossil masks (sets of "x,y") ---
const mask = () => new Set(), put = (m, x, y) => m.add(Math.round(x) + "," + Math.round(y)), has = (m, x, y) => m.has(x + "," + y);
const thick = (m, x, y, r = 1) => { for (let j = -r + 1; j <= 0; j++) for (let i = -r + 1; i <= 0; i++) put(m, x + i, y + j); };
const line = (m, x0, y0, x1, y1, r = 1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let i = 0; i <= n; i++) thick(m, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, r); };
const ell = (m, cx, cy, rx, ry, fn) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && (!fn || fn(x, y))) put(m, x, y); };
const FOSSILS = {
  ammonite() { const m = mask(); for (let a = 0; a < 21; a += .08) { const r = 1.2 + a * .56; thick(m, 16 + r * Math.cos(a), 16 + r * Math.sin(a), 2); } const cut = mask(); for (let a = 2; a < 21; a += .55) { const r = 1.2 + a * .56; line(cut, 16 + (r - 1) * Math.cos(a), 16 + (r - 1) * Math.sin(a), 16 + (r + 2) * Math.cos(a), 16 + (r + 2) * Math.sin(a), 1); } return { m, cut }; },
  trilobite() { const m = mask(), cut = mask(); ell(m, 16, 9, 8, 5, (x, y) => y <= 11); for (let i = 0; i < 6; i++) { const y = 12 + i * 2, w = 8 - i * .8; for (let x = Math.round(16 - w); x <= Math.round(16 + w); x++) put(m, x, y), put(m, x, y + 1); for (let x = Math.round(16 - w); x <= Math.round(16 + w); x++) put(cut, x, y + 1); } ell(m, 16, 25, 4, 4, (x, y) => y >= 25); for (let y = 6; y < 28; y++) put(cut, 16, y); put(cut, 13, 8); put(cut, 19, 8); return { m, cut }; },
  fish() { const m = mask(), cut = mask(); ell(m, 8, 16, 5, 4); put(cut, 7, 15); line(m, 12, 16, 24, 16, 1); for (let x = 13; x <= 23; x += 2) { line(m, x, 16, x + 1, 11, 1); line(m, x, 16, x + 1, 21, 1); } line(m, 24, 16, 30, 10, 1); line(m, 24, 16, 30, 22, 1); line(m, 30, 10, 30, 22, 1); return { m, cut }; },
  fern() { const m = mask(), cut = mask(); line(m, 16, 29, 16, 3, 1); for (let y = 27, k = 0; y > 5; y -= 3, k++) { const w = Math.max(3, 11 - k * .9); line(m, 16, y, 16 - w, y - 3, 1); line(m, 16, y, 16 + w, y - 3, 1); } return { m, cut }; },
  footprint() { const m = mask(), cut = mask(); ell(m, 9, 11, 2.6, 4); ell(m, 16, 7, 2.8, 4.5); ell(m, 23, 11, 2.6, 4); ell(m, 16, 20, 6.5, 6); for (const x of [9, 16, 23]) { put(cut, x, x === 16 ? 3 : 7); } return { m, cut }; },
  claw() { const m = mask(), cut = mask(); for (let t = 0; t <= 1; t += .015) { const x = 9 + 16 * t, y = 26 - 21 * t - 12 * t * (1 - t), w = Math.max(1, Math.round(4.6 * (1 - t) + 1)); for (let i = -Math.floor(w / 2); i <= Math.floor(w / 2); i++) put(m, x + i * .8, y + i * .7); } ell(m, 9, 26, 3, 3); return { m, cut }; },
  bone() { const m = mask(), cut = mask(); for (let y = 14; y <= 18; y++) for (let x = 9; x <= 23; x++) put(m, x, y); for (const [cx, cy] of [[8, 13], [8, 19], [24, 13], [24, 19]]) ell(m, cx, cy, 3.2, 3.2); line(cut, 11, 16, 21, 16, 1); return { m, cut }; },
  shell() { const m = mask(), cut = mask(); for (let y = 2; y <= 28; y++) for (let x = 2; x <= 30; x++) { const dx = x - 16, dy = y - 28, r = Math.hypot(dx, dy * 1.0), a = Math.atan2(dy, dx); if (r <= 24 && r > 4 && a < -.45 && a > -2.7 && Math.hypot(dx * .85, dy) <= 25) put(m, x, y); } for (let i = 0; i < 9; i++) { const a = -2.6 + i * .24; line(cut, 16 + Math.cos(a) * 4, 28 + Math.sin(a) * 4, 16 + Math.cos(a) * 22, 28 + Math.sin(a) * 22, 1); } return { m, cut }; },
};
function slab(st, seed, glow) { const g = Array.from({ length: N }, () => Array(N).fill(null)), [l, m, d, dd] = STONE[st];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const dl = x, dr = N - 1 - x, dt = y, db = N - 1 - y, e = Math.min(dl, dr, dt, db), cx = Math.min(dl, dr), cy = Math.min(dt, db); if (cx + cy < 4 || (cx < 2 && cy < 2)) continue; const lit = Math.min(dl, dt) <= Math.min(dr, db);
    let c = m; if (e === 0) c = K; else if (e <= 2) c = lit ? l : d; else if (e === 3) c = lit ? m : d; if (e > 3 && rnd(x * 5 + seed, y) < .1) c = rnd(x, y + seed) > .5 ? l : d; g[y][x] = c; }
  if (glow) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (g[y][x] && g[y][x] !== K && Math.min(x, y, N - 1 - x, N - 1 - y) <= 1) g[y][x] = "#ffe27a";
  return g; }
function fossilTile(name, st, seed, glow) { const g = slab(st, seed, glow), [l, m, d, dd] = STONE[st], { m: M, cut } = FOSSILS[name]();
  const inS = (x, y) => g[y] && g[y][x] && g[y][x] !== K;
  for (const k of M) { const [x, y] = k.split(",").map(Number); if (!has(M, x + 1, y + 1) && inS(x + 1, y + 1) && inS(x, y)) g[y + 1][x + 1] = dd; }
  for (const k of M) { const [x, y] = k.split(",").map(Number); if (!inS(x, y)) continue; g[y][x] = has(M, x - 1, y - 1) ? l : "#fff3d0"; if (cut && has(cut, x, y)) g[y][x] = d; }
  for (const k of M) { const [x, y] = k.split(",").map(Number); if (inS(x, y) && !has(M, x - 1, y - 1) && !has(cut, x, y)) g[y][x] = "#fffbe8"; }
  return g; }
function dug() { const g = Array.from({ length: N }, () => Array(N).fill(null)); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const nx = (x - 16) / 15.5, ny = (y - 18) / 11; const d = nx * nx + ny * ny; if (d > 1) continue; let c = d > .78 ? "#8a5a30" : d > .5 ? "#5e3a1c" : "#3a2410"; if (rnd(x, y + 7) < .12) c = d > .78 ? "#a8743c" : "#2a1a0c"; g[y][x] = c; }
  for (const [x, y, c] of [[6, 12, "#b09860"], [7, 12, "#d6c08a"], [25, 14, "#8d939e"], [26, 14, "#b7bcc4"], [10, 26, "#b09860"], [24, 25, "#cc8e5e"], [11, 25, "#6e5a34"]]) { g[y][x] = c; g[y + 1][x] = "#38332b"; }
  for (let x = 9; x < 24; x += 3) { g[18][x] = "#2a1a0c"; g[19][x + 1] = "#2a1a0c"; }
  const o = g.map((r) => r.slice()); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (g[y][x] === null) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const v = g[y + dy] && g[y + dy][x + dx]; if (v && v !== K) { o[y][x] = K; break; } } return o; }
if (require.main === module) { const out = process.argv[2] || "assets/ui/fossil"; fs.mkdirSync(out, { recursive: true }); const stones = Object.keys(STONE); Object.keys(FOSSILS).forEach((n, i) => { stones.forEach((st, j) => write(out, `fossil_${n}_${st}`, outlineTile(fossilTile(n, st, i * 7 + j, false)))); write(out, `fossil_${n}_hot`, outlineTile(fossilTile(n, "sand", i, true))); }); write(out, "fossil_dug", dug()); console.log("ok", out); }
function outlineTile(g) { return g; }
module.exports = { fossilTile, dug, FOSSILS, STONE, slab, write, N, K, png, hex, rnd };
