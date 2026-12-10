// One-shot transition: footprint tile cracks, shatters and falls away to reveal the dug pit (then settles into the idle dig loop).
// node tools/pixel/ui_dig_open.js [outDir] -> dig_open_sheet.png (+ dig_open_preview.gif). Frames are (33+2*PAD) square so debris can fly past the tile.
const fs = require("fs");
const { dig } = require("./ui_dig.js");
const { frame: idle } = require("./ui_dig_anim.js");
const { footprint } = require("./ui_footprint.js");
const { png, hex, rnd, N } = require("./ui_fossil.js");
const PAD = 8, M = N + PAD * 2, HOLD = 6, CRACK = 8, BURST = 14, SETTLE = 20, FRAMES = HOLD + CRACK + BURST + SETTLE;
const tile = footprint("sand", 5, false), under = dig();
// shards: voronoi cells around seeds
const seeds = [[16, 16], [8, 8], [25, 8], [7, 24], [25, 25], [16, 5], [16, 28], [5, 16], [28, 16]];
const cell = (x, y) => { let b = 0, bd = 1e9; seeds.forEach(([sx, sy], i) => { const d = Math.hypot(x - sx, y - sy); if (d < bd) { bd = d; b = i; } }); return b; };
const vel = seeds.map(([sx, sy], i) => { const a = Math.atan2(sy - 16, sx - 16), r = rnd(i, 3); const dist = Math.hypot(sx - 16, sy - 16); return [Math.cos(a) * (.5 + dist * .06) + (r - .5) * .6, Math.sin(a) * (.3 + dist * .04) - 1.1 - r * .8, (i === 0 ? 0 : 0) + (r - .5) * 0]; });
const isCrack = (x, y) => { const c = cell(x, y); return [[1, 0], [0, 1], [1, 1], [-1, 1]].some(([dx, dy]) => cell(x + dx, y + dy) !== c); };
function frame(f) {
  const g = Array.from({ length: M }, () => Array(M).fill(null)), put = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < M && y < M) g[y][x] = c; };
  const idleStart = HOLD + CRACK + BURST;
  if (f >= idleStart) { const gi = idle(f - idleStart); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (gi[y][x]) g[y + PAD][x + PAD] = gi[y][x]; return g; }
  const shake = f >= HOLD - 1 && f < HOLD + CRACK ? [[0, 0], [1, 0], [-1, 1], [1, -1], [-1, 0], [0, 1], [1, 1], [-1, -1], [0, 0]][(f - HOLD + 1) % 9] : [0, 0];
  const bt = f - (HOLD + CRACK);                                       // burst time (<0 before)
  if (bt >= 0) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (under[y][x]) g[y + PAD][x + PAD] = under[y][x];   // pit revealed underneath
  const crackR = f < HOLD ? -1 : Math.min(24, (f - HOLD + 1) * 3.2);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const c = tile[y][x]; if (!c) continue; const i = cell(x, y);
    let ox = 0, oy = 0, col = c;
    if (bt <= 0) { ox = shake[0]; oy = shake[1]; if (crackR > 0 && isCrack(x, y) && Math.hypot(x - 16, y - 16) < crackR) col = (x + y) % 3 === 0 ? "#fff3d0" : "#2a1a0c"; }
    else { const [vx, vy] = vel[i]; ox = vx * bt * 1.8; oy = vy * bt + .5 * .6 * bt * bt; if (bt > 10) continue; }
    put(x + PAD + ox, y + PAD + oy, col);
  }
  // dust burst
  if (bt >= 0 && bt < 12) for (let k = 0; k < 14; k++) { const a = rnd(k, 9) * 6.283, sp = 1 + rnd(k, 5) * 2.4, x = 16 + Math.cos(a) * sp * bt * .9 + PAD, y = 18 + Math.sin(a) * sp * bt * .7 - bt * .4 + PAD, p = bt / 12; if (rnd(k, bt) < 1 - p * .7) put(x, y, p < .4 ? "#d6c08a" : p < .7 ? "#b09860" : "#8a5a30"); }
  return g;
}
function sheet(out) { const W = M * FRAMES, buf = Buffer.alloc(W * M * 4); for (let f = 0; f < FRAMES; f++) { const g = frame(f); for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) if (g[y][x]) { const v = hex(g[y][x]), o = (y * W + f * M + x) * 4; buf[o] = v[0]; buf[o + 1] = v[1]; buf[o + 2] = v[2]; buf[o + 3] = 255; } } fs.writeFileSync(out, png(W, M, buf)); }
function gif(out, S = 6) {
  const BG = [16, 38, 26], pal = [BG], idx = new Map([[BG.join(), 0]]), col = (c) => { const k = c.join(); if (!idx.has(k)) { idx.set(k, pal.length); pal.push(c); } return idx.get(k); };
  const SW = M * S, frames = [];
  for (let f = 0; f < FRAMES; f++) { const px = new Uint8Array(SW * SW), g = frame(f); for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) if (g[y][x]) { const c = col(hex(g[y][x])); for (let dy = 0; dy < S; dy++) for (let dx = 0; dx < S; dx++) px[(y * S + dy) * SW + x * S + dx] = c; } frames.push(px); }
  const lzw = (data) => { const clear = 256, eoi = 257; let cur = 0, n = 0; const o = []; const put = (code, size) => { cur |= code << n; n += size; while (n >= 8) { o.push(cur & 255); cur >>= 8; n -= 8; } }; let size = 9, next = 258, dict = new Map(); put(clear, size); let w = data[0]; for (let i = 1; i < data.length; i++) { const c = data[i], key = w * 256 + c; if (dict.has(key)) w = dict.get(key); else { put(w, size); dict.set(key, next++); if (next > (1 << size) && size < 12) size++; if (next >= 4095) { put(clear, size); dict = new Map(); size = 9; next = 258; } w = c; } } put(w, size); put(eoi, size); if (n > 0) o.push(cur & 255); return Buffer.from(o); };
  const sub = (b) => { const o = []; for (let i = 0; i < b.length; i += 255) { const c = b.subarray(i, i + 255); o.push(Buffer.from([c.length]), c); } o.push(Buffer.from([0])); return Buffer.concat(o); };
  const hdr = Buffer.alloc(13); hdr.write("GIF89a"); hdr.writeUInt16LE(SW, 6); hdr.writeUInt16LE(SW, 8); hdr[10] = 0xF7;
  const gct = Buffer.alloc(768); pal.forEach((c, i) => { gct[i * 3] = c[0]; gct[i * 3 + 1] = c[1]; gct[i * 3 + 2] = c[2]; });
  const parts = [hdr, gct, Buffer.from([0x21, 0xFF, 0x0B, ...Buffer.from("NETSCAPE2.0"), 3, 1, 0, 0, 0])];
  frames.forEach((px, i) => { parts.push(Buffer.from([0x21, 0xF9, 4, 0, i < HOLD ? 9 : 7, 0, 0, 0])); const id = Buffer.alloc(10); id[0] = 0x2C; id.writeUInt16LE(SW, 5); id.writeUInt16LE(SW, 7); parts.push(id, Buffer.from([8]), sub(lzw(px))); });
  parts.push(Buffer.from([0x3B])); fs.writeFileSync(out, Buffer.concat(parts));
}
module.exports = { frame, FRAMES, M, PAD };
if (require.main === module) { const out = process.argv[2] || "assets/ui/fossil"; fs.mkdirSync(out, { recursive: true }); sheet(out + "/dig_open_sheet.png"); gif(out + "/dig_open_preview.gif"); console.log("ok", FRAMES, "frames", M + "px"); }
