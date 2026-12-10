// Card frame "dino hide + spine", pixel art. node tools/pixel/frame_a.js [outDir]  -> frame_<type>.png (100x150, draw at 3x)
// Transparent art window (with a soft inner shadow), opaque title plaque and rule panel. Colours may carry alpha (#rrggbbaa).
const fs = require("fs"), zlib = require("zlib");
const W = 100, H = 150, X0 = 6, X1 = 93, Y0 = 12, Y1 = 143, WIN = { x: 15, y: 24, w: 70, h: 64 }, PLQ = { y: 92, h: 16 }, RUL = { y: 112, h: 24 };
const crcT = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc = (b) => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]), c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
function png(w, h, rgba) { const raw = Buffer.alloc((w * 4 + 1) * h); for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4); } const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 6; return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ih), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]); }
const rgba = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)).concat(s.length > 7 ? parseInt(s.slice(7, 9), 16) : 255);
const rnd = (i, k) => { const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return s - Math.floor(s); };
const K = "#17120d";
// bg = card colour; t = ring tones light -> dark; tooth = window teeth; gem = bright accent; spark = glint colour
const TYPES = {
  egg: { bg: "#a3e635", t: ["#f0ffc0", "#b7f04a", "#78b21e", "#3b5e0c"], tooth: "#fffbe8", gem: ["#fff7a0", "#ffd23a", "#c98a10"] },
  volcano: { bg: "#7c2d12", t: ["#ffc07a", "#fb7a1a", "#b8420c", "#4a1a05"], tooth: "#ffe9c4", gem: ["#ffe08a", "#ff5a2a", "#a01c0c"] },
  change: { bg: "#38bdf8", t: ["#d4f3ff", "#7dd3fc", "#2b8fd0", "#0d4a7a"], tooth: "#fffbe8", gem: ["#fff7a0", "#ffd23a", "#c98a10"] },
  rare: { bg: "#fde047", t: ["#fffbc8", "#fde047", "#d9a50f", "#7a5a05"], tooth: "#fffbe8", gem: ["#e0f4ff", "#6ab4f0", "#2f6fb8"] },
  back: { bg: "#2c5e3f", t: ["#a8e0bc", "#5aa878", "#2c5e3f", "#123522"], tooth: "#e8ffe9", gem: ["#fff7a0", "#ffd23a", "#c98a10"] },
  meteor: { bg: "#fb923c", t: ["#fff3b8", "#ffcf6a", "#d9731f", "#7a3410"], tooth: "#fffbe8", gem: ["#e0f4ff", "#6ab4f0", "#2f6fb8"] } };
const VARIANTS = { leafp: { top: "leafp", ring: "scales", edge: "teeth" }, double: { top: "double", ring: "scales", edge: "teeth" }, frill: { top: "frill", ring: "scales", edge: "teeth" }, sail: { top: "sail", ring: "scales", edge: "teeth" }, spine: { top: "plates", ring: "scales", edge: "teeth" }, jungle: { top: "leaves", ring: "vine", edge: "beads" }, shell: { top: "shell", ring: "cracks", edge: "beads" } };
function draw(ty, vn = "spine", bx = "current") {
  const V = VARIANTS[vn];
  const g = Array.from({ length: H }, () => Array(W).fill(null)), px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && x < W && y >= 0 && y < H) g[y][x] = c; };
  const rect = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); };
  const [l, m, d, dd] = ty.t, WX0 = WIN.x - 3, WX1 = WIN.x + WIN.w + 2, WY0 = WIN.y - 3, WY1 = WIN.y + WIN.h + 2;
  const cut = (x, y) => { const dx = Math.min(x - X0, X1 - x), dy = Math.min(y - Y0, Y1 - y); return dx + dy < 4 && dx < 3 && dy < 3; };
  const chk = (x, y) => (x + y) % 2 === 0;
  // PASS 1: lit bevel. Top/left edges catch the light, bottom/right fall into shade; bands blend with a checker dither
  for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) { if (cut(x, y)) continue;
    const dl = x - X0, dr = X1 - x, dt = y - Y0, db = Y1 - y, e = Math.min(dl, dr, dt, db), lit = Math.min(dl, dt) <= Math.min(dr, db);
    const ring = e < 6 || !(x >= X0 + 6 && x <= X1 - 6 && y >= PLQ.y - 4); let c = ty.bg;
    if (ring) { if (lit) c = e === 0 ? dd : e <= 2 ? l : e <= 4 ? m : e === 5 ? (chk(x, y) ? m : d) : e < 9 ? m : d; else c = e === 0 ? dd : e <= 2 ? m : e <= 4 ? d : e === 5 ? (chk(x, y) ? d : dd) : e < 9 ? d : dd; }
    px(x, y, c); }
  if (V.ring === "scales") {
  // PASS 2: hide: crisp chevron scales down the middle of the ring (lit tip, dark underside)
  for (let x = X0 + 10; x <= X1 - 10; x += 5) { if (Math.abs(x - 50) < 5) continue; px(x, Y0 + 5, d); px(x - 1, Y0 + 4, d); px(x + 1, Y0 + 4, d); px(x, Y0 + 4, l); px(x, Y1 - 5, dd); px(x - 1, Y1 - 6, d); px(x + 1, Y1 - 6, d); px(x, Y1 - 6, m); }
  for (let y = Y0 + 12; y <= Y1 - 8; y += 5) { if (y > PLQ.y - 6 && y < PLQ.y + PLQ.h + 3) continue; for (const [x, sd] of [[X0 + 3, 1], [X1 - 3, -1]]) { px(x, y, d); px(x + sd, y - 1, d); px(x + sd, y + 1, d); px(x - sd, y, l); } }
  }
  if (V.ring === "scales") // PASS 3: hide spots: dark blotches with a lit rim, scattered deterministically
  for (let i = 0; i < 6; i++) { const side = i % 4, t = rnd(i, 1); let x, y; if (side === 0) { x = X0 + 3; y = Y0 + 14 + t * 80; } else if (side === 1) { x = X1 - 3; y = Y0 + 14 + t * 80; } else if (side === 2) { x = X0 + 14 + t * 70; y = Y0 + 4; } else { x = X0 + 10 + t * 76; y = Y1 - 3; }
    if (side < 2 && y > PLQ.y - 8) continue; if (side === 3 && Math.abs(x - 50) < 8) continue; if (side === 2 && x > 22 && x < 78) continue; x = Math.round(x); y = Math.round(y); px(x, y, dd); px(x + 1, y, d); px(x, y + 1, d); px(x - 1, y - 1, l); }
  // PASS 4: teeth around the window (tips point inward), cream with a shaded far side, plus a dark root line
  const tooth = (s0, s1, fn) => { for (let s = s0; s <= s1; s++) { const k = (s - s0) % 6, h = k === 0 || k === 5 ? 0 : k === 1 || k === 4 ? 1 : 2; for (let j = 0; j <= h; j++) fn(s, j, k < 3 ? ty.tooth : "#d3cbb0", j === h); } };
  if (V.edge === "teeth") { tooth(WX0, WX1, (s, j, c) => px(s, WY0 - 1 - j, c)); tooth(WX0, WX1, (s, j, c) => px(s, WY1 + 1 + j, c));
  tooth(WY0, WY1, (s, j, c) => { if (j <= 1) px(WX0 - 1 - j, s, c); }); tooth(WY0, WY1, (s, j, c) => { if (j <= 1) px(WX1 + 1 + j, s, c); }); }
  else { const bead = (x, y, i) => { px(x, y, i % 2 ? ty.gem[1] : ty.tooth); px(x, y - 0, i % 2 ? ty.gem[1] : ty.tooth); }; for (let x = WX0 + 4, i = 0; x <= WX1 - 4; x += 4, i++) { bead(x, WY0 - 2, i); bead(x, WY1 + 2, i); px(x, WY0 - 3, dd); px(x, WY1 + 3, dd); } for (let y = WY0 + 4, i = 0; y <= WY1 - 4; y += 4, i++) { bead(WX0 - 2, y, i); bead(WX1 + 2, y, i); } }
  // PASS 5: window frame and hole, with a soft inner shadow (top and left) drawn as translucent pixels over the art
  for (let y = WY0; y <= WY1; y++) for (let x = WX0; x <= WX1; x++) { const e = Math.min(x - WX0, WX1 - x, y - WY0, WY1 - y); let c = null;
    if (e === 0) c = K; else if (e === 1) c = dd; else if (e === 2) c = (x < (WX0 + WX1) / 2 && y < (WY0 + WY1) / 2) || x < WX0 + 4 || y < WY0 + 4 ? m : l; else { const u = x - (WX0 + 3), v = y - (WY0 + 3); const sh = Math.max(u < 3 ? 3 - u : 0, v < 3 ? 3 - v : 0); if (sh > 0) c = "#000000" + ["", "18", "30", "4a"][sh]; }
    px(x, y, c); }
  // PASS 6: gems at the four window corners
  for (const [cx, cy] of [[WX0 + 1, WY0 + 1], [WX1 - 1, WY0 + 1], [WX0 + 1, WY1 - 1], [WX1 - 1, WY1 - 1]]) { rect(cx - 2, cy - 2, 5, 5, K); rect(cx - 1, cy - 1, 3, 3, ty.gem[1]); px(cx - 1, cy - 1, ty.gem[0]); px(cx + 1, cy + 1, ty.gem[2]); }
  // PASS 7: title plaque: carved stone, dithered, with end gems and rune ticks
  const box = (x, y, w, h, fill, hi, lo, alt) => { rect(x, y, w, h, K); for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) px(x + i, y + j, alt && chk(x + i, y + j) && j < h / 2 ? alt : fill);
    for (let i = 1; i < w - 1; i++) { px(x + i, y + 1, hi); px(x + i, y + 2, m); px(x + i, y + h - 2, lo); px(x + i, y + h - 3, d); } for (let j = 1; j < h - 1; j++) { px(x + 1, y + j, hi); px(x + 2, y + j, m); px(x + w - 2, y + j, lo); px(x + w - 3, y + j, d); } };
  const PX = X0 + 5, PW = X1 - X0 - 9;
  box(PX, PLQ.y, PW, PLQ.h, "#241810", m, dd, "#33241a");
  // PASS 8: rule panel: card colour with stippled corners (looks like worn parchment) and a footprint trail
  box(PX, RUL.y, PW, RUL.h, ty.bg, l, d, null);
  const FOOT = ["x.x.x", "x.x.x", ".xxx.", ".xxx."]; [[39, 1], [47, 0], [55, 1]].forEach(([fx, dy]) => FOOT.forEach((r, j) => [...r].forEach((c, i) => c === "x" && px(fx + i, RUL.y + RUL.h - 8 + dy + j, d))));
    if (V.ring === "vine") { for (let t = 0; t < 70; t++) { const y = Y0 + 12 + t * 1.5; if (y > PLQ.y - 8) break; for (const [bx, ph] of [[X0 + 3, 0], [X1 - 3, 3]]) { const x = bx + Math.round(Math.sin(t / 4 + ph) * 1.4); px(x, y, "#2a6d2c"); if (t % 7 === 3) { px(x + (ph ? -2 : 2), y, "#4fb04a"); px(x + (ph ? -3 : 3), y - 1, "#4fb04a"); px(x + (ph ? -2 : 2), y + 1, "#2a6d2c"); } } }
    for (let x = X0 + 12, t = 0; x < X1 - 10; x += 1, t++) { if (Math.abs(x - 50) < 6) continue; const y = Y1 - 3 + Math.round(Math.sin(t / 3) * 1.2); px(x, y, "#2a6d2c"); if (t % 8 === 4) { px(x, y - 2, "#4fb04a"); px(x + 1, y - 2, "#4fb04a"); px(x - 1, y + 2, "#2a6d2c"); } } }
  if (V.ring === "cracks") { const crack = (pts) => { for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let k = 0; k <= n; k++) { const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n); px(x + 1, y + 1, dd); px(x, y, ty.gem[0]); } } };
    crack([[X0 + 2, 34], [X0 + 4, 40], [X0 + 2, 46], [X0 + 4, 52]]); crack([[X1 - 2, 62], [X1 - 4, 68], [X1 - 2, 76], [X1 - 4, 82]]); crack([[X0 + 3, 114], [X0 + 5, 120], [X0 + 3, 126]]); crack([[X1 - 3, 98], [X1 - 5, 106], [X1 - 3, 112]]); crack([[30, Y0 + 3], [33, Y0 + 5], [37, Y0 + 3], [40, Y0 + 5]]); crack([[62, Y1 - 3], [65, Y1 - 5], [69, Y1 - 3]]); }
  if (V.top === "leaves") { const frond = (cx, len, dir, hh) => { for (let k = 0; k < len; k++) { const x = cx + dir * k, y = Y0 + 2 - Math.round(hh * Math.sin(k / len * Math.PI * .75) * (1 - k / (len * 1.6))); for (let w = 0; w < 3; w++) px(x, y + w - 1 + (k > len / 2 ? 1 : 0), w === 0 ? "#6fd45a" : w === 1 ? "#3f9b3a" : "#2a6d2c"); if (k % 3 === 1) { px(x, y - 2, "#6fd45a"); px(x, y + 3, "#2a6d2c"); } } };
    for (const [cx, len, hh] of [[50, 18, 13], [30, 14, 8], [70, 14, 8]]) { frond(cx, len, -1, hh); frond(cx, len, 1, hh); } for (let k = 0; k < 4; k++) rect(49, Y0 - k, 2, 1, "#6a4a22"); }
  if (V.top === "shell") { const shard = (cx, h, w) => { for (let j = 0; j < h; j++) { const half = Math.round(w / 2 * (1 - j / (h + 1))); for (let i = -half; i <= half; i++) px(cx + i, Y0 + 1 - j, i < -half / 3 ? "#fffbe8" : i > half / 3 ? "#cdbd92" : "#f1e7c9"); } if (h > 3) px(cx - 1, Y0 + 1 - Math.round(h / 2), ty.t[2]); };
    [[14, 4, 8], [22, 8, 9], [31, 5, 7], [40, 10, 9], [50, 7, 6], [60, 11, 9], [69, 6, 7], [78, 9, 9], [86, 4, 7]].forEach(([cx, h, w]) => shard(cx, h, w)); for (const x of [26, 44, 64, 82]) px(x, Y0 - 2, ty.t[2]); }
  if (bx !== "current") { const x0 = PX, REGH = RUL.y + RUL.h - PLQ.y + 1;
    const blk = (x, y, w, h, fill, hi, lo, chip) => { rect(x, y, w, h, K); rect(x + 1, y + 1, w - 2, h - 2, fill); rect(x + 1, y + 1, w - 2, 1, hi); rect(x + 1, y + 1, 1, h - 2, hi); rect(x + 1, y + h - 2, w - 2, 1, lo); rect(x + w - 2, y + 1, 1, h - 2, lo); if (chip) for (const [cx, cy] of [[x, y], [x + w - 1, y], [x, y + h - 1], [x + w - 1, y + h - 1]]) px(cx, cy, ty.bg); };
    const speck = (x, y, w, h, c, p, seed) => { for (let j = 2; j < h - 2; j++) for (let i = 2; i < w - 2; i++) if (rnd(x + i * 7 + seed, y + j) < p) px(x + i, y + j, c); };
    const foot = (c) => [[39, 1], [47, 0], [55, 1]].forEach(([fx, dy]) => ["x.x.x", "x.x.x", ".xxx.", ".xxx."].forEach((r, j) => [...r].forEach((ch, i) => ch === "x" && px(fx + i, RUL.y + RUL.h - 8 + dy + j, c))));
    rect(x0, PLQ.y - 1, PW, REGH, ty.bg);
    if (bx === "stone") { blk(x0, PLQ.y, PW, PLQ.h, "#5f594f", "#a59e8e", "#38332b", true); speck(x0, PLQ.y, PW, PLQ.h, "#6f695d", .12, 1); speck(x0, PLQ.y, PW, PLQ.h, "#4d483f", .07, 2);
      blk(x0, RUL.y, PW, RUL.h, "#efe2bd", "#fff6da", "#b9a77a", true); speck(x0, RUL.y, PW, RUL.h, "#e3d3a4", .08, 3); foot("#c9b88c"); }
    if (bx === "wood") { blk(x0, PLQ.y, PW, PLQ.h, "#6e4524", "#b07a42", "#35200f", false); for (let j = 3; j < PLQ.h - 3; j += 3) for (let i = 2; i < PW - 2; i++) if (rnd(i + j * 5, 4) > .25) px(x0 + i, PLQ.y + j, "#5d3a1c"); speck(x0, PLQ.y, PW, PLQ.h, "#82552c", .05, 5);
      blk(x0, RUL.y, PW, RUL.h, "#e2b56c", "#f7d99c", "#a8793a", false); for (let j = 4; j < RUL.h - 3; j += 4) for (let i = 2; i < PW - 2; i++) if (rnd(i + j * 9, 6) > .3) px(x0 + i, RUL.y + j, "#d4a15a"); foot("#b78545"); }
    if (bx === "scroll") { const top = PLQ.y + 11, bot = RUL.y + RUL.h - 1; blk(x0 + 3, top, PW - 6, bot - top + 1, "#efe2bd", "#fff6da", "#b9a77a", false); speck(x0 + 3, top, PW - 6, bot - top, "#e3d3a4", .07, 7);
      for (let x = x0 + 3; x < x0 + PW - 3; x++) if ((x - x0) % 4 < 2) { px(x, bot, ty.bg); px(x, bot - 1, "#b9a77a"); } foot("#c9b88c");
      const rx = x0 - 3, rw = PW + 6; for (const [tx, dir] of [[rx - 4, 1], [rx + rw - 1, -1]]) { rect(tx, PLQ.y + 4, 5, PLQ.h, K); rect(tx + (dir > 0 ? 1 : 0), PLQ.y + 5, 4, PLQ.h - 2, ty.t[3]); for (let k = 0; k < 4; k++) { px(tx + (dir > 0 ? 0 : 4) + (dir > 0 ? k : -k), PLQ.y + 4 + PLQ.h / 2 + 1, ty.bg); } }
      blk(rx, PLQ.y, rw, PLQ.h, ty.t[1], ty.t[0], ty.t[2], false); rect(rx + 1, PLQ.y + PLQ.h, 3, 2, dd); rect(rx + rw - 4, PLQ.y + PLQ.h, 3, 2, dd); }
  }
  // PASS 9: spine plates: banded two-tone, lit left, shaded right, a centre ridge, and a glint on each tip
  const plate = (cx, h, w, tone = 0) => { for (let j = 0; j < h; j++) { const half = Math.max(0, Math.round(w / 2 * Math.pow((j + 1) / h, .85))), y = Y0 + 2 - h + j; for (let i = -half; i <= half; i++) { let c = i < -half / 3 ? l : i > half * .45 ? d : m; if (i === half && half > 1) c = dd; if (j % 5 === 4 && j < h - 1 && i > -half / 2) c = c === l ? m : c === m ? d : dd; if (tone) c = c === l ? m : c === m ? d : c; px(cx + i, y, c); } }
    for (let i = -Math.round(w / 2); i <= Math.round(w / 2); i++) { px(cx + i, Y0 + 2, dd); px(cx + i, Y0 + 1, i < 0 ? m : d); } px(cx, Y0 + 2 - h, "#ffffff"); px(cx - 1, Y0 + 3 - h, l); };
  const fill = (cx) => { for (let j = 0; j < 4; j++) for (let i = -(3 - j); i <= 3 - j; i++) px(cx + i, Y0 + 2 - j, j === 3 ? l : i < 0 ? l : d); };
  if (V.top === "plates") { for (const cx of [23, 34, 45, 55, 66, 77]) fill(cx); [[18, 5, 7], [29, 8, 9], [40, 11, 10], [50, 13, 11], [60, 11, 10], [71, 8, 9], [82, 5, 7]].forEach(([cx, h, w], n) => plate(cx, h, w, n % 2)); }
  if (V.top === "frill") { const hh = (x) => Math.round(12 * Math.sqrt(Math.max(0, 1 - ((x - 50) / 38) ** 2))); for (let x = 13; x <= 87; x++) { const h = hh(x); for (let y = Y0 + 2 - h; y <= Y0 + 2; y++) { let c = x < 38 ? l : x > 62 ? d : m; if (y === Y0 + 2 - h) c = l; else if ((x - 13) % 9 === 4 && y < Y0 + 1) c = c === l ? m : c === m ? d : dd; if (y >= Y0) c = dd; px(x, y, c); } }
    for (let cx = 17; cx <= 83; cx += 6) { const y = Y0 + 2 - hh(cx) - 1; for (const [i, j, c] of [[0, 0, l], [-1, 0, l], [1, 0, m], [0, -1, l], [0, 1, m]]) px(cx + i, y + j, c); }
    for (const [sx, dir] of [[X0 + 2, -1], [X1 - 2, 1]]) for (let j = 0; j < 11; j++) { const half = Math.round(3 * (1 - j / 11)); for (let i = -half; i <= half; i++) px(sx + dir * Math.round(j * .35) + i, Y0 + 2 - j, i < 0 ? ty.tooth : "#d3cbb0"); }
    for (const x of [50]) { rect(x - 1, Y0 - 9, 3, 3, ty.gem[1]); px(x - 1, Y0 - 9, ty.gem[0]); px(x + 1, Y0 - 7, ty.gem[2]); } }
  if (V.top === "sail") { const sp = []; for (let i = 0; i < 10; i++) sp.push([14 + 8 * i, Math.round(5 + 8 * Math.sin(Math.PI * (i + .5) / 10))]);
    for (let i = 0; i < 9; i++) { const [x0, h0] = sp[i], [x1, h1] = sp[i + 1]; for (let x = x0; x <= x1; x++) { const t = (x - x0) / (x1 - x0), top = Y0 + 2 - Math.round((h0 * (1 - t) + h1 * t) * .62 - Math.sin(t * Math.PI) * -1.5); for (let y = top; y <= Y0 + 2; y++) { let c = (y - top) % 4 === 3 ? d : m; if (y === top) c = l; if (x === x0 + 4 && y > top + 1) c = d; px(x, y, c); } } }
    sp.forEach(([x, h]) => { for (let j = 0; j < h; j++) { const w = j > h - 3 ? 1 : 2; for (let i = 0; i < w + (j < h * .6 ? 1 : 0); i++) px(x - 1 + i, Y0 + 2 - j, i === 0 ? ty.tooth : "#d3cbb0"); } px(x - 1, Y0 + 2 - h, "#ffffff"); }); }
  if (V.top === "leafp") { [[16, 6], [27, 9], [38, 12], [50, 13], [62, 12], [73, 9], [84, 6]].forEach(([cx, h], n) => { const w = 9, alt = n % 2; for (let j = 0; j < h; j++) { const half = Math.max(0, Math.round(w / 2 * Math.pow(Math.sin(Math.PI * (j + .6) / (h + .6)), .55) * (j < h * .45 ? 1 : 1))), y = Y0 + 2 - h + j; for (let i = -half; i <= half; i++) { let c = i < -half / 3 ? l : i > half / 3 ? d : m; if (alt) c = c === l ? m : c === m ? d : dd; px(cx + i, y, c); } if (half > 1) { px(cx, y, alt ? m : l); } } for (let i = -4; i <= 4; i++) px(cx + i, Y0 + 2, dd); px(cx - 1, Y0 + 3 - h, "#ffffff"); }); }
  if (V.top === "double") { const row = (list, w, shade) => list.forEach(([cx, h]) => { for (let j = 0; j < h; j++) { const half = Math.max(0, Math.round(w / 2 * Math.pow((j + 1) / h, .75))), y = Y0 + 2 - h + j; for (let i = -half; i <= half; i++) { let c = i < -half / 3 ? l : i > half / 3 ? d : m; if (j % 4 === 3 && j < h - 1) c = c === l ? m : c === m ? d : dd; for (let k = 0; k < shade; k++) c = c === l ? m : c === m ? d : dd; px(cx + i, y, c); } } for (let i = -Math.round(w / 2); i <= Math.round(w / 2); i++) px(cx + i, Y0 + 2, dd); });
    row([[22, 9], [34, 12], [46, 14], [58, 14], [70, 12], [82, 9]].map(([x, h]) => [x - (x > 50 ? 4 : 0) + (x > 50 ? 0 : 0), h]).sort((a, b) => a[0] - b[0]), 11, 1); row([[15, 4], [26, 6], [38, 7], [50, 8], [62, 7], [74, 6], [85, 4]], 8, 0);
    rect(49, Y0 - 8, 3, 3, ty.gem[1]); px(49, Y0 - 8, ty.gem[0]); px(51, Y0 - 6, ty.gem[2]); }
  if (V.top === "plates") for (const y of [40, 64, 88]) for (const [x, dir] of [[X0, -1], [X1, 1]]) for (let j = 0; j < 5; j++) for (let i = 0; i < 3 - Math.abs(j - 2); i++) px(x + dir * (i + 1), y + j, i === 0 ? m : i === 1 ? l : "#ffffff");
  // PASS 10: corner rivets, glints, and the bottom gem
  for (const [x, y] of [[X0 + 3, Y0 + 3], [X1 - 3, Y0 + 3], [X0 + 3, Y1 - 3], [X1 - 3, Y1 - 3]]) { rect(x - 1, y - 1, 3, 3, l); px(x, y, m); px(x + 1, y + 1, d); px(x - 1, y - 1, "#ffffff"); }
  for (const [x, y] of [[X0 + 3, 56], [X1 - 3, 56], [X0 + 3, 126], [X1 - 3, 126]]) { rect(x - 1, y - 1, 3, 3, m); px(x - 1, y - 1, l); px(x + 1, y + 1, dd); }
  for (let j = -2; j <= 2; j++) for (let i = -(2 - Math.abs(j)) * 2; i <= (2 - Math.abs(j)) * 2; i++) px(50 + i, Y1 - 3 + j, j < 0 ? ty.gem[0] : j === 0 ? ty.gem[1] : ty.gem[2]);
  // outline
  const o = g.map((r) => r.slice()); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (g[y][x] === null && !(x > WX0 && x < WX1 && y > WY0 && y < WY1)) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const v = g[y + dy] && g[y + dy][x + dx]; if (v && v !== K && v.length === 7) { o[y][x] = K; break; } }
  return o;
}
if (require.main === module) { const out = process.argv[2] || "assets/pixel/frames", only = process.argv[3], bxs = process.argv[4] || "current"; fs.mkdirSync(out, { recursive: true });
  for (const vn of only ? [only] : ["spine"]) for (const [tn, ty] of Object.entries(TYPES)) { const g = draw(ty, vn, bxs), buf = Buffer.alloc(W * H * 4); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = g[y][x]; if (c) { const v = rgba(c), o = (y * W + x) * 4; buf[o] = v[0]; buf[o + 1] = v[1]; buf[o + 2] = v[2]; buf[o + 3] = v[3]; } } fs.writeFileSync(`${out}/frame_${bxs === "current" ? "" : bxs + "_"}${vn === "spine" ? "" : vn + "_"}${tn}.png`, png(W, H, buf)); } console.log("ok", out); }
module.exports = { VARIANTS, draw, TYPES, W, H, WIN, PLQ, RUL };
