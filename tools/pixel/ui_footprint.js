// Dino footprint tile: three-toed track pressed into the slab (debossed), claws, heel pad. node tools/pixel/ui_footprint.js [outDir]
const fs = require("fs");
const { slab, STONE, write, N, K } = require("./ui_fossil.js");
const SH = { // [rim light, deep, mid, floor, shadow]
  sand: ["#fff6d8", "#4a3a1c", "#7a6238", "#a98e56", "#8a7244"], clay: ["#ffe2c4", "#4a2610", "#76401f", "#a8623a", "#8a4e2c"],
  slate: ["#eef0f4", "#2a2e3a", "#4a505e", "#707887", "#5c6270"], moss: ["#eef2b8", "#2e3a12", "#4c5e22", "#738838", "#5e7030"] };
function mask() {
  const m = new Set(), add = (x, y) => m.add(Math.round(x) + "," + Math.round(y));
  const blob = (cx, cy, rx, ry) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) add(x, y); };
  const toe = (x0, y0, x1, y1, r0, r1) => { const n = 40; for (let i = 0; i <= n; i++) { const t = i / n, r = r0 + (r1 - r0) * t; blob(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, r); } };
  blob(16, 23, 6.2, 4.6);                     // heel pad
  toe(16, 19, 16, 3.5, 3.6, .7);            // middle toe + claw
  toe(11.5, 21, 3.5, 11, 3.4, .7);            // left toe
  toe(20.5, 21, 28.5, 11, 3.4, .7);           // right toe
  return m;
}
function footprint(st, seed, glow) {
  const g = slab(st, seed, glow), P = SH[st], M = mask(), has = (x, y) => M.has(x + "," + y), inS = (x, y) => g[y] && g[y][x] && g[y][x] !== K;
  const ox = 0, oy = 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (!has(x, y) || !inS(x, y)) continue;
    const up = !has(x - 1, y - 1) || !has(x, y - 1) || !has(x - 1, y);   // top-left lip: deep shadow inside the pit
    const up2 = !has(x - 2, y - 2) || !has(x, y - 2) || !has(x - 2, y);
    g[y][x] = up ? P[1] : up2 ? P[2] : (x + y) % 7 === 0 ? P[4] : P[3];
  }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!has(x, y) && inS(x, y) && (has(x - 1, y - 1) || has(x - 1, y) || has(x, y - 1))) g[y][x] = P[0]; // lit rim bottom-right
  // pad toe-line creases
  for (const [x, y] of [[11, 17], [12, 17], [21, 17], [20, 17], [13, 24], [19, 24], [16, 26]]) if (has(x, y)) g[y][x] = P[2];
  return g;
}
module.exports = { footprint };
if (require.main === module) { const out = process.argv[2] || "assets/ui/fossil"; fs.mkdirSync(out, { recursive: true }); for (const st of Object.keys(STONE)) write(out, `footprint_${st}`, footprint(st, 5, false)); write(out, "footprint_hot", footprint("sand", 5, true)); console.log("ok"); }
