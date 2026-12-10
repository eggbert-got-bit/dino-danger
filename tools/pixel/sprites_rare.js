// RARE CARD mockups ("Reveal it, or take 5 points?"): a mystery that could be good or bad. 70x64, 32 frames (64 exported), seamless.
// Five concepts: A mystery egg on an altar, B amber with a shadow inside, C sealed stone door, D floating sun gem, E flipping stone card.
const { helpers: { mk, disc, sparkle, rnd, backdrop }, PAL: EGGPAL, W, H, N } = require('./sprites_eggs.js');
const TAU = Math.PI * 2;
const Q = ['.###.', '#...#', '....#', '...#.', '..#..', '.....', '..#..'];
const glyph = (o, cx, cy, c, sc = 1) => { for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) if (Q[j][i] === '#') for (let a = 0; a < sc; a++) for (let b = 0; b < sc; b++) o.px(cx - 2 * sc + i * sc + a, cy - 3 * sc + j * sc + b, c); };
// egg-shaped cel-shaded blob with 4 tone letters (light -> dark)
function blob(o, cx, cy, rx, ry, t, sx = 1) { for (let y = -ry - 2; y <= ry + 2; y++) for (let x = -rx - 3; x <= rx + 3; x++) { const RX = rx + .5, RY = ry + .5, k = 1 + .16 * (y / RY), nx = x / (RX * k * sx), ny = y / RY, d = nx * nx + ny * ny; if (Math.pow(Math.abs(nx), 2.25) + Math.pow(Math.abs(ny), 2.25) > 1) continue;
  const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, d))), lum = -(nx * .45 + ny * .6) + nz * .66; let tone = lum > .88 ? 0 : lum > .6 ? 1 : lum > .28 ? 2 : 3; if (d > .74 && nx * .6 + ny * .5 > .42) tone = Math.min(tone, 2); o.px(cx + x, cy + y, t[tone]); } }
function slab(o, x0, x1, y0, y1) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const top = y === y0, bot = y === y1; o.px(x, y, top ? 'q0' : bot ? 'q3' : ((y - y0) % 4 === 0 && (x + y) % 7 === 0) ? 'q3' : y - y0 < 3 ? 'q1' : 'q2'); } }
const wave = (f, k = 1, ph = 0) => Math.sin(f / N * TAU * k + ph);

function sceneA(f, post) { const o = mk(); // mystery egg: night-dark shell with gold stars and a pulsing glowing ?
  slab(o, 16, 54, 50, 56); slab(o, 21, 49, 46, 49);
  const by = Math.round(wave(f, 1) * 1.2), cx = 35, cy = 29 + by; blob(o, cx, cy, 13, 17, ['v0', 'v1', 'v2', 'v3']);
  for (let i = 0; i < 14; i++) { const a = rnd(i, 2) * TAU, r = Math.sqrt(rnd(i, 3)) * .8, x = Math.round(cx + Math.cos(a) * r * 11), y = Math.round(cy + Math.sin(a) * r * 15); if (!(Math.abs(x - cx) < 6 && Math.abs(y - cy) < 8)) o.px(x, y, (f / 2 + i) % 5 < 1 ? 'W' : 'Y'); }
  const pu = .5 + .5 * wave(f, 2); glyph(o, cx, cy, pu > .5 ? 'W' : 'Y', 2);
  post.push(() => { for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU + f / N * TAU * .5, L = 14 + (i % 2) * 6; for (let r = 20; r < 20 + L; r++) o.bpx(cx + Math.cos(a) * r * 1.1, cy + Math.sin(a) * r * .8, (r + i) % 3 ? 'gl' : 'gl2'); }
    for (let k = 0; k < 3; k++) { const a = f / N * TAU + k * 2.1; o.px(cx + Math.cos(a) * 20, cy + Math.sin(a) * 6 + 8 + Math.sin(a) * 2, 'W'); } sparkle(o, 14, 20, f, 'W', 'Y'); sparkle(o, 57, 16, f + 11, 'W', 'Y'); });
  return o; }
function sceneB(f, post) { const o = mk(); // amber with a mystery silhouette that shifts; a sheen sweeps over it
  slab(o, 18, 52, 51, 56); slab(o, 24, 46, 47, 50);
  const cx = 35, cy = 30 + Math.round(wave(f, 1) * 1), rx = 14, ry = 18; blob(o, cx, cy, rx, ry, ['a0', 'a1', 'a2', 'a3']);
  const sh = Math.round(wave(f, 1, 1) * 2); // silhouette
  for (let y = -6; y <= 6; y++) for (let x = -9; x <= 9; x++) { const b1 = (x / 8) ** 2 + (y / 4.6) ** 2 <= 1, tail = x > 6 && Math.abs(y + (x - 7)) < 2 && x < 12, head = ((x + 7) / 3.2) ** 2 + ((y + 5) / 3) ** 2 <= 1, leg = (x === -3 || x === 3 || x === -2 || x === 4) && y >= 4 && y <= 8; if (b1 || tail || head || leg) o.px(cx + x + sh, cy + y + 2, y > 1 ? 'a4' : 'a5'); }
  const s = ((f / N) * 2 - .5) % 1; const sx = -rx + s * (rx * 2 + ry * 2) - 8; for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) { const dd = x - (sx + y * .55 + ry * .3); if ((dd === 0 || dd === 1) && o.g[cy + y] && ['a0', 'a1', 'a2', 'a3', 'a4', 'a5'].includes(o.g[cy + y][cx + x])) o.px(cx + x, cy + y, 'W'); }
  for (let i = 0; i < 6; i++) o.px(cx + (rnd(i, 1) - .5) * 18, cy - 12 + rnd(i, 2) * 20, 'a0');
  post.push(() => { sparkle(o, 18, 24, f + 3, 'W', 'Y'); sparkle(o, 54, 38, f + 17, 'W', 'Y'); sparkle(o, 50, 10, f + 9, 'W', 'Y'); });
  return o; }
function sceneC(f, post) { const o = mk(); // sealed temple gate: two stone doors, a gold medallion with ? at the seam; light leaks from the crack, it rattles, dust falls
  const rat = (f >= 6 && f < 12) ? (Math.floor(f * 2) % 2 ? 1 : -1) : 0, x0 = 16 + rat, x1 = 54 + rat, top = 14, bot = 55, cx = 35 + rat, pu = .5 + .5 * wave(f, 1);
  for (let y = top; y <= bot; y++) { const R = 9, inset = y < top + R ? Math.round(R - Math.sqrt(R * R - (top + R - y) ** 2)) : 0; for (let x = x0 + inset; x <= x1 - inset; x++) { const edge = x <= x0 + inset + 1 || x >= x1 - inset - 1 || y <= top + 1, seam = Math.abs(x - cx) <= 0, inner = x > x0 + 3 && x < x1 - 3 && y > top + 3; let c = edge ? (x < cx ? 'q0' : 'q1') : seam ? (pu > .5 ? 'Y' : 'g2') : !inner ? 'q1' : ((y - top) % 9 === 8 || ((x - x0) + (((y - top) / 9 | 0) % 2) * 6) % 12 === 11) ? 'q3' : (x + y) % 13 === 0 ? 'q1' : x < cx ? 'q2' : 'q3'; o.px(x, y, c); } }
  for (let x = x0 - 3; x <= x1 + 3; x++) { o.px(x, bot + 1, 'q1'); o.px(x, bot + 2, 'q3'); }
  disc(o, cx, 31, 8, 'g2'); disc(o, cx, 31, 6, 'g1'); for (let a2 = 0; a2 < 8; a2++) o.px(cx - 6 + a2, 26 + (a2 > 4 ? 0 : 0), 'g0'); glyph(o, cx, 31, pu > .5 ? 'W' : 'gd', 1);
  for (const sd of [-1, 1]) { disc(o, cx + sd * 10, 46, 2, 'g1'); o.px(cx + sd * 10, 47, 'g3'); o.px(cx + sd * 10, 43, 'q0'); }
  post.push(() => { const gl = pu > .5 ? 'gl2' : 'gl'; for (let r = 0; r < 5; r++) for (const sd of [-1, 1]) o.bpx(cx + sd * (9 + r), 31 + ((r * 2 + (f | 0)) % 3 - 1), gl); for (let y = top + 8; y < bot; y += 2) o.bpx(cx - 1, y, gl);
    if (f >= 6 && f < 14) for (let i = 0; i < 5; i++) { const t = f - 6 - i * .4; if (t < 0) continue; o.px(x0 + 6 + i * 7, top + 12 + t * 3, 'q1'); } sparkle(o, 9, 24, f, 'W', 'Y'); sparkle(o, 62, 20, f + 13, 'W', 'Y'); });
  return o; }
function sceneD(f, post) { const o = mk(); // floating sun gem above a stone ring: facets catch light one after another, sparks orbit
  slab(o, 18, 52, 52, 56); slab(o, 24, 46, 49, 51);
  const bob = Math.round(wave(f, 1) * 2), cx = 35, cy = 29 + bob, hw = 13, hh = 17; const lit = Math.floor((f / N) * 5 * 2) % 5; // gem outline: top crown, girdle, pavilion
  const half = (y) => y < -hh + 6 ? 5 + (y + hh) * 1.4 : hw - Math.max(0, (y - 4)) * (hw / (hh - 4)) * .98;
  for (let y = -hh; y <= hh; y++) { const w = Math.max(0, Math.round(half(y))); for (let x = -w; x <= w; x++) { const fac = y < -hh + 6 ? (x < -w * .35 ? 1 : x > w * .35 ? 3 : 0) : y < 4 ? (x < -4 ? 1 : x > 4 ? 3 : 0) : (x < -2 ? 2 : x > 2 ? 3 : 1); let c = ['g0', 'g1', 'g2', 'g3'][fac === 0 ? 0 : fac === 1 ? 1 : fac === 2 ? 2 : 3]; if (fac === lit % 4 && (f / 2 | 0) % 2 === 0) c = 'W'; if (Math.abs(x) === w || y === -hh + 6 || y === 4) c = x < 0 ? 'g0' : 'g3'; o.px(cx + x, cy + y, c); } }
  for (let y = -hh + 7; y < 3; y += 3) o.px(cx - 2, cy + y, 'W');
  post.push(() => { for (let k = 0; k < 4; k++) { const a = f / N * TAU + k * TAU / 4, x = cx + Math.cos(a) * 22, y = cy + Math.sin(a) * 6 + 2; if (Math.sin(a) > 0 || Math.abs(x - cx) > 14) { o.px(x, y, 'W'); o.px(x + (Math.cos(a) > 0 ? -1 : 1), y, 'Y'); } } for (let x = -12; x <= 12; x++) o.bpx(cx + x, 47, (x + (f | 0)) % 4 ? 'gl' : 'gl2'); sparkle(o, 14, 14, f, 'W', 'Y'); sparkle(o, 57, 24, f + 15, 'W', 'Y'); sparkle(o, 52, 8, f + 7, 'W', 'Y'); });
  return o; }
const BACK = (u, v) => { const au = Math.abs(u), av = Math.abs(v); if (au > 11 || av > 16) return '.'; if (au >= 10 || av >= 15) return 'q0'; if (au === 8 && av < 13 || av === 13 && au < 9) return 'q3'; if (Math.abs(u) <= 2 && v >= -9 && v <= 3) { const j = v + 9, i = u + 2; if (Q[j] && j < 7 && i >= 0 && i < 5 && Q[j][i] === '#') return 'W'; } if (v >= 8 && v <= 12 && Math.abs(u) < 4) return (Math.abs(u) === 3 || v === 12) ? 'q3' : 'q1'; return (u + v) % 9 === 0 ? 'q1' : 'q2'; };
const FRONT = (u, v) => { const au = Math.abs(u), av = Math.abs(v); if (au > 11 || av > 16) return '.'; if (au >= 10 || av >= 15) return 'g3'; const d = Math.abs(u) + Math.abs(v) * .7; if (d < 9) return d < 3 ? 'W' : d < 6 ? 'g0' : 'g1'; return (u + v) % 7 === 0 ? 'g0' : 'g2'; };
function sceneE(f, post) { const o = mk(); // a stone card turns in the air: ? on the back, gold on the front; it floats above a stone step
  slab(o, 20, 50, 54, 58); const bob = Math.round(wave(f, 2) * 1.5), cx = 35, cy = 27 + bob, th = f / N * TAU, c = Math.cos(th), hwid = Math.max(1, Math.round(12 * Math.abs(c)));
  for (let y = -17; y <= 17; y++) for (let x = -hwid; x <= hwid; x++) { const u = x / hwid * 11.5, v = y * (16.5 / 17), col = (c >= 0 ? BACK : FRONT)(Math.round(u), Math.round(v)); if (col !== '.') o.px(cx + x, cy + y, col); }
  const sw = 6 - Math.round(Math.abs(c) * 2); for (let x = -sw; x <= sw; x++) o.bpx(cx + x, 52, 'q3');
  post.push(() => { for (let k = 0; k < 5; k++) { const p = (f / N * 2 + k / 5) % 1; o.px(cx + Math.sin(p * TAU + k * 1.7) * 18, cy + 14 - p * 34, p < .3 ? 'W' : p < .7 ? 'Y' : 'gl'); } sparkle(o, 12, 22, f, 'W', 'Y'); sparkle(o, 58, 18, f + 14, 'W', 'Y'); });
  return o; }
const EXTRA = { v0: '#6a58c8', v1: '#41349a', v2: '#251c6e', v3: '#130e42', q0: '#d8d2c4', q1: '#b4ac9c', q2: '#857d70', q3: '#554e46', a0: '#ffe9a0', a1: '#ffc040', a2: '#e08a18', a3: '#a85408', a4: '#4a2410', a5: '#2e1408', g0: '#fff7b8', g1: '#ffd23a', g2: '#e59a14', g3: '#a8600e', gd: '#6a3c06', gl2: '#ffe08a' };
const scenes = [sceneA, sceneB, sceneC, sceneD, sceneE], tiers = [2, 3, 1, 4, 0], names = ['A_egg', 'B_amber', 'C_door', 'D_gem', 'E_card'];
const sprites = scenes.map((sc) => (f = 0) => { const post = [], o = sc(f, post); o.outline('K'); post.forEach((fn) => fn()); backdrop(o, f, 3); return o.g; });
const PAL = tiers.map((t) => ({ ...EGGPAL[t], ...EXTRA }));
module.exports = { W, H, N, sprites, PAL, names, prefix: 'rare_', frames: 64 };
