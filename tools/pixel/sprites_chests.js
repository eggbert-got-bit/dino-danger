// +6..+10 special point cards: a treasure chest that gets grander each step. 70x64, 32 frames, seamless loop.
// 6 plain wood, 7 iron-bound, 8 gold trim + glow, 9 crimson jewelled on a stone step, 10 solid gold with a crown on a two-step dais.
// Every loop: the chest shakes, the lid swings open, treasure pops out, it glows, then the lid closes.
const { helpers: { mk, disc, sparkle, rnd, backdrop, COMMON }, W, H, N } = require('./sprites_eggs.js');
const TAU = Math.PI * 2;
const DIM = { 6: { w: 22, h: 12, lid: 5 }, 7: { w: 26, h: 13, lid: 6 }, 8: { w: 30, h: 14, lid: 6 }, 9: { w: 34, h: 14, lid: 7 }, 10: { w: 38, h: 15, lid: 8 } };
const OPEN = [0, 0, 0, 0, 0, .4, .85, 1.14, 1.06, 1];
const openAmt = (f) => { if (f < 9) { const i = Math.floor(f), fr = f - i; return OPEN[i] * (1 - fr) + OPEN[i + 1] * fr; } if (f < 22) return 1; if (f < 27) return Math.max(0, 1 - Math.pow((f - 22) / 5, 2)); if (f < 28) return .07 * (f - 27); if (f < 29) return .07 * (29 - f); return 0; };
function chest(o, f, n, post) {
  const { w, h, lid } = DIM[n], ped = n === 9 ? 3 : n === 10 ? 6 : 0, base = 51 - ped, x0 = 35 - (w >> 1), x1 = x0 + w - 1, yb = base - h + 1;
  const op = n === 10 ? 1 : openAmt(f), ox = n !== 10 && f < 5 ? (Math.floor(f * 2) % 2 ? 1 : -1) : 0;
  const px = (x, y, c) => o.px(x + ox, y, c), rect = (a, b, c, d, e) => { for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) px(x, y, e); };
  // dais
  if (n === 9) { for (let y = base + 1; y <= 51; y++) for (let x = x0 - 4; x <= x1 + 4; x++) o.px(x, y, y === base + 1 ? 'st0' : y === 51 ? 'st2' : 'st1'); }
  if (n === 10) { for (let y = 46; y <= 51; y++) { const lo = y >= 49, a = lo ? x0 - 9 : x0 - 4, b = lo ? x1 + 9 : x1 + 4; for (let x = a; x <= b; x++) o.px(x, y, y === 46 || y === 49 ? 'g1' : y === 51 ? 'st2' : (x + y) % 9 === 0 ? 'st2' : 'st1'); } for (let x = x0 - 3; x <= x1 + 3; x++) o.px(x, 47, 'cr'); }
  // lid: closed it lies over the body, open it stands up behind it showing its lining
  const lh = Math.round(lid + op * 7), ltop = yb - lh, ia = op > 0 ? 2 : 0;
  if (op > 0) rect(x0 + 1, yb - 1, x1 - 1, yb, 'in');
  for (let y = ltop; y < yb; y++) for (let x = x0 + ia; x <= x1 - ia; x++) {
    if (op === 0 && y === ltop && (x === x0 || x === x1)) continue;
    const top = y === ltop, edge = x === x0 + ia || x === x1 - ia; let c;
    if (op > .35) c = top || edge ? 'w1' : (n >= 8 && y === ltop + 2 ? 'g1' : 'in2');
    else c = top || y === ltop + 1 ? 'w0' : y >= yb - 1 ? 'w3' : 'w1';
    px(x, y, c);
  }
  if (op === 0 && n === 10) { const ly = ltop + 3; for (let x = x0 + 1; x < x1; x++) { px(x, ly, 'gd'); px(x, ly + 1, 'w0'); } for (let x = x0 + 1; x < x1; x++) px(x, yb - 1, 'gd'); }
  if (op === 0) { if (n === 7) for (const bx of [x0 + 3, x1 - 4]) for (let y = ltop + 1; y < yb; y++) { px(bx, y, 'i1'); px(bx + 1, y, 'i2'); } if (n >= 8) { for (let x = x0; x <= x1; x++) px(x, yb - 1, 'g1'); for (const bx of [x0 + 3, x1 - 4]) for (let y = ltop + 1; y < yb; y++) { px(bx, y, 'g1'); px(bx + 1, y, 'g2'); } } }
  // treasure
  if (op > .4) {
    const ph = [0, 1, 2, 4, 5, 5][n - 5], rw = (w - 4) / 2;
    for (let x = x0 + 2; x <= x1 - 2; x++) { const hh = Math.round(ph * Math.sqrt(Math.max(0, 1 - ((x - 35) / rw) ** 2))); for (let y = yb - hh; y <= yb; y++) { const g = n >= 9 && (x * 7 + y * 3) % 11 === 0 ? ['jr', 'jb', 'jg'][(x + y) % 3] : (x * 3 + y * 5) % 4 < 1 ? 'g0' : (x + y) % 3 === 0 ? 'g2' : 'g1'; px(x, y, n === 6 ? 'g2' : g); } }
    const K = [3, 4, 5, 6, 0][n - 6];
    for (let q = 0; q < 2 * K; q++) { const k = q % K, rep2 = q >= K; if (rep2 && k >= Math.ceil(K / 2)) continue; const tt = f - (rep2 ? 15 + k * 2 : 8 + k * 2); if (tt < 0 || tt >= 10) continue; const x = 35 + (k - (K - 1) / 2) * 4 + Math.sin(k * 2.1 + rep2) * 2, y = yb - 3 - Math.round((rep2 ? 8 : 12) * Math.sin(Math.PI * tt / 10)); if (n >= 9 && k % 2) { px(x, y, ['jr', 'jb', 'jg'][k % 3]); px(x + 1, y, ['jr', 'jb', 'jg'][k % 3]); px(x, y + 1, 'K'); px(x + 1, y + 1, 'K'); } else { px(x, y, 'g0'); px(x + 1, y, 'g1'); px(x, y + 1, 'g1'); px(x + 1, y + 1, 'g2'); } }
  }
  // body
  for (let y = yb; y <= base; y++) for (let x = x0; x <= x1; x++) { let c = 'w1'; if (y === yb) c = 'w0'; else if (y === base) c = 'w3'; else if ((y - yb) % 4 === 3) c = 'w2'; if (x === x0) c = 'w0'; else if (x === x1) c = 'w3'; px(x, y, c); }
  if (n === 10) { for (let y = yb + 3; y < base - 1; y += 4) for (let x = x0 + 1; x < x1; x++) { px(x, y, 'gd'); px(x, y + 1, 'w0'); } for (let x = x0; x <= x1; x++) px(x, base, 'gd'); for (let y = yb; y <= base; y++) { px(x0, y, 'gd'); px(x1, y, 'gd'); } }
  const bandC = n === 7 ? ['i1', 'i2', 'i0'] : n === 10 ? ['g2', 'g3', 'g0'] : n >= 8 ? ['g1', 'g2', 'g0'] : null;
  if (bandC) for (const bx of [x0 + 3, x1 - 4]) { for (let y = yb; y <= base; y++) { px(bx, y, bandC[0]); px(bx + 1, y, bandC[1]); } px(bx, yb + 1, bandC[2]); px(bx, base - 1, bandC[2]); }
  if (n >= 8) { for (let x = x0; x <= x1; x++) px(x, yb, 'g1'); px(x0, base, 'g2'); px(x1, base, 'g2'); }
  if (n === 9) { for (let y = yb; y <= base; y++) { px(x0, y, 'g1'); px(x1, y, 'g2'); } }
  if (n === 10) { for (const bx of [x0 + 3, x1 - 4]) for (let y = yb; y <= base; y++) { px(bx - 1, y, 'gd'); px(bx + 2, y, 'gd'); } for (const [cx2, cy2] of [[x0 + 1, yb + 1], [x1 - 1, yb + 1], [x0 + 1, base - 2], [x1 - 1, base - 2]]) { px(cx2, cy2, 'W'); px(cx2, cy2 + 1, 'gd'); } }
  if (n === 10) { for (let x = x0 + 8; x <= x1 - 8; x += 6) { if (Math.abs(x - 35) < 3) continue; px(x, yb + 4, ['jr', 'jb', 'jg'][((x - x0) / 6 | 0) % 3]); px(x + 1, yb + 4, ['jr', 'jb', 'jg'][((x - x0) / 6 | 0) % 3]); px(x, yb + 3, 'W'); } for (let x = x0 + 1; x < x1; x++) px(x, base - 2, 'g2'); }
  const lw = n === 10 ? 4 : 2; rect(35 - lw, yb + 1, 35 + lw, yb + 4, n === 6 ? 'i1' : 'g1'); rect(35 - lw, yb + 1, 35 + lw, yb + 1, n === 6 ? 'i0' : 'g0'); px(35, yb + 2, 'K'); px(35, yb + 3, 'K'); if (n >= 9) px(35, yb + 1, 'jr');
  // +10: a gold coin fountain. Coins burst out of the open chest, tumble through the air and spill onto the dais, then vanish as the lid closes.
  if (n === 10) post.push(() => {
    // a round spinning coin: face, three-quarter, edge-on, back... (rim 'd', body 'g', highlight 'h'), outlined all round
    const rev = (r) => r.map((t) => [...t].reverse().join(''));
    const FA = ['.hg.', 'gggd', 'gggd', '.dd.'], MI = ['hg', 'gd', 'gd', 'dd'], ED = ['g', 'g', 'd', 'd'], BK = ['.gg.', 'gggd', 'gddd', '.dd.'];
    const SPIN = [FA, MI, ED, rev(MI), BK, rev(MI), ED, MI], CC = { h: 'g0', g: 'g1', d: 'g2' };
    const coin = (cx, cy, st) => { const m = SPIN[st], w = m[0].length, x = cx - (w >> 1), y = cy - 2, on = (i, j) => j >= 0 && j < 4 && i >= 0 && i < w && m[j][i] !== '.';
      for (let j = -1; j <= 4; j++) for (let i = -1; i <= w; i++) if (!on(i, j) && (on(i - 1, j - 1) || on(i, j - 1) || on(i + 1, j - 1) || on(i - 1, j) || on(i + 1, j) || on(i - 1, j + 1) || on(i, j + 1) || on(i + 1, j + 1))) o.px(x + i, y + j, 'K');
      for (let j = 0; j < 4; j++) for (let i = 0; i < w; i++) if (on(i, j)) o.px(x + i, y + j, CC[m[j][i]]); };
    // endless fountain: 32 coins, one launched every time unit, each flies out and falls off the bottom; none settle
    const NC = 32, P = 32;
    for (let k = 0; k < NC; k++) {
      const tt = (((f - k * P / NC) % P) + P) % P, dir = k % 2 ? 1 : -1, vx = dir * (1.6 + rnd(k, 4) * 2), A = 11 + rnd(k, 8) * 8, g = 1.8, vy = -Math.sqrt(2 * g * A);
      const x = 35 + (rnd(k, 3) - .5) * 8 + vx * tt, y = yb - 3 + vy * tt + .5 * g * tt * tt;
      if (y > 66 || x < -4 || x > 74) continue;
      coin(Math.round(x), Math.round(y), Math.floor(tt * 1.5 + k) % 8);
    }
  });
  // light shaft (drawn on empty cells after the outline) grows with the grandeur
  if (n >= 8 && op > .5) post.push(() => { const k = Math.min(1, (op - .5) * 2), b0 = (w / 2 - 8) * k * (n === 8 ? .5 : .9); for (let y = 0; y < ltop - 1; y++) { const d = ltop - 1 - y, bw = b0 + d * .22 * k, fade = 1 - d / (ltop + 4) + .1 * Math.sin(f / N * TAU * 2); for (let x = Math.round(35 - bw); x <= Math.round(35 + bw); x++) { const inner = Math.abs(x - 35) < bw * .55; if ((x + y) % 2 === 0 && (fade > .55 || (inner && fade > .3 && (x + y) % 4 === 0))) o.bpx(x + ox, y, 'gl'); } } });
  if (op > .6) post.push(() => { for (let k = 0; k < Math.max(1, n - 6); k++) sparkle(o, 35 + Math.round((k - (n - 7) / 2) * 7) + ox, yb - 5 - ((k * 5) % 6), f + k * 4, 'W', 'Y'); });
}
function scene(n, f) { const o = mk(), post = []; chest(o, f, n, post); o.outline('K'); post.forEach((fn) => fn()); backdrop(o, f, n - 5); return o.g; }
const SKY = [
  ['#8fe3c8', '#b0efd8', '#d0f7ea', '#e8fcf5'], ['#8fc4ff', '#b0d6ff', '#d0e6ff', '#e8f2ff'], ['#c4a8ff', '#d6c2ff', '#e6dbff', '#f4eeff'], ['#ff9a70', '#ffb890', '#ffd2b0', '#ffe8d4'], ['#5a3fa8', '#8a5ac8', '#c27ad8', '#f0b0d8']];
const WOOD = [['#d49a58', '#a8683a', '#7a4626', '#47281a'], ['#9c7048', '#74502e', '#523720', '#2f1e12'], ['#e0a860', '#b87238', '#86502a', '#4c2c1a'], ['#e0606e', '#b83448', '#842438', '#4c1424'], ['#fff2a0', '#ffd23a', '#e59a14', '#a8600e']];
const IN2 = ['#3a1c10', '#3a1c10', '#4a2418', '#5a1830', '#7a1c3c'];
const EXTRA = { gd: '#6a3c06', i0: '#d0d8e4', i1: '#98a4b8', i2: '#5e6a82', i3: '#2e364c', g0: '#fff2a0', g1: '#ffd23a', g2: '#e59a14', g3: '#a8600e', st0: '#c8c2b8', st1: '#9a948a', st2: '#6a655d', cr: '#c8283e', in: '#2a1608', gl2: '#ffe08a', jr: '#e8284e', jb: '#3a8cf0', jg: '#2fd080' };
const PAL = [], sprites = [], names = [];
for (let n = 6; n <= 10; n++) { const i = n - 6, sk = SKY[i], w = WOOD[i]; PAL.push({ ...COMMON, ...EXTRA, bg: sk[0], s0: sk[0], s1: sk[1], s2: sk[2], s3: sk[3], gl: n === 10 ? '#f7d27a' : '#fff1b0', w0: w[0], w1: w[1], w2: w[2], w3: w[3], in2: IN2[i] }); sprites.push((f = 0) => scene(n, f)); names.push(String(n)); }
module.exports = { W, H, N, sprites, PAL, names, prefix: 'chest_', frames: 64 };
