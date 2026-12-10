// Pickaxe version of the dig-open transition: pickaxe winds up, strikes twice (cracks, then big cracks), pries the tile apart and leaves.
// node tools/pixel/ui_dig_pick.js [outDir] -> dig_pick_sheet.png (+ dig_pick_preview.gif). Frames are (33+2*PAD) square.
const fs = require("fs");
const { dig } = require("./ui_dig.js");
const { frame: idle } = require("./ui_dig_anim.js");
const { footprint } = require("./ui_footprint.js");
const { png, hex, rnd, N, K } = require("./ui_fossil.js");
const PAD = 16, M = N + PAD * 2;
const tile = footprint("sand", 5, false), under = dig();
const seeds = [[16, 16], [8, 8], [25, 8], [7, 24], [25, 25], [16, 5], [16, 28], [5, 16], [28, 16]];
const cell = (x, y) => { let b = 0, bd = 1e9; seeds.forEach(([sx, sy], i) => { const d = Math.hypot(x - sx, y - sy); if (d < bd) { bd = d; b = i; } }); return b; };
const vel = seeds.map(([sx, sy], i) => { const a = Math.atan2(sy - 16, sx - 16), r = rnd(i, 3), dist = Math.hypot(sx - 16, sy - 16); return [Math.cos(a) * (.5 + dist * .06) + (r - .5) * .6, Math.sin(a) * (.3 + dist * .04) - 1.1 - r * .8]; });
const isCrack = (x, y) => { const c = cell(x, y); return [[1, 0], [0, 1], [1, 1], [-1, 1]].some(([dx, dy]) => cell(x + dx, y + dy) !== c); };
// ---- timeline: [frame] -> pickaxe [angleDeg, offset] ; null = not on screen
const HOLD = 2, HIT1 = 7, HIT2 = 13, BURST = 15, BURSTLEN = 10, SETTLE = 12, FRAMES = BURST + BURSTLEN + SETTLE;
const PA = { 2: [300, 8], 3: [288, 3], 4: [282, 0], 5: [255, 0], 6: [236, 0], 7: [225, 0], 8: [236, 0], 9: [256, 0], 10: [274, 0], 11: [252, 0], 12: [230, 0], 13: [225, 0], 14: [225, 0],
  15: [232, 1], 16: [252, 5], 17: [278, 11], 18: [300, 20] };
const SHAKE = { 7: [1, 1], 8: [-1, 0], 13: [2, 2], 14: [-2, 0] };
// ---- pickaxe design 3 "Heavy Prospecting": mahogany handle with red cord wrap, chunky polished steel head, spikes curving down, steel collar
const D = { wood: ["#9e5536", "#6e341d", "#421d0e"], grip: ["#b34a2d", "#7d2e19", "#4a190c"], steel: ["#ffffff", "#c8d4e3", "#79879c", "#424b5c"], collar: ["#dce4f0", "#8996ab", "#4e586b"], headLen: 10, curve: .044, baseThick: 4.8, handleLen: 29, uHead: 29 * .34 };
const HEAD_SHIFT = 20 - D.uHead;   // design is centred on its head; the animation keeps the head ~20 along the handle from the pivot
function pickPx(u, v, uLit, vLit) {   // u along handle towards head (design space), v across
  const uGrip = -D.handleLen * .52, uHead = D.uHead, uTop = uHead + 2.6; let c = null;
  if (u >= uGrip && u <= uTop) {
    const t = (u - uGrip) / (uTop - uGrip); let hw = 1.45 + t * .45; if (u < uGrip + 2.2) hw += .25;
    if (Math.abs(v) <= hw) {
      const lit = v * (vLit >= 0 ? 1 : -1); let pal = D.wood;
      if (u < uGrip + 9) pal = Math.floor((u - uGrip + v * .5) / 1.8) % 2 === 0 ? D.grip : D.wood;
      c = lit > .35 ? pal[0] : lit < -.35 ? pal[2] : pal[1];
    }
  }
  if (Math.abs(v) <= D.headLen) {
    const frac = Math.abs(v) / D.headLen, uc = uHead - D.curve * v * v, th = D.baseThick * (1 - frac * .78) + .55;
    if (Math.abs(u - uc) <= th / 2) { const lit = (u - uc) / (th / 2) * (uLit >= 0 ? 1 : -1); c = lit > .38 ? D.steel[0] : lit < 0 ? (lit < -.38 ? D.steel[3] : D.steel[2]) : D.steel[1]; }
  }
  if (u >= uHead - 3.2 && u <= uHead + 2.2 && Math.abs(v) <= 2.9) { const l = v * (vLit >= 0 ? 1 : -1) * .5 + (u - uHead) * (uLit >= 0 ? 1 : -1) * .3; c = l > .4 ? D.collar[0] : l < -.4 ? D.collar[2] : D.collar[1]; }
  if (u > uHead + 2.1 && u <= uHead + 3 && Math.abs(v) <= 1.3) c = D.wood[1];
  return c;
}
function drawPick(g, ang, off) {
  const LX = -.7071, uLit = Math.cos(ang * Math.PI / 180) * LX + Math.sin(ang * Math.PI / 180) * LX, vLit = -Math.sin(ang * Math.PI / 180) * LX + Math.cos(ang * Math.PI / 180) * LX;   // light from top-left
  const a = ang * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a), vx = -uy, vy = ux;       // u along handle (towards head), v across
  const tip = [HEAD_SHIFT + D.uHead - D.curve * D.headLen * D.headLen, -D.headLen], tx = 16 - (tip[0] * ux + tip[1] * vx), ty = 16 - (tip[0] * uy + tip[1] * vy);   // pivot such that a head tip touches the tile centre at 225deg
  const base = 225 * Math.PI / 180, bux = Math.cos(base), buy = Math.sin(base), bvx = -buy, bvy = bux;
  const px = 16 - (tip[0] * bux + tip[1] * bvx) + off * .7, py = 16 - (tip[0] * buy + tip[1] * bvy) + off * .7;
  const L = []; for (let y = 0; y < M; y++) L.push(Array(M).fill(null));
  for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) {
    const dx = x - PAD - px, dy = y - PAD - py, u = dx * ux + dy * uy, v = dx * vx + dy * vy; let c = null;
    c = pickPx(u - HEAD_SHIFT, v, uLit, vLit);
    if (c) L[y][x] = c;
  }
  for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) if (!L[y][x]) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (L[y + dy] && L[y + dy][x + dx] && L[y + dy][x + dx] !== K) { L[y][x] = K; break; }
  for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) if (L[y][x]) g[y][x] = L[y][x];
}
function frame(f) {
  const g = Array.from({ length: M }, () => Array(M).fill(null)), put = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < M && y < M) g[y][x] = c; };
  if (f >= BURST + BURSTLEN) { const gi = idle(f - BURST - BURSTLEN); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (gi[y][x]) g[y + PAD][x + PAD] = gi[y][x]; return g; }
  const bt = f - BURST, sh = SHAKE[f] || [0, 0];
  if (bt >= 0) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (under[y][x]) g[y + PAD][x + PAD] = under[y][x];
  const crackR = f >= HIT2 ? 24 : f >= HIT1 ? 9 : 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const c = tile[y][x]; if (!c) continue; const i = cell(x, y); let ox = 0, oy = 0, col = c;
    if (bt <= 0) { ox = sh[0]; oy = sh[1]; if (crackR && isCrack(x, y) && Math.hypot(x - 16, y - 16) < crackR) col = (x + y) % 3 === 0 ? "#fff3d0" : "#2a1a0c"; }
    else { const [vx, vy] = vel[i]; ox = vx * bt * 2.4; oy = vy * bt * 1.3 + .5 * .9 * bt * bt; if (bt > 7) continue; }
    put(x + PAD + ox, y + PAD + oy, col);
  }
  if (bt >= 0 && bt < 9) for (let k = 0; k < 14; k++) { const a = rnd(k, 9) * 6.283, sp = 1 + rnd(k, 5) * 2.4, p = bt / 9; if (rnd(k, bt) < 1 - p * .7) put(16 + Math.cos(a) * sp * bt * .9 + PAD, 18 + Math.sin(a) * sp * bt * .7 - bt * .4 + PAD, p < .4 ? "#d6c08a" : p < .7 ? "#b09860" : "#8a5a30"); }
  if (PA[f]) drawPick(g, PA[f][0], PA[f][1]);
  // impact sparks
  for (const h of [HIT1, HIT2]) { const s = f - h; if (s >= 0 && s < 3) for (let k = 0; k < 8; k++) { const a = k * .785 + h, r = 2 + s * 3 + (k % 2); put(16 + PAD + Math.cos(a) * r, 16 + PAD + Math.sin(a) * r, s === 0 ? "#ffffff" : s === 1 ? "#ffe27a" : "#d6c08a"); } if (s === 0) put(16 + PAD, 16 + PAD, "#ffffff"); }
  return g;
}
function sheet(out) { const W = M * FRAMES, buf = Buffer.alloc(W * M * 4); for (let f = 0; f < FRAMES; f++) { const g = frame(f); for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) if (g[y][x]) { const v = hex(g[y][x]), o = (y * W + f * M + x) * 4; buf[o] = v[0]; buf[o + 1] = v[1]; buf[o + 2] = v[2]; buf[o + 3] = 255; } } fs.writeFileSync(out, png(W, M, buf)); }
function gif(out, S = 6) {
  const BG = [16, 38, 26], pal = [BG], idx = new Map([[BG.join(), 0]]), col = (c) => { const k = c.join(); if (!idx.has(k)) { idx.set(k, pal.length); pal.push(c); } return idx.get(k); };
  const SW = M * S, frames = [];
  for (let f = 0; f < FRAMES; f++) { const px = new Uint8Array(SW * SW), g = frame(f); for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) if (g[y][x]) { const c = col(hex(g[y][x])); for (let dy = 0; dy < S; dy++) for (let dx = 0; dx < S; dx++) px[(y * S + dy) * SW + x * S + dx] = c; } frames.push(px); }
  const lzw = (data) => { const clear = 256, eoi = 257; let cur = 0, n = 0; const o = []; const put = (code, size) => { cur |= code << n; n += size; while (n >= 8) { o.push(cur & 255); cur >>= 8; n -= 8; } }; let size = 9, next = 258, dict = new Map(); put(clear, size); let w = data[0]; for (let i = 1; i < data.length; i++) { const c = data[i], key = w * 256 + c; if (dict.has(key)) w = dict.get(key); else { put(w, size); dict.set(key, next++); if (next > (1 << size) && size < 12) size++; if (next >= 4095) { put(clear, size); dict = new Map(); size = 9; next = 258; } w = c; } } put(w, size); put(eoi, size); if (n > 0) o.push(cur & 255); return Buffer.from(o); };
  const sub = (b) => { const o = []; for (let i = 0; i < b.length; i += 255) { const c = b.subarray(i, i + 255); o.push(Buffer.from([c.length]), c); } o.push(Buffer.from([0])); return Buffer.concat(o); };
  const hdr = Buffer.alloc(13); hdr.write("GIF89a"); hdr.writeUInt16LE(SW, 6); hdr.writeUInt16LE(SW, 8); hdr[10] = 0xF7;
  const gct = Buffer.alloc(768); pal.forEach((c, i) => { gct[i * 3] = c[0]; gct[i * 3 + 1] = c[1]; gct[i * 3 + 2] = c[2]; });
  const parts = [hdr, gct, Buffer.from([0x21, 0xFF, 0x0B, ...Buffer.from("NETSCAPE2.0"), 3, 1, 0, 0, 0])];
  frames.forEach((px, i) => { parts.push(Buffer.from([0x21, 0xF9, 4, 0, i < HOLD ? 7 : i === HIT1 || i === HIT2 ? 6 : 4, 0, 0, 0])); const id = Buffer.alloc(10); id[0] = 0x2C; id.writeUInt16LE(SW, 5); id.writeUInt16LE(SW, 7); parts.push(id, Buffer.from([8]), sub(lzw(px))); });
  parts.push(Buffer.from([0x3B])); fs.writeFileSync(out, Buffer.concat(parts));
}
module.exports = { frame, FRAMES, M, PAD };
if (require.main === module) { const out = process.argv[2] || "assets/ui/fossil"; fs.mkdirSync(out, { recursive: true }); sheet(out + "/dig_pick_sheet.png"); gif(out + "/dig_pick_preview.gif"); console.log("ok", FRAMES, "frames", M + "px"); }
