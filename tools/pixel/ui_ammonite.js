// Ammonite letter tile: log-spiral shell with ribs, grooves, dome shading, outline. node tools/pixel/ui_ammonite.js [outDir]
const fs = require("fs");
const F = require("./ui_fossil.js");
const { slab, STONE, write, N, K } = F;
const SH = {
  sand:  ["#fff6d8", "#f0dca4", "#d2b676", "#a98e56", "#7a6238", "#4a3a1c"],
  clay:  ["#ffe2c4", "#f0b88a", "#d08a58", "#a8623a", "#76401f", "#4a2610"],
  slate: ["#eef0f4", "#c9ced8", "#9aa1ae", "#707887", "#4a505e", "#2a2e3a"],
  moss:  ["#eef2b8", "#cfdc88", "#a2b45a", "#738838", "#4c5e22", "#2e3a12"],
};
function ammonite(st, seed, glow, o = {}) {
  const g = slab(st, seed, glow), P = SH[st], cx = 14.5, cy = 15.5;
  const GROW = o.grow || 2.3, T0 = 0, R0 = 2.5, TURNS = o.turns || 2.1, RIBS = o.ribs || 9;
  const b = Math.log(GROW) / (2 * Math.PI);
  const R = (t) => R0 * Math.exp(b * (t - T0));
  const TMAX = T0 + TURNS * 2 * Math.PI - 0.0;
  const cell = {}; // x,y -> {f,t,in}
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const dx = x - cx + .5 - .5, dy = y - cy;
    const r = Math.hypot(dx, dy); if (r < .001) continue;
    let th = Math.atan2(dy, dx); if (th < 0) th += 2 * Math.PI;
    // find smallest t = th+2πk >= T0 with R(t) >= r
    let t = th; while (t < T0) t += 2 * Math.PI;
    while (R(t) < r) t += 2 * Math.PI;
    if (t > TMAX) continue;
    const Rt = R(t), f = (r / Rt - 1 / GROW) / (1 - 1 / GROW); // 0 inner edge .. 1 outer
    if (r / Rt < 1 / GROW) continue;
    // outermost whorl: round the aperture end
    cell[x + "," + y] = { f: (r / Rt - 1 / GROW) / (1 - 1 / GROW), t, r, Rt };
  }
  const has = (x, y) => cell[x + "," + y];
  const inS = (x, y) => g[y] && g[y][x] && g[y][x] !== K;
  // shadow
  for (const k in cell) { const [x, y] = k.split(",").map(Number); if (!has(x + 1, y + 1) && !has(x + 2, y + 2) && inS(x + 1, y + 1)) g[y + 1][x + 1] = P[5]; if (!has(x + 1, y + 1) && inS(x + 1, y + 1)) g[y + 1][x + 1] = P[5]; }
  for (const k in cell) {
    const [x, y] = k.split(",").map(Number); if (!inS(x, y)) continue;
    const c = cell[k]; let f = c.f;
    // dome shading across the band: dark at inner edge (groove), light at crown, mid at outer edge
    let s = f < .1 ? 5 : f < .22 ? 3.4 : f < .45 ? 2 : f < .7 ? 1 : f < .88 ? 0.4 : 2;
    // light from top-left: brighten pixels whose outward normal faces up-left
    const nx = (x - cx) / (c.r || 1), ny = (y - cy) / (c.r || 1); const lit = -(nx + ny) * .7071; // outward normal dot light
    if (f > .4) s += lit < -.35 ? 1 : lit > .5 ? -1 : 0; else s += lit > .35 ? 0 : 0;
    // ribs
    const ph = ((c.t / (2 * Math.PI)) * RIBS) % 1; const rib = ph < .22;
    if (rib && f > .15) s = Math.min(4, s + 1.6);
    if (!rib && f > .2) s = Math.max(0, s - .0);
    g[y][x] = P[Math.max(0, Math.min(4, Math.round(s)))];
  }
  // outline (dark) around the fossil on the slab
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!has(x, y) && inS(x, y)) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (has(x + dx, y + dy)) { g[y][x] = P[4]; break; }
  // outer end of whorl: tip highlight
  return g;
}
module.exports = { ammonite };
if (require.main === module) {
  const out = process.argv[2] || "assets/ui/fossil"; fs.mkdirSync(out, { recursive: true });
  for (const st of Object.keys(STONE)) write(out, `ammonite_${st}`, ammonite(st, 3, false));
  write(out, "ammonite_hot", ammonite("sand", 3, true)); console.log("ok");
}
