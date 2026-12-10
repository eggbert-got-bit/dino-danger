// Dino footprint tile: three-toed track pressed into the slab (debossed), claws, heel pad. node tools/pixel/ui_footprint.js [outDir]
const fs = require("fs");
const { slab, STONE, write, N, K } = require("./ui_fossil.js");
const SH = { // [rim light, deep, mid, floor, shadow]
  sand: ["#fff6d8", "#4a3a1c", "#7a6238", "#a98e56", "#8a7244"], clay: ["#ffe2c4", "#4a2610", "#76401f", "#a8623a", "#8a4e2c"],
  slate: ["#eef0f4", "#2a2e3a", "#4a505e", "#707887", "#5c6270"], moss: ["#eef2b8", "#2e3a12", "#4c5e22", "#738838", "#5e7030"] };
let CR = new Set();
function mask() {
  const m = new Set(); CR = new Set(); const add = (S, x, y) => S.add(Math.round(x) + "," + Math.round(y));
  const blob = (S, cx, cy, rx, ry) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) add(S, x, y); };
  const toe = (x0, y0, ang, len, w) => { const dx = Math.sin(ang), dy = -Math.cos(ang), n = 60; for (let i = 0; i <= n; i++) { const t = i / n, r = t < .72 ? w : Math.max(.55, w * (1 - (t - .72) / .28)); blob(m, x0 + dx * len * t, y0 + dy * len * t, r, r); }
    for (const c of [.28, .5]) { const px = x0 + dx * len * c, py = y0 + dy * len * c; for (let k = -w + .6; k <= w - .6; k += .5) add(CR, px - dy * k, py + dx * k); } };
  blob(m, 16, 24.5, 5.6, 4.2);                        // heel pad
  toe(16, 21, 0, 17, 3.1);                            // middle toe
  toe(13, 22, -0.62, 15.5, 2.9);                      // left toe
  toe(19, 22, 0.62, 15.5, 2.9);                       // right toe
  return m;
}
function footprint(st, seed, glow) {
  const g = slab(st, seed, glow), P = SH[st], M = mask(), has = (x, y) => M.has(x + "," + y), inS = (x, y) => g[y] && g[y][x] && g[y][x] !== K;
  const ox = 0, oy = 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (!has(x, y) || !inS(x, y)) continue;
    const up = !has(x - 1, y - 1) || !has(x, y - 1) || !has(x - 1, y);   // top-left lip: deep shadow inside the pit
    const up2 = !has(x - 2, y - 2) || !has(x, y - 2) || !has(x - 2, y);
    g[y][x] = CR.has(x+","+y) ? P[1] : up ? P[1] : up2 ? P[2] : (x * 3 + y * 5) % 11 === 0 ? P[4] : P[3];
  }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!has(x, y) && inS(x, y) && (has(x - 1, y - 1) || has(x - 1, y) || has(x, y - 1))) g[y][x] = P[0]; // lit rim bottom-right
    return g;
}
module.exports = { footprint };
if (require.main === module) { const out = process.argv[2] || "assets/ui/fossil"; fs.mkdirSync(out, { recursive: true }); for (const st of Object.keys(STONE)) write(out, `footprint_${st}`, footprint(st, 5, false)); write(out, "footprint_hot", footprint("sand", 5, true)); console.log("ok"); }
