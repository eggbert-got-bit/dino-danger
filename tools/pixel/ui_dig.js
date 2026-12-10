// Dig-site tile for used letters: dirt mound ring, stratified pit wall, floor with the ghost of the dug-up footprint.
// node tools/pixel/ui_dig.js [outDir] -> dig.png (33x33 art px at 3x)
const fs = require("fs");
const { write, rnd, N, K } = require("./ui_fossil.js");
const { mask } = require("./ui_footprint.js");
function dig() {
  const g = Array.from({ length: N }, () => Array(N).fill(null));
  const MOUND = ["#c49a5c", "#a8743c", "#8a5a30", "#5e3a1c"], WALL = ["#4a2f16", "#5e3a1c", "#4a2410", "#3a2410"], FLOOR = "#2a1a0c", FLOOR2 = "#35200f", GHOST = "#6a4424";
  const inRR = (x, y, x0, y0, x1, y1, r) => x >= x0 && x <= x1 && y >= y0 && y <= y1 && !((x < x0 + r && y < y0 + r && (x0 + r - x) + (y0 + r - y) > r + 1) || (x > x1 - r && y < y0 + r && (x - x1 + r) + (y0 + r - y) > r + 1) || (x < x0 + r && y > y1 - r && (x0 + r - x) + (y - y1 + r) > r + 1) || (x > x1 - r && y > y1 - r && (x - x1 + r) + (y - y1 + r) > r + 1));
  const px = (x, y) => g[y] && g[y][x];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (!inRR(x, y, 1, 1, 31, 31, 5)) continue;
    // raised mound: lit top-left, shaded bottom-right
    const dl = Math.min(x - 1, y - 1), dr = Math.min(31 - x, 31 - y), lit = dl <= dr;
    g[y][x] = rnd(x, y + 3) < .12 ? MOUND[lit ? 0 : 3] : lit ? (dl < 2 ? MOUND[0] : MOUND[1]) : (dr < 2 ? MOUND[3] : MOUND[2]);
  }
  // pit
  const X0 = 5, Y0 = 5, X1 = 27, Y1 = 27;
  const ghost = mask(), gx = (x, y) => ghost.has(Math.round(3 + (x - X0) * 27 / 23) + "," + Math.round(3 + (y - Y0) * 26 / 23));
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (!inRR(x, y, X0, Y0, X1, Y1, 4)) continue;
    const wallTL = (y - Y0 < 4 && (y - Y0 < x - X0 + 4)) || x - X0 < 3;                    // far walls visible: top and left
    let c;
    if (y - Y0 < 3 || x - X0 < 2) { const band = (y * 2) % 5; c = x - X0 < 2 ? WALL[3] : [WALL[1], WALL[0], WALL[2]][(y - Y0) % 3]; if ((x * 7 + y * 3) % 9 === 0) c = "#7a5a3a"; }
    else { c = rnd(x * 3, y) < .08 ? FLOOR2 : FLOOR; if (gx(x, y)) c = GHOST; }
    if (y - Y0 >= 3 && (y >= Y1 - 1 || x >= X1 - 1)) c = "#4a2f16";
    g[y][x] = c;
  }
  // pebbles / bone fragments on the mound
  for (const [x, y, c] of [[3, 12, "#d6c08a"], [28, 9, "#b7bcc4"], [9, 29, "#cc8e5e"], [26, 28, "#ecdcae"], [4, 24, "#b09860"], [18, 3, "#d6c08a"]]) { if (px(x, y)) { g[y][x] = c; if (px(x + 1, y + 1)) g[y + 1][x + 1] = "#3a2410"; } }
  // a bone tip sticking out of the pit floor
  for (const [x, y] of [[22, 22], [23, 22], [22, 23]]) g[y][x] = "#ecdcae";
  g[23][23] = "#b09860";
  // outline
  const o = g.map((r) => r.slice());
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!g[y][x]) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { if (px(x + dx, y + dy)) { o[y][x] = K; break; } }
  return o;
}
module.exports = { dig };
if (require.main === module) { const out = process.argv[2] || "assets/ui/fossil"; fs.mkdirSync(out, { recursive: true }); write(out, "dig", dig()); console.log("ok"); }
