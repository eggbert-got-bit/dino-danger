// Animated pick-screen background (v2: 640x360, 40-colour 16-bit dusk dig-site).
// Exports: W, H, FRAMES, PAL, PAL_RGB, frame(f) -> Uint8Array(W * H) of palette indices.

const W = 640, H = 360, FRAMES = 48, TAU = Math.PI * 2;
const WATER_Y = 244, GROUND_Y = 274;

// 40-colour cohesive dusk palette (cool moonlight top-left + warm volcano glow right)
const PAL = [
  // 0..6: Sky dusk gradient
  "#0a1020", "#121c33", "#1c2842", "#2a3450", "#443b52", "#6b4548", "#985542",
  // 7..9: Moon & stars
  "#eef2dc", "#c6d0c4", "#94a2a6",
  // 10..14: Clouds & smoke (dark top -> orange underlit)
  "#181722", "#2b2736", "#463d52", "#7d4a44", "#c4683b",
  // 15..23: Volcano rock & lava
  "#14111b", "#241d2b", "#382b3b", "#523b46", "#78332c",
  "#b83824", "#e8641e", "#ffb02e", "#fff294",
  // 24..27: Midground misty hills & water
  "#243348", "#172636", "#0e1c2b", "#1a2f42",
  // 28..32: Foreground foliage & grass
  "#0c1714", "#162c22", "#254832", "#3d6b3e", "#688f46",
  // 33..39: Ground strata, trunks & fossils
  "#201412", "#36221c", "#4f3224", "#6e4830", "#9e8362", "#d6c39c", "#f2e8cc",
];

const PAL_RGB = PAL.map((h) => [
  parseInt(h.slice(1, 3), 16),
  parseInt(h.slice(3, 5), 16),
  parseInt(h.slice(5, 7), 16),
]);

// Deterministic hash [0, 1)
function rnd(a, b = 0) {
  const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
  return s - Math.floor(s);
}

// 4x4 Bayer matrix normalized [0..15] for clean hand-placed-style band dithering
const BAYER = [
  0, 8, 2, 10,
  12, 4, 14, 6,
  3, 11, 1, 9,
  15, 7, 13, 5,
];
const bayer = (x, y) => BAYER[((y & 3) << 2) | (x & 3)] / 16;

function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

// Drawing helpers on a Uint8Array(W * H)
function mkBuf(fill = 0) {
  const b = new Uint8Array(W * H);
  if (fill) b.fill(fill);
  return b;
}

function px(buf, x, y, c) {
  x = Math.round(x); y = Math.round(y);
  if (x >= 0 && x < W && y >= 0 && y < H) buf[y * W + x] = c;
}

function disc(buf, cx, cy, r, c) {
  const r2 = r * r;
  const x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(W - 1, Math.ceil(cx + r));
  const y0 = Math.max(0, Math.floor(cy - r)), y1 = Math.min(H - 1, Math.ceil(cy + r));
  for (let y = y0; y <= y1; y++) {
    const dy = y - cy;
    for (let x = x0; x <= x1; x++) {
      const dx = x - cx;
      if (dx * dx + dy * dy <= r2) buf[y * W + x] = c;
    }
  }
}

function ell(buf, cx, cy, rx, ry, c) {
  const x0 = Math.max(0, Math.floor(cx - rx)), x1 = Math.min(W - 1, Math.ceil(cx + rx));
  const y0 = Math.max(0, Math.floor(cy - ry)), y1 = Math.min(H - 1, Math.ceil(cy + ry));
  for (let y = y0; y <= y1; y++) {
    const ny = (y - cy) / ry;
    for (let x = x0; x <= x1; x++) {
      const nx = (x - cx) / rx;
      if (nx * nx + ny * ny <= 1) buf[y * W + x] = c;
    }
  }
}

function line(buf, x0, y0, x1, y1, c, r = 0) {
  const dx = x1 - x0, dy = y1 - y0;
  const steps = Math.max(Math.abs(dx), Math.abs(dy), 1);
  for (let i = 0; i <= steps; i++) {
    const x = x0 + (dx * i) / steps;
    const y = y0 + (dy * i) / steps;
    if (r <= 0.5) px(buf, x, y, c);
    else disc(buf, x, y, r, c);
  }
}

// --- 1. STATIC SKY + MOON ---
const MOON_X = 78, MOON_Y = 54, MOON_R = 22;

const staticSky = (() => {
  const b = mkBuf(0);
  for (let y = 0; y < WATER_Y + 4; y++) {
    for (let x = 0; x < W; x++) {
      // Base vertical dusk progression
      let t = y / (WATER_Y + 4);
      // Warm glow radiating from volcano crater (534, 126)
      const vx = (x - 534) / 230, vy = (y - 165) / 150;
      const vGlow = Math.max(0, 1 - Math.hypot(vx, vy));
      t = clamp(t * 0.88 + vGlow * vGlow * 0.42, 0, 1);

      const scaled = t * 6; // 0..6 across indices 0..6
      const band = Math.min(5, Math.floor(scaled));
      const frac = scaled - band;
      // Clean narrow dither ONLY near band edges (frac > 0.72)
      let c = band;
      if (frac > 0.72) {
        const u = (frac - 0.72) / 0.28;
        if (bayer(x, y) < u) c = band + 1;
      }
      b[y * W + x] = c;
    }
  }

  // Soft moon halo (subtle checkerboard ring)
  for (let y = MOON_Y - 34; y <= MOON_Y + 34; y++) {
    for (let x = MOON_X - 34; x <= MOON_X + 34; x++) {
      if (x < 0 || x >= W || y < 0 || y >= H) continue;
      const d = Math.hypot(x - MOON_X, y - MOON_Y);
      if (d > MOON_R && d < MOON_R + 10) {
        const u = 1 - (d - MOON_R) / 10;
        if (u > 0.45 && ((x + y) & 1) === 0) {
          b[y * W + x] = Math.min(3, b[y * W + x] + 1);
        }
      }
    }
  }

  // Moon disc with shading (bright top-left, slightly cooler bottom-right)
  for (let y = MOON_Y - MOON_R; y <= MOON_Y + MOON_R; y++) {
    for (let x = MOON_X - MOON_R; x <= MOON_X + MOON_R; x++) {
      const dx = x - MOON_X, dy = y - MOON_Y;
      const d = Math.hypot(dx, dy);
      if (d <= MOON_R) {
        // Subtle shade toward bottom-right
        const shade = (dx * 0.6 + dy * 0.8) / MOON_R;
        let c = 7;
        if (shade > 0.48) c = 8;
        else if (shade > 0.34 && ((x + y) & 1) === 0) c = 8;
        b[y * W + x] = c;
      }
    }
  }

  // Hand-placed moon craters (dark inner crescent, mid bowl, bright rim)
  const craters = [
    [-7, -5, 5.2],
    [6, -8, 3.8],
    [9, 4, 5.5],
    [-4, 9, 4.2],
    [1, 1, 2.8],
    [-12, 4, 2.6],
    [2, -13, 2.2],
  ];
  for (const [ox, oy, r] of craters) {
    const cx = MOON_X + ox, cy = MOON_Y + oy;
    for (let y = Math.floor(cy - r - 1); y <= Math.ceil(cy + r + 1); y++) {
      for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) {
        if (Math.hypot(x - MOON_X, y - MOON_Y) > MOON_R - 1) continue;
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r) {
          const inner = Math.hypot(x - (cx + 1.2), y - (cy + 1.2));
          b[y * W + x] = inner > r * 0.82 ? 9 : 8;
        }
      }
    }
  }
  return b;
})();

// --- 2. STARS (~64 stars of 2 sizes) ---
const STARS = (() => {
  const list = [];
  for (let i = 0; i < 64; i++) {
    const x = Math.floor(rnd(i, 1) * (W - 20)) + 10;
    const y = Math.floor(rnd(i, 2) * 145) + 6;
    // Avoid moon and volcano smoke area
    if (Math.hypot(x - MOON_X, y - MOON_Y) < MOON_R + 12) continue;
    if (x > 475 && y > 75) continue;
    list.push({
      x, y,
      big: rnd(i, 3) > 0.72,
      phase: rnd(i, 4) * TAU,
      speed: rnd(i, 5) > 0.5 ? 1 : 2,
    });
  }
  return list;
})();

function drawStars(buf, tNorm) {
  for (const s of STARS) {
    const tw = 0.5 + 0.5 * Math.sin(tNorm * TAU * s.speed + s.phase);
    if (s.big) {
      const c = tw > 0.65 ? 7 : tw > 0.3 ? 8 : 9;
      px(buf, s.x, s.y, c);
      if (tw > 0.55) {
        const arm = tw > 0.8 ? 8 : 9;
        px(buf, s.x - 1, s.y, arm);
        px(buf, s.x + 1, s.y, arm);
        px(buf, s.x, s.y - 1, arm);
        px(buf, s.x, s.y + 1, arm);
      }
    } else {
      if (tw > 0.2) px(buf, s.x, s.y, tw > 0.75 ? 7 : tw > 0.45 ? 8 : 9);
    }
  }
}

// --- 3. WISPY LAYERED CLOUDS (lit orange underneath near volcano) ---
const CLOUDS = [
  { x: 155, y: 42, w: 88, h: 15, speed: 1, seed: 1 },
  { x: 325, y: 34, w: 108, h: 17, speed: 1, seed: 2 },
  { x: 475, y: 54, w: 94, h: 15, speed: 1, seed: 3 },
  { x: 215, y: 94, w: 82, h: 12, speed: 2, seed: 4 },
  { x: 395, y: 84, w: 98, h: 14, speed: 1, seed: 5 },
  { x: 18,  y: 112, w: 74, h: 11, speed: 1, seed: 6 },
];

function drawClouds(buf, tNorm) {
  for (const cl of CLOUDS) {
    const span = W + cl.w * 2;
    const cx = ((cl.x + tNorm * span * cl.speed) % span) - cl.w;
    // Asymmetric multi-puff wispy cloud silhouette (no pancake UFOs)
    const puffs = [
      [-cl.w * 0.44,  2, cl.w * 0.16, cl.h * 0.32],
      [-cl.w * 0.28,  0, cl.w * 0.22, cl.h * 0.62],
      [-cl.w * 0.10, -4, cl.w * 0.25, cl.h * 0.92],
      [ cl.w * 0.12, -2, cl.w * 0.27, cl.h * 0.78],
      [ cl.w * 0.30,  1, cl.w * 0.21, cl.h * 0.48],
      [ cl.w * 0.46,  2, cl.w * 0.15, cl.h * 0.28],
    ];
    const x0 = Math.max(0, Math.floor(cx - cl.w * 0.68));
    const x1 = Math.min(W - 1, Math.ceil(cx + cl.w * 0.68));
    const y0 = Math.max(0, Math.floor(cl.y - cl.h));
    const y1 = Math.min(WATER_Y - 1, Math.ceil(cl.y + 4));

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        // Slightly wavy cloud base
        const baseWob = Math.sin(x * 0.14 + cl.seed) * 1.4;
        if (y > cl.y + 2 + baseWob) continue;
        let inside = false;
        let maxD = 1;
        for (const [ox, oy, rx, ry] of puffs) {
          const d = Math.hypot((x - (cx + ox)) / rx, (y - (cl.y + oy)) / ry);
          if (d < 1) { inside = true; if (d < maxD) maxD = d; }
        }
        if (!inside) continue;
        // Soft wispy dithered edges
        if (maxD > 0.78 && bayer(x, y) < (maxD - 0.78) / 0.22) continue;

        // Lighting: warm orange underlit on volcano side (x > 240), cool slate top
        const vProx = clamp((x - 210) / 300, 0, 1);
        const relY = (y - (cl.y - cl.h)) / (cl.h + 3);
        let c = 11;
        if (relY > 0.72) {
          c = vProx > 0.52 ? 14 : vProx > 0.2 ? 13 : 12;
        } else if (relY > 0.46) {
          c = vProx > 0.58 ? 13 : 12;
        } else {
          c = 11;
        }
        buf[y * W + x] = c;
      }
    }
  }
}

// --- 4. VOLCANO (faceted rock, ridges, gullies, crater, lava rivers, smoke) ---
const VOLC_X = 534, VOLC_TOP = 114, CRATER_RX = 28, CRATER_RY = 7;

// Volcano silhouette X bounds at row y (y from VOLC_TOP to WATER_Y)
function volcBounds(y) {
  const t = clamp((y - VOLC_TOP) / (WATER_Y - VOLC_TOP), 0, 1);
  // Asymmetric volcanic cone with jagged craggy shoulders, rock outcrops, and irregular ridgeline
  const leftShoulder = Math.exp(-Math.pow((t - 0.54) / 0.12, 2)) * 18
    + Math.exp(-Math.pow((t - 0.24) / 0.06, 2)) * 8
    + Math.exp(-Math.pow((t - 0.78) / 0.08, 2)) * 11;
  const rightShoulder = Math.exp(-Math.pow((t - 0.40) / 0.11, 2)) * 13
    + Math.exp(-Math.pow((t - 0.68) / 0.07, 2)) * 9;
  const cragL = Math.floor(Math.sin(t * 23) * 3.5 + Math.cos(t * 51) * 2.2) + Math.sin(t * 9) * 3.2;
  const cragR = Math.floor(Math.sin(t * 19 + 1.1) * 3.0 + Math.cos(t * 43 + 0.5) * 1.8);
  const leftSlope = VOLC_X - CRATER_RX - Math.pow(t, 1.14) * 150 - leftShoulder + cragL;
  const rightSlope = VOLC_X + CRATER_RX + Math.pow(t, 1.09) * 118 + rightShoulder + cragR;
  return [leftSlope, rightSlope];
}

// Compute terrain surface Y at column x: volcano silhouette top Y if over cone, else WATER_Y
const volcTopY = new Int16Array(W).fill(WATER_Y);
(() => {
  for (let y = VOLC_TOP; y <= WATER_Y; y++) {
    const [lx, rx] = volcBounds(y);
    const x0 = Math.max(0, Math.floor(lx));
    const x1 = Math.min(W - 1, Math.ceil(rx));
    for (let x = x0; x <= x1; x++) {
      if (volcTopY[x] === WATER_Y) volcTopY[x] = y;
    }
  }
})();

function volcSurfaceY(x) {
  const xi = clamp(Math.round(x), 0, W - 1);
  return volcTopY[xi];
}

// Broken crater rim height profile (in px offset from VOLC_TOP) across normalized nx in [-1..1]
function craterRimOffset(nx, isBack) {
  if (isBack) {
    // Taller jagged back wall with two craggy peaks
    return -5.5 - Math.cos(nx * Math.PI * 0.5) * 4.5
      + Math.sin(nx * 9.5 + 0.6) * 2.1 + Math.cos(nx * 19) * 1.1;
  }
  // Broken front lip with a lava-breach notch on left-center (nx ~ -0.35) and right-center (nx ~ 0.35)
  const breachL = Math.exp(-Math.pow((nx + 0.35) / 0.18, 2)) * 3.8;
  const breachR = Math.exp(-Math.pow((nx - 0.36) / 0.15, 2)) * 2.6;
  return 1.5 + Math.cos(nx * Math.PI * 0.5) * 2.2
    + Math.sin(nx * 11.2 - 0.4) * 1.3 + breachL + breachR;
}

// Precompute static faceted volcano rock (base without animated lava pulses)
// Stores: -1 if outside volcano, else palette index
const volcStatic = new Int8Array(W * H).fill(-1);
// Also store lava river mask: 0 = none, 1 = bank glow, 2 = river edge, 3 = river core
const lavaMask = new Uint8Array(W * H);

(() => {
  // 6 angular radial ridges from crater rim down to base (uneven spacing for natural geology)
  const ridges = [-0.78, -0.46, -0.14, 0.12, 0.44, 0.76];

  for (let y = VOLC_TOP; y <= WATER_Y + 2; y++) {
    const [lx, rx] = volcBounds(y);
    const t = clamp((y - VOLC_TOP) / (WATER_Y - VOLC_TOP), 0, 1);
    const xi0 = Math.max(0, Math.floor(lx));
    const xi1 = Math.min(W - 1, Math.ceil(rx));
    for (let x = xi0; x <= xi1; x++) {
      // Normalized horizontal coordinate across cone [-1..1]
      const u = ((x - lx) / Math.max(1, rx - lx)) * 2 - 1;
      // Find nearest ridge with angular kinks (piecewise-linear feel instead of smooth sine)
      let bestDist = 99, side = 0, ridgeIdx = 0;
      for (let i = 0; i < ridges.length; i++) {
        const kink = Math.sin(t * 11 + i * 2.3) * 0.045 + Math.sin(t * 27 + i * 4.1) * 0.018;
        const rPos = ridges[i] + kink;
        const d = u - rPos;
        if (Math.abs(d) < bestDist) {
          bestDist = Math.abs(d);
          side = d < 0 ? -1 : 1;
          ridgeIdx = i;
        }
      }

      // Facet shading: strong value contrast between lit planes and deep shadow gullies
      let c = 16;
      if (side < 0) {
        if (bestDist < 0.045) c = 18;
        else if (bestDist < 0.14) c = 17;
        else c = 16;
      } else {
        // Deep shadow gully right beside the ridge crest
        c = bestDist > 0.04 ? 15 : 16;
      }

      // Cool moonlight rim on outer left facets (stronger contrast against shadow gullies)
      if (u < -0.45 && side < 0 && bestDist < 0.09 && t > 0.10) {
        c = bestDist < 0.035 ? 3 : 24;
      }

      // Warm crater/lava glow reflected on upper & central lit rock faces
      if (t < 0.34) {
        const glow = 1 - t / 0.34;
        if (glow > 0.52 && side < 0 && bestDist < 0.16) c = 19;
        else if (glow > 0.25 && c === 18) c = 19;
      } else if (u > -0.35 && u < 0.45 && side < 0 && bestDist < 0.04) {
        c = 19; // warm lava-lit ridge crests in the central valley
      }

      // Sloped volcanic strata lines (layered lava-flow ledges)
      const strataPhase = (y * 0.34 + (u < 0 ? u * 11 : -u * 9) + Math.sin(x * 0.06) * 2.2) % 9;
      if (strataPhase < 1.1 && side < 0 && t > 0.16) c = (c === 17 ? 18 : c === 16 ? 17 : c);
      else if (strataPhase > 7.8 && side > 0 && t > 0.16) c = 15;

      // Ash dusting on upper-slope upward-facing ledges (cool grey-violet ash)
      if (t > 0.06 && t < 0.38 && strataPhase < 0.9 && side < 0 && u < -0.15) {
        if (((x * 3 + y * 5) & 3) === 0) c = 12;
      }

      // Craggy rock micro-texture & cracks
      const crackNoise = Math.sin(x * 0.23 + y * 0.41 + ridgeIdx) * Math.cos(x * 0.11 - y * 0.37);
      if (crackNoise < -0.80 && t > 0.12) c = 15;
      else if (crackNoise > 0.84 && side < 0) c = 18;

      // Outline on left/right silhouette edges + cool moonlight rim-light on left slope
      if (x <= xi0 + 1 || x >= xi1 - 1) {
        c = 15;
      } else if (x <= xi0 + 5 && t > 0.06) {
        c = (x <= xi0 + 3) ? 3 : 24;
      }

      volcStatic[y * W + x] = c;
    }
  }

  // Scree & angular basalt boulders piled along the volcano base near the waterline
  for (let i = 0; i < 42; i++) {
    const isBig = i < 14;
    const t = (isBig ? 0.88 : 0.80) + rnd(i, 91) * (isBig ? 0.11 : 0.19);
    const by = Math.round(VOLC_TOP + t * (WATER_Y - VOLC_TOP));
    const [lx, rx] = volcBounds(by);
    const bx = Math.round(lx + 4 + rnd(i, 92) * Math.max(8, rx - lx - 8));
    const brx = isBig ? (3.5 + rnd(i, 93) * 4.0) : (1.5 + rnd(i, 93) * 2.5);
    const bry = isBig ? (2.2 + rnd(i, 94) * 2.6) : (1.0 + rnd(i, 94) * 1.6);
    const onLeft = bx < VOLC_X - 45;
    for (let dy = -Math.ceil(bry) - 1; dy <= Math.ceil(bry) + 1; dy++) {
      for (let dx = -Math.ceil(brx) - 1; dx <= Math.ceil(brx) + 1; dx++) {
        const pxX = bx + dx, pxY = by + dy;
        if (pxX < 0 || pxX >= W || pxY < VOLC_TOP || pxY > WATER_Y + 1) continue;
        const d = (dx / brx) ** 2 + (dy / bry) ** 2;
        if (d <= 1) {
          let bc = 17;
          if (dy < -bry * 0.25 && dx < brx * 0.2) bc = onLeft ? 24 : 18;
          else if (dy < 0 && dx < 0) bc = 18;
          else if (dy > bry * 0.25) bc = 15;
          else bc = 16;
          volcStatic[pxY * W + pxX] = bc;
        } else if (d <= 1.48 && volcStatic[pxY * W + pxX] >= 0) {
          volcStatic[pxY * W + pxX] = 15;
        }
      }
    }
  }

  // Carve 4 branching lava rivers that thin out downslope + glowing ember pools
  // lavaMask: 0=none, 1=bank glow, 2=cooled crust edge, 3=river orange edge, 4=molten core, 5=ember pool
  const mainLeft = (t) => VOLC_X - 10 - t * 62 + Math.sin(t * 9.5) * 6.5 + Math.sin(t * 19) * 2.2;
  const splitL = mainLeft(0.34);
  const splitM = mainLeft(0.56);
  const rivers = [
    // Main left-center river
    { fn: mainLeft, w0: 3.8, t0: 0.0, t1: 1.0 },
    // Center-right river
    { fn: (t) => VOLC_X + 13 + t * 40 + Math.sin(t * 9 + 1.5) * 7, w0: 2.8, t0: 0.0, t1: 1.0 },
    // Left branch splitting cleanly off main river at t=0.34 (no figure-8 crossover)
    { fn: (t) => splitL - (t - 0.34) * 96 + Math.sin((t - 0.34) * 11) * 3.2, w0: 2.4, t0: 0.34, t1: 1.0 },
    // Thin middle tendril splitting cleanly to the right off main river at t=0.56
    { fn: (t) => splitM + (t - 0.56) * 28 + Math.sin((t - 0.56) * 15) * 2.2, w0: 1.5, t0: 0.56, t1: 0.94 },
  ];

  for (let y = VOLC_TOP + 3; y <= WATER_Y - 1; y++) {
    const t = (y - VOLC_TOP) / (WATER_Y - VOLC_TOP);
    const [lx, rx] = volcBounds(y);
    for (let r = 0; r < rivers.length; r++) {
      const rv = rivers[r];
      if (t < rv.t0 || t > rv.t1) continue;
      const cx = rv.fn(t);
      if (cx < lx + 4 || cx > rx - 4) continue;
      const localT = (t - rv.t0) / Math.max(0.01, rv.t1 - rv.t0);
      const halfW = Math.max(0.85, rv.w0 * (1 - localT * 0.52));
      for (let dx = -8; dx <= 8; dx++) {
        const x = Math.round(cx + dx);
        if (x < 0 || x >= W) continue;
        if (volcStatic[y * W + x] < 0) continue;
        const ad = Math.abs(dx);
        const idx = y * W + x;
        if (ad <= halfW * 0.5) {
          lavaMask[idx] = Math.max(lavaMask[idx], 4);
        } else if (ad <= halfW) {
          lavaMask[idx] = Math.max(lavaMask[idx], 3);
        } else if (ad <= halfW + 1.35) {
          lavaMask[idx] = Math.max(lavaMask[idx], 2); // dark cooled crust edge
        } else if (ad <= halfW + 4.2) {
          lavaMask[idx] = Math.max(lavaMask[idx], 1); // warm ember glow on nearby rock
        }
      }
    }
  }

  // Glowing ember pools at branch junction and waterline deltas
  const pools = [
    [VOLC_X - 31, VOLC_TOP + Math.round((WATER_Y - VOLC_TOP) * 0.34), 6.5, 3.2],
    [VOLC_X - 72, WATER_Y - 3, 9.0, 3.5],
    [VOLC_X - 102, WATER_Y - 2, 6.5, 2.8],
    [VOLC_X + 51, WATER_Y - 2, 6.0, 2.6],
  ];
  for (const [px0, py0, prx, pry] of pools) {
    for (let dy = -Math.ceil(pry) - 2; dy <= Math.ceil(pry) + 2; dy++) {
      for (let dx = -Math.ceil(prx) - 2; dx <= Math.ceil(prx) + 2; dx++) {
        const x = Math.round(px0 + dx), y = Math.round(py0 + dy);
        if (x < 0 || x >= W || y < VOLC_TOP || y > WATER_Y) continue;
        if (volcStatic[y * W + x] < 0) continue;
        const d = (dx / prx) ** 2 + (dy / pry) ** 2;
        const idx = y * W + x;
        if (d <= 0.55) lavaMask[idx] = 5;
        else if (d <= 1.0) lavaMask[idx] = Math.max(lavaMask[idx], 3);
        else if (d <= 1.5) lavaMask[idx] = Math.max(lavaMask[idx], 2);
      }
    }
  }
})();

// Precompute rising smoke puffs (layered organic billows over 48 frames)
const SMOKE_PUFFS = Array.from({ length: 24 }, (_, i) => ({
  offset: i / 24,
  wobble: (rnd(i, 31) - 0.5) * 18,
  sizeMul: 0.85 + rnd(i, 32) * 0.45,
  subOffX: (rnd(i, 33) - 0.5) * 14,
  subOffY: (rnd(i, 34) - 0.5) * 10,
}));

function drawSmoke(buf, tNorm) {
  const items = SMOKE_PUFFS.map((p) => {
    const age = (p.offset + tNorm) % 1;
    return { ...p, age };
  }).sort((a, b) => b.age - a.age);

  const burstGlow = Math.max(0, Math.sin((tNorm - 0.15) * TAU) - 0.5) * 0.6;

  for (const p of items) {
    const a = p.age;
    // Start right inside the crater mouth so there is zero gap
    const cx0 = VOLC_X + a * 138 + Math.sin(a * TAU * 1.5 + p.wobble) * 9 + p.wobble * a;
    const cy0 = VOLC_TOP + 1 - a * 158;
    const r0 = (10 + a * 29) * p.sizeMul;

    // 3 overlapping cauliflower lobes per billow for distinct sculpted smoke clouds
    const subs = [
      [cx0, cy0, r0],
      [cx0 + p.subOffX * (0.45 + a), cy0 + p.subOffY * (0.45 + a) - r0 * 0.22, r0 * 0.76],
      [cx0 - p.subOffX * (0.35 + a * 0.7), cy0 + r0 * 0.18, r0 * 0.66],
    ];
    for (const [cx, cy, r] of subs) {
      if (cy + r < -5 || cx - r > W + 5) continue;
      const x0 = Math.max(0, Math.floor(cx - r - 1));
      const x1 = Math.min(W - 1, Math.ceil(cx + r + 1));
      const y0 = Math.max(0, Math.floor(cy - r - 1));
      const y1 = Math.min(VOLC_TOP + 3, Math.ceil(cy + r + 1));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = x - cx, dy = y - cy;
          const d = Math.hypot(dx, dy) / r;
          if (d > 1) continue;
          if (d > 0.80 && bayer(x, y) < (d - 0.80) / 0.20) continue;

          const under = dy / r; // -1 top .. +1 bottom
          const leftness = -dx / r; // +1 left .. -1 right
          const heat = Math.max(0, 1 - a * 1.28) + burstGlow * (1 - a);
          let c = 11;
          // Rich pyroclastic underside glow near crater, fading to warm ember-brown higher up
          if (under > 0.34 && heat > 0.78) c = 22;
          else if (under > 0.28 && heat > 0.52) c = 21;
          else if (under > 0.16 && heat > 0.16) c = heat > 0.40 ? 14 : 13;
          else if (under > 0.02 && heat > 0.32) c = 13;
          // Sculpted lobe shading: dark shadow core, cool moonlit top-left highlight
          else if (leftness > 0.35 && under < 0.05 && d > 0.45) c = 12;
          else if (under < -0.22 || (d < 0.52 && under < 0.12)) c = 10;
          else c = 11;
          buf[y * W + x] = c;
        }
      }
    }
  }

  // Volcanic lightning bolt flickering inside the ash plume during eruption peak (frames 16, 17, 19)
  const fIdx = Math.round(tNorm * FRAMES) % FRAMES;
  if (fIdx === 16 || fIdx === 17 || fIdx === 19) {
    const bolt = [
      [VOLC_X + 18, VOLC_TOP - 8],
      [VOLC_X + 28, VOLC_TOP - 24],
      [VOLC_X + 22, VOLC_TOP - 36],
      [VOLC_X + 38, VOLC_TOP - 54],
      [VOLC_X + 33, VOLC_TOP - 68],
      [VOLC_X + 49, VOLC_TOP - 84],
    ];
    const col = fIdx === 17 ? 7 : 23;
    for (let i = 0; i < bolt.length - 1; i++) {
      line(buf, bolt[i][0], bolt[i][1], bolt[i + 1][0], bolt[i + 1][1], col, 0);
      if (fIdx === 17) line(buf, bolt[i][0] + 1, bolt[i][1], bolt[i + 1][0] + 1, bolt[i + 1][1], 22, 0);
    }
    // Short fork branch
    line(buf, bolt[2][0], bolt[2][1], bolt[2][0] - 11, bolt[2][1] - 12, 22, 0);
    line(buf, bolt[3][0], bolt[3][1], bolt[3][0] + 14, bolt[3][1] - 9, 22, 0);
  }
}

function drawVolcano(buf, f, tNorm) {
  const pulse = 0.5 + 0.5 * Math.sin(tNorm * TAU * 2);

  // Draw volcano rock + flowing lava rivers
  for (let y = VOLC_TOP; y <= WATER_Y + 2; y++) {
    const rowOff = y * W;
    for (let x = 360; x < W; x++) {
      const base = volcStatic[rowOff + x];
      if (base < 0) continue;
      const lm = lavaMask[rowOff + x];
      if (lm === 0) {
        buf[rowOff + x] = base;
      } else if (lm === 1) {
        // Reflected ember glow on adjacent rock
        buf[rowOff + x] = (pulse > 0.45 || ((x + y) & 1) === 0) ? 19 : base;
      } else if (lm === 2) {
        // Dark cooled basalt crust edge framing the molten river
        buf[rowOff + x] = ((x + y) % 5 === 0) ? 19 : 15;
      } else if (lm === 3) {
        // River crust / orange edge with bold travelling pulses (24px wavelength, seamless over 48 frames)
        const flow = ((y - f * 2 + (x & 3)) % 24 + 24) % 24;
        buf[rowOff + x] = flow < 5 ? 22 : flow < 11 ? 21 : 20;
      } else if (lm === 4) {
        // Hot flowing molten core with bright travelling magma slugs
        const flow = ((y - f * 2) % 24 + 24) % 24;
        buf[rowOff + x] = flow < 4 ? 23 : flow < 10 ? 22 : flow < 17 ? 21 : 20;
      } else {
        // Churning glowing ember pool
        const churn = Math.sin(x * 0.55 + tNorm * TAU * 2) * Math.cos(y * 0.7 - tNorm * TAU * 2);
        buf[rowOff + x] = churn > 0.30 ? 23 : churn > -0.20 ? 22 : 21;
      }
    }
  }

  // Broken jagged crater rim + glowing lava lake
  for (let x = VOLC_X - CRATER_RX - 6; x <= VOLC_X + CRATER_RX + 6; x++) {
    const nx = (x - VOLC_X) / (CRATER_RX + 2);
    if (Math.abs(nx) > 1) continue;
    const backTop = Math.round(VOLC_TOP + craterRimOffset(nx, true));
    const frontLip = Math.round(VOLC_TOP + craterRimOffset(nx, false));
    const lakeTop = Math.round(VOLC_TOP - Math.sqrt(Math.max(0, 1 - nx * nx)) * (CRATER_RY - 1.5));
    const lakeBot = Math.round(VOLC_TOP + Math.sqrt(Math.max(0, 1 - nx * nx)) * (CRATER_RY - 0.5));

    // Back craggy caldera wall behind the lava lake
    for (let y = backTop; y < lakeTop; y++) {
      let c = 15;
      if (y === backTop) c = nx < -0.1 ? 3 : 15; // cool moonlight on left peak
      else if (y >= lakeTop - 2) c = 19; // warm glow from lake below
      else if (y <= backTop + 2 && nx < 0.1) c = 17;
      else c = 16;
      px(buf, x, y, c);
    }

    // Churning lava lake inside crater (floating dark crust islands + bright bubbling veins)
    for (let y = lakeTop; y <= Math.min(lakeBot, frontLip - 1); y++) {
      const ny = (y - VOLC_TOP) / CRATER_RY;
      const d = nx * nx + ny * ny;
      const wave1 = Math.sin(x * 0.35 + tNorm * TAU * 2) * Math.cos(y * 0.85 - tNorm * TAU * 2);
      const wave2 = Math.sin(x * 0.72 - y * 0.6 + tNorm * TAU * 3);
      const burst = Math.max(0, Math.sin((tNorm - 0.15) * TAU) - 0.55) * 2.2; // periodic eruption surge
      let c = 21;
      if (wave1 < -0.45 && d > 0.18 && burst < 0.3) c = 20; // cooled crust island
      else if (d < 0.35 && (pulse > 0.4 || wave2 > 0.35 || burst > 0.4)) c = 23;
      else if (d < 0.62 || wave1 > 0.25 || burst > 0.2) c = 22;
      px(buf, x, y, c);
    }

    // Broken front crater lip (notched where lava spills out)
    const lipThick = (Math.abs(nx + 0.35) < 0.16 || Math.abs(nx - 0.36) < 0.14) ? 1 : 3;
    for (let dy = 0; dy < lipThick; dy++) {
      const y = frontLip + dy;
      let c = dy === 0 ? (lipThick === 1 ? 21 : 20) : (dy === 1 ? 18 : 16);
      if (nx < -0.55 && dy === 1) c = 3; // moonlit left rim shoulder
      px(buf, x, y, c);
    }
  }

  // Subtle animated heat-haze shimmer directly above the crater
  for (let y = VOLC_TOP - 22; y < VOLC_TOP - 3; y++) {
    const hT = (VOLC_TOP - 3 - y) / 19;
    const shift = Math.round(Math.sin(y * 0.7 - tNorm * TAU * 3) * (1 - hT) * 1.6);
    if (shift === 0) continue;
    const x0 = VOLC_X - CRATER_RX + 4;
    const x1 = VOLC_X + CRATER_RX - 4;
    const row = buf.slice(y * W + x0, y * W + x1 + 1);
    for (let x = x0; x <= x1; x++) {
      const src = clamp(x - x0 + shift, 0, row.length - 1);
      buf[y * W + x] = row[src];
    }
  }

  // Periodic eruption burst (bright lava fountain at crater mouth)
  const burstPhase = (tNorm + 0.72) % 1; // 0..1; active during 0..0.44
  if (burstPhase < 0.44) {
    const bp = burstPhase / 0.44; // 0..1
    // Bright fountain core at crater mouth during early surge
    if (bp < 0.55) {
      const fh = Math.round(Math.sin((bp / 0.55) * Math.PI) * 14);
      for (let dy = 0; dy < fh; dy++) {
        const fw = Math.max(1, Math.round((1 - dy / (fh + 1)) * 6));
        for (let dx = -fw; dx <= fw; dx++) {
          px(buf, VOLC_X + dx + Math.round(Math.sin(dy + f) * 1.2), VOLC_TOP - 2 - dy, dy < fh * 0.45 ? 23 : 22);
        }
      }
    }
  }

  // Molten drips & waterline delta splashes (seamless 48-frame loop)
  const splashes = [
    [VOLC_X - 72, WATER_Y - 3, 0.0],
    [VOLC_X - 102, WATER_Y - 2, 0.33],
    [VOLC_X + 51, WATER_Y - 2, 0.66],
    [VOLC_X - 31, VOLC_TOP + Math.round((WATER_Y - VOLC_TOP) * 0.34), 0.18],
  ];
  for (const [sx, sy, ph] of splashes) {
    for (let k = 0; k < 3; k++) {
      const sp = (tNorm * 2 + ph + k * 0.33) % 1;
      if (sp < 0.55) {
        const u = sp / 0.55;
        const arc = Math.sin(u * Math.PI);
        const dx = (k - 1) * (2.5 + u * 4.5);
        const dy = -arc * (4 + k * 1.5);
        px(buf, sx + dx, sy + dy, u < 0.4 ? 23 : 22);
      }
    }
  }

  // Volcano base tremor: tiny jiggling rocks & dust specks
  for (let i = 0; i < 10; i++) {
    const bx = 408 + i * 13 + Math.floor(rnd(i, 41) * 5);
    const by = WATER_Y - 2 + Math.floor(rnd(i, 42) * 3);
    const jig = Math.round(Math.sin(tNorm * TAU * 4 + i * 1.7) * 0.9);
    px(buf, bx, by + jig, 16);
    px(buf, bx + 1, by + jig, 17);
  }

  // Secondary flank vents (fumaroles) with glowing fissures and rising steam wisps
  const vents = [
    { x: 462, y: 176, ph: 0.0 },
    { x: 432, y: 206, ph: 0.48 },
  ];
  for (const v of vents) {
    const vp = 0.5 + 0.5 * Math.sin((tNorm + v.ph) * TAU * 2);
    // Glowing rock fissure
    ell(buf, v.x, v.y, 4.5, 2.2, 15);
    ell(buf, v.x, v.y, 3.0, 1.4, 19);
    px(buf, v.x - 1, v.y, vp > 0.4 ? 21 : 20);
    px(buf, v.x, v.y, vp > 0.55 ? 22 : 21);
    px(buf, v.x + 1, v.y, 20);
    // Rising slender organic steam wisps (no blocky checkerboard squares)
    for (let k = 0; k < 6; k++) {
      const age = (tNorm + v.ph + k / 6) % 1;
      const sx = v.x + age * 10 + Math.sin(age * TAU * 2 + k * 1.4) * 1.8;
      const sy = v.y - 2 - age * 18;
      const sc = age < 0.25 ? 13 : age < 0.62 ? 12 : 11;
      px(buf, sx, sy, sc);
      if (age < 0.72) px(buf, sx + 1, sy - 1, age < 0.4 ? 12 : 11);
      if (age > 0.25 && age < 0.85 && (k & 1) === 0) px(buf, sx - 1, sy - 1, 11);
    }
  }
}

// --- 5. EMBERS & FALLING ASH ---
const EMBERS = Array.from({ length: 24 }, (_, i) => ({
  offset: rnd(i, 51),
  xOff: (rnd(i, 52) - 0.5) * 44,
  drift: 25 + rnd(i, 53) * 75,
  rise: 75 + rnd(i, 54) * 95,
  big: rnd(i, 55) > 0.7,
}));

const ASH = Array.from({ length: 22 }, (_, i) => ({
  offset: rnd(i, 61),
  x0: 360 + rnd(i, 62) * 270,
  y0: 10 + rnd(i, 63) * 140,
}));

function drawEmbersAndAsh(buf, tNorm) {
  for (const e of EMBERS) {
    const a = (e.offset + tNorm) % 1;
    const x = VOLC_X + e.xOff + a * e.drift + Math.sin(a * TAU * 2 + e.offset * 10) * 6;
    const y = VOLC_TOP - 4 - a * e.rise;
    if (x < 0 || x >= W || y < 0 || y >= WATER_Y) continue;
    const c = a < 0.35 ? 23 : a < 0.7 ? 22 : 21;
    px(buf, x, y, c);
    if (e.big && a < 0.5) px(buf, x + 1, y, 21);
  }
  for (const a of ASH) {
    const u = (a.offset + tNorm) % 1;
    const x = a.x0 + Math.sin(u * TAU + a.offset * 8) * 8 + u * 18;
    const y = (a.y0 + u * 190) % (WATER_Y - 4);
    px(buf, x, y, 12);
  }
}

// --- 6. MIDGROUND: 2 LAYERS OF MISTY HILLS + WADING SAUROPOD ---
const staticMidground = (() => {
  // -1 = transparent, else palette index (24 far hill, 25 near hill + sauropod)
  const b = new Int8Array(W * H).fill(-1);

  // Far misty hills (x = 0..490, smoothly sloping down toward volcano base)
  for (let x = 0; x < 490; x++) {
    const taper = x > 380 ? (x - 380) * 0.25 : 0;
    const h = 216 + taper
      - Math.sin(x * 0.012 + 0.4) * 18
      - Math.sin(x * 0.031 + 2.1) * 7
      - Math.max(0, Math.sin(x * 0.08)) * 3;
    const yTop = Math.round(h);
    for (let y = yTop; y <= WATER_Y; y++) {
      b[y * W + x] = 24;
    }
  }

  // Near misty jungle ridge (x = 0..425, tapers smoothly into the lake)
  for (let x = 0; x < 425; x++) {
    const taper = x > 345 ? (x - 345) * 0.35 : 0;
    const h = 232 + taper
      - Math.sin(x * 0.017 + 1.8) * 11
      - Math.sin(x * 0.055 + 0.7) * 4
      - Math.abs(Math.sin(x * 0.14)) * 3.5;
    const yTop = Math.round(h);
    for (let y = yTop; y <= WATER_Y; y++) {
      b[y * W + x] = 25;
    }
  }

  // Distant wading Sauropod (Brontosaurus) silhouette at x = 190..248, y = 212..244
  // Calm, atmospheric, misty silhouette in 25 with tiny 24 moonlight rim
  const putS = (x, y, c = 25) => {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && x < W && y >= 0 && y < WATER_Y) b[y * W + x] = c;
  };
  // Body oval
  for (let y = 228; y <= 241; y++) {
    for (let x = 204; x <= 230; x++) {
      if (((x - 217) / 13) ** 2 + ((y - 234) / 6.5) ** 2 <= 1) putS(x, y, 25);
    }
  }
  // 4 legs wading into the lake
  for (const lx of [208, 213, 223, 227]) {
    for (let y = 236; y <= WATER_Y; y++) {
      putS(lx, y, 25); putS(lx + 1, y, 25);
    }
  }
  // Long curved neck rising to the right-ish/left-ish (facing left toward moon!)
  for (let i = 0; i <= 26; i++) {
    const u = i / 26;
    const nx = 207 - u * 16 - Math.sin(u * 2.2) * 3;
    const ny = 233 - u * 23;
    const r = 2.6 - u * 1.1;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy <= r * r) putS(nx + dx, ny + dy, 25);
      }
    }
  }
  // Small head facing left
  for (let y = 209; y <= 212; y++) {
    for (let x = 185; x <= 192; x++) {
      if (((x - 189) / 3.5) ** 2 + ((y - 210.5) / 1.8) ** 2 <= 1) putS(x, y, 25);
    }
  }
  // Long tapering tail to the right
  for (let i = 0; i <= 22; i++) {
    const u = i / 22;
    const tx = 229 + u * 20;
    const ty = 234 + u * 6 + Math.sin(u * 2.5) * 1.5;
    const r = Math.max(0.6, 2.2 * (1 - u));
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= r * r) putS(tx + dx, ty + dy, 25);
      }
    }
  }
  // Subtle moonlight rim along top of back & neck
  for (let x = 208; x <= 225; x++) {
    for (let y = 226; y <= 232; y++) {
      if (b[y * W + x] === 25 && b[(y - 1) * W + x] !== 25) {
        b[y * W + x] = 24;
        break;
      }
    }
  }

  return b;
})();

function drawMidground(buf) {
  for (let y = 185; y <= WATER_Y; y++) {
    const off = y * W;
    for (let x = 0; x < 490; x++) {
      const c = staticMidground[off + x];
      if (c >= 0) buf[off + x] = c;
    }
  }
}

// --- 7. LAKE / RIVER WITH MOON & LAVA REFLECTIONS ---
function drawWater(buf, tNorm) {
  const pulse = 0.5 + 0.5 * Math.sin(tNorm * TAU * 2);
  for (let y = WATER_Y; y < GROUND_Y + 4; y++) {
    const dy = y - WATER_Y;
    const rowOff = y * W;
    const wave = Math.sin(tNorm * TAU * 2 + dy * 0.55);
    for (let x = 0; x < W; x++) {
      // Base calm dark water with subtle horizontal ripple bands
      const rip = Math.sin(x * 0.08 + dy * 0.9 + tNorm * TAU) * Math.cos(dy * 0.45 - tNorm * TAU);
      let c = rip > 0.35 ? 27 : 26;

      // Moon reflection column under x = MOON_X (78)
      const moonShift = wave * (2.5 + dy * 0.14);
      const mdx = Math.abs(x - (MOON_X + moonShift));
      const moonW = 14 + dy * 0.35;
      if (mdx < moonW && ((dy + Math.round(tNorm * 8)) % 3 !== 0)) {
        const mProb = 1 - mdx / moonW;
        if (mProb > 0.65 && rip > -0.1) c = 7;
        else if (mProb > 0.3 && rip > -0.25) c = 8;
        else if (mProb > 0.15 && ((x + y) & 1) === 0) c = 9;
      }

      // Subtle dark reflection of wading sauropod (x = 198..236, dy = 0..10)
      if (dy < 10 && x >= 198 && x <= 236 && ((dy + Math.round(tNorm * 6)) & 1) === 0) {
        const sdx = Math.abs(x - (217 + wave * 1.2));
        if (sdx < 16 - dy * 0.9) c = 25;
      }

      // Bolder volcano lava reflection on right side of lake (crater + lava delta reflections)
      const burstGlow = Math.max(0, Math.sin((tNorm - 0.15) * TAU) - 0.45) * 0.45;
      const lavaShift = Math.sin(tNorm * TAU * 2 - dy * 0.65) * (3.5 + dy * 0.16);
      const ldx = Math.abs(x - (512 + lavaShift));
      const lavaW = 72 + dy * 1.7;
      if (ldx < lavaW) {
        const lStr = (1 - ldx / lavaW) * (0.82 + 0.22 * pulse + burstGlow);
        const streak = Math.sin(dy * 1.35 + x * 0.045 + tNorm * TAU * 2);
        if (lStr > 0.78 && streak > 0.22) c = 23;
        else if (lStr > 0.56 && streak > 0.02) c = 22;
        else if (lStr > 0.36 && streak > -0.18) c = 21;
        else if (lStr > 0.20 && streak > -0.38) c = 20;
        else if (lStr > 0.10 && streak > 0.05) c = 19;
      }
      // Secondary bright shimmer directly under the left & right lava river deltas
      if (dy < 16) {
        for (const rx of [VOLC_X - 72, VOLC_X - 102, VOLC_X + 51]) {
          const rdx = Math.abs(x - (rx + lavaShift * 0.7));
          const rw = 10 + dy * 0.55;
          if (rdx < rw && Math.sin(dy * 1.8 - tNorm * TAU * 2) > -0.15) {
            const rs = 1 - rdx / rw;
            if (rs > 0.65) c = Math.max(c, 22);
            else if (rs > 0.3) c = Math.max(c, 21);
          }
        }
      }

      buf[rowOff + x] = c;
    }
  }
}

// --- 7b. BALLISTIC LAVA BOMBS & SURFACE IMPACTS (rock & water, seamless 48-frame loop) ---
const LAVA_BOMBS = (() => {
  // Hand-tuned variety of sizes, speeds, launch phases, and landing zones (slopes, base rocks, lake)
  const specs = [
    // [xOff, vx, vy, g, size, startFrame, frontDrop, waterDepth]
    [-6, -108, -76, 108, 2, 13, 0, 7],   // big bomb -> lake (mid-left of volcano)
    [-4, -92,  -72, 110, 2, 16, 0, 4],   // big bomb -> lake near shoreline
    [-8, -126, -80, 106, 1, 2,  0, 10],  // fast bomb -> lake farther out
    [-5, -98,  -68, 108, 1, 28, 0, 6],   // mid-loop bomb -> lake
    [-3, -116, -74, 106, 2, 38, 0, 8],   // late-loop bomb -> lake
    [-2, -52,  -62, 115, 2, 14, 16, 0],  // big bomb -> left mid slope
    [-5, -66,  -66, 112, 1, 17, 22, 0],  // medium bomb -> left lower slope / base rocks
    [0,  -78,  -68, 112, 2, 22, 6,  0],  // bomb -> left shoreline boulders
    [4,   28,  -58, 118, 2, 14, 24, 0],  // big bomb -> right mid slope
    [6,   44,  -62, 116, 1, 18, 28, 0],  // bomb -> right lower slope
    [2,  -26,  -50, 120, 1, 6,  30, 0],  // early bomb -> central-left slope
    [-4, -58,  -64, 114, 1, 32, 38, 0],  // bomb -> left base boulders
    [5,   34,  -54, 118, 1, 41, 36, 0],  // late bomb -> right lower slope
    [-1, -18,  -58, 122, 2, 15, 18, 0],  // high arc -> upper-left crater shoulder
  ];

  return specs.map(([xOff, vx, vy, g, size, startFrame, frontDrop, waterDepth], idx) => {
    const x0 = VOLC_X + xOff;
    const y0 = VOLC_TOP - 3;
    let t = 0;
    const dt = 0.005;
    let landX = x0, landY = WATER_Y, surface = "water";
    for (let step = 0; step < 600; step++) {
      t += dt;
      const x = x0 + vx * t;
      const y = y0 + vy * t + 0.5 * g * t * t;
      const vyCur = vy + g * t;
      if (vyCur <= 0) continue; // still rising
      const surfY = volcSurfaceY(x);
      if (surfY >= WATER_Y) {
        // Over the lake
        const targetY = WATER_Y + (waterDepth || 4);
        if (y >= targetY) {
          landX = x; landY = targetY; surface = "water";
          break;
        }
      } else {
        // Over the volcano cone
        const targetY = Math.min(WATER_Y - 2, surfY + frontDrop);
        if (y >= targetY) {
          landX = x; landY = targetY; surface = "rock";
          break;
        }
      }
    }
    const flightFrames = clamp(Math.round(t * 14), 10, 24);
    const impactFrames = surface === "water" ? 14 : 15;
    return { idx, x0, y0, vx, vy, g, size, startFrame, tLand: t, landX, landY, surface, flightFrames, impactFrames };
  });
})();

function drawLavaBombs(buf, f, tNorm) {
  const trailCols = [23, 22, 21, 20];
  for (const b of LAVA_BOMBS) {
    const age = (f - b.startFrame + FRAMES) % FRAMES;
    if (age < b.flightFrames) {
      // Ballistic flight: never fades out in mid-air
      const frac = age / b.flightFrames;
      for (let s = 3; s >= 0; s--) {
        const tf = Math.max(0, frac - s * 0.055) * b.tLand;
        const bx = b.x0 + b.vx * tf;
        const by = b.y0 + b.vy * tf + 0.5 * b.g * tf * tf;
        const c = s === 0 ? (b.size > 1 ? 23 : 22) : trailCols[s];
        px(buf, bx, by, c);
        if (s === 0 && b.size > 1) {
          px(buf, bx + 1, by, 22);
          px(buf, bx, by + 1, 21);
        }
      }
    } else if (age < b.flightFrames + b.impactFrames) {
      // Surface impact: rock splash/cooling drip OR water ripple/steam/hiss/reflection flicker
      const ip = (age - b.flightFrames) / b.impactFrames; // 0..1
      const lx = Math.round(b.landX), ly = Math.round(b.landY);
      if (b.surface === "rock") {
        // 1. Bright impact flash & flying sparks (early phase)
        if (ip < 0.48) {
          const su = ip / 0.48;
          const sparkCount = b.size > 1 ? 5 : 3;
          for (let k = 0; k < sparkCount; k++) {
            const ang = (k / (sparkCount - 1 || 1) - 0.5) * 2.2 + (rnd(b.idx, k) - 0.5) * 0.4;
            const spd = 4 + rnd(b.idx + 7, k) * 5;
            const sx = lx + Math.sin(ang) * spd * su;
            const sy = ly - Math.sin(su * Math.PI) * (3.5 + (k % 2) * 2.5) + su * 2.5;
            px(buf, sx, sy, su < 0.4 ? 23 : su < 0.75 ? 22 : 21);
          }
        }
        // 2. Glowing splat cooling to dark crust
        const splatCol = ip < 0.20 ? 23 : ip < 0.38 ? 22 : ip < 0.56 ? 21 : ip < 0.74 ? 20 : ip < 0.88 ? 19 : 16;
        px(buf, lx, ly, splatCol);
        px(buf, lx - 1, ly, ip < 0.5 ? 21 : 19);
        px(buf, lx + 1, ly, ip < 0.5 ? 21 : 16);
        if (b.size > 1) px(buf, lx, ly - 1, ip < 0.35 ? 22 : 19);
        // 3. Molten lava drip running down the slope
        if (ip > 0.14 && ly < WATER_Y - 2) {
          const du = (ip - 0.14) / 0.86;
          const dripLen = Math.round(du * (b.size > 1 ? 8 : 5));
          const slopeDir = lx < VOLC_X ? -0.45 : 0.45;
          for (let d = 1; d <= dripLen; d++) {
            const dx = lx + Math.round(d * slopeDir);
            const dy = Math.min(WATER_Y - 1, ly + d);
            const isTip = d === dripLen;
            const dc = isTip ? (du < 0.55 ? 22 : 21) : (du < 0.65 ? 20 : 19);
            px(buf, dx, dy, dc);
          }
        }
      } else {
        // WATER IMPACT: hiss of bright pixels, expanding ring ripple, rising steam puff, reflection flicker
        // 1. Brief hiss of bright pixels on entry
        if (ip < 0.30) {
          const hu = ip / 0.30;
          px(buf, lx, ly, 23);
          px(buf, lx - 1, ly - 1, hu < 0.5 ? 7 : 22);
          px(buf, lx + 1, ly - 1, hu < 0.5 ? 23 : 21);
          px(buf, lx, ly - 2 - Math.round(hu * 2), 7);
          if (b.size > 1) {
            px(buf, lx - 2, ly - Math.round(hu * 2), 22);
            px(buf, lx + 2, ly - Math.round(hu * 2), 22);
          }
        }
        // 2. Expanding horizontal water ring ripple
        if (ip >= 0.05 && ip < 0.96) {
          const ru = (ip - 0.05) / 0.91;
          const rx = 2.5 + ru * (b.size > 1 ? 11 : 8);
          const ry = 1.0 + ru * 2.4;
          const ringCol = ru < 0.28 ? 22 : ru < 0.55 ? 9 : 27;
          const steps = Math.max(12, Math.round(rx * 4));
          for (let s = 0; s < steps; s++) {
            const a = (s / steps) * TAU;
            const rpx = Math.round(lx + Math.cos(a) * rx);
            const rpy = Math.round(ly + Math.sin(a) * ry);
            if (rpy >= WATER_Y && rpy < GROUND_Y + 2) {
              px(buf, rpx, rpy, ringCol);
            }
          }
        }
        // 3. Rising pale steam puff
        if (ip >= 0.08) {
          const su = (ip - 0.08) / 0.92;
          for (let k = 0; k < 3; k++) {
            const sx = lx + (k - 1) * (1.2 + su * 2.2) + su * 2.5;
            const sy = ly - 1 - su * (10 + k * 2.5);
            const sr = 1.2 + su * 2.2;
            const sc = su < 0.28 ? 8 : su < 0.62 ? 9 : 12;
            for (let dy = -Math.ceil(sr); dy <= Math.ceil(sr); dy++) {
              for (let dx = -Math.ceil(sr); dx <= Math.ceil(sr); dx++) {
                if (dx * dx + dy * dy <= sr * sr && ((Math.round(sx + dx) + Math.round(sy + dy)) & 1) === (k & 1)) {
                  px(buf, sx + dx, sy + dy, sc);
                }
              }
            }
          }
        }
        // 4. Local lake reflection flicker under impact
        if (ip < 0.65) {
          const fu = 1 - ip / 0.65;
          for (let dy = 2; dy <= 11; dy += 2) {
            const ry = ly + dy;
            if (ry >= GROUND_Y + 2) break;
            const rw = Math.max(1, Math.round((4 - dy * 0.25) * fu));
            const shift = Math.round(Math.sin(f * 1.3 + dy) * 1.2);
            const fc = (dy < 5 && fu > 0.55) ? 23 : (fu > 0.35 ? 22 : 21);
            for (let dx = -rw; dx <= rw; dx++) {
              px(buf, lx + shift + dx, ry, fc);
            }
          }
        }
      }
    }
  }
}

// --- 8. PTERODACTYL GLIDING ACROSS SKY ---
function drawPterodactyl(buf, tNorm) {
  // Enters off-left (-32), exits off-right (W + 32) over 48 frames
  const x = -32 + tNorm * (W + 64);
  const y = 76 + Math.sin(tNorm * TAU * 2) * 8;
  const flap = Math.sin(tNorm * TAU * 6); // 6 wingbeats across screen
  const wy = Math.round(flap * 7);

  // Body & tail
  line(buf, x - 7, y, x + 6, y, 15, 1.1);
  // Pointed head & beak facing right
  line(buf, x + 5, y - 1, x + 13, y - 1, 15, 0.7);
  px(buf, x + 14, y - 1, 18);
  // Swept-back head crest
  line(buf, x + 4, y - 2, x - 1, y - 5, 15, 0.7);
  // Wings (bold bat-like silhouette)
  line(buf, x - 1, y, x - 8, y - 5 + wy, 15, 1.2);
  line(buf, x - 8, y - 5 + wy, x - 17, y - 2 + wy * 1.4, 15, 0.8);
  line(buf, x + 1, y, x + 8, y - 5 + wy, 15, 1.2);
  line(buf, x + 8, y - 5 + wy, x + 16, y - 2 + wy * 1.4, 15, 0.8);
  // Crisp moonlight rim on upper wing edge & crest so silhouette reads clearly
  line(buf, x - 1, y - 1, x - 8, y - 6 + wy, 9, 0.5);
  line(buf, x + 1, y - 1, x + 8, y - 6 + wy, 9, 0.5);
  px(buf, x + 3, y - 3, 9);
}

// --- 9. GROUND STRATA + PEBBLES + ROOTS + CRACKS + DETAILED FOSSILS ---
function groundSurfaceY(x) {
  // Slightly higher at left/right framing edges, calm dip in middle
  const edge = (x < 120) ? (120 - x) * 0.05 : (x > 520) ? (x - 520) * 0.05 : 0;
  return Math.round(GROUND_Y - edge + Math.sin(x * 0.025) * 2.2 + Math.sin(x * 0.07) * 0.9);
}

const staticGround = (() => {
  const b = new Int8Array(W * H).fill(-1);
  const putG = (x, y, c) => {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && x < W && y >= 0 && y < H) b[y * W + x] = c;
  };

  // 5 distinct wavy geological strata
  const strata = [
    { h: 12, c: 34, hi: 35 }, // Topsoil
    { h: 18, c: 35, hi: 36 }, // Warm terracotta
    { h: 16, c: 34, hi: 35 }, // Deep umber
    { h: 20, c: 36, hi: 37 }, // Sandstone ochre
    { h: 40, c: 33, hi: 34 }, // Deep bedrock
  ];

  for (let x = 0; x < W; x++) {
    const sy = groundSurfaceY(x);
    // Grass & moss rim
    putG(x, sy - 2, ((x * 3) % 7 === 0) ? 32 : 31);
    putG(x, sy - 1, 31);
    putG(x, sy, 30);
    putG(x, sy + 1, 29);
    putG(x, sy + 2, 33); // shadow under turf

    let acc = sy + 3;
    for (let si = 0; si < strata.length && acc < H; si++) {
      const st = strata[si];
      const wob = Math.round(Math.sin(x * 0.032 + si * 2.3) * 3.2 + Math.sin(x * 0.09 + si) * 1.2);
      const endY = Math.min(H, acc + st.h + wob);
      for (let y = acc; y < endY; y++) {
        let c = st.c;
        // Crisp 1px dark boundary at top of each stratum
        if (y === acc && si > 0) c = 33;
        // Subtle horizontal bedding line inside sandstone
        else if (si === 3 && (y - acc) === 9 && ((x >> 2) & 1) === 0) c = 35;
        // Sparse pebble-grain highlight (not noisy static)
        else if (rnd(x * 37 + y * 13, si) < 0.018) c = st.hi;
        putG(x, y, c);
      }
      acc = endY;
    }
  }

  // Grass tufts along top edge (mostly left/right, sparse in middle)
  for (let x = 4; x < W - 4; x += 9) {
    if (x > 140 && x < 500 && rnd(x, 70) > 0.35) continue;
    const sy = groundSurfaceY(x);
    const h = 3 + Math.floor(rnd(x, 71) * 4);
    for (let i = 0; i < h; i++) {
      putG(x - Math.floor(i * 0.4), sy - 2 - i, i === h - 1 ? 32 : 31);
      putG(x + 2 + Math.floor(i * 0.3), sy - 2 - i, 30);
    }
  }

  // Embedded pebbles with dark outline and top-left highlight
  for (let i = 0; i < 42; i++) {
    const px0 = 8 + Math.floor(rnd(i, 81) * (W - 16));
    const py0 = GROUND_Y + 12 + Math.floor(rnd(i, 82) * (H - GROUND_Y - 18));
    // Keep clear of main fossil zones
    if ((px0 > 35 && px0 < 190 && py0 > 290) || (px0 > 455 && px0 < 620 && py0 > 290)) continue;
    const rx = 2 + Math.floor(rnd(i, 83) * 2.5);
    const ry = 1.5 + rnd(i, 84) * 1.2;
    for (let dy = -Math.ceil(ry) - 1; dy <= Math.ceil(ry) + 1; dy++) {
      for (let dx = -Math.ceil(rx) - 1; dx <= Math.ceil(rx) + 1; dx++) {
        const d = (dx / rx) ** 2 + (dy / ry) ** 2;
        if (d <= 1) {
          putG(px0 + dx, py0 + dy, (dx < 0 && dy < 0) ? 38 : (dy > 0 ? 35 : 37));
        } else if (d <= 1.6) {
          putG(px0 + dx, py0 + dy, 33);
        }
      }
    }
  }

  // Roots descending from trees on left & right
  const drawRoot = (rx0, ry0, len, dir) => {
    let x = rx0, y = ry0;
    for (let i = 0; i < len; i++) {
      x += dir * 0.35 + Math.sin(i * 0.3) * 0.5;
      y += 0.85;
      putG(x, y, 33);
      if (i < len * 0.6) putG(x + 1, y, 34);
    }
  };
  drawRoot(24, GROUND_Y + 2, 26, 0.8);
  drawRoot(42, GROUND_Y + 2, 20, -0.5);
  drawRoot(596, GROUND_Y + 2, 24, -0.7);
  drawRoot(616, GROUND_Y + 2, 28, -0.3);

  // Crisp jagged geological cracks
  const drawCrack = (x0, y0, len, ang) => {
    let x = x0, y = y0;
    for (let i = 0; i < len; i++) {
      x += Math.cos(ang) + (rnd(i, x0) - 0.5) * 0.9;
      y += Math.sin(ang) + 0.3;
      putG(x, y, 33);
    }
  };
  drawCrack(235, 294, 24, 0.5);
  drawCrack(390, 302, 22, 2.5);
  drawCrack(310, 326, 26, 0.25);

  // --- DETAILED FOSSILS (4-tone bone shading + dark 33 outline + soft soil cast shadow) ---
  // tones = [deepShadow, shade, mid, highlight]
  const TONE_IVORY = [37, 38, 39, 7];
  const TONE_AGED  = [36, 37, 38, 39];
  const TONE_PALE  = [37, 38, 39, 7];

  const renderFossil = (maskSet, holeSet = new Set(), tones = TONE_IVORY) => {
    const [cDeep, cShade, cMid, cHi] = tones;
    const key = (x, y) => `${x},${y}`;
    // 0. Soft cast shadow onto soil (+2,+2 offset) for high contrast & embedded depth
    for (const k of maskSet) {
      const [x, y] = k.split(",").map(Number);
      for (const [sx, sy] of [[2, 2], [2, 1], [1, 2], [3, 2], [2, 3]]) {
        const nk = key(x + sx, y + sy);
        if (!maskSet.has(nk)) {
          const cur = b[(y + sy) * W + (x + sx)];
          if (cur >= 34 && cur <= 36) putG(x + sx, y + sy, cur === 36 ? 34 : 33);
        }
      }
    }
    // 1. Crisp 1px dark outline around entire silhouette
    for (const k of maskSet) {
      const [x, y] = k.split(",").map(Number);
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1]]) {
        const nk = key(x + dx, y + dy);
        if (!maskSet.has(nk)) putG(x + dx, y + dy, 33);
      }
    }
    // 2. 4-tone directional bone shading (lit top-left, shadow bottom-right)
    for (const k of maskSet) {
      const [x, y] = k.split(",").map(Number);
      if (holeSet.has(k)) { putG(x, y, 33); continue; }
      const nT  = !maskSet.has(key(x, y - 1)) || holeSet.has(key(x, y - 1));
      const nTL = !maskSet.has(key(x - 1, y - 1)) || holeSet.has(key(x - 1, y - 1));
      const nL  = !maskSet.has(key(x - 1, y)) || holeSet.has(key(x - 1, y));
      const nB  = !maskSet.has(key(x, y + 1)) || holeSet.has(key(x, y + 1));
      const nBR = !maskSet.has(key(x + 1, y + 1)) || holeSet.has(key(x + 1, y + 1));
      const nB2 = !maskSet.has(key(x, y + 2)) || holeSet.has(key(x, y + 2));
      const nB3 = !maskSet.has(key(x, y + 3)) || holeSet.has(key(x, y + 3));
      const nR  = !maskSet.has(key(x + 1, y)) || holeSet.has(key(x + 1, y));
      const nR2 = !maskSet.has(key(x + 2, y)) || holeSet.has(key(x + 2, y));

      let c = cMid;
      if (nT || (nTL && nL)) c = cHi;
      else if (nB && nR) c = cDeep;
      else if (nB || nBR) c = cDeep;
      else if (nB2 || nR) c = cShade;
      else if (nB3 && nR2) c = cShade;
      putG(x, y, c);
    }
  };

  const addDisc = (set, cx, cy, r) => {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) set.add(`${x},${y}`);
      }
    }
  };
  const addLine = (set, x0, y0, x1, y1, r) => {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= steps; i++) {
      addDisc(set, x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps, r);
    }
  };

  // FOSSIL 1 (Left): Anatomical T. rex Skull at (46..102, 294..332)
  {
    const m = new Set(), holes = new Set();
    // Back cranium + high jugal cheekbone
    addDisc(m, 56, 308, 10.5);
    addDisc(m, 64, 304, 8.5);
    // Pronounced brow ridge jutting over the eye socket
    addLine(m, 60, 297, 73, 298, 2.6);
    // Deep heavy maxilla / snout tapering slightly forward
    addLine(m, 68, 302, 95, 305, 5.2);
    addLine(m, 70, 310, 99, 312, 4.4);
    addDisc(m, 97, 309, 4.5); // rounded blunt snout tip
    // Jaw hinge (quadrate/articular joint at back-bottom of skull)
    addDisc(m, 52, 319, 4.4);
    // Articulated lower jaw (dentary) angled open
    addLine(m, 54, 321, 70, 325, 3.6);
    addLine(m, 70, 325, 94, 328, 2.7);
    addDisc(m, 95, 327, 2.5); // chin tip

    // Anatomical skull fenestrae (openings)
    // 1. Temporal fenestra (back)
    addDisc(holes, 51, 307, 2.8);
    // 2. Eye socket (orbit) tucked under brow ridge
    addDisc(holes, 63, 306, 4.1);
    addDisc(holes, 63, 309, 2.6);
    // 3. Antorbital fenestra (large triangular-oval sinus in front of eye)
    addDisc(holes, 77, 307, 3.4);
    addDisc(holes, 81, 308, 2.4);
    // 4. Nasal opening (naris) near snout tip
    addDisc(holes, 93, 305, 1.7);

    renderFossil(m, holes, TONE_IVORY);

    // Extra brow-ridge highlight, cheekbone/snout 3D shading & jaw-hinge crease detail
    for (let x = 61; x <= 72; x++) {
      putG(x, 296, 7);
      if (m.has(`${x},300`) && !holes.has(`${x},300`)) putG(x, 300, 38);
    }
    // Upper snout ridge highlight & lower maxilla curvature shade
    for (let x = 76; x <= 93; x++) {
      if (m.has(`${x},301`) && !holes.has(`${x},301`)) putG(x, 301, 7);
      if (m.has(`${x},313`) && !holes.has(`${x},313`)) putG(x, 313, 38);
      if (m.has(`${x},314`) && !holes.has(`${x},314`)) putG(x, 314, 37);
    }
    // Jugal cheekbone highlight + shaded cheek hollow beneath
    for (let x = 55; x <= 68; x++) {
      if (m.has(`${x},312`) && !holes.has(`${x},312`)) putG(x, 312, 7);
      if (m.has(`${x},314`) && !holes.has(`${x},314`)) putG(x, 314, 38);
    }
    // Lower jaw underside cylindrical shade
    for (let x = 58; x <= 92; x++) {
      const jy = Math.round(323 + (x - 58) * 0.14);
      if (m.has(`${x},${jy}`) && !holes.has(`${x},${jy}`)) putG(x, jy, 38);
    }
    putG(52, 318, 33); putG(53, 319, 36); putG(54, 320, 36);

    // Dark recessed mouth cavity behind teeth so both rows pop cleanly
    for (let y = 316; y <= 324; y++) {
      for (let x = 66; x <= 97; x++) {
        if (!m.has(`${x},${y}`)) putG(x, y, 33);
      }
    }

    // Individual conical T. rex teeth with bright highlight + dark gaps
    const upperTeeth = [71, 75, 79, 83, 87, 91, 95, 98];
    for (let i = 0; i < upperTeeth.length; i++) {
      const tx = upperTeeth[i];
      const len = i < 5 ? 4 : 3;
      putG(tx - 1, 316, 33);
      for (let dy = 0; dy < len; dy++) {
        putG(tx, 316 + dy, dy < 2 ? 7 : 39);
        if (dy < len - 1) putG(tx + 1, 316 + dy, 38);
      }
      putG(tx, 316 + len, 33);
    }
    const lowerTeeth = [73, 77, 81, 85, 89, 93];
    for (const tx of lowerTeeth) {
      putG(tx, 325, 39);
      putG(tx, 324, 7);
      putG(tx, 323, 7);
      putG(tx + 1, 324, 38);
      putG(tx - 1, 324, 33);
    }
  }

  // FOSSIL 2 (Left-mid): Anatomically convincing Curved Ribcage & Spine at (114..188, 304..346)
  {
    const m = new Set(), grooves = new Set();
    // 1. Continuous arched dorsal spine (8 articulated vertebrae connected cleanly)
    const spineY = (u) => 310 - Math.sin(u * Math.PI) * 5 + u * 5;
    for (let i = 0; i <= 68; i++) {
      const u = i / 68;
      const sx = 116 + u * 68;
      const sy = spineY(u);
      addDisc(m, sx, sy, 2.3 - u * 0.45);
    }
    for (let v = 0; v < 8; v++) {
      const u = v / 7;
      const vx = 117 + u * 66;
      const vy = spineY(u);
      // Rounded vertebral centrum bulge + angled neural spine
      addDisc(m, vx, vy, 2.8 - u * 0.45);
      addLine(m, vx, vy - 2, vx + 1.5, vy - 6.5 + u * 1.8, 1.15);
      // Subtle top/bottom intervertebral notch (keeps spine continuous)
      if (v > 0) {
        grooves.add(`${Math.round(vx - 4.5)},${Math.round(vy - 2)}`);
        grooves.add(`${Math.round(vx - 4.5)},${Math.round(vy + 2)}`);
      }
    }
    // 2. 7 graduated ribs curving naturally around the chest cavity (barrel-chested C-curves)
    const ribLens = [14, 21, 26, 27, 23, 18, 12];
    const ribSweeps = [7, 11, 13, 13, 11, 8, 5];
    for (let r = 0; r < 7; r++) {
      const uRib = (r + 0.35) / 7;
      const rx0 = 117 + uRib * 64;
      const ry0 = spineY(uRib) + 1.5;
      const ribLen = ribLens[r];
      const sweep = ribSweeps[r];
      for (let i = 0; i <= 24; i++) {
        const u = i / 24;
        // Sweep back-and-down, then curve forward toward the sternum at the tip
        const x = rx0 - Math.sin(u * Math.PI * 0.95) * sweep + Math.pow(u, 2.2) * (sweep * 0.55);
        const y = ry0 + Math.pow(u, 0.92) * ribLen;
        addDisc(m, x, y, 1.55 - u * 0.65);
      }
    }
    renderFossil(m, grooves, TONE_IVORY);
  }

  // FOSSIL 3 (Right): Accurate Logarithmic Ammonite Spiral with Whorl Suture & Curved Ribs at (564, 322)
  {
    const cx = 564, cy = 322;
    const m = new Set(), suture = new Set();
    // Build spiral shell mask
    for (let a = 0; a <= 17.8; a += 0.04) {
      const r = 1.6 * Math.exp(0.142 * a);
      const thick = 0.9 + r * 0.28;
      addDisc(m, cx + Math.cos(a) * r, cy + Math.sin(a) * r, thick);
    }
    // Continuous dark spiral suture groove between adjacent coils
    for (let a = 1.2; a <= 16.5; a += 0.05) {
      const rInner = 1.6 * Math.exp(0.142 * a) - (0.65 + 1.6 * Math.exp(0.142 * a) * 0.24);
      if (rInner < 1.2) continue;
      suture.add(`${Math.round(cx + Math.cos(a) * rInner)},${Math.round(cy + Math.sin(a) * rInner)}`);
    }
    renderFossil(m, suture, TONE_IVORY);

    // Curved radial ribs with highlight/shadow relief along the outer & middle whorls (incl. outer chamber)
    for (let a = 4.5; a <= 18.2; a += 0.44) {
      const rMid = 1.6 * Math.exp(0.142 * a);
      const halfSpan = rMid * 0.25;
      for (let s = -halfSpan; s <= halfSpan; s += 0.65) {
        const ang = a + (s / Math.max(2, rMid)) * 0.35; // gentle backward curve
        const rx = Math.round(cx + Math.cos(ang) * (rMid + s));
        const ry = Math.round(cy + Math.sin(ang) * (rMid + s));
        const key = `${rx},${ry}`;
        if (!m.has(key) || suture.has(key)) continue;
        // Shadow trough on rib
        putG(rx, ry, 37);
        // Lit ridge adjacent to trough
        const hx = Math.round(rx - Math.sin(ang));
        const hy = Math.round(ry + Math.cos(ang));
        if (m.has(`${hx},${hy}`) && !suture.has(`${hx},${hy}`)) putG(hx, hy, 7);
      }
    }
    // Center umbilicus shadow
    putG(cx, cy, 33);
  }

  // FOSSIL 4 (Right-mid): Sculpted Femur Bone with flared knuckle condyles at (468..528, 326)
  {
    const m = new Set(), grooves = new Set();
    // Tapered shaft (narrower in middle, flaring toward ends)
    for (let i = 0; i <= 44; i++) {
      const u = i / 44;
      const x = 474 + u * 46;
      const y = 333 - u * 11 + Math.sin(u * Math.PI) * 1.2;
      const r = 2.6 + Math.pow(Math.abs(u - 0.5) * 2, 2) * 1.8;
      addDisc(m, x, y, r);
    }
    // Proximal & distal knuckle condyles
    addDisc(m, 470, 329, 4.3);
    addDisc(m, 474, 338, 4.0);
    addDisc(m, 521, 317, 4.5);
    addDisc(m, 524, 326, 4.1);
    // Subtle condyle notch
    grooves.add("469,334"); grooves.add("525,321");
    renderFossil(m, grooves, TONE_PALE);
    // Cylindrical 3D shaft highlight (upper) & recessed condyle/shaft shading (lower)
    for (let i = 3; i <= 41; i++) {
      const u = i / 44;
      const sx = Math.round(474 + u * 46);
      const sy = Math.round(333 - u * 11 + Math.sin(u * Math.PI) * 1.2);
      if (m.has(`${sx},${sy - 1}`)) putG(sx, sy - 1, 7);
      if (m.has(`${sx},${sy + 1}`)) putG(sx, sy + 1, 38);
      if (m.has(`${sx},${sy + 2}`)) putG(sx, sy + 2, 37);
    }
    putG(472, 334, 37); putG(473, 334, 38);
    putG(522, 321, 37); putG(523, 322, 38);
  }

  // FOSSIL 5 (Far-left bottom): Small Long Bone with sculpted knuckles
  {
    const m = new Set();
    for (let i = 0; i <= 24; i++) {
      const u = i / 24;
      const x = 13 + u * 25;
      const y = 345 - u * 4;
      const r = 1.6 + Math.pow(Math.abs(u - 0.5) * 2, 2) * 1.1;
      addDisc(m, x, y, r);
    }
    addDisc(m, 11, 342, 2.7);
    addDisc(m, 13, 348, 2.6);
    addDisc(m, 39, 338, 2.8);
    addDisc(m, 40, 343, 2.5);
    renderFossil(m, new Set(), TONE_AGED);
  }

  // FOSSIL 6 (Far-left mid): Bold Curved Raptor Sickle Claw at (22, 310)
  {
    const m = new Set();
    for (let i = 0; i <= 28; i++) {
      const u = i / 28;
      const ang = -0.85 + u * 2.25;
      const x = 16 + Math.cos(ang) * (12.5 - u * 1.5);
      const y = 313 + Math.sin(ang) * (13.0 - u * 1.5);
      const r = 4.0 * (1 - u * 0.78);
      addDisc(m, x, y, Math.max(0.7, r));
    }
    // Broad sculpted knuckle base of claw
    addDisc(m, 23, 302, 4.4);
    addDisc(m, 20, 304, 3.8);
    renderFossil(m, new Set(), TONE_IVORY);
    // Subtle curved blood groove along outer flank (37 shade, doesn't split the blade)
    for (let i = 4; i <= 21; i++) {
      const u = i / 28;
      const ang = -0.85 + u * 2.25;
      const x = Math.round(16 + Math.cos(ang) * (12.2 - u * 1.5));
      const y = Math.round(313 + Math.sin(ang) * (12.7 - u * 1.5));
      if (m.has(`${x},${y}`)) putG(x, y, 36);
    }
  }

  // FOSSIL 7 (Left-upper): Bold 3-Toed Dino Footprint impression at (174, 293) — clear of ribcage
  {
    const cx = 174, cy = 293;
    const fp = new Set();
    // 3 thick tapered toes with pointed claw tips + broad heel pad
    const toes = [
      [cx - 3, cy + 1, cx - 11, cy - 8, 2.3, 0.8],
      [cx,     cy + 1, cx,      cy - 11, 2.5, 0.9],
      [cx + 3, cy + 1, cx + 11, cy - 8, 2.3, 0.8],
    ];
    for (const [x0, y0, x1, y1, r0, r1] of toes) {
      for (let i = 0; i <= 14; i++) {
        const u = i / 14;
        addDisc(fp, x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, r0 + (r1 - r0) * u);
      }
    }
    addDisc(fp, cx, cy + 3, 4.5);
    // Raised lit mud rim around the recessed footprint (top-left bright, bottom-right dark)
    for (const k of fp) {
      const [x, y] = k.split(",").map(Number);
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1]]) {
        if (!fp.has(`${x + dx},${y + dy}`)) {
          putG(x + dx, y + dy, (dx + dy > 0) ? 38 : 34);
        }
      }
    }
    // Deep dark recessed impression interior
    for (const k of fp) {
      const [x, y] = k.split(",").map(Number);
      const isEdge = !fp.has(`${x - 1},${y - 1}`);
      putG(x, y, isEdge ? 33 : 34);
    }
  }

  // FOSSIL 8 (Right-upper): Bold Segmented Trilobite at (504, 294)
  {
    const m = new Set(), grooves = new Set();
    const cx = 504, cy = 294;
    // Wide crescent cephalon (head shield) with genal spines
    for (let dy = -7; dy <= 1; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        if ((dx / 10.2) ** 2 + ((dy + 1.5) / 6.2) ** 2 <= 1) m.add(`${cx + dx},${cy + dy}`);
      }
    }
    addLine(m, cx - 9, cy, cx - 11, cy + 5, 1.0);
    addLine(m, cx + 9, cy, cx + 11, cy + 5, 1.0);
    // 6 segmented thoracic rings + tapering pygidium
    for (let seg = 0; seg < 6; seg++) {
      const sy = cy + 2 + seg * 2.3;
      const hw = Math.round(9.2 - seg * 1.1);
      for (let dx = -hw; dx <= hw; dx++) {
        m.add(`${cx + dx},${Math.round(sy)}`);
        m.add(`${cx + dx},${Math.round(sy + 1)}`);
      }
      for (let dx = -hw + 1; dx <= hw - 1; dx++) grooves.add(`${cx + dx},${Math.round(sy + 1)}`);
    }
    // Prominent 3-lobed axial grooves + raised eye ridges
    for (let y = cy - 4; y <= cy + 13; y++) {
      grooves.add(`${cx - 3},${y}`);
      grooves.add(`${cx + 3},${y}`);
    }
    renderFossil(m, grooves, TONE_IVORY);
    // Two dark compound eyes on head shield
    putG(cx - 5, cy - 2, 33); putG(cx - 5, cy - 3, 33);
    putG(cx + 5, cy - 2, 33); putG(cx + 5, cy - 3, 33);
  }

  // FOSSIL 9 (Far-right bottom): Bold Articulated Tail Vertebrae Chain at (592..634, 332..352)
  {
    const m = new Set(), grooves = new Set();
    for (let i = 0; i < 5; i++) {
      const vx = 594 + i * 9.5;
      const vy = 334 + i * 3.8;
      const r = 3.5 - i * 0.35;
      // Spool-shaped vertebral centrum
      addDisc(m, vx, vy, r);
      addDisc(m, vx + 2.5, vy + 1, r * 0.85);
      // Upward neural spine & downward chevron
      addLine(m, vx, vy - 1, vx + 1.5, vy - 6.5 + i * 0.6, 1.25);
      addLine(m, vx + 1, vy + 2, vx + 3, vy + 6.5 - i * 0.5, 1.0);
      if (i > 0) grooves.add(`${Math.round(vx - 3.5)},${Math.round(vy - 1)}`);
    }
    renderFossil(m, grooves, TONE_IVORY);
  }

  // --- SECOND DEEPER ROW OF FOSSILS IN DARKER LOWER STRATA (y = 344..358, aged tone for depth) ---
  // Deep 1 (Left-bottom): Small aged ammonite at (76, 347) — fully inside frame (no bottom-edge clipping)
  {
    const cx = 76, cy = 347;
    const m = new Set(), suture = new Set();
    for (let a = 0; a <= 13.8; a += 0.06) {
      const r = 1.0 * Math.exp(0.132 * a);
      addDisc(m, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 0.65 + r * 0.24);
    }
    for (let a = 1.5; a <= 12.8; a += 0.07) {
      const rIn = 1.0 * Math.exp(0.132 * a) - (0.45 + 1.0 * Math.exp(0.132 * a) * 0.21);
      if (rIn > 1.0) suture.add(`${Math.round(cx + Math.cos(a) * rIn)},${Math.round(cy + Math.sin(a) * rIn)}`);
    }
    renderFossil(m, suture, TONE_AGED);
  }
  // Deep 2 (Left-mid bottom): Buried curved rib/jaw fragment at (114..148, 352)
  {
    const m = new Set();
    for (let i = 0; i <= 28; i++) {
      const u = i / 28;
      const x = 114 + u * 34;
      const y = 354 - Math.sin(u * Math.PI) * 5;
      addDisc(m, x, y, 2.0 - Math.abs(u - 0.5) * 1.0);
    }
    renderFossil(m, new Set(), TONE_AGED);
  }
  // Deep 3 (Right-bottom): Buried smaller long bone with condyles at (464..508, 351)
  {
    const m = new Set();
    for (let i = 0; i <= 32; i++) {
      const u = i / 32;
      const x = 468 + u * 36;
      const y = 351 + Math.sin(u * Math.PI) * 1.5;
      addDisc(m, x, y, 1.8 + Math.pow(Math.abs(u - 0.5) * 2, 2) * 1.1);
    }
    addDisc(m, 466, 349, 2.8); addDisc(m, 467, 354, 2.6);
    addDisc(m, 505, 348, 2.9); addDisc(m, 506, 354, 2.6);
    renderFossil(m, new Set(), TONE_AGED);
  }
  // Deep 4 (Right-mid bottom): Fossilized ribbed scallop/bivalve shell at (540, 353)
  {
    const cx = 540, cy = 353;
    const m = new Set(), grooves = new Set();
    for (let a = -2.42; a <= -0.72; a += 0.04) {
      for (let r = 0; r <= 9.5; r += 0.7) {
        m.add(`${Math.round(cx + Math.cos(a) * r)},${Math.round(cy + Math.sin(a) * r)}`);
      }
    }
    // Small hinge ears at base of scallop
    addDisc(m, cx - 3, cy, 1.3);
    addDisc(m, cx + 3, cy, 1.3);
    // Radial fan ribs starting outside the umbo so the center doesn't turn into a dark blob
    for (const a of [-2.12, -1.84, -1.57, -1.30, -1.02]) {
      for (let r = 3.6; r <= 8.6; r += 0.8) {
        grooves.add(`${Math.round(cx + Math.cos(a) * r)},${Math.round(cy + Math.sin(a) * r)}`);
      }
    }
    renderFossil(m, grooves, TONE_AGED);
  }

  // Small scattered bone shards & isolated fossil teeth (left & right strata only; centre stays calm)
  const shards = [
    [104, 344, 108, 348], // small shard below skull
    [172, 350, 179, 347], // bone splinter right of deep rib
    [54, 353, 58, 355],   // tiny tooth left of deep ammonite
    [452, 314, 457, 316], // small shard left of femur
    [572, 351, 577, 349], // tooth fragment right of bivalve
    [618, 312, 623, 316], // small bone splinter far-right mid
  ];
  for (const [x0, y0, x1, y1] of shards) {
    const m = new Set();
    addLine(m, x0, y0, x1, y1, 1.1);
    renderFossil(m, new Set(), TONE_AGED);
  }

  // Embedded soil crumbs & hairline cracks overlapping fossil edges so they sit IN the strata
  const crumbs = [
    [48, 319, 34], [54, 324, 35], [78, 329, 35], [96, 314, 34], // T. rex skull edges
    [131, 333, 35], [154, 339, 34], [174, 326, 35],             // ribcage edges
    [484, 332, 35], [512, 325, 34],                             // femur edges
    [548, 328, 35], [576, 336, 34], [574, 308, 35],             // ammonite edges
    [504, 303, 34], [25, 319, 35],                              // trilobite & claw edges
  ];
  for (const [cx, cy, c] of crumbs) {
    putG(cx, cy, c);
    putG(cx + 1, cy, c);
    putG(cx, cy + 1, 33);
  }
  // Hairline geological cracks crossing near/into fossil edges
  drawCrack(82, 294, 9, 1.3);
  drawCrack(556, 300, 10, 1.1);
  drawCrack(494, 318, 8, 0.8);

  return b;
})();

function drawGround(buf, tNorm) {
  for (let y = GROUND_Y - 14; y < H; y++) {
    const off = y * W;
    for (let x = 0; x < W; x++) {
      const c = staticGround[off + x];
      if (c >= 0) buf[off + x] = c;
    }
  }
  // Subtle periodic sparkle glint on T. rex brow (66, 297) and ammonite whorl (559, 314)
  const drawGlint = (gx, gy, phaseOff) => {
    const p = (tNorm + phaseOff) % 1;
    if (p < 0.08) {
      px(buf, gx, gy, 7);
      if (p > 0.02 && p < 0.06) {
        px(buf, gx - 1, gy, 39); px(buf, gx + 1, gy, 39);
        px(buf, gx, gy - 1, 39); px(buf, gx, gy + 1, 39);
      }
    }
  };
  drawGlint(66, 297, 0.05);
  drawGlint(559, 314, 0.55);
}

// --- 10. FOREGROUND FRAMING (LEFT & RIGHT EDGES ONLY; x 120..520 STAYS CALM) ---

// Draw a curved segmented palm/tree-fern trunk
function drawTrunk(buf, x0, y0, x1, y1, ctrlX, r0, r1, litLeft) {
  const steps = Math.max(Math.abs(y1 - y0), 40);
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const inv = 1 - u;
    const cx = inv * inv * x0 + 2 * inv * u * ctrlX + u * u * x1;
    const cy = y0 + (y1 - y0) * u;
    const r = r0 + (r1 - r0) * u;
    const ring = (i % 7) === 0;
    for (let dx = -Math.ceil(r) - 1; dx <= Math.ceil(r) + 1; dx++) {
      const x = Math.round(cx + dx);
      if (Math.abs(dx) > r + 0.5) continue;
      let c = 34;
      if (Math.abs(dx) >= r - 0.6) c = 28; // crisp outline
      else if (ring) c = 33; // segmented bark notch
      else if (litLeft) {
        c = dx < -r * 0.3 ? 36 : dx < r * 0.25 ? 35 : 34;
      } else {
        // Right palm: lava-lit on left (volcano-facing) edge, dark on right
        c = dx < -r * 0.35 ? 19 : dx < r * 0.2 ? 34 : 33;
      }
      px(buf, x, cy, c);
    }
  }
}

// Draw a feather frond with individual angled leaflets (NOT a single arc!)
function drawFeatherFrond(buf, ox, oy, ang, len, droop, sway, litMode) {
  // litMode: "moon" (left trees: 28..32), "lava" (right trees: 28,29,30,19,14)
  const a = ang + sway;
  const steps = Math.round(len * 0.9);
  let prevX = ox, prevY = oy;
  for (let i = 1; i <= steps; i++) {
    const u = i / steps;
    const fx = ox + Math.cos(a) * (len * u);
    const fy = oy + Math.sin(a) * (len * u) + droop * u * u;
    // Central rachis (stem)
    line(buf, prevX, prevY, fx, fy, litMode === "moon" ? 30 : 28, 0.7);
    prevX = fx; prevY = fy;

    // Individual leaflets every ~3px along the frond
    if (i >= 3 && i % 3 === 0) {
      const leafLen = Math.sin(u * Math.PI) * (len * 0.24) + 3;
      const tanAng = Math.atan2(fy - oy + droop * u * 2, fx - ox);
      for (const side of [-1, 1]) {
        const la = tanAng + side * 1.12;
        const lx = fx + Math.cos(la) * leafLen;
        const ly = fy + Math.sin(la) * leafLen + 2.2;
        let c = 29;
        if (litMode === "moon") {
          c = side < 0 ? (u > 0.35 ? 32 : 31) : (u > 0.5 ? 30 : 29);
        } else {
          // Volcano-facing (left/bottom) leaflets catch subtle warm orange rim on dark green fronds
          const facingVolc = Math.cos(la) < -0.15;
          c = facingVolc && u > 0.45 ? 14 : facingVolc ? 19 : (side < 0 ? 30 : 29);
        }
        line(buf, fx, fy, lx, ly, c, 0.8);
        // Dark underside pixel for depth
        px(buf, (fx + lx) * 0.5, (fy + ly) * 0.5 + 1, 28);
      }
    }
  }
}

// Draw hanging vine with small leaves
function drawVine(buf, x0, y0, len, sway) {
  let prevX = x0, prevY = y0;
  for (let i = 1; i <= len; i += 3) {
    const u = i / len;
    const vx = x0 + Math.sin(u * 3.5 + sway) * (4 + u * 6);
    const vy = y0 + i;
    line(buf, prevX, prevY, vx, vy, 28, 0.6);
    if (i % 9 === 0) {
      const side = ((i / 9) & 1) ? 1 : -1;
      ell(buf, vx + side * 3, vy + 1, 2.5, 1.5, side < 0 ? 31 : 29);
    }
    prevX = vx; prevY = vy;
  }
}

// Draw an angular faceted foreground boulder
function drawRock(buf, cx, cy, rx, ry, rimCol, midCol, darkCol) {
  for (let y = Math.floor(cy - ry - 2); y <= Math.ceil(cy + ry + 1); y++) {
    for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x++) {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      // Faceted silhouette wobble
      const ang = Math.atan2(ny, nx);
      const crag = 1 + Math.sin(ang * 3 + cx) * 0.12 + Math.cos(ang * 5) * 0.08;
      const d = Math.hypot(nx, ny) / crag;
      if (d > 1.05 || y > cy + ry * 0.6) continue;
      let c = darkCol;
      if (d > 0.92) c = 15; // crisp dark outline
      else if (ny < -0.2 && nx < 0.25) c = rimCol;
      else if (ny < 0.25 && nx < 0.4) c = midCol;
      px(buf, x, y, c);
    }
  }
}

function drawForeground(buf, tNorm) {
  const sway1 = Math.sin(tNorm * TAU) * 0.045;
  const sway2 = Math.sin(tNorm * TAU + 1.4) * 0.05;
  const sway3 = Math.sin(tNorm * TAU + 2.8) * 0.04;

  // --- LEFT FOREGROUND (x = 0..122) ---
  // Tall curved prehistoric palm
  drawTrunk(buf, 16, 286, 62, 118, 22, 9.5, 4.5, true);
  // Crown of 7 feather fronds
  const leftFronds = [
    [-2.65, 58, 24, sway1],
    [-2.15, 62, 18, sway2],
    [-1.55, 52, 14, sway3],
    [-0.95, 56, 20, sway1],
    [-0.42, 62, 26, sway2],
    [0.12,  54, 28, sway3],
    [2.85,  50, 26, sway2],
  ];
  for (const [ang, len, droop, sw] of leftFronds) {
    drawFeatherFrond(buf, 62, 118, ang, len, droop, sw, "moon");
  }

  // Shorter cycad on far-left edge (x=6, y=218)
  drawTrunk(buf, 4, 282, 12, 218, 6, 8, 6, true);
  for (const [ang, len, droop, sw] of [
    [-1.1, 48, 16, sway2],
    [-0.5, 56, 22, sway1],
    [0.05, 54, 24, sway3],
    [-1.7, 40, 12, sway1],
  ]) {
    drawFeatherFrond(buf, 12, 218, ang, len, droop, sw, "moon");
  }

  // Bottom-left lush fern bushes & foreground rocks
  for (const [fx, fy, ang, len] of [
    [26, 276, -1.2, 34], [38, 278, -0.7, 36], [54, 278, -0.45, 34],
    [76, 279, -0.85, 28], [92, 279, -0.5, 24],
  ]) {
    drawFeatherFrond(buf, fx, fy, ang, len, 12, sway3 * 0.7, "moon");
  }
  // Left foreground rocks with moonlight highlight
  drawRock(buf, 22, 274, 16, 9, 18, 17, 16);
  drawRock(buf, 64, 276, 11, 6, 18, 17, 16);

  // Hanging vines from top-left
  drawVine(buf, 18, 0, 74, sway1 * 12);
  drawVine(buf, 42, 0, 48, sway2 * 12);
  drawVine(buf, 68, 0, 34, sway3 * 12);

  // --- RIGHT FOREGROUND (x = 520..640) ---
  // Tall silhouetted palm on far right edge, rim-lit by volcano
  drawTrunk(buf, 626, 284, 594, 134, 624, 9, 4.5, false);
  for (const [ang, len, droop, sw] of [
    [-2.75, 62, 26, sway2],
    [-2.25, 58, 20, sway1],
    [-1.70, 52, 16, sway3],
    [-1.10, 48, 16, sway2],
    [2.95,  54, 28, sway1],
    [2.50,  48, 26, sway3],
  ]) {
    drawFeatherFrond(buf, 594, 134, ang, len, droop, sw, "lava");
  }

  // Bottom-right fern bushes & craggy rocks
  for (const [fx, fy, ang, len] of [
    [612, 276, -2.0, 36], [596, 278, -2.4, 34], [574, 278, -2.6, 30],
    [554, 279, -2.2, 24],
  ]) {
    drawFeatherFrond(buf, fx, fy, ang, len, 12, sway1 * 0.7, "lava");
  }
  drawRock(buf, 616, 274, 18, 9, 19, 16, 15);
  drawRock(buf, 566, 276, 12, 6, 19, 16, 15);

  // Hanging vines from top-right
  drawVine(buf, 618, 0, 56, sway2 * 10);
  drawVine(buf, 596, 0, 36, sway1 * 10);
}

// --- 11. FIREFLIES / DUST MOTES (near left & right foliage) ---
const FIREFLIES = [
  { x: 48, y: 175, ph: 0.2 }, { x: 86, y: 205, ph: 1.5 },
  { x: 34, y: 235, ph: 2.8 }, { x: 108, y: 248, ph: 4.1 },
  { x: 72, y: 150, ph: 5.0 }, { x: 96, y: 182, ph: 0.9 },
  { x: 542, y: 238, ph: 2.1 }, { x: 572, y: 210, ph: 3.4 },
  { x: 588, y: 178, ph: 4.8 }, { x: 556, y: 256, ph: 1.1 },
];

function drawFireflies(buf, tNorm) {
  for (const ff of FIREFLIES) {
    const x = ff.x + Math.sin(tNorm * TAU + ff.ph) * 6;
    const y = ff.y + Math.cos(tNorm * TAU * 2 + ff.ph) * 3.5;
    const glow = 0.5 + 0.5 * Math.sin(tNorm * TAU * 2 + ff.ph * 2);
    if (glow < 0.25) continue;
    px(buf, x, y, glow > 0.7 ? 23 : 32);
    if (glow > 0.8) {
      px(buf, x - 1, y, 32);
      px(buf, x + 1, y, 32);
    }
  }
}

// --- MAIN FRAME COMPOSITOR ---
function frame(f) {
  const tNorm = ((f % FRAMES) + FRAMES) % FRAMES / FRAMES;
  const buf = new Uint8Array(staticSky); // fast copy of static sky + moon

  drawStars(buf, tNorm);
  drawClouds(buf, tNorm);
  drawMidground(buf);
  drawSmoke(buf, tNorm);
  drawVolcano(buf, f, tNorm);
  drawEmbersAndAsh(buf, tNorm);
  drawWater(buf, tNorm);
  drawLavaBombs(buf, f, tNorm);
  drawPterodactyl(buf, tNorm);
  drawGround(buf, tNorm);
  drawForeground(buf, tNorm);
  drawFireflies(buf, tNorm);

  return buf;
}

module.exports = { W, H, FRAMES, PAL, PAL_RGB, frame, LAVA_BOMBS, volcSurfaceY };
