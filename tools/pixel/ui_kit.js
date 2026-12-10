// Pixel-art UI kit: 9-slice panels and buttons in the same language as the card frames.
// node tools/pixel/ui_kit.js [outDir]  -> ui_<style>_<kind>.png (24x24 art px, written at 3x = 72x72, border 7 art px = 21 px)
const fs = require("fs"), zlib = require("zlib");
const S = 24, T = 7, SC = 3, K = "#17120d";
const crcT = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc = (b) => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]), c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
function png(w, h, rgba) { const raw = Buffer.alloc((w * 4 + 1) * h); for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4); } const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 6; return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ih), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]); }
const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
// ramps light -> dark, and interior fills
const RAMP = { green: ["#9bd8b0", "#5aa878", "#2c5e3f", "#123522"], lime: ["#eaffb0", "#b7f04a", "#78b21e", "#3b5e0c"], orange: ["#ffd29a", "#fb923c", "#c9611a", "#7a3410"], stone: ["#b3ad9d", "#8a8474", "#625c51", "#38332b"], bone: ["#fff8e4", "#f1e7c9", "#cdbd92", "#8a7a52"] };
const KIND = { panel: { fill: "#1a3d28", ring: "green" }, tile: { fill: "#2c5e3f", ring: "green" }, lime: { fill: "#a3e635", ring: "lime" }, hot: { fill: "#fb923c", ring: "orange" } };
function slice(style, kind) {
  const g = Array.from({ length: S }, () => Array(S).fill(null)), k = KIND[kind], [l, m, d, dd] = RAMP[style === "hide" ? k.ring : style];
  const px = (x, y, c) => { if (x >= 0 && x < S && y >= 0 && y < S) g[y][x] = c; };
  const cutN = style === "stone" ? 3 : style === "bone" ? 1 : 2;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const dl = x, dr = S - 1 - x, dt = y, db = S - 1 - y, e = Math.min(dl, dr, dt, db), lit = Math.min(dl, dt) <= Math.min(dr, db), cx = Math.min(dl, dr), cy = Math.min(dt, db);
    if (cx + cy < cutN) continue;
    let c; if (e === 0) c = K; else if (e < 6) c = lit ? [null, l, l, m, m, d][e] : [null, m, m, d, d, dd][e]; else if (e === 6) c = lit ? dd : (kind === "panel" ? dd : l); else c = k.fill;
    px(x, y, c); }
  // corner details
  for (const [sx, sy, fx, fy] of [[0, 0, 1, 1], [S - 1, 0, -1, 1], [0, S - 1, 1, -1], [S - 1, S - 1, -1, -1]]) {
    if (style === "hide") { px(sx + fx * 3, sy + fy * 3, l); px(sx + fx * 4, sy + fy * 3, m); px(sx + fx * 3, sy + fy * 4, m); px(sx + fx * 4, sy + fy * 4, d); }
    if (style === "bone") { for (const [a, b] of [[2, 2], [3, 2], [2, 3], [3, 3], [4, 3], [3, 4]]) px(sx + fx * a, sy + fy * b, l); px(sx + fx * 4, sy + fy * 4, m); }
    if (style === "stone") { px(sx + fx * 3, sy + fy * 4, dd); px(sx + fx * 4, sy + fy * 3, dd); px(sx + fx * 4, sy + fy * 4, d); px(sx + fx * 2, sy + fy * 3, l); } }
  // outline of the chipped corners
  const o = g.map((r) => r.slice()); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (g[y][x] === null) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const v = g[y + dy] && g[y + dy][x + dx]; if (v && v !== K) { o[y][x] = K; break; } }
  return o;
}
function write(out, name, g) { const W = S * SC, buf = Buffer.alloc(W * W * 4); for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const c = g[Math.floor(y / SC)][Math.floor(x / SC)]; if (c) { const v = hex(c), o = (y * W + x) * 4; buf[o] = v[0]; buf[o + 1] = v[1]; buf[o + 2] = v[2]; buf[o + 3] = 255; } } fs.writeFileSync(`${out}/${name}.png`, png(W, W, buf)); }
if (require.main === module) { const out = process.argv[2] || "assets/ui"; fs.mkdirSync(out, { recursive: true }); for (const st of ["hide", "stone", "bone"]) for (const kd of Object.keys(KIND)) write(out, `ui_${st}_${kd}`, slice(st, kd)); console.log("ok", out); }
module.exports = { slice, KIND };
