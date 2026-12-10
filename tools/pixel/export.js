// Exports the pixel-art volcano sprites as 4-frame PNG sheets into assets/pixel/.
// Run from the project root: node tools/pixel/export.js
const fs = require("fs"), zlib = require("zlib");
const MODE = process.argv[2], lib = require(MODE === "hd" ? "./sprites_hd.js" : MODE === "meteor" ? "./sprites_meteor.js" : MODE === "chests" ? "./sprites_chests.js" : MODE === "eggs" ? "./sprites_eggs.js" : MODE === "point" ? "./sprites_point.js" : MODE === "meteor5" ? "./sprites_meteor5.js" : "./sprites.js");
const { W, H, N, sprites, PAL } = lib;
const FRAMES = lib.frames || N, NAMES = MODE === "hd" ? ["a_hd", "b_hd"] : ["meteor", "meteor5", "point", "eggs", "chests"].includes(MODE) ? lib.names : ["a", "b", "c", "d"], PREFIX = lib.prefix || "volcano_";

const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = (b) => { let c = 0xffffffff; for (const x of b) c = crcTable[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc32(td)); return Buffer.concat([l, td, c]); };
function png(w, h, rgba) {
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4); }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}
const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
sprites.slice(0, lib.exportCount || sprites.length).forEach((fn, i) => {
  const P = PAL[i], sw = W * FRAMES, buf = Buffer.alloc(sw * H * 4);
  for (let f = 0; f < FRAMES; f++) {
    const g = fn(f * N / FRAMES);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const col = hex(g[y][x] === "." ? P.bg : P[g[y][x]]), o = (y * sw + f * W + x) * 4;
      buf[o] = col[0]; buf[o + 1] = col[1]; buf[o + 2] = col[2]; buf[o + 3] = 255;
    }
  }
  fs.writeFileSync(`assets/pixel/${PREFIX}${NAMES[i]}.png`, png(sw, H, buf));
});
console.log("wrote", NAMES.length, "sheets,", FRAMES, "frames of", W + "x" + H);
