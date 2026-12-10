// Stone-slab panels (same look as the fossil tiles) at any size, optionally with a dug-out dark inset.
// node tools/pixel/ui_slabpanel.js [outDir]  -> slab_header, slab_team, slab_team_hot, slab_btn (art px, written at 3x)
const fs = require("fs");
const { STONE, png, hex, rnd, K } = require("./ui_fossil.js");
const SC = 3;
function panel(w, h, st, seed, glow, inset, nineSlice = false) {
  const g = Array.from({ length: h }, () => Array(w).fill(null)), [l, m, d, dd] = STONE[st];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dl = x, dr = w - 1 - x, dt = y, db = h - 1 - y, e = Math.min(dl, dr, dt, db), cx = Math.min(dl, dr), cy = Math.min(dt, db);
    if (cx + cy < 4 || (cx < 2 && cy < 2)) continue;
    const lit = Math.min(dl, dt) <= Math.min(dr, db); let c = m;
    if (e === 0) c = K; else if (e <= 2) c = lit ? l : d; else if (e === 3) c = lit ? m : d;
    if (!nineSlice && e > 3 && rnd(x * 5 + seed, y) < .1) c = rnd(x, y + seed) > .5 ? l : d;
    if (glow && e <= 1 && e > 0) c = "#ffe27a";
    g[y][x] = c;
  }
  if (inset) { const [ix, iy, iw, ih] = inset;   // dug-out pit
    for (let y = iy - 1; y <= iy + ih; y++) for (let x = ix - 1; x <= ix + iw; x++) {
      const inside = x >= ix && x < ix + iw && y >= iy && y < iy + ih, corner = (x === ix || x === ix + iw - 1) && (y === iy || y === iy + ih - 1);
      if (inside && !corner) { const tl = x < ix + 2 || y < iy + 2; g[y][x] = tl ? "#2a1a0c" : (!nineSlice && rnd(x + seed, y) < .1) ? "#2a1a0c" : "#3a2410"; if (y === iy + ih - 1 || x === ix + iw - 1) g[y][x] = "#4a2f16"; }
      else if (!inside && x >= ix && y >= iy) g[y][x] = l;        // lit lip bottom/right
      else if (!inside) g[y][x] = dd;                              // shadow lip top/left
    } }
  return g;
}
function panel9(w, h, st, glow, inset) { return panel(w, h, st, 0, glow, inset, true); }
function write(out, name, g) { const h = g.length, w = g[0].length, W = w * SC, H = h * SC, buf = Buffer.alloc(W * H * 4); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = g[Math.floor(y / SC)][Math.floor(x / SC)]; if (c) { const v = hex(c), o = (y * W + x) * 4; buf[o] = v[0]; buf[o + 1] = v[1]; buf[o + 2] = v[2]; buf[o + 3] = 255; } } fs.writeFileSync(`${out}/${name}.png`, png(W, H, buf)); }
module.exports = { panel, panel9, write, SC };
if (require.main === module) {
  const out = process.argv[2] || "assets/ui/slab"; fs.mkdirSync(out, { recursive: true });
  write(out, "slab_header", panel(214, 28, "sand", 3, false, [6, 6, 202, 16]));
  write(out, "slab_team", panel(76, 32, "sand", 5, false, [6, 12, 64, 14]));
  write(out, "slab_team_hot", panel(76, 32, "sand", 5, true, [6, 12, 64, 14]));
  write(out, "slab_btn", panel(64, 28, "clay", 7, false));
  write(out, "slab_btn_hot", panel(64, 28, "clay", 7, true));
  console.log("ok");
}
