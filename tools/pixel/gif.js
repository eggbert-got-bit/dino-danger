// Preview GIF. node tools/pixel/gif.js <out.gif> [hd] [frame ...]   (no frames = whole loop)
const fs = require("fs");
const hd = ["hd", "meteor", "meteor5", "point", "eggs", "chests", "rare"].includes(process.argv[3]);
const lib = require(process.argv[3] === "rare" ? "./sprites_rare.js" : process.argv[3] === "chests" ? "./sprites_chests.js" : process.argv[3] === "eggs" ? "./sprites_eggs.js" : process.argv[3] === "point" ? "./sprites_point.js" : process.argv[3] === "meteor5" ? "./sprites_meteor5.js" : process.argv[3] === "meteor" ? "./sprites_meteor.js" : hd ? "./sprites_hd.js" : "./sprites.js");
const { W, H, N } = lib, FR = lib.frames || N;
const pick = process.env.PICK ? process.env.PICK.split(",").map(Number) : process.env.ONLY === undefined ? lib.sprites.map((_, i) => i) : [Number(process.env.ONLY)];
let sprites = pick.map((i) => lib.sprites[i]), PAL = pick.map((i) => lib.PAL[i]);
const only = process.argv.slice(hd ? 4 : 3).map(Number).filter((n) => !isNaN(n));
if (process.env.SHEET) { const base = sprites[0], pal0 = PAL[0], fl = only.slice(); sprites = fl.map((fr) => () => base(fr * N / FR)); PAL = fl.map(() => pal0); only.length = 0; only.push(0); }
const SHEETMODE = !!process.env.SHEET;
const S = Number(process.env.SCALE) || (hd ? 4 : 6), GAP = 12, V = sprites.length, frameList = only.length ? only : Array.from({ length: FR }, (_, i) => i);
const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
const BG = [16, 38, 26], pal = [BG], idx = new Map([[BG.join(), 0]]);
const col = (c) => { const k = c.join(); if (!idx.has(k)) { idx.set(k, pal.length); pal.push(c); } return idx.get(k); };
const SW = W * S * V + GAP * (V - 1), SH = H * S;
const frames = frameList.map((f) => {
  const px = new Uint8Array(SW * SH);
  for (let v = 0; v < V; v++) { const g = sprites[v](SHEETMODE ? f : f * N / FR), P = PAL[v];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = col(hex(g[y][x] === "." ? P.bg : P[g[y][x]]));
      for (let dy = 0; dy < S; dy++) for (let dx = 0; dx < S; dx++) px[(y * S + dy) * SW + v * (W * S + GAP) + x * S + dx] = c; } }
  return px;
});
if (pal.length > 256) throw new Error("too many colors " + pal.length);
function lzw(data) {
  const clear = 256, eoi = 257; let cur = 0, n = 0; const out = [];
  const put = (code, size) => { cur |= code << n; n += size; while (n >= 8) { out.push(cur & 255); cur >>= 8; n -= 8; } };
  let size = 9, next = 258, dict = new Map(); put(clear, size); let w = data[0];
  for (let i = 1; i < data.length; i++) { const c = data[i], key = w * 256 + c;
    if (dict.has(key)) w = dict.get(key);
    else { put(w, size); dict.set(key, next++); if (next > (1 << size) && size < 12) size++; if (next >= 4095) { put(clear, size); dict = new Map(); size = 9; next = 258; } w = c; } }
  put(w, size); put(eoi, size); if (n > 0) out.push(cur & 255); return Buffer.from(out);
}
const sub = (b) => { const o = []; for (let i = 0; i < b.length; i += 255) { const c = b.subarray(i, i + 255); o.push(Buffer.from([c.length]), c); } o.push(Buffer.from([0])); return Buffer.concat(o); };
const hdr = Buffer.alloc(13); hdr.write("GIF89a"); hdr.writeUInt16LE(SW, 6); hdr.writeUInt16LE(SH, 8); hdr[10] = 0xF7;
const gct = Buffer.alloc(768); pal.forEach((c, i) => { gct[i * 3] = c[0]; gct[i * 3 + 1] = c[1]; gct[i * 3 + 2] = c[2]; });
const parts = [hdr, gct, Buffer.from([0x21, 0xFF, 0x0B, ...Buffer.from("NETSCAPE2.0"), 3, 1, 0, 0, 0])];
for (const px of frames) { parts.push(Buffer.from([0x21, 0xF9, 4, 0, Math.round(100 / (8 * FR / N)), 0, 0, 0])); const id = Buffer.alloc(10); id[0] = 0x2C; id.writeUInt16LE(SW, 5); id.writeUInt16LE(SH, 7); parts.push(id, Buffer.from([8]), sub(lzw(px))); }
parts.push(Buffer.from([0x3B]));
fs.writeFileSync(process.argv[2], Buffer.concat(parts)); console.log("wrote", process.argv[2], SW + "x" + SH, frames.length, "frames,", pal.length, "colors");
