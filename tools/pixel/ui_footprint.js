// Dino footprint tile: three-toed track pressed into the slab (debossed), claws, heel pad. node tools/pixel/ui_footprint.js [outDir]
const fs = require("fs");
const { slab, STONE, write, N, K } = require("./ui_fossil.js");
const SH = { // [rim light, deep, mid, floor, shadow]
  sand: ["#fff6d8", "#4a3a1c", "#7a6238", "#a98e56", "#8a7244"], clay: ["#ffe2c4", "#4a2610", "#76401f", "#a8623a", "#8a4e2c"],
  slate: ["#eef0f4", "#2a2e3a", "#4a505e", "#707887", "#5c6270"], moss: ["#eef2b8", "#2e3a12", "#4c5e22", "#738838", "#5e7030"] };
let CR = new Set();
function mask() {
  const m = new Set(); CR = new Set(); const add = (S, x, y) => S.add(Math.round(x) + "," + Math.round(y));
  const blob = (cx, cy, rx, ry) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) add(m, x, y); };
  const cap = (x0, y0, x1, y1, r) => { for (let i = 0; i <= 50; i++) { const t = i / 50; blob(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, r); } };
  const tri = (ax, ay, bx, by, cx, cy) => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const d1 = (x - bx) * (ay - by) - (ax - bx) * (y - by), d2 = (x - cx) * (by - cy) - (bx - cx) * (y - cy), d3 = (x - ax) * (cy - ay) - (cx - ax) * (y - ay); if (!((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0))) add(m, x, y); } };
  blob(16, 22.5, 8.2, 6.6);                 // heel/body
  cap(16, 19, 16, 11.5, 4.1);           // middle toe
  cap(10.5, 20, 7, 13.5, 3.2);          // left toe
  cap(21.5, 20, 25, 13.5, 3.2);         // right toe
  tri(13, 6.6, 19, 6.6, 16, 2.4);   // middle claw
  tri(2.8, 11, 6.2, 9.6, 2.2, 5.2);     // left claw
  tri(29.2, 11, 25.8, 9.6, 29.8, 5.2);  // right claw
  for (const [x0, y0, x1, y1] of [[19, 14, 21, 13], [14, 17, 12, 18], [7, 19, 9, 20], [24, 19, 26, 20], [10, 26, 12, 27], [22, 26, 20, 27]]) for (let i = 0; i <= 4; i++) add(CR, x0 + (x1 - x0) * i / 4, y0 + (y1 - y0) * i / 4);
  return m;
}
function footprint(st, seed, glow) {
  const g = slab(st, seed, glow), P = SH[st], M = mask(), has = (x, y) => M.has(x + "," + y), inS = (x, y) => g[y] && g[y][x] && g[y][x] !== K;
  const hash = (x, y) => { const v = Math.sin(x * 12.9898 + y * 78.233 + seed) * 43758.5453; return v - Math.floor(v); };
  const dist = (x, y, dx, dy) => { for (let i = 1; i <= 3; i++) if (!has(x + dx * i, y + dy * i)) return i; return 9; };
  // slab cracks (drawn first so the print sits over them)
  const crack = (x, y, dx, n) => { for (let i = 0; i < n; i++) { if (inS(x, y) && !has(x, y)) { g[y][x] = P[1]; if (inS(x + 1, y + 1) && !has(x + 1, y + 1)) g[y + 1][x + 1] = P[0]; } y += 1; x += (i % 2 ? dx : 0); } };
  crack(27, 4, -1, 5);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (!has(x, y) || !inS(x, y)) continue;
    const tl = Math.min(dist(x, y, -1, -1), dist(x, y, -1, 0), dist(x, y, 0, -1)), br = Math.min(dist(x, y, 1, 1), dist(x, y, 1, 0), dist(x, y, 0, 1));
    const chk = (x + y) % 2 === 0;
    let c = P[2];
    if (tl === 1) c = P[1]; else if (tl === 2) c = chk ? P[1] : P[2];
    else if (br === 1) c = P[3]; else if (br === 2) c = chk ? P[3] : P[2];
    else { const h = hash(x, y); if (h < .04) c = P[1]; else if (h > .97) c = P[3]; }
    if (CR.has(x + "," + y)) c = P[1];
    g[y][x] = c;
  }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!has(x, y) && inS(x, y) && (has(x - 1, y - 1) || has(x - 1, y) || has(x, y - 1))) g[y][x] = P[0];      // lit rim bottom-right
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!has(x, y) && inS(x, y) && g[y][x] !== P[0] && (has(x - 2, y - 2) || has(x - 2, y) || has(x, y - 2)) && hash(x, y) > .93) g[y][x] = P[0]; // crumbs thrown out
  // pebbles / dirt crumbs near the print
  for (const [x, y] of [[6, 7], [29, 15]]) if (inS(x, y) && !has(x, y) && g[y][x] !== P[0]) { g[y][x] = P[0]; if (inS(x + 1, y + 1) && !has(x + 1, y + 1)) g[y + 1][x + 1] = P[1]; }
  return g;
}
const LETTER_DY = 4.5, LETTER_DX = 0.4; // art px offset of the letter from tile centre: centred on the palm (heel), glyph ink nudged right
module.exports = { footprint, LETTER_DY, LETTER_DX };
if (require.main === module) { const out = process.argv[2] || "assets/ui/fossil"; fs.mkdirSync(out, { recursive: true }); for (const st of Object.keys(STONE)) write(out, `footprint_${st}`, footprint(st, 5, false)); write(out, "footprint_hot", footprint("sand", 5, true)); console.log("ok"); }
