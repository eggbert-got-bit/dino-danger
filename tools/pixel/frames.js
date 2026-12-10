// Card frames as pixel art (3 styles x 3 card colours). Run: node tools/pixel/frames.js [outDir]
// 100x150 grid (draw at 3x = 300x450). The art window is transparent; plaque + rule panel are opaque.
const fs = require("fs"), zlib = require("zlib");
const W = 100, H = 150, X0 = 6, X1 = 93, Y0 = 12, Y1 = 143, WIN = { x: 15, y: 24, w: 70, h: 64 }, PLQ = { y: 92, h: 16 }, RUL = { y: 112, h: 24 };
const crcT = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc = (b) => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]), c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
function png(w, h, rgba) { const raw = Buffer.alloc((w * 4 + 1) * h); for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4); } const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 6; return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ih), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]); }
const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
const K = "#17120d", BONE = ["#fff8e4", "#f1e7c9", "#cdbd92", "#8a7a52"];
const TYPES = { egg: { bg: "#a3e635", t: ["#e6ffa0", "#a3e635", "#6aa31c", "#35590a"] }, volcano: { bg: "#7c2d12", t: ["#ffb070", "#f97316", "#b8420c", "#451a03"] }, meteor: { bg: "#fb923c", t: ["#ffeea8", "#fbbf5a", "#c9611a", "#7a3410"] } };
function draw(style, ty) {
  const g = Array.from({ length: H }, () => Array(W).fill(null)), px = (x, y, c) => { if (x >= 0 && x < W && y >= 0 && y < H) g[y][x] = c; };
  const rect = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); };
  const inWin = (x, y) => x >= WIN.x && x < WIN.x + WIN.w && y >= WIN.y && y < WIN.y + WIN.h;
  const cut = (x, y) => { const dx = Math.min(x - X0, X1 - x), dy = Math.min(y - Y0, Y1 - y); return dx + dy < 4 && dx < 3 && dy < 3; };
  const [l, m, d, dd] = style === "bone" ? BONE : ty.t, ring = style === "bone" ? BONE : ty.t;
  // card body + ring
  for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) { if (cut(x, y)) continue; px(x, y, ty.bg); }
  for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) { if (cut(x, y) || y > WIN.y + WIN.h + 3 - 1 + 0 && y >= 0 && false) continue; if (g[y][x] === null) continue;
    const ex = Math.min(x - X0, X1 - x), ey = Math.min(y - Y0, Y1 - y), e = Math.min(ex, ey), top = y < PLQ.y - 3;
    if (e < 12 && (x < WIN.x || x >= WIN.x + WIN.w || y < WIN.y || y >= WIN.y + WIN.h) && !(y >= PLQ.y - 4 && y < Y1 - 11 && e >= 10)) {
      let c = ring[1];
      if (style === "scales") { const r = y % 5, off = (Math.floor(y / 5) % 2) * 3, cx = (x + off) % 6; c = r === 0 ? ring[3] : r === 1 && cx > 0 && cx < 5 ? ring[0] : cx === 0 ? ring[2] : ring[1]; if (e === 0) c = ring[3]; }
      else if (style === "rivets") { c = e === 1 ? ring[0] : e === 2 ? ring[1] : e >= 10 ? ring[3] : e === 9 ? ring[2] : ring[1]; if (e > 2 && e < 9 && (x + y) % 8 === 0) c = ring[2]; }
      else { c = e <= 1 ? ring[0] : e >= 10 ? ring[3] : e >= 8 ? ring[2] : ring[1]; if (e > 1 && e < 8 && ((x < 40 || x > 60) ? y : x) % 14 === 7 && e < 9) c = ring[2]; }
      px(x, y, c);
    }
  }
  // window hole
  for (let y = WIN.y - 3; y < WIN.y + WIN.h + 3; y++) for (let x = WIN.x - 3; x < WIN.x + WIN.w + 3; x++) { const ex = Math.min(x - (WIN.x - 3), WIN.x + WIN.w + 2 - x), ey = Math.min(y - (WIN.y - 3), WIN.y + WIN.h + 2 - y), e = Math.min(ex, ey); px(x, y, e === 0 ? K : e === 1 ? ty.t[3] : e === 2 ? ty.t[0] : null); }
  // plaque and rule panel
  const pl = (x, y, w, h, fill, bevel) => { rect(x, y, w, h, K); rect(x + 1, y + 1, w - 2, h - 2, fill); if (bevel) { rect(x + 1, y + 1, w - 2, 1, bevel[0]); rect(x + 1, y + h - 2, w - 2, 1, bevel[1]); } };
  pl(X0 + 6, PLQ.y, X1 - X0 - 11, PLQ.h, "#241a12", [ring[2], ring[3]]);
  for (const gx of [X0 + 9, X1 - 11]) { rect(gx, PLQ.y + 5, 3, 3, ty.t[1]); px(gx, PLQ.y + 5, ty.t[0]); px(gx + 2, PLQ.y + 7, ty.t[3]); }
  pl(X0 + 6, RUL.y, X1 - X0 - 11, RUL.h, ty.bg, [ty.t[0], ty.t[3]]);
  // footprints trail on the panel bottom
  const FOOT = ["x.x.x", "x.x.x", ".xxx.", ".xxx."]; [[40, 1], [48, 0], [56, 1]].forEach(([fx, dy]) => FOOT.forEach((r, j) => [...r].forEach((c, i) => c === "x" && px(fx + i, RUL.y + RUL.h - 7 + dy + j - 1, ty.t[3]))));
  // style details
  if (style === "scales") { [[26, 6], [38, 9], [50, 12], [62, 9], [74, 6]].forEach(([cx, h]) => { for (let j = 0; j < h; j++) { const hw = Math.ceil(2 + (j + 1) * 3.4 / h * (j < h - 1 ? 1 : 1) * 1.0); const half = Math.round(1 + (4.5 * (j + 1)) / h); for (let i = -half; i <= half; i++) px(cx + i, Y0 - h + j + 2, i < -half / 3 ? ty.t[0] : i > half / 3 ? ty.t[2] : ty.t[1]); } }); for (const [x, y] of [[X0 + 3, Y0 + 3], [X1 - 3, Y0 + 3], [X0 + 3, Y1 - 3], [X1 - 3, Y1 - 3]]) { rect(x - 1, y - 1, 3, 3, ty.t[3]); px(x - 1, y - 1, ty.t[0]); } }
  if (style === "rivets") { const rv = (x, y) => { rect(x - 1, y - 1, 3, 3, ring[2]); px(x - 1, y - 1, ring[0]); px(x + 1, y + 1, ring[3]); }; for (const [x, y] of [[X0 + 5, Y0 + 5], [X1 - 5, Y0 + 5], [X0 + 5, Y1 - 5], [X1 - 5, Y1 - 5], [50, Y0 + 5], [50, Y1 - 5], [X0 + 5, 56], [X1 - 5, 56]]) rv(x, y);
    for (const [sx, sy, fx, fy] of [[X0, Y0, -1, -1], [X1, Y0, 1, -1], [X0, Y1, -1, 1], [X1, Y1, 1, 1]]) for (let k = 0; k < 6; k++) for (let j = 0; j < 6 - k; j++) px(sx + fx * (1 + k - (fx > 0 ? 1 : 0)) , sy + fy * (j + 1) + (fy > 0 ? -1 : 0), j < 2 ? ring[0] : ring[2]); }
  if (style === "bone") for (const [sx, sy] of [[X0 + 1, Y0 + 1], [X1 - 1, Y0 + 1], [X0 + 1, Y1 - 1], [X1 - 1, Y1 - 1]]) for (const [ox, oy] of [[-3, 0], [3, 0], [0, -3], [0, 3]]) for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (i * i + j * j <= 5) px(sx + ox + i, sy + oy + j, i + j < 0 ? BONE[0] : i + j > 1 ? BONE[2] : BONE[1]);
  // outline (outside, 1px)
  const o = g.map((r) => r.slice()); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (g[y][x] === null && !inWin(x, y)) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (g[y + dy] && g[y + dy][x + dx] && g[y + dy][x + dx] !== K && !((x + dx) >= WIN.x - 3 && 0)) { o[y][x] = K; break; }
  return o;
}
const out = process.argv[2] || "assets/pixel/frames"; fs.mkdirSync(out, { recursive: true });
for (const style of ["scales", "rivets", "bone"]) for (const [tn, ty] of Object.entries(TYPES)) {
  const g = draw(style, ty), buf = Buffer.alloc(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = g[y][x]; if (c) { const [r, gg, b] = hex(c), o = (y * W + x) * 4; buf[o] = r; buf[o + 1] = gg; buf[o + 2] = b; buf[o + 3] = 255; } }
  fs.writeFileSync(`${out}/frame_${style}_${tn}.png`, png(W, H, buf));
}
console.log("frames ->", out);
