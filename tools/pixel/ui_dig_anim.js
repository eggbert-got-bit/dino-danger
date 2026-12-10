// Animated dig tile: dust motes rise from the pit, bone tip glints, a pebble tumbles in, the ghost print breathes.
// node tools/pixel/ui_dig_anim.js [outDir] -> dig_sheet.png (32 frames side by side, 33x33 art px each @3x) + dig_preview.gif
const fs = require("fs");
const { dig } = require("./ui_dig.js");
const { png, hex, N, rnd } = require("./ui_fossil.js");
const FR = 32;
function frame(f, phase = 0, seed = 0) {
  const g = dig().map((r) => r.slice()), t = (f + phase) % FR;
  const set = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (y >= 2 && y < N - 2 && x >= 2 && x < N - 2) g[y][x] = c; };
  // ghost print breathes
  const pulse = ["#6a4424", "#70482a", "#7a5030", "#70482a"][Math.floor(t / 4) % 4];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (g[y][x] === "#6a4424") g[y][x] = pulse;
  // pebble tumbling from the mound into the pit (frames 4..16)
  const pt = (t - 4) / 12;
  if (pt >= 0 && pt <= 1) { const x = 6 + pt * 6, y = 3 + pt * 16 + Math.sin(pt * 9) * 1.2 * (1 - pt); set(x, y, "#d6c08a"); set(x + 1, y + 1, "#8a7244"); }
  // dust motes
  for (let i = 0; i < 5; i++) {
    const p = ((t + i * 6.4 + seed) % FR) / FR, x = 9 + i * 4 + Math.sin(p * 6.3 + i) * 1.6, y = 25 - p * 22;
    const c = p < .15 ? "#a8743c" : p < .6 ? "#d6c08a" : p < .85 ? "#b09860" : "#8a5a30";
    if (p < .92) { set(x, y, c); if (p > .1 && p < .5) set(x + 1, y, "#a8743c"); }
  }
  // bone glint
  const gl = t - 20;
  if (gl >= 0 && gl < 6) { const r = gl < 3 ? gl : 6 - gl - 1; set(22.5, 22, "#ffffff"); for (let k = 1; k <= r; k++) { set(22 - k, 22, "#fff3d0"); set(23 + k, 22, "#fff3d0"); set(22, 22 - k, "#fff3d0"); set(22, 23 + k, "#fff3d0"); } }
  return g;
}
function pngSheet(out, SC = 3) {
  const W = N * FR, buf = Buffer.alloc(W * N * 4);
  for (let f = 0; f < FR; f++) { const g = frame(f); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (g[y][x]) { const v = hex(g[y][x]), o = (y * W + f * N + x) * 4; buf[o] = v[0]; buf[o + 1] = v[1]; buf[o + 2] = v[2]; buf[o + 3] = 255; } }
  fs.writeFileSync(out, png(W, N, buf));
}
function gif(out, tiles = 3, S = 5) {
  const BG = [16, 38, 26], pal = [BG], idx = new Map([[BG.join(), 0]]), col = (c) => { const k = c.join(); if (!idx.has(k)) { idx.set(k, pal.length); pal.push(c); } return idx.get(k); };
  const GAP = 3, SW = (N * tiles + GAP * (tiles + 1)) * S, SH = (N + GAP * 2) * S, frames = [];
  for (let f = 0; f < FR; f++) { const px = new Uint8Array(SW * SH);
    for (let v = 0; v < tiles; v++) { const g = frame(f, v * 11, v * 7), ox = (GAP + v * (N + GAP)) * S, oy = GAP * S;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (g[y][x]) { const c = col(hex(g[y][x])); for (let dy = 0; dy < S; dy++) for (let dx = 0; dx < S; dx++) px[(oy + y * S + dy) * SW + ox + x * S + dx] = c; } }
    frames.push(px); }
  const lzw = (data) => { const clear = 256, eoi = 257; let cur = 0, n = 0; const o = []; const put = (code, size) => { cur |= code << n; n += size; while (n >= 8) { o.push(cur & 255); cur >>= 8; n -= 8; } };
    let size = 9, next = 258, dict = new Map(); put(clear, size); let w = data[0];
    for (let i = 1; i < data.length; i++) { const c = data[i], key = w * 256 + c; if (dict.has(key)) w = dict.get(key); else { put(w, size); dict.set(key, next++); if (next > (1 << size) && size < 12) size++; if (next >= 4095) { put(clear, size); dict = new Map(); size = 9; next = 258; } w = c; } }
    put(w, size); put(eoi, size); if (n > 0) o.push(cur & 255); return Buffer.from(o); };
  const sub = (b) => { const o = []; for (let i = 0; i < b.length; i += 255) { const c = b.subarray(i, i + 255); o.push(Buffer.from([c.length]), c); } o.push(Buffer.from([0])); return Buffer.concat(o); };
  const hdr = Buffer.alloc(13); hdr.write("GIF89a"); hdr.writeUInt16LE(SW, 6); hdr.writeUInt16LE(SH, 8); hdr[10] = 0xF7;
  const gct = Buffer.alloc(768); pal.forEach((c, i) => { gct[i * 3] = c[0]; gct[i * 3 + 1] = c[1]; gct[i * 3 + 2] = c[2]; });
  const parts = [hdr, gct, Buffer.from([0x21, 0xFF, 0x0B, ...Buffer.from("NETSCAPE2.0"), 3, 1, 0, 0, 0])];
  for (const px of frames) { parts.push(Buffer.from([0x21, 0xF9, 4, 0, 7, 0, 0, 0])); const id = Buffer.alloc(10); id[0] = 0x2C; id.writeUInt16LE(SW, 5); id.writeUInt16LE(SH, 7); parts.push(id, Buffer.from([8]), sub(lzw(px))); }
  parts.push(Buffer.from([0x3B])); fs.writeFileSync(out, Buffer.concat(parts)); console.log("gif", pal.length, "colors");
}
module.exports = { frame, pngSheet, gif, FR };
if (require.main === module) { const out = process.argv[2] || "assets/ui/fossil"; fs.mkdirSync(out, { recursive: true }); pngSheet(out + "/dig_sheet.png"); gif(out + "/dig_preview.gif"); console.log("ok"); }
