// Card frame "dino hide + spine", pixel art. node tools/pixel/frame_a.js [outDir]  -> frame_<type>.png (100x150, draw at 3x)
// The art window is transparent; the title plaque and rule panel are opaque (text is laid over them by the game).
const fs = require("fs"), zlib = require("zlib");
const W = 100, H = 150, X0 = 6, X1 = 93, Y0 = 12, Y1 = 143, WIN = { x: 15, y: 24, w: 70, h: 64 }, PLQ = { y: 92, h: 16 }, RUL = { y: 112, h: 24 };
const crcT = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc = (b) => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]), c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
function png(w, h, rgba) { const raw = Buffer.alloc((w * 4 + 1) * h); for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4); } const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 6; return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ih), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]); }
const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
const K = "#17120d";
// bg = card colour; t = ring tones light -> dark; tooth = the "teeth" around the window
const TYPES = { egg: { bg: "#a3e635", t: ["#eaffb0", "#b7f04a", "#78b21e", "#3b5e0c"], tooth: "#fffbe8" }, volcano: { bg: "#7c2d12", t: ["#ffc07a", "#fb7a1a", "#b8420c", "#4a1a05"], tooth: "#ffe9c4" }, meteor: { bg: "#fb923c", t: ["#fff0b0", "#ffcf6a", "#d9731f", "#7a3410"], tooth: "#fffbe8" } };
function draw(ty) {
  const g = Array.from({ length: H }, () => Array(W).fill(null)), px = (x, y, c) => { if (x >= 0 && x < W && y >= 0 && y < H) g[y][x] = c; };
  const rect = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); };
  const [l, m, d, dd] = ty.t;
  const WX0 = WIN.x - 3, WX1 = WIN.x + WIN.w + 2, WY0 = WIN.y - 3, WY1 = WIN.y + WIN.h + 2;
  const cut = (x, y) => { const dx = Math.min(x - X0, X1 - x), dy = Math.min(y - Y0, Y1 - y); return dx + dy < 4 && dx < 3 && dy < 3; };
  // PASS 1-2: card body, ring bands (light edge, mid, shade), seam lines
  for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) { if (cut(x, y)) continue; const e = Math.min(x - X0, X1 - x, y - Y0, Y1 - y); let c = ty.bg;
    const inner = x >= WX0 - 1 && x <= WX1 + 1 && y >= WY0 - 1 && y <= PLQ.y + PLQ.h + 1 ? true : false, ringArea = !(x >= X0 + 6 && x <= X1 - 6 && y >= PLQ.y - 4);
    if (ringArea || e < 6) { c = e === 0 ? dd : e === 1 ? l : e === 2 ? m : e === 3 ? m : e === 4 ? d : m; if (e >= 5 && e < 9) c = (x + y) % 6 === 0 ? l : m; }
    px(x, y, c); }
  // PASS 3: teeth around the window frame (tips point inward)
  for (let x = WX0; x <= WX1; x++) { const k = (x - WX0) % 6, h = k === 0 || k === 5 ? 0 : k === 1 || k === 4 ? 1 : 2; for (let j = 0; j <= h + 1; j++) { const c = j === h + 1 ? dd : j === 0 ? ty.tooth : (x - WX0) % 6 < 3 ? ty.tooth : l; if (j <= h) { px(x, WY0 - 1 - j, k < 3 ? ty.tooth : "#d9d2b8"); } } }
  for (let x = WX0; x <= WX1; x++) { const k = (x - WX0) % 6, h = k === 0 || k === 5 ? 0 : k === 1 || k === 4 ? 1 : 2; for (let j = 0; j <= h; j++) px(x, WY1 + 1 + j, k < 3 ? ty.tooth : "#d9d2b8"); }
  for (let y = WY0; y <= WY1; y++) { const k = (y - WY0) % 6, h = k === 0 || k === 5 ? 0 : k === 1 || k === 4 ? 1 : 2; for (let j = 0; j <= Math.min(h, 1); j++) { px(WX0 - 1 - j, y, k < 3 ? ty.tooth : "#d9d2b8"); px(WX1 + 1 + j, y, k < 3 ? "#d9d2b8" : ty.tooth); } }
  // window frame + hole
  for (let y = WY0; y <= WY1; y++) for (let x = WX0; x <= WX1; x++) { const e = Math.min(x - WX0, WX1 - x, y - WY0, WY1 - y); px(x, y, e === 0 ? K : e === 1 ? dd : e === 2 ? l : null); }
  // PASS 4: inner shadow at the top/left of the window (reads as depth); done in the game by layering, so mark only the frame
  // PASS 5: plaque (dark banner, notched ends, gems) and PASS 6: rule panel
  const pl = (x, y, w, h, fill, hi, lo) => { rect(x, y, w, h, K); rect(x + 1, y + 1, w - 2, h - 2, fill); rect(x + 1, y + 1, w - 2, 1, hi); rect(x + 1, y + h - 2, w - 2, 1, lo); };
  const PX = X0 + 5, PW = X1 - X0 - 9;
  pl(PX, PLQ.y, PW, PLQ.h, "#2a1d14", m, dd);
  for (const gx of [PX + 4, PX + PW - 8]) { rect(gx, PLQ.y + 5, 4, 4, m); px(gx, PLQ.y + 5, l); px(gx + 1, PLQ.y + 5, l); px(gx + 3, PLQ.y + 8, dd); px(gx + 2, PLQ.y + 8, d); }
  for (const sx of [PX - 1, PX + PW]) for (const sy of [PLQ.y, PLQ.y + PLQ.h - 1]) px(sx, sy, null);
  pl(PX, RUL.y, PW, RUL.h, ty.bg, l, d);
  const FOOT = ["x.x.x", "x.x.x", ".xxx.", ".xxx."]; [[39, 1], [47, 0], [55, 1]].forEach(([fx, dy]) => FOOT.forEach((r, j) => [...r].forEach((c, i) => c === "x" && px(fx + i, RUL.y + RUL.h - 8 + dy + j, d))));
  // PASS 7: spine plates, seven of them, tallest in the middle; each with lit left, shaded right, and a base shadow on the ring
  const plate = (cx, h, w) => { for (let j = 0; j < h; j++) { const half = Math.max(0, Math.round(w / 2 * Math.pow((j + 1) / h, .8))); for (let i = -half; i <= half; i++) px(cx + i, Y0 + 1 - h + j + 1, i < -half / 2 ? l : i > half / 2 ? d : m); px(cx - half, Y0 + 2 - h + j, l); } for (let i = -Math.round(w / 2); i <= Math.round(w / 2); i++) px(cx + i, Y0 + 2, dd); };
  [[18, 5, 7], [29, 8, 9], [40, 11, 10], [50, 13, 11], [60, 11, 10], [71, 8, 9], [82, 5, 7]].forEach(([cx, h, w]) => plate(cx, h, w));
  // PASS 8: corner rivets and chevron stitching along the sides and bottom (reads as hide)
  for (const [x, y] of [[X0 + 3, Y0 + 3], [X1 - 3, Y0 + 3], [X0 + 3, Y1 - 3], [X1 - 3, Y1 - 3]]) { rect(x - 1, y - 1, 3, 3, l); px(x + 1, y + 1, d); px(x, y, m); }
  for (let y = Y0 + 12; y < Y1 - 6; y += 6) for (const x of [X0 + 3, X1 - 3]) { if (y > PLQ.y - 6 && y < PLQ.y + PLQ.h + 2) continue; if (Math.abs(y - 56) < 4 || Math.abs(y - 100) < 4 || Math.abs(y - 126) < 4) continue; px(x - 1, y, d); px(x, y + 1, d); px(x + 1, y, d); px(x - 1, y - 1, l); px(x + 1, y - 1, l); }
  // bottom gem: a little diamond in the bottom ring
  for (let j = -2; j <= 2; j++) for (let i = -(2 - Math.abs(j)) * 2; i <= (2 - Math.abs(j)) * 2; i++) px(50 + i, Y1 - 3 + j, j < 0 ? l : j === 0 ? m : d);
  for (const dx of [-5, 5]) { px(50 + dx, Y1 - 3, l); px(50 + dx * 1.5, Y1 - 3, m); }
  // PASS 9: ring studs: egg-spot rivets on the sides and bottom
  for (const [x, y] of [[X0 + 3, 56], [X1 - 3, 56], [X0 + 3, 100], [X1 - 3, 100], [X0 + 3, 126], [X1 - 3, 126]]) { rect(x - 1, y - 1, 3, 3, d); px(x - 1, y - 1, l); px(x + 1, y + 1, dd); }
  // PASS 10: outline (outside, 1px), skipping the hole
  const o = g.map((r) => r.slice()); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (g[y][x] === null && !(x > WX0 && x < WX1 && y > WY0 && y < WY1)) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const v = g[y + dy] && g[y + dy][x + dx]; if (v && v !== K) { o[y][x] = K; break; } }
  return o;
}
if (require.main === module) { const out = process.argv[2] || "assets/pixel/frames"; fs.mkdirSync(out, { recursive: true });
  for (const [tn, ty] of Object.entries(TYPES)) { const g = draw(ty), buf = Buffer.alloc(W * H * 4); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = g[y][x]; if (c) { const [r, gg, b] = hex(c), o = (y * W + x) * 4; buf[o] = r; buf[o + 1] = gg; buf[o + 2] = b; buf[o + 3] = 255; } } fs.writeFileSync(`${out}/frame_${tn}.png`, png(W, H, buf)); } console.log("ok", out); }
module.exports = { draw, TYPES, W, H, WIN, PLQ, RUL };
