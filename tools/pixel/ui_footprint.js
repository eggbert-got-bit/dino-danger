// Dino footprint tile: three-toed track pressed into the slab (debossed), claws, heel pad. node tools/pixel/ui_footprint.js [outDir]
const fs = require("fs");
const { slab, STONE, write, N, K } = require("./ui_fossil.js");
const SH = { // [rim light, deep, mid, floor, shadow]
  sand: ["#fff6d8", "#4a3a1c", "#7a6238", "#a98e56", "#8a7244"], clay: ["#ffe2c4", "#4a2610", "#76401f", "#a8623a", "#8a4e2c"],
  slate: ["#eef0f4", "#2a2e3a", "#4a505e", "#707887", "#5c6270"], moss: ["#eef2b8", "#2e3a12", "#4c5e22", "#738838", "#5e7030"] };
let CR = new Set();
const HALF = {"3":"................#","4":"...............##","5":"..#............##","6":"..##..........###","7":"...##............","8":"...###........###","9":".............####","10":".....###....#####","11":"....#####...#####","12":"....######..#####","13":"....#######.#####","14":"....#############","15":"....#############","16":".....############","17":".....############","18":"......###########","19":"......###########","20":".......##########","21":".......##########","22":"........#########","23":"........#########","24":".........########","25":".........########","26":"..........#######","27":"...........######","28":"............#####"}; // left half (cols 0..16) per row, mirrored to the right
function mask() {
  const m = new Set(); CR = new Set();
  for (const y in HALF) { const r = HALF[y].padEnd(17, "."); for (let x = 0; x < 17; x++) if (r[x] === "#") { m.add(x + "," + y); m.add((32 - x) + "," + y); } }
  for (const [x, y] of [[19, 12], [18, 13], [13, 12], [14, 13], [7, 14], [8, 15], [25, 14], [24, 15], [11, 24], [12, 25], [21, 24], [20, 25]]) CR.add(x + "," + y);
  return m;
}
function footprint(st, seed, glow) {
  const g = slab(st, seed, glow), P = SH[st], M = mask(), has = (x, y) => M.has(x + "," + y), inS = (x, y) => g[y] && g[y][x] && g[y][x] !== K;
  const hash = (x, y) => { const v = Math.sin(x * 12.9898 + y * 78.233 + seed) * 43758.5453; return v - Math.floor(v); };
  const dist = (x, y, dx, dy) => { for (let i = 1; i <= 3; i++) if (!has(x + dx * i, y + dy * i)) return i; return 9; };
  // slab cracks (drawn first so the print sits over them)
  const crack = (x, y, dx, n) => { for (let i = 0; i < n; i++) { if (inS(x, y) && !has(x, y)) { g[y][x] = P[1]; if (inS(x + 1, y + 1) && !has(x + 1, y + 1)) g[y + 1][x + 1] = P[0]; } y += 1; x += (i % 2 ? dx : 0); } };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (!has(x, y) || !inS(x, y)) continue;
    const tl = Math.min(dist(x, y, -1, -1), dist(x, y, -1, 0), dist(x, y, 0, -1)), br = Math.min(dist(x, y, 1, 1), dist(x, y, 1, 0), dist(x, y, 0, 1));
    const chk = (x + y) % 2 === 0;
    let c = P[2];
    if (tl === 1) c = P[1]; else if (tl === 2) c = P[2];
    else if (br === 1) c = P[3]; else if (br === 2) c = P[3];

    if (CR.has(x + "," + y)) c = P[1];
    g[y][x] = c;
  }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!has(x, y) && inS(x, y) && (has(x - 1, y - 1) || has(x - 1, y) || has(x, y - 1))) g[y][x] = P[0];      // lit rim bottom-right
  return g;
}
const LETTER_DY = 4.5, LETTER_DX = 0.4; // art px offset of the letter from tile centre: centred on the palm (heel), glyph ink nudged right
module.exports = { footprint, mask, LETTER_DY, LETTER_DX };
if (require.main === module) { const out = process.argv[2] || "assets/ui/fossil"; fs.mkdirSync(out, { recursive: true }); for (const st of Object.keys(STONE)) write(out, `footprint_${st}`, footprint(st, 5, false)); write(out, "footprint_hot", footprint("sand", 5, true)); console.log("ok"); }
