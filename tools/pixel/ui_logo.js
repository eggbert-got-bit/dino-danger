// Pixel-art "DINO DANGER" logo generator (224x84 art px, 32-frame seamless loop).
// node tools/pixel/ui_logo.js [outDir]
//   -> logo.png (static, 3x = 672x252)
//   -> logo_sheet.png (32 frames side-by-side at 1x = 7168x84, transparent bg)
//   -> logo_preview.gif (32 frames at 2x = 448x168, 8 fps)
const fs = require("fs");
const path = require("path");
const { png, hex, rnd, K } = require("./ui_fossil.js");

const W = 224, H = 84, FRAMES = 32, SC = 3;
const TAU = Math.PI * 2;

// Palette for indexed GIF + RGBA PNG
const PAL = {
  // Transparent
  ".": null,
  // Outline
  "K": "#17120d",
  // Dark volcanic basalt backing
  "b0": "#4d5360", "b1": "#363b46", "b2": "#242832", "b3": "#181a22",
  // Sandstone / carved fossil stone ("DINO")
  "s0": "#fff6dc", "s1": "#ecdcae", "s2": "#d6c08a", "s3": "#b09860", "s4": "#6e5a34", "s5": "#47371e",
  // Fiery lava / carved magma ("DANGER")
  "f0": "#fff9c4", "f1": "#ffe26a", "f2": "#ffab2e", "f3": "#e85d1a", "f4": "#a82a14", "f5": "#5e150c",
  // Dino green
  "g0": "#b8f0c8", "g1": "#6dc48a", "g2": "#3a8454", "g3": "#1d4f30", "g4": "#11301d",
  // Dino belly / teeth / bone
  "w0": "#fffdf2", "w1": "#efe5c8", "w2": "#c4b58e", "w3": "#867652",
  // Eye amber
  "e0": "#fff7a0", "e1": "#ffbb22", "e2": "#b85a00",
  // Egg (speckled orange-cream, 5-tone volume ramp)
  "o0": "#fff6dc", "o1": "#ffd08a", "o2": "#ff9638", "o3": "#d95e1a", "o4": "#8c350d",
  // Claw scratch highlight
  "c0": "#9aa4b4", "c1": "#111318",
  // Preview backdrop (GIF only)
  "bg": "#1c2b3a",
};

// Chunky 11-row bitmap font for bold carved letters (each letter 10-12 cols wide, 11 rows tall -> scaled 2x = 22px tall)
const GLYPHS = {
  D: [
    "1111111100",
    "1111111110",
    "1110001111",
    "1110000111",
    "1110000111",
    "1110000111",
    "1110000111",
    "1110000111",
    "1110001111",
    "1111111110",
    "1111111100",
  ],
  I: [
    "1111111",
    "1111111",
    "0011100",
    "0011100",
    "0011100",
    "0011100",
    "0011100",
    "0011100",
    "0011100",
    "1111111",
    "1111111",
  ],
  N: [
    "1110000111",
    "1111000111",
    "1111100111",
    "1111110111",
    "1110111111",
    "1110011111",
    "1110001111",
    "1110000111",
    "1110000111",
    "1110000111",
    "1110000111",
  ],
  O: [
    "0011111100",
    "0111111110",
    "1111001111",
    "1110000111",
    "1110000111",
    "1110000111",
    "1110000111",
    "1110000111",
    "1111001111",
    "0111111110",
    "0011111100",
  ],
  A: [
    "0001111000",
    "0011111100",
    "0111001110",
    "1110000111",
    "1110000111",
    "1111111111",
    "1111111111",
    "1110000111",
    "1110000111",
    "1110000111",
    "1110000111",
  ],
  G: [
    "0011111110",
    "0111111111",
    "1111000000",
    "1110000000",
    "1110000000",
    "1110011111",
    "1110011111",
    "1110000111",
    "1111001111",
    "0111111111",
    "0011111110",
  ],
  E: [
    "111111111",
    "111111111",
    "111000000",
    "111000000",
    "111111100",
    "111111100",
    "111000000",
    "111000000",
    "111000000",
    "111111111",
    "111111111",
  ],
  R: [
    "1111111100",
    "1111111110",
    "1110001111",
    "1110000111",
    "1110001111",
    "1111111110",
    "1111111000",
    "1110011100",
    "1110001110",
    "1110000111",
    "1110000111",
  ],
};

function makeGrid() {
  return Array.from({ length: H }, () => Array(W).fill("."));
}

function px(g, x, y, c) {
  const ix = Math.round(x), iy = Math.round(y);
  if (ix >= 0 && ix < W && iy >= 0 && iy < H) g[iy][ix] = c;
}

function get(g, x, y) {
  if (x < 0 || x >= W || y < 0 || y >= H) return ".";
  return g[y][x];
}

function outline(g, col = "K") {
  const o = g.map((r) => r.slice());
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (g[y][x] !== ".") continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const v = get(g, x + dx, y + dy);
        if (v !== "." && v !== col) { o[y][x] = col; break; }
      }
    }
  }
  return o;
}

// Draw irregular carved stone tablet backing behind the words (arched top, warm sandstone rim)
function drawBacking(g, pulse) {
  const x0 = 14, x1 = W - 15, y0 = 16, y1 = H - 7;
  for (let y = y0; y <= y1; y++) {
    // Taper inward near the top so the slab hugs "DINO" above and widens for "DANGER" below
    const topT = Math.max(0, (42 - y) / 26); // 1 at top, 0 below y=42
    const inset = Math.round(topT * topT * 24);
    const lx = x0 + inset, rx = x1 - inset;
    for (let x = lx; x <= rx; x++) {
      const dl = x - lx, dr = rx - x, dt = y - y0, db = y1 - y;
      const edgeNoiseL = Math.round(Math.sin(y * 0.35) * 1.5 + (rnd(y, 11) - 0.5) * 1.5);
      const edgeNoiseR = Math.round(Math.cos(y * 0.31) * 1.5 + (rnd(y, 23) - 0.5) * 1.5);
      const edgeNoiseT = Math.round(Math.sin(x * 0.12) * 1.2);
      const edgeNoiseB = Math.round(Math.cos(x * 0.14) * 1.2);
      if (dl < 2 + edgeNoiseL || dr < 2 + edgeNoiseR || dt < 1 + edgeNoiseT || db < 1 + edgeNoiseB) continue;
      const cx = Math.min(dl, dr), cy = Math.min(dt, db);
      if (cx + cy < 7) continue;

      const e = Math.min(dl - edgeNoiseL, dr - edgeNoiseR, dt - edgeNoiseT, db - edgeNoiseB);
      const lit = dt < db && dl < dr + 24;
      let c = "b2";
      // Carved sandstone outer rim (matches game fossil slabs) around dark volcanic core
      if (e <= 3) c = lit ? "s2" : "s4";
      else if (e <= 5) c = lit ? "s3" : "s5";
      else if (e <= 6) c = "b3";
      else {
        // Subtle chiseled basalt strata & stone grain
        const band = ((y + Math.floor(Math.sin(x * 0.08) * 2)) % 9 === 0) && rnd(x, y) < 0.45;
        if (band) c = "b3";
        else if (rnd(x * 3, y * 5) < 0.09) c = rnd(x, y) > 0.55 ? "b1" : "b3";
      }
      g[y][x] = c;
    }
  }

  // Subtle dark stone hairline cracks on upper-left & upper-right basalt
  const stoneCracks = [
    [[34, 30], [42, 34], [48, 33], [54, 38]],
    [[186, 31], [178, 35], [172, 34], [166, 39]],
  ];
  for (const pts of stoneCracks) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
      const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay));
      for (let s = 0; s <= n; s++) {
        const x = Math.round(ax + (bx - ax) * s / n);
        const y = Math.round(ay + (by - ay) * s / n);
        if (get(g, x, y) === "b2" || get(g, x, y) === "b1") {
          px(g, x, y, "b3");
          if (get(g, x, y - 1) === "b2") px(g, x, y - 1, "b1");
        }
      }
    }
  }

  // Glowing jagged lava fissure cracks in the lower half of the stone backing
  const cracks = [
    [[24, 62], [33, 57], [41, 60], [50, 55], [62, 59]],
    [[33, 57], [38, 52]], // small upward fork
    [[162, 59], [173, 55], [182, 60], [190, 57], [199, 62]],
    [[190, 57], [185, 52]], // small upward fork
    [[88, 70], [104, 66], [120, 71], [136, 66]],
  ];
  const hot = pulse > 0.5 ? "f1" : "f2";
  const warm = pulse > 0.35 ? "f2" : "f3";
  for (const pts of cracks) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
      const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay));
      for (let s = 0; s <= n; s++) {
        const x = Math.round(ax + (bx - ax) * s / n);
        const y = Math.round(ay + (by - ay) * s / n);
        if (get(g, x, y) !== ".") {
          px(g, x, y, hot);
          if (get(g, x, y + 1) !== ".") px(g, x, y + 1, warm);
          if (get(g, x, y - 1) !== ".") px(g, x, y - 1, "f4");
        }
      }
    }
  }

  // (Removed diagonal scratches under the egg that read as stray falling lines)
}

// Draw a word using the chunky bitmap font at 2x art-pixel scale with 3D extrusion, bevel, and dark outline
function drawWord(g, word, cx, yTop, scaleX, scaleY, ramp, extrudeDepth, crackSeed, pulse, f = 0, lavaWave = false) {
  const gap = 3;
  const totalW = word.split("").reduce((acc, ch, idx) => acc + GLYPHS[ch][0].length * scaleX + (idx ? gap : 0), 0);
  let curX = Math.round(cx - totalW / 2);

  // Build mask of all letter pixels
  const mask = new Set();
  const key = (x, y) => `${x},${y}`;
  const letterBounds = [];

  for (const ch of word) {
    const gl = GLYPHS[ch];
    const gw = gl[0].length, gh = gl.length;
    for (let r = 0; r < gh; r++) {
      for (let c = 0; c < gw; c++) {
        if (gl[r][c] !== "1") continue;
        for (let sy = 0; sy < scaleY; sy++) {
          for (let sx = 0; sx < scaleX; sx++) {
            mask.add(key(curX + c * scaleX + sx, yTop + r * scaleY + sy));
          }
        }
      }
    }
    letterBounds.push([curX, yTop, gw * scaleX, gh * scaleY]);
    curX += gw * scaleX + gap;
  }

  // 1. Dark K outline around extruded + face silhouette
  const extMask = new Set(mask);
  for (const k of mask) {
    const [x, y] = k.split(",").map(Number);
    for (let d = 1; d <= extrudeDepth; d++) extMask.add(key(x + Math.floor(d * 0.4), y + d));
  }
  for (const k of extMask) {
    const [x, y] = k.split(",").map(Number);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 3 && !extMask.has(key(x + dx, y + dy))) {
          px(g, x + dx, y + dy, "K");
        }
      }
    }
  }

  // 2. 3D extrusion (deep shadow)
  for (const k of mask) {
    const [x, y] = k.split(",").map(Number);
    for (let d = extrudeDepth; d >= 1; d--) {
      const ex = x + Math.floor(d * 0.4), ey = y + d;
      if (!mask.has(key(ex, ey))) {
        px(g, ex, ey, d >= extrudeDepth - 1 ? ramp[5] : ramp[4]);
      }
    }
  }

  // 3. Letter face with crisp 1px top-lit bevel + gradient + carved stone / molten magma wave
  const ghPx = 11 * scaleY;
  for (const k of mask) {
    const [x, y] = k.split(",").map(Number);
    const relY = (y - yTop) / ghPx;
    const topEdge = !mask.has(key(x, y - 1));
    const topInner = !topEdge && !mask.has(key(x, y - 2));
    const leftEdge = !mask.has(key(x - 1, y));
    const botEdge = !mask.has(key(x, y + 1));
    const rightEdge = !mask.has(key(x + 1, y));

    let col;
    if (topEdge && !botEdge) col = ramp[0];
    else if (topInner && !botEdge) col = ramp[1];
    else if (leftEdge && relY < 0.65) col = ramp[1];
    else if (botEdge || rightEdge) col = ramp[4];
    else if (relY < 0.32) col = ramp[1];
    else if (relY < 0.68) col = ramp[2];
    else col = ramp[3];

    // Subtle stone speckling
    if (!topEdge && !botEdge && rnd(x * 7 + crackSeed, y * 11) < 0.07) {
      col = relY < 0.5 ? ramp[1] : ramp[3];
    }
    // Smooth upward-traveling magma glow wave inside "DANGER"
    if (lavaWave && !topEdge && !botEdge && !rightEdge) {
      const wave = Math.sin(relY * 5.0 + (f / FRAMES) * TAU + x * 0.08);
      if (wave > 0.72 && relY > 0.22 && relY < 0.85) col = ramp[1];
      else if (wave > 0.35 && relY > 0.55 && relY < 0.88) col = ramp[2];
    }
    px(g, x, y, col);
  }
}

// Charming, well-drawn T-Rex head peeking over top-left of "DINO"
function drawDinoHead(g, ox, oy, bob, blink, lookRight, jawOpen) {
  const hy = oy + bob;
  const head = makeGrid();
  const fillEll = (cx, cy, rx, ry, fn) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) {
          const lum = -(nx * 0.35 + ny * 0.65);
          const c = fn ? fn(nx, ny, lum) : (lum > 0.5 ? "g0" : lum > 0.1 ? "g1" : lum > -0.35 ? "g2" : "g3");
          px(head, x, y, c);
        }
      }
    }
  };

  // Neck rising from behind the plaque rim (tucked behind rim, not hanging over basalt)
  fillEll(ox + 9, hy + 17, 5.2, 4.0, (nx, ny) => (nx > 0.25 ? "g3" : ny < -0.2 ? "g1" : "g2"));
  // Cranium / back of skull
  fillEll(ox + 12, hy + 12, 7.5, 6.8);
  // Raised brow ridge above eye
  fillEll(ox + 15, hy + 7, 4.2, 2.8, (nx, ny) => (ny < 0 ? "g0" : "g1"));
  // Upper snout (tapered, slightly squared T-Rex muzzle)
  fillEll(ox + 23, hy + 11, 7.8, 4.6);
  fillEll(ox + 28, hy + 11.5, 3.6, 3.4, (nx, ny) => (ny < -0.35 ? "g0" : ny < 0.15 ? "g1" : ny < 0.55 ? "g2" : "g3"));
  // Cheek & jaw hinge
  fillEll(ox + 14, hy + 17, 5.8, 4.2, (nx, ny) => (ny > 0.3 ? "g3" : ny > -0.2 ? "g2" : "g1"));

  // Mouth cavity (dark interior between upper & lower jaw; widens 1px when jawOpen)
  const jOff = jawOpen ? 1 : 0;
  for (let x = ox + 17; x <= ox + 30; x++) {
    px(head, x, hy + 15, "g4");
    px(head, x, hy + 16, "g4");
  }
  for (let x = ox + 17; x <= ox + 28; x++) {
    px(head, x, hy + 17, "g4");
    if (jOff) px(head, x, hy + 18, "g4");
  }

  // Articulated lower jaw with chin
  fillEll(ox + 22, hy + 19.2 + jOff, 7.2, 2.3, (nx, ny) => (ny > 0.2 ? "g3" : ny < -0.3 ? "g1" : "g2"));
  // Jawline shadow under snout
  for (let x = ox + 16; x <= ox + 29; x++) px(head, x, hy + 14, "g2");

  // Nostril on snout tip
  px(head, ox + 27, hy + 9, "g4");
  px(head, ox + 28, hy + 9, "g3");
  px(head, ox + 27, hy + 8, "g0"); // highlight above nostril

  // Subtle scale texture on cheek & snout
  px(head, ox + 10, hy + 12, "g2"); px(head, ox + 11, hy + 14, "g2");
  px(head, ox + 12, hy + 17, "g3"); px(head, ox + 15, hy + 18, "g3");
  px(head, ox + 21, hy + 10, "g0"); px(head, ox + 24, hy + 10, "g0");
  px(head, ox + 22, hy + 13, "g2"); px(head, ox + 25, hy + 13, "g2");

  // Sculpted dorsal crest spikes along back of head/neck
  const spikes = [
    [ox + 12, hy + 4, 2],
    [ox + 8, hy + 5, 3],
    [ox + 5, hy + 8, 3],
    [ox + 3, hy + 12, 2],
  ];
  for (const [sx, sy, h] of spikes) {
    px(head, sx, sy, "f1");
    px(head, sx, sy + 1, "f2");
    px(head, sx + 1, sy + 1, "f3");
    if (h >= 3) {
      px(head, sx - 1, sy + 2, "f2");
      px(head, sx, sy + 2, "f3");
      px(head, sx + 1, sy + 2, "f4");
    }
  }

  // Row of small pointed upper teeth + 2 lower teeth
  for (let i = 0; i < 4; i++) {
    const tx = ox + 18 + i * 3, ty = hy + 15;
    px(head, tx, ty, "w0");
    px(head, tx + 1, ty, "w1");
    px(head, tx, ty + 1, "w0");
  }
  px(head, ox + 20, hy + 17 + jOff, "w1");
  px(head, ox + 26, hy + 17 + jOff, "w1");

  // Expressive 4x4 eye with brow shadow, amber iris, pupil & white catchlight
  // Brow shadow
  for (let x = ox + 14; x <= ox + 18; x++) px(head, x, hy + 7, "g3");
  if (blink) {
    for (let x = ox + 14; x <= ox + 17; x++) {
      px(head, x, hy + 9, "g2");
      px(head, x, hy + 10, "g4");
    }
  } else {
    // 4x4 eye socket; pupil shifts 1px right when glancing toward the egg
    const pX = lookRight ? ox + 17 : ox + 16;
    px(head, ox + 14, hy + 8, "e2"); px(head, ox + 15, hy + 8, "e1"); px(head, ox + 16, hy + 8, "e0"); px(head, ox + 17, hy + 8, "e1");
    px(head, ox + 14, hy + 9, "e1"); px(head, ox + 15, hy + 9, "w0"); px(head, ox + 16, hy + 9, "e0"); px(head, ox + 17, hy + 9, "e1");
    px(head, ox + 14, hy + 10, "e1"); px(head, ox + 15, hy + 10, "e0"); px(head, ox + 16, hy + 10, "e1"); px(head, ox + 17, hy + 10, "e2");
    px(head, ox + 14, hy + 11, "e2"); px(head, ox + 15, hy + 11, "e1"); px(head, ox + 16, hy + 11, "e2"); px(head, ox + 17, hy + 11, "g3");
    px(head, pX, hy + 9, "K");
    px(head, pX, hy + 10, "K");
  }

  // Composite outlined dino head onto main grid
  const out = outline(head, "K");
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (out[y][x] !== ".") g[y][x] = out[y][x];
    }
  }

  // Two little clawed dino hands anchored firmly to the sandstone plaque rim (no bob)
  const claws = makeGrid();
  const lh = [
    [ox - 1, oy + 19, "g1"], [ox, oy + 19, "g0"], [ox + 1, oy + 19, "g1"],
    [ox - 2, oy + 20, "g1"], [ox - 1, oy + 20, "g2"], [ox, oy + 20, "g1"], [ox + 1, oy + 20, "g2"], [ox + 2, oy + 20, "g1"],
    [ox - 2, oy + 21, "g2"], [ox - 1, oy + 21, "g3"], [ox, oy + 21, "g2"], [ox + 1, oy + 21, "g3"], [ox + 2, oy + 21, "g2"],
    [ox - 2, oy + 22, "w0"], [ox, oy + 22, "w0"], [ox + 2, oy + 22, "w0"],
    [ox - 2, oy + 23, "w2"], [ox, oy + 23, "w2"], [ox + 2, oy + 23, "w2"],
  ];
  const rh = [
    [ox + 19, oy + 18, "g0"], [ox + 20, oy + 18, "g1"], [ox + 21, oy + 18, "g0"],
    [ox + 18, oy + 19, "g1"], [ox + 19, oy + 19, "g1"], [ox + 20, oy + 19, "g2"], [ox + 21, oy + 19, "g1"], [ox + 22, oy + 19, "g2"],
    [ox + 18, oy + 20, "g2"], [ox + 19, oy + 20, "g3"], [ox + 20, oy + 20, "g2"], [ox + 21, oy + 20, "g3"], [ox + 22, oy + 20, "g2"],
    [ox + 18, oy + 21, "w0"], [ox + 20, oy + 21, "w0"], [ox + 22, oy + 21, "w0"],
    [ox + 18, oy + 22, "w2"], [ox + 20, oy + 22, "w2"], [ox + 22, oy + 22, "w2"],
  ];
  for (const [cx, cy, col] of [...lh, ...rh]) px(claws, cx, cy, col);
  const cOut = outline(claws, "K");
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (cOut[y][x] !== ".") g[y][x] = cOut[y][x];
    }
  }
}

// Speckled dino egg peeking on top-right with 5-tone volume shading, cracks & wobble
function drawEgg(g, baseCx, baseCy, f, pulse) {
  // Periodic wobble build-up across 32 frames:
  // 0..11 calm, 12..15 gentle rock, 16..21 strong wobble, 22..29 crack open, 30..31 settle
  let tilt = 0, shiftX = 0, shiftY = 0;
  if (f >= 12 && f <= 15) {
    const s = (f % 2 === 0 ? 1 : -1);
    tilt = s * 0.08;
  } else if (f >= 16 && f <= 21) {
    const s = (f % 2 === 0 ? 1 : -1);
    tilt = s * 0.17;
    shiftX = s;
    shiftY = (f % 2 === 0 ? -1 : 0);
  } else if (f >= 22 && f <= 29) {
    shiftY = (f === 22 || f === 23) ? -1 : 0;
  }
  const cx = baseCx + shiftX;
  const cy = baseCy + shiftY;
  const cosT = Math.cos(tilt), sinT = Math.sin(tilt);

  const isPeek = f >= 22 && f <= 29;
  const capLift = isPeek ? (f === 22 || f === 29 ? 2 : 3) : 0;

  const eg = makeGrid();
  const rx = 8.8, ry = 10.8;
  for (let y = Math.floor(cy - ry - 4); y <= Math.ceil(cy + ry + 2); y++) {
    for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x++) {
      const du = x - cx, dv = y - cy;
      // Rotate around egg base (cx, cy + 5) so it rocks naturally
      const pv = dv - 5;
      const u = du * cosT - pv * sinT;
      const v = du * sinT + pv * cosT + 5;
      // Zig-zag split line around v = -2
      const zig = ((Math.round(u) + 10) % 4 < 2) ? -2 : -1;
      const isTop = v < zig;
      const sampleV = isTop ? v + capLift : v;
      if (isTop && sampleV >= zig) continue; // gap between lifted cap and lower shell
      const k = 1 + 0.19 * (sampleV / ry);
      const nx = u / (rx * k), ny = sampleV / ry;
      if (Math.pow(Math.abs(nx), 2.15) + Math.pow(Math.abs(ny), 2.15) > 1) continue;
      const d = nx * nx + ny * ny;
      const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, d)));
      const lum = -(nx * 0.5 + ny * 0.55) + nz * 0.65;
      let c = lum > 0.92 ? "o0" : lum > 0.62 ? "o1" : lum > 0.25 ? "o2" : lum > -0.1 ? "o3" : "o4";
      px(eg, x, y, c);
    }
  }
  // Crisp curved specular highlight on upper-left shoulder
  const hlX = Math.round(cx - 3 + tilt * 8);
  px(eg, hlX, cy - 6 - capLift, "w0");
  px(eg, hlX - 1, cy - 5 - capLift, "w0");
  px(eg, hlX - 1, cy - 4 - capLift, "o0");

  // Varied organic speckles
  const spots = [
    [-4, 2, 2, "o3"], [4, -4, 2, "o3"], [4, 3, 2, "o4"],
    [-1, 6, 2, "o4"], [-5, 0, 1, "o3"], [2, 6, 1, "o4"],
    [5, 0, 1, "o4"], [-2, -7, 1, "o2"],
  ];
  for (const [dx, dy, sz, col] of spots) {
    const lift = dy < -2 ? capLift : 0;
    const sx = Math.round(cx + dx + tilt * (dy - 5) * -0.7);
    const sy = cy + dy - lift;
    if (get(eg, sx, sy) !== ".") px(eg, sx, sy, col);
    if (sz === 2) {
      if (get(eg, sx + 1, sy) !== ".") px(eg, sx + 1, sy, col);
      if (get(eg, sx, sy + 1) !== ".") px(eg, sx, sy + 1, col);
    }
  }

  if (isPeek) {
    // Dark interior cavity + cute hatchling eyes peeking out!
    for (let dx = -5; dx <= 5; dx++) {
      for (let dy = -3; dy <= -1; dy++) {
        px(eg, cx + dx, cy + dy, "K");
      }
    }
    const hatchBlink = f === 26;
    if (!hatchBlink) {
      // Left eye + right eye (bright white/amber with tiny dark pupil glancing left)
      px(eg, cx - 3, cy - 2, "e0"); px(eg, cx - 2, cy - 2, "w0");
      px(eg, cx - 3, cy - 1, "K");  px(eg, cx - 2, cy - 1, "e1");
      px(eg, cx + 1, cy - 2, "e0"); px(eg, cx + 2, cy - 2, "w0");
      px(eg, cx + 1, cy - 1, "K");  px(eg, cx + 2, cy - 1, "e1");
    } else {
      px(eg, cx - 3, cy - 2, "g2"); px(eg, cx - 2, cy - 2, "g2");
      px(eg, cx + 1, cy - 2, "g2"); px(eg, cx + 2, cy - 2, "g2");
    }
  } else {
    // Dark zig-zag shell crack across upper-middle of egg
    const crackPts = [
      [-5, -2], [-4, -1], [-3, -1], [-2, -2], [-1, -2],
      [0, -1], [1, -1], [2, -2], [3, -2], [4, -1], [5, -1],
    ];
    for (const [dx, dy] of crackPts) {
      const sx = Math.round(cx + dx + tilt * (dy - 5) * -0.7);
      const sy = cy + dy;
      if (get(eg, sx, sy) !== ".") {
        px(eg, sx, sy, "K");
        if (get(eg, sx, sy + 1) !== ".") px(eg, sx, sy + 1, "o0");
      }
    }
  }

  const out = outline(eg, "K");
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (out[y][x] !== ".") g[y][x] = out[y][x];
    }
  }

  // Intentional tiny shell crumbs & wobble sparks during strong wobble / pop (frames 16..25)
  if (f >= 16 && f <= 25) {
    const t = f - 16; // 0..9
    // Falling shell crumbs on left & right of crack
    if (t <= 6) {
      px(g, baseCx - 10 - Math.floor(t * 0.4), baseCy - 3 + t, t % 2 === 0 ? "o0" : "o1");
      px(g, baseCx + 10 + Math.floor(t * 0.5), baseCy - 4 + t, "o1");
    }
    // Crisp golden pop sparks above the egg when it cracks open (frames 21..24)
    if (f >= 21 && f <= 24) {
      const st = f - 21;
      px(g, baseCx - 8 - st, baseCy - 11 - st, "f0");
      px(g, baseCx + 8 + st, baseCy - 10 - st, "f1");
    }
  }
}

// Small bone accents on the left & right edges of the stone backing (3D shaded)
function drawBone(g, cx, cy) {
  const b = makeGrid();
  for (let x = cx - 4; x <= cx + 4; x++) {
    px(b, x, cy - 1, "w0");
    px(b, x, cy, "w1");
    px(b, x, cy + 1, "w3");
  }
  for (const [ex, ey] of [[cx - 5, cy - 2], [cx - 5, cy + 1], [cx + 4, cy - 2], [cx + 4, cy + 1]]) {
    px(b, ex, ey, "w0"); px(b, ex + 1, ey, "w1");
    px(b, ex, ey + 1, "w2"); px(b, ex + 1, ey + 1, "w3");
  }
  const out = outline(b, "K");
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (out[y][x] !== ".") g[y][x] = out[y][x];
}

// Periodic rising ember sparks (positioned cleanly away from dino face & egg)
function drawEmbers(g, f) {
  const seeds = [
    { x0: 26, y0: 66, drift: 3, phase: 0 },
    { x0: 74, y0: 74, drift: -2, phase: 7 },
    { x0: 112, y0: 76, drift: 3, phase: 14 },
    { x0: 150, y0: 72, drift: -3, phase: 21 },
    { x0: 198, y0: 66, drift: 3, phase: 27 },
    { x0: 92, y0: 62, drift: 2, phase: 11 },
    { x0: 134, y0: 64, drift: -2, phase: 19 },
  ];
  for (const s of seeds) {
    const t = ((f + s.phase) % FRAMES) / FRAMES; // 0..1
    const y = Math.round(s.y0 - t * 66);
    const x = Math.round(s.x0 + Math.sin(t * TAU) * s.drift);
    if (y >= 2 && y < H - 2) {
      const col = t < 0.35 ? "f0" : t < 0.7 ? "f1" : "f2";
      px(g, x, y, col);
      if (t < 0.5) px(g, x, y + 1, "f3");
    }
  }
}

function renderFrame(f) {
  const g = makeGrid();
  const phase = (f / FRAMES) * TAU;
  const pulse = 0.5 + 0.5 * Math.sin(phase); // 0..1 smooth lava glow
  const bob = Math.round(Math.sin(phase) * 0.9); // -1, 0, +1 subtle bob
  const blink = f >= 13 && f <= 15;
  const lookRight = f >= 22 && f <= 29;
  const jawOpen = (f >= 6 && f <= 10) || (f >= 24 && f <= 27);

  // 1. Backing stone slab with lava fissures & claw scratches
  drawBacking(g, pulse);

  // 2. Bone accents on lower corners
  drawBone(g, 24, 68);
  drawBone(g, W - 25, 68);

  // 3. Dino head peeking top-left + egg peeking top-right
  drawDinoHead(g, 36, 1, bob, blink, lookRight, jawOpen);
  drawEgg(g, W - 48, 15, f, pulse);

  // 4. "DINO" in chunky carved sandstone (top row)
  drawWord(g, "DINO", W / 2 + 2, 16, 2, 2, ["s0", "s1", "s2", "s3", "s4", "s5"], 3, 17, 0, f, false);

  // 5. "DANGER" in volcanic magma-carved stone (bottom row)
  drawWord(g, "DANGER", W / 2, 46, 2, 2, ["f0", "f1", "f2", "f3", "f4", "f5"], 4, 41, pulse, f, true);

  // 6. Outer silhouette outline
  const finalG = outline(g, "K");

  // 7. Rising ember sparks (drawn on top so they float freely)
  drawEmbers(finalG, f);

  return finalG;
}

function gridToRgba(g, scale) {
  const sw = W * scale, sh = H * scale;
  const buf = Buffer.alloc(sw * sh * 4);
  for (let y = 0; y < sh; y++) {
    const row = g[Math.floor(y / scale)];
    for (let x = 0; x < sw; x++) {
      const k = row[Math.floor(x / scale)];
      const c = PAL[k];
      if (!c) continue;
      const v = hex(c), o = (y * sw + x) * 4;
      buf[o] = v[0]; buf[o + 1] = v[1]; buf[o + 2] = v[2]; buf[o + 3] = 255;
    }
  }
  return buf;
}

function writeSheet(outFile, frames) {
  const sw = W * frames.length, sh = H;
  const buf = Buffer.alloc(sw * sh * 4);
  for (let f = 0; f < frames.length; f++) {
    const g = frames[f];
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const c = PAL[g[y][x]];
        if (!c) continue;
        const v = hex(c), o = (y * sw + (f * W + x)) * 4;
        buf[o] = v[0]; buf[o + 1] = v[1]; buf[o + 2] = v[2]; buf[o + 3] = 255;
      }
    }
  }
  fs.writeFileSync(outFile, png(sw, sh, buf));
}

function writeGif(outFile, frames, scale = 2, delay = 12) {
  const SW = W * scale, SH = H * scale;
  const keys = Object.keys(PAL);
  const idxMap = new Map();
  const rgbList = [];
  keys.forEach((k) => {
    const col = k === "." ? PAL.bg : PAL[k];
    idxMap.set(k, rgbList.length);
    rgbList.push(hex(col));
  });

  const lzw = (idx) => {
    const clear = 256, eoi = 257;
    let dict = new Map(), size = 9, next = 258, cur = 0, n = 0;
    const o = [];
    const put = (code, bits) => {
      cur |= code << n; n += bits;
      while (n >= 8) { o.push(cur & 255); cur >>>= 8; n -= 8; }
    };
    put(clear, size);
    let w = idx[0];
    for (let i = 1; i < idx.length; i++) {
      const c = idx[i], key = (w << 8) | c;
      if (dict.has(key)) w = dict.get(key);
      else {
        put(w, size);
        dict.set(key, next++);
        if (next > (1 << size) && size < 12) size++;
        if (next >= 4095) { put(clear, size); dict = new Map(); size = 9; next = 258; }
        w = c;
      }
    }
    put(w, size); put(eoi, size);
    if (n > 0) o.push(cur & 255);
    return Buffer.from(o);
  };
  const sub = (b) => {
    const o = [];
    for (let i = 0; i < b.length; i += 255) { const c = b.subarray(i, i + 255); o.push(Buffer.from([c.length]), c); }
    o.push(Buffer.from([0]));
    return Buffer.concat(o);
  };

  const hdr = Buffer.alloc(13);
  hdr.write("GIF89a"); hdr.writeUInt16LE(SW, 6); hdr.writeUInt16LE(SH, 8); hdr[10] = 0xF7;
  const gct = Buffer.alloc(768);
  rgbList.forEach((c, i) => { gct[i * 3] = c[0]; gct[i * 3 + 1] = c[1]; gct[i * 3 + 2] = c[2]; });
  const parts = [hdr, gct, Buffer.from([0x21, 0xFF, 0x0B, ...Buffer.from("NETSCAPE2.0"), 3, 1, 0, 0, 0])];
  const pxBuf = new Uint8Array(SW * SH);

  for (let f = 0; f < frames.length; f++) {
    const g = frames[f];
    for (let y = 0; y < H; y++) {
      for (let dy = 0; dy < scale; dy++) {
        const dstRow = (y * scale + dy) * SW;
        for (let x = 0; x < W; x++) {
          const ci = idxMap.get(g[y][x]) ?? 0;
          const base = dstRow + x * scale;
          for (let dx = 0; dx < scale; dx++) pxBuf[base + dx] = ci;
        }
      }
    }
    parts.push(Buffer.from([0x21, 0xF9, 4, 0, delay, 0, 0, 0]));
    const id = Buffer.alloc(10); id[0] = 0x2C; id.writeUInt16LE(SW, 5); id.writeUInt16LE(SH, 7);
    parts.push(id, Buffer.from([8]), sub(lzw(pxBuf)));
  }
  parts.push(Buffer.from([0x3B]));
  fs.writeFileSync(outFile, Buffer.concat(parts));
}

if (require.main === module) {
  const out = process.argv[2] || "assets/ui/title";
  fs.mkdirSync(out, { recursive: true });
  const frames = Array.from({ length: FRAMES }, (_, f) => renderFrame(f));
  fs.writeFileSync(path.join(out, "logo.png"), png(W * SC, H * SC, gridToRgba(frames[0], SC)));
  writeSheet(path.join(out, "logo_sheet.png"), frames);
  writeGif(path.join(out, "logo_preview.gif"), frames, 2, 12);
  console.log("ok", FRAMES, "frames", `${W}x${H}`, "-> " + out);
}

module.exports = { renderFrame, W, H, FRAMES, PAL };
