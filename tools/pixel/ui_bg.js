const fs = require("fs");
const { png, hex, rnd } = require("./ui_fossil.js");

const W = 320, H = 180, HZ = 140, FRAMES = 48, TAU = Math.PI * 2;

const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const pal = (stops, t) => {
  for (let i = 0; i < stops.length - 1; i++) {
    if (t <= stops[i + 1][0]) {
      const u = (t - stops[i][0]) / (stops[i + 1][0] - stops[i][0]);
      return [stops[i][1], stops[i + 1][1], u];
    }
  }
  const l = stops[stops.length - 1][1];
  return [l, l, 0];
};
const rgb = (h) => hex(h).slice(0, 3);
const toh = (c) => "#" + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");

const skyStops = [
  [0, rgb("#0a1c1a")],
  [0.45, rgb("#10352c")],
  [0.8, rgb("#2a4a2c")],
  [1, rgb("#7a4c24")],
];

// Precompute static sky rows (hard-banded, no dither)
const skyRow = Array.from({ length: H }, (_, y) => {
  const t = Math.round(Math.min(1, y / HZ) * 14) / 14;
  const [a, b, u] = pal(skyStops, t);
  return toh(lerp(a, b, Math.round(u * 3) / 3));
});

// Precompute static ground + fossils layer (y >= HZ - 4)
const groundLayer = Array.from({ length: H }, () => Array(W).fill(null));
{
  const putG = (x, y, c) => {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < W && y < H) groundLayer[y][x] = c;
  };
  const bands = [
    ["#4a3220", 10], ["#3a2616", 14], ["#52391f", 8],
    ["#2c1c10", 16], ["#43301c", 10], ["#221509", 30],
  ];
  for (let x = 0; x < W; x++) {
    const y = HZ + (x < 60 || x > 250 ? 2 : 5) + Math.sin(x * 0.09) * 1.5;
    putG(x, Math.round(y) - 1, "#6a8a3a");
    putG(x, Math.round(y), "#3f6a2a");
    let acc = Math.round(y) + 1, bi = 0;
    while (acc < H) {
      const [c, hh] = bands[bi % bands.length];
      const wob = Math.round(Math.sin(x * 0.07 + bi * 2) * 1.6 + Math.sin(x * 0.19 + bi) * 0.8);
      for (let k = 0; k < hh + wob && acc < H; k++, acc++) {
        let col = c;
        const r = rnd(x * 181 + acc, 7);
        if (r < 0.05) col = toh(lerp(rgb(c), [255, 230, 180], 0.14));
        else if (r > 0.95) col = toh(lerp(rgb(c), [0, 0, 0], 0.35));
        putG(x, acc, col);
      }
      bi++;
    }
  }
  // pebbles
  for (let i = 0; i < 60; i++) {
    const x = Math.floor(rnd(i, 11) * W);
    const y = HZ + 10 + Math.floor(rnd(i, 12) * (H - HZ - 12));
    const c = rnd(i, 13) < 0.5 ? "#6b5236" : "#2c1d10";
    putG(x, y, c); putG(x + 1, y, c);
    if (rnd(i, 14) < 0.5) putG(x, y + 1, c);
  }
  // fossils (low contrast, pressed into strata)
  const FC = "#7a6040", FD = "#2a1a0c";
  const bone = (x, y, len, ang) => {
    const ux = Math.cos(ang), uy = Math.sin(ang);
    for (let s = 0; s <= len; s++) {
      putG(x + ux * s, y + uy * s, FC);
      putG(x + ux * s + 1, y + uy * s + 1, FD);
    }
    for (const e of [0, len]) {
      for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        putG(x + ux * e + dx * 1.1, y + uy * e + dy * 1.1, FC);
      }
    }
  };
  bone(70, 146, 24, 0.2);
  bone(250, 160, 20, -0.3);
  bone(150, 172, 28, 0.05);
  bone(30, 165, 16, 0.9);
  const spiral = (cx, cy, R) => {
    for (let t = 0; t < 12; t += 0.08) {
      const r = R * (1 - t / 13);
      putG(cx + Math.cos(t) * r, cy + Math.sin(t) * r, FC);
    }
    for (let a = 0; a < 6.3; a += 0.05) {
      putG(cx + Math.cos(a) * R, cy + Math.sin(a) * R, FC);
    }
  };
  spiral(110, 164, 8);
  spiral(285, 150, 6);
  const skull = (x, y) => {
    for (let i = -5; i <= 5; i++) {
      for (let j = -3; j <= 2; j++) {
        if ((i * i) / 25 + (j * j) / 9 <= 1.1) putG(x + i, y + j, (i + j) % 5 === 0 ? FD : FC);
      }
    }
    for (let i = 3; i <= 11; i++) putG(x + i, y + 1, FC);
    for (let i = 3; i <= 10; i += 2) putG(x + i, y + 2, FC);
    putG(x + 2, y - 1, "#1a1008");
    putG(x + 3, y - 1, "#1a1008");
  };
  skull(200, 168);
  const foot = (x, y) => {
    for (const [dx, dy] of [[0, 0], [-3, -3], [0, -4], [3, -3], [0, 2], [-1, 1], [1, 1]]) {
      putG(x + dx, y + dy, FD);
    }
  };
  foot(20, 140);
  foot(305, 170);
}

// Precompute stars
const stars = Array.from({ length: 40 }, (_, i) => ({
  x: Math.floor(rnd(i, 1) * W),
  y: Math.floor(rnd(i, 2) * 70),
  bright: rnd(i, 3) <= 0.35,
  phase: rnd(i, 4) * TAU,
  speed: rnd(i, 5) < 0.5 ? 1 : 2,
}));

// Precompute dust motes (kept to sides and horizon, avoiding centre x 60..260)
const motes = Array.from({ length: 12 }, (_, i) => {
  const side = i % 3;
  const bx = side === 0 ? 6 + rnd(i, 41) * 50 : side === 1 ? 262 + rnd(i, 41) * 52 : 70 + rnd(i, 41) * 180;
  const by = side === 2 ? 124 + rnd(i, 42) * 14 : 78 + rnd(i, 42) * 58;
  return { bx, by, phase: rnd(i, 43) * TAU, ampX: 3 + rnd(i, 44) * 4, ampY: 2 + rnd(i, 45) * 3 };
});

function frame(f = 0) {
  const fi = ((f % FRAMES) + FRAMES) % FRAMES;
  const t = (fi / FRAMES) * TAU;
  const g = Array.from({ length: H }, (_, y) => Array(W).fill(skyRow[y]));
  const put = (x, y, c) => {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < W && y < H) g[y][x] = c;
  };

  // Stars (twinkling; calm in centre x 60..260)
  for (const s of stars) {
    const inCenter = s.x >= 60 && s.x <= 260;
    const tw = Math.sin(t * s.speed + s.phase);
    if (inCenter) {
      if (tw > -0.4) g[s.y][s.x] = s.bright && tw > 0.65 ? "#c8cbb2" : "#4f6854";
    } else {
      if (tw > 0.45 && s.bright) g[s.y][s.x] = "#fff3d6";
      else if (tw > -0.35) g[s.y][s.x] = "#5f7a62";
      else g[s.y][s.x] = "#304a3d";
    }
  }

  // Volcano lava glow: smooth hard-banded concentric steps (no dither)
  const pulse = 0.5 + 0.5 * Math.sin(t * 2) * 0.75 + 0.25 * Math.sin(t * 3 + 1);
  const glowR = 44 + pulse * 6;
  const glowSteps = [0.12, 0.26, 0.42];
  for (let y = 0; y < HZ + 3; y++) {
    for (let x = 220; x < W; x++) {
      const d = Math.hypot(x - 296, (y - 72) * 0.8);
      if (d < glowR) {
        const u = 1 - d / glowR;
        const band = u > 0.66 ? 2 : u > 0.34 ? 1 : 0;
        const c = rgb(g[y][x]);
        g[y][x] = toh(lerp(c, [210, 95, 30], glowSteps[band]));
      }
    }
  }

  // Smoke plume (rising & drifting off right, seamless loop)
  const numPuffs = 16;
  for (let k = 0; k < numPuffs; k++) {
    const u = ((k / numPuffs) + fi / FRAMES) % 1;
    const sy = 67 - u * 54;
    const sx = 296 + Math.sin(u * TAU + k * 0.4) * 3.5 + u * 26;
    const r = Math.max(1.5, (2.2 + u * 3.8) * (u > 0.8 ? 1 - (u - 0.8) * 3 : 1));
    const col = u < 0.35 ? "#3a3330" : u < 0.7 ? "#2e312e" : "#212b26";
    const r2 = r * r;
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        if (dx * dx + (dy * 1.25) * (dy * 1.25) <= r2) put(sx + dx, sy + dy, col);
      }
    }
  }

  // Volcano cone with tiny screen-shake-free tremor during rumble peaks
  const tremor = pulse > 0.72 ? (fi % 2 === 0 ? 1 : -1) : 0;
  const vx = 296 + tremor;
  for (let y = 70; y < HZ + 3; y++) {
    const half = (y - 70) * 0.95 + 3;
    for (let x = Math.floor(vx - half); x <= vx + half; x++) {
      const edge = x < vx - half + 2;
      let c = y < 76 ? "#ff8a2a" : edge ? "#2e2420" : (x + y) % 7 === 0 ? "#241c1a" : "#1c1614";
      if (y < 73 && Math.abs(x - vx) < 4) c = pulse > 0.65 ? "#fff0a0" : "#ffd36a";
      put(x, y, c);
    }
  }

  // Small lava sparks launching from crater
  for (let i = 0; i < 6; i++) {
    const u = ((i / 6) + (fi * 2) / FRAMES) % 1;
    if (u > 0.82) continue;
    const spX = (rnd(i, 21) - 0.35) * 26;
    const spY = 22 + rnd(i, 22) * 14;
    const sx = vx + spX * u;
    const sy = 70 - spY * u + 28 * u * u;
    const col = u < 0.3 ? "#fff3b0" : u < 0.6 ? "#ff9a2a" : "#c44418";
    put(sx, sy, col);
  }

  // Falling ash on right side
  for (let i = 0; i < 12; i++) {
    const u = (rnd(i, 31) + fi / FRAMES) % 1;
    const ay = 18 + u * (HZ - 22);
    const ax = 248 + rnd(i, 32) * 70 + Math.sin(u * TAU + i) * 3;
    put(ax, ay, i % 2 === 0 ? "#4a443e" : "#322e2a");
  }

  // Gliding pterodactyl (seamless across screen, high in sky)
  const ptero = (x, y, flap) => {
    const pts = flap === 0
      ? [[0, 0], [-1, 1], [-2, 1], [-3, 0], [-4, -1], [1, 1], [2, 1], [3, 0], [4, -1], [0, 1]]
      : flap === 1
      ? [[0, 0], [-1, 1], [-2, 1], [-3, 1], [-4, 1], [1, 1], [2, 1], [3, 1], [4, 1], [0, 1]]
      : [[0, 0], [-1, 1], [-2, 1], [-3, 2], [-4, 2], [1, 1], [2, 1], [3, 2], [4, 2], [0, 1]];
    pts.forEach(([dx, dy]) => put(x + dx, y + dy, "#0a1210"));
  };
  const px = -10 + (fi / FRAMES) * (W + 20);
  const py = 26 + Math.sin(t * 2) * 2.5;
  const flapSeq = [0, 1, 2, 1];
  ptero(px, py, flapSeq[Math.floor(fi / 3) % 4]);

  // Distant hills
  for (let x = 0; x < W; x++) {
    const h = HZ - 8 - Math.sin(x * 0.045) * 5 - Math.sin(x * 0.11 + 1) * 3;
    for (let y = Math.floor(h); y < HZ + 2; y++) {
      put(x, y, y < h + 1.5 ? "#1b4a32" : "#0f2a1e");
    }
  }

  // Swaying palms at left & right edges
  const palm = (bx, by, hh, lean, sc, phase) => {
    const sway = Math.sin(t + phase);
    const flex = sway * 1.4;
    for (let i = 0; i <= hh; i++) {
      const u = i / hh;
      const cx = bx + lean * u * u * hh * 0.35 + flex * u * u;
      put(cx, by - i, "#0a1510");
      put(cx + 1, by - i, i % 4 === 0 ? "#26331f" : "#14201a");
    }
    const tx = bx + lean * hh * 0.35 + flex;
    const ty = by - hh;
    for (let fn = 0; fn < 9; fn++) {
      const a = -Math.PI + (fn * Math.PI) / 8 + sway * 0.07;
      const len = (11 + rnd(fn, 5) * 4) * sc;
      for (let s = 0; s <= len; s++) {
        const u = s / len;
        const x = tx + Math.cos(a) * s;
        const y = ty + Math.sin(a) * s * 0.6 + u * u * len * 0.55;
        put(x, y, u < 0.55 ? "#2a6a3a" : "#17402a");
        put(x, y - 1, u < 0.55 ? "#3a8a48" : "#1e5232");
        put(x + 1, y, "#17402a");
        if (u > 0.2 && s % 2 === 0) put(x, y + 1, "#0e2a1d");
      }
    }
  };
  palm(20, HZ + 1, 70, -1, 1.3, 0);
  palm(44, HZ + 3, 46, 0.8, 1.1, 1.2);
  palm(7, HZ + 3, 40, -0.6, 1, 2.4);
  palm(278, HZ + 4, 44, 0.7, 1.1, 0.8);
  palm(306, HZ + 4, 64, -0.8, 1.3, 2.0);

  // Drifting dust motes (sides & horizon)
  for (const m of motes) {
    const mx = m.bx + Math.sin(t + m.phase) * m.ampX;
    const my = m.by + Math.cos(t + m.phase) * m.ampY;
    const bright = Math.sin(t * 2 + m.phase) > 0.2;
    put(mx, my, bright ? "#8c7a4c" : "#566342");
  }

  // Static ground strata + pebbles + fossils
  for (let y = HZ - 4; y < H; y++) {
    const row = groundLayer[y];
    for (let x = 0; x < W; x++) {
      if (row[x]) g[y][x] = row[x];
    }
  }

  // Smooth hard-banded vignette (no dither)
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const d = Math.hypot((x - 160) / 190, (y - 90) / 130);
      const v = Math.max(0, d - 0.75) * 0.9;
      if (v > 0.08) {
        const amt = v > 0.52 ? 0.42 : v > 0.28 ? 0.26 : 0.12;
        g[y][x] = toh(lerp(rgb(g[y][x]), [0, 0, 0], amt));
      }
    }
  }

  return g;
}

if (require.main === module) {
  const g = frame(0);
  const buf = Buffer.alloc(W * H * 4);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const v = hex(g[y][x]), o = (y * W + x) * 4;
      buf[o] = v[0]; buf[o + 1] = v[1]; buf[o + 2] = v[2]; buf[o + 3] = 255;
    }
  }
  fs.writeFileSync("bg.png", png(W, H, buf));
}

module.exports = { frame, FRAMES, W, H };
