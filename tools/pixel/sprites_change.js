// Change Points card: two contrasting dino eggs swapping places along glowing blue arrows.
// 70x64, 64 frames at 16 fps (N=32 logical loop), seamless loop.
const W = 70, H = 64, N = 32, TAU = Math.PI * 2;

function mk() {
  const g = Array.from({ length: H }, () => Array(W).fill('.'));
  return {
    g,
    px(x, y, c) {
      x = Math.round(x); y = Math.round(y);
      if (x >= 0 && x < W && y >= 0 && y < H) g[y][x] = c;
    },
    bpx(x, y, c) {
      x = Math.round(x); y = Math.round(y);
      if (x >= 0 && x < W && y >= 0 && y < H && g[y][x] === '.') g[y][x] = c;
    },
    outline(c = 'K') {
      const add = [];
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          if (g[y][x] !== '.') continue;
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const X = x + dx, Y = y + dy;
            if (X >= 0 && X < W && Y >= 0 && Y < H && g[Y][X] !== '.' && g[Y][X] !== c) {
              add.push([x, y]);
              break;
            }
          }
        }
      }
      for (const [x, y] of add) g[y][x] = c;
    },
  };
}

function disc(o, cx, cy, r, c, set = 'px') {
  for (let y = -r; y <= r; y++) {
    for (let x = -r; x <= r; x++) {
      if (x * x + y * y <= r * r + r * 0.6) o[set](cx + x, cy + y, c);
    }
  }
}

function sparkle(o, x, y, ph, c1 = 'W', c2 = 'a0') {
  const t = ((ph % 16) + 16) % 16;
  if (t < 3) return;
  o.px(x, y, c1);
  if (t >= 5 && t < 12) {
    o.px(x + 1, y, c2); o.px(x - 1, y, c2);
    o.px(x, y + 1, c2); o.px(x, y - 1, c2);
  }
  if (t >= 7 && t < 10) {
    o.px(x + 2, y, c2); o.px(x - 2, y, c2);
    o.px(x, y + 2, c2); o.px(x, y - 2, c2);
  }
}

// Precompute cel-shaded egg cells in local coordinates (rx=9, ry=11)
const EGG_CACHE = {};
function eggCells(rx, ry, prefix, pattern) {
  const key = [rx, ry, prefix, pattern].join(',');
  if (EGG_CACHE[key]) return EGG_CACHE[key];
  const cells = [];
  for (let y = -Math.ceil(ry) - 1; y <= Math.ceil(ry) + 1; y++) {
    for (let x = -Math.ceil(rx) - 1; x <= Math.ceil(rx) + 1; x++) {
      const RX = rx + 0.4, RY = ry + 0.4;
      const k = 1 + 0.16 * (y / RY);
      const nx = x / (RX * k), ny = y / RY;
      const d = nx * nx + ny * ny;
      if (Math.pow(Math.abs(nx), 2.25) + Math.pow(Math.abs(ny), 2.25) > 1) continue;
      const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, d)));
      const lum = -(nx * 0.45 + ny * 0.58) + nz * 0.66;
      let tone = lum > 0.86 ? 0 : lum > 0.58 ? 1 : lum > 0.28 ? 2 : 3;
      if ((x + y + 100) % 2 === 0) {
        if (Math.abs(lum - 0.58) < 0.05) tone = tone === 1 ? 2 : 1;
        else if (Math.abs(lum - 0.28) < 0.05) tone = tone === 2 ? 3 : 2;
      }
      if (d > 0.85 && lum < 0.45) tone = 3;
      let c = prefix + tone;
      if (pattern === 'spots') {
        for (const [sx, sy, sr] of [[-0.36, -0.25, 0.28], [0.34, 0.12, 0.25], [-0.08, 0.52, 0.22]]) {
          const q = ((nx - sx) / sr) ** 2 + ((ny - sy) / sr) ** 2;
          if (q < 1) c = q < 0.55 ? (tone <= 1 ? prefix + 'x0' : prefix + 'x1') : prefix + Math.min(3, tone + 1);
        }
      } else if (pattern === 'band') {
        const s0 = y + ry * 0.08 + 1.5 * Math.sin(x * 0.9);
        const w = ry * 0.19;
        if (Math.abs(s0) < w) c = tone <= 1 ? prefix + 'x0' : prefix + 'x1';
        else if (Math.abs(s0) < w + 1.1 && tone < 3) c = prefix + (tone + 1);
      }
      cells.push([x, y, c]);
    }
  }
  return (EGG_CACHE[key] = cells);
}

function drawEgg(o, cx, cy, rx, ry, prefix, pattern, sx = 1, sy = 1) {
  const cells = eggCells(rx, ry, prefix, pattern);
  const mask = new Set();
  if (sx === 1 && sy === 1) {
    for (const [x, y, c] of cells) {
      const px = Math.round(cx + x), py = Math.round(cy + y);
      o.px(px, py, c);
      mask.add(px + ',' + py);
    }
  } else {
    const mp = new Map(cells.map(([x, y, c]) => [x + ',' + y, c]));
    for (let y = Math.floor(-(ry + 2) * sy); y <= Math.ceil((ry + 2) * sy); y++) {
      for (let x = Math.floor(-(rx + 2) * sx); x <= Math.ceil((rx + 2) * sx); x++) {
        const c = mp.get(Math.round(x / sx) + ',' + Math.round(y / sy));
        if (!c) continue;
        const px = Math.round(cx + x), py = Math.round(cy + y);
        o.px(px, py, c);
        mask.add(px + ',' + py);
      }
    }
  }
  // Crisp dark border where egg overlaps arrows or other foreground
  for (const q of mask) {
    const [x, y] = q.split(',').map(Number);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const X = x + dx, Y = y + dy;
      if (!mask.has(X + ',' + Y) && o.g[Y] && o.g[Y][X] !== '.' && o.g[Y][X] !== 'K') {
        o.g[Y][X] = 'K';
      }
    }
  }
}

// Bold curved swap arrows (top pointing right, bottom pointing left)
function drawSwapArrows(o, f) {
  const pulse = (f / N) * 2; // 2 pulses per 4s loop

  // Top curved ribbon: from x=19 to x=49, curving up over y=13
  for (let i = 0; i <= 40; i++) {
    const s = i / 40; // 0..1 left to right
    const x = 19 + s * 29;
    const y = 21 - 9 * Math.sin(Math.PI * s);
    const wave = (((s - pulse) % 1) + 1) % 1;
    const bright = wave < 0.22;
    for (let dy = -2; dy <= 2; dy++) {
      const c = dy === -2 ? (bright ? 'W' : 'a0')
        : dy <= 0 ? (bright ? 'a0' : 'a1')
        : dy === 1 ? 'a2' : 'a3';
      o.px(x, y + dy, c);
    }
  }
  // Top-right arrowhead (pointing down-right at x=49..56, y=15..24)
  for (let row = -5; row <= 5; row++) {
    const len = 6 - Math.abs(row);
    for (let col = 0; col < len; col++) {
      const ax = 47 + col - Math.round(row * 0.25);
      const ay = 19 + row;
      const c = row <= -2 ? 'a0' : row <= 1 ? 'a1' : row <= 3 ? 'a2' : 'a3';
      o.px(ax, ay, c);
    }
  }

  // Bottom curved ribbon: from x=51 to x=21, curving down under y=49
  for (let i = 0; i <= 40; i++) {
    const s = i / 40; // 0..1 right to left
    const x = 51 - s * 29;
    const y = 41 + 9 * Math.sin(Math.PI * s);
    const wave = (((s - pulse) % 1) + 1) % 1;
    const bright = wave < 0.22;
    for (let dy = -2; dy <= 2; dy++) {
      const c = dy === -2 ? (bright ? 'W' : 'a0')
        : dy <= 0 ? (bright ? 'a0' : 'a1')
        : dy === 1 ? 'a2' : 'a3';
      o.px(x, y + dy, c);
    }
  }
  // Bottom-left arrowhead (pointing up-left at x=14..23, y=38..48)
  for (let row = -5; row <= 5; row++) {
    const len = 6 - Math.abs(row);
    for (let col = 0; col < len; col++) {
      const ax = 23 - col - Math.round(row * 0.25);
      const ay = 43 + row;
      const c = row <= -2 ? 'a0' : row <= 1 ? 'a1' : row <= 3 ? 'a2' : 'a3';
      o.px(ax, ay, c);
    }
  }
}

function cloud(o, cx, cy) {
  const m = new Set();
  for (const [dx, dy, r] of [[0, 0, 3], [4, 1, 3], [-4, 1, 2], [8, 2, 2]]) {
    for (let y = -r; y <= r; y++) {
      for (let x = -r; x <= r; x++) {
        if (x * x + y * y <= r * r + r * 0.6) m.add((cx + dx + x) + ',' + (cy + dy + y));
      }
    }
  }
  for (const q of m) {
    const [x, y] = q.split(',').map(Number);
    o.bpx(x, y, y <= cy - 1 ? 'U' : y >= cy + 2 ? 'cg' : 'S');
  }
}

function backdrop(o, f, ax, bx) {
  // Distant cool mountains
  for (let x = 0; x < W; x++) {
    const y = Math.round(45 - 4 * Math.sin(x / 9 + 0.8) - 2 * Math.sin(x / 3.9));
    for (let yy = y; yy < 53; yy++) o.bpx(x, yy, yy < y + 2 ? 'm2' : 'm0');
  }
  // Gentle drifting clouds
  const cd = Math.round(1.6 * Math.sin((f / N) * TAU));
  cloud(o, 18 + cd, 9);
  cloud(o, 52 - cd, 11);

  // Sky gradient (blue-cyan theme matching #38bdf8 frame) with checkerboard dither
  for (let y = 0; y < 53; y++) {
    for (let x = 0; x < W; x++) {
      const ti = Math.min(2.999, (y / 53) * 3.3);
      const i = Math.floor(ti), fr = ti - i;
      const up = fr > 0.65 || (fr > 0.35 && (x + y) % 2 === 0);
      o.bpx(x, y, 's' + Math.min(3, i + (up ? 1 : 0)));
    }
  }

  // Ground strip (y=53..63)
  for (let y = 53; y < H; y++) {
    for (let x = 0; x < W; x++) o.bpx(x, y, y >= 59 ? 'B' : 'T');
  }
  for (let x = 0; x < W; x += 2) if (o.g[53][x] === 'T') o.g[53][x] = 'l';
  for (let x = 1; x < W; x += 5) if (o.g[56][x] === 'T') o.g[56][x] = 't';
  for (let x = 0; x < W; x += 4) if (o.g[61][x] === 'B') o.g[61][x] = 'D';

  // Soft ground shadows tracking both eggs
  for (const ex of [ax, bx]) {
    for (let y = 54; y <= 58; y++) {
      for (let x = Math.round(ex - 9); x <= Math.round(ex + 9); x++) {
        const dx = (x - ex) / 9, dy = (y - 56) / 2.4;
        if (dx * dx + dy * dy <= 1 && o.g[y] && o.g[y][x] === 'T') o.g[y][x] = 't';
      }
    }
  }

  // Foreground grass tufts
  const sw = Math.sin((f / N) * TAU);
  [[3, 59], [9, 61], [61, 60], [66, 59], [35, 62]].forEach(([x, y], i) => {
    const s = Math.round(sw + (i % 2 ? 0.5 : -0.4));
    for (const [dx, dy, c] of [[0, 0, 't'], [-1, -2, 'T'], [1, -3, 'l'], [s, -4, 'l']]) {
      o.px(x + dx + (dy < -2 ? s : 0), y + dy, c);
    }
  });
}

function easeSwap(u) {
  // Brief hold at start/end so the two eggs read clearly on left & right before swooping
  const s = Math.max(0, Math.min(1, (u - 0.1) / 0.8));
  return 0.5 - 0.5 * Math.cos(Math.PI * s);
}

function scene(f = 0) {
  const o = mk();
  const t = ((f % N) + N) % N / N; // 0..1
  const half = t < 0.5 ? 0 : 1;
  const u = (t * 2) % 1;
  const e = easeSwap(u);
  const arc = Math.sin(Math.PI * e);

  // Left resting spot x=15, Right resting spot x=55, midline y=32
  const xL = 15, xR = 55, yMid = 32;
  const topX = xL + (xR - xL) * e;
  const topY = yMid - 14 * arc;
  const botX = xR - (xR - xL) * e;
  const botY = yMid + 11 * arc;

  // Gentle squash when resting, slight stretch while swooping
  const moving = arc > 0.05;
  const sx = moving ? 0.96 : 1.04;
  const sy = moving ? 1.05 : 0.96;

  // Draw swap arrows first
  drawSwapArrows(o, f);

  // Magic sparkle trail behind the moving eggs
  if (arc > 0.15) {
    const t1 = Math.max(0, e - 0.08), a1 = Math.sin(Math.PI * t1);
    const t2 = Math.max(0, e - 0.15), a2 = Math.sin(Math.PI * t2);
    disc(o, xL + (xR - xL) * t1, yMid - 14 * a1, 1, 'W');
    o.px(xL + (xR - xL) * t2, yMid - 14 * a2, 'a0');
    disc(o, xR - (xR - xL) * t1, yMid + 11 * a1, 1, 'W');
    o.px(xR - (xR - xL) * t2, yMid + 11 * a2, 'a0');
  }

  // Draw the two eggs (Gold-Orange = 'g', Berry-Magenta = 'p')
  const goldTop = half === 0;
  const gx = goldTop ? topX : botX, gy = goldTop ? topY : botY;
  const px = goldTop ? botX : topX, py = goldTop ? botY : topY;

  // Draw the upper/back egg first, then the lower/front egg
  if (gy < py) {
    drawEgg(o, gx, gy, 9, 11, 'g', 'spots', sx, sy);
    drawEgg(o, px, py, 9, 11, 'p', 'band', sx, sy);
  } else {
    drawEgg(o, px, py, 9, 11, 'p', 'band', sx, sy);
    drawEgg(o, gx, gy, 9, 11, 'g', 'spots', sx, sy);
  }

  // Crisp dark outline around the entire foreground subject
  o.outline('K');

  // Twinkling magic sparkles around the swap swirl
  [[35, 32, 0], [35, 7, 4], [35, 53, 8], [8, 22, 12], [62, 40, 2]].forEach(([x, y, ph]) => {
    sparkle(o, x, y, f + ph, 'W', 'a0');
  });

  // Island backdrop behind the outline
  backdrop(o, f, gx, px);
  return o.g;
}

const PAL = {
  bg: '#38bdf8',
  K: '#1b1a2e',
  W: '#fffdf2',
  // Swap arrow cyan-blue ramp (#38bdf8 core)
  a0: '#b8f0ff',
  a1: '#38bdf8',
  a2: '#0c84d4',
  a3: '#074b8a',
  // Gold-Orange egg ramp + cream spots
  g0: '#fff5b8',
  g1: '#ffd040',
  g2: '#f08c20',
  g3: '#a84810',
  gx0: '#fffbe8',
  gx1: '#f0c868',
  // Berry-Magenta egg ramp + ice-mint band
  p0: '#ffd0f0',
  p1: '#f068b8',
  p2: '#b83088',
  p3: '#681858',
  px0: '#b8ffe8',
  px1: '#50c8a8',
  // Sky gradient (harmonised with #38bdf8 card frame)
  s0: '#2a8ed8',
  s1: '#56b4f0',
  s2: '#8ad4ff',
  s3: '#c8ecff',
  // Clouds, mountains, ground
  U: '#f6f8ff',
  S: '#dce8f8',
  cg: '#b6cce6',
  m0: '#6c98c8',
  m2: '#8ab4dc',
  T: '#4caf50',
  t: '#2e7d32',
  l: '#9be37d',
  B: '#8a5a2e',
  D: '#4a2e1a',
};

module.exports = {
  W, H, N,
  frames: 64,
  sprites: [scene],
  PAL: [PAL],
  names: ['card'],
  prefix: 'change_',
};
