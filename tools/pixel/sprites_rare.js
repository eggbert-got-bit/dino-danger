// RARE CARD ("Reveal it, or take 5 points?"): floating golden mystery gem with a pulsing ? above an ancient altar.
// 70x64, 32-unit time base (64 frames exported at 16 fps = 4 s seamless loop).
const { helpers: { mk, disc, rnd, backdrop, COMMON }, W, H, N } = require('./sprites_eggs.js');
const TAU = Math.PI * 2;

// Bold 5x7 question mark glyph, drawn at 2x scale (10x14 px) for classroom readability.
const Q = [
  '.###.',
  '#...#',
  '....#',
  '...#.',
  '..#..',
  '.....',
  '..#..',
];

function drawGlyph(o, cx, cy, col, shadow) {
  const sc = 2;
  const ox = cx - 5, oy = cy - 7;
  // Drop shadow 1px down-right for crisp contrast inside the mystic core
  if (shadow) {
    for (let j = 0; j < 7; j++) {
      for (let i = 0; i < 5; i++) {
        if (Q[j][i] !== '#') continue;
        for (let b = 0; b < sc; b++) {
          for (let a = 0; a < sc; a++) {
            o.px(ox + i * sc + a + 1, oy + j * sc + b + 1, shadow);
          }
        }
      }
    }
  }
  for (let j = 0; j < 7; j++) {
    for (let i = 0; i < 5; i++) {
      if (Q[j][i] !== '#') continue;
      for (let b = 0; b < sc; b++) {
        for (let a = 0; a < sc; a++) {
          o.px(ox + i * sc + a, oy + j * sc + b, col);
        }
      }
    }
  }
}

// Seamless 16-unit period 4-point sparkle (divides N=32 evenly).
function sparkle16(o, x, y, f, phase, c1, c2) {
  const t = (((f + phase) % 16) + 16) % 16;
  if (t < 3 || t >= 13) return;
  o.px(x, y, c1);
  if (t >= 5 && t < 11) {
    o.px(x + 1, y, c2); o.px(x - 1, y, c2);
    o.px(x, y + 1, c2); o.px(x, y - 1, c2);
  }
  if (t >= 7 && t < 9) {
    o.px(x + 2, y, c2); o.px(x - 2, y, c2);
    o.px(x, y + 2, c2); o.px(x, y - 2, c2);
  }
}

// Stepped ancient stone altar with gold trim.
function drawAltar(o, f) {
  const pulse = 0.5 + 0.5 * Math.sin((f / N) * TAU * 2);
  // Lower wide stone step (y = 51..56, x = 14..56)
  for (let y = 51; y <= 56; y++) {
    for (let x = 14; x <= 56; x++) {
      let c = y === 51 ? 'q0' : y === 56 ? 'q3' : y === 52 ? 'q1' : 'q2';
      if (x === 14) c = 'q0';
      else if (x === 56) c = 'q3';
      else if (y > 51 && y < 56 && ((x + (y >= 54 ? 6 : 0)) % 10 === 0)) c = 'q3';
      o.px(x, y, c);
    }
  }
  // Upper stone plinth (y = 46..50, x = 21..49)
  for (let y = 46; y <= 50; y++) {
    for (let x = 21; x <= 49; x++) {
      let c = y === 46 ? 'g1' : y === 50 ? 'q3' : y === 47 ? 'q0' : 'q2';
      if (x === 21 && y > 46) c = 'q0';
      else if (x === 49 && y > 46) c = 'q3';
      o.px(x, y, c);
    }
  }
  // Gold corner caps and center rune on upper plinth
  for (const x of [21, 22, 48, 49]) o.px(x, 46, 'g0');
  for (let x = 28; x <= 42; x++) {
    o.px(x, 46, pulse > 0.5 ? 'g0' : 'g1');
  }
  // Small glowing rune dots on the stone face
  for (const rx of [26, 35, 44]) {
    o.px(rx, 48, pulse > 0.65 ? 'W' : 'g1');
    o.px(rx, 49, 'g3');
  }
}

// Faceted golden mystery gem with a deep cosmic core and pulsing ?
function drawGem(o, cx, cy, f) {
  const hw = 16; // max half-width at girdle
  const hh = 18; // half-height (crown to tip)
  const crownY = -11; // top table edge
  const girdleY = -3; // widest point

  // Half-width profile of the faceted gem
  const halfW = (y) => {
    if (y < crownY) {
      // Top bevel from y = -18 to -11: width grows from 7 to 16
      const t = (y + hh) / (crownY + hh);
      return Math.round(7 + t * (hw - 7));
    }
    if (y <= girdleY) {
      return hw;
    }
    // Tapered pavilion from y = -3 to +18: width shrinks from 16 to 0
    const t = (y - girdleY) / (hh - girdleY);
    return Math.max(0, Math.round(hw * (1 - t)));
  };

  // Periodic diagonal sheen sweep (once per 32-unit loop, continuous)
  const sweepPhase = ((f / N) * 1.0) % 1;
  const sweepPos = -34 + sweepPhase * 76;

  // Draw outer golden faceted body
  for (let y = -hh; y <= hh; y++) {
    const w = halfW(y);
    for (let x = -w; x <= w; x++) {
      let c;
      if (y === -hh) {
        c = 'g0';
      } else if (y < crownY) {
        // Crown bevels: lit top-left, mid center, shaded right
        c = x < -w * 0.35 ? 'g0' : x > w * 0.35 ? 'g2' : 'g1';
      } else if (y <= girdleY) {
        // Girdle band
        c = x < -w * 0.4 ? 'g0' : x > w * 0.4 ? 'g3' : 'g1';
      } else {
        // Lower pavilion facets
        const frac = w > 0 ? x / w : 0;
        if (frac < -0.45) c = 'g1';
        else if (frac < 0.25) c = 'g2';
        else c = 'g3';
      }

      // Crisp facet edge lines
      if (Math.abs(x) === w) {
        c = x < 0 ? 'g0' : 'g3';
      } else if (y === crownY || y === girdleY) {
        c = x < 4 ? 'g0' : 'g2';
      }

      // Diagonal sheen glint across the gold
      const diag = (x + y * 0.85) - sweepPos;
      if (diag >= 0 && diag < 2.2) {
        c = diag < 1.1 ? 'W' : 'g0';
      }

      o.px(cx + x, cy + y, c);
    }
  }

  // Inner dark cosmic-violet window (faceted octagon/diamond inside the gold frame)
  for (let y = -13; y <= 11; y++) {
    const maxW = halfW(y) - 4;
    if (maxW < 2) continue;
    for (let x = -maxW; x <= maxW; x++) {
      // Subtle radial depth inside the mystic core
      const dist = Math.hypot(x / 10, (y + 1) / 11);
      let c = dist < 0.45 ? 'v0' : dist < 0.78 ? 'v1' : 'v2';
      if (Math.abs(x) === maxW || y === -13 || y === 11) {
        c = 'v3'; // recessed inner bevel
      }
      // Subtle diagonal shimmer on the glass window too
      const diag = (x + y * 0.85) - sweepPos;
      if (diag >= 0 && diag < 1.5 && c !== 'v3') {
        c = 'v0';
      }
      o.px(cx + x, cy + y, c);
    }
  }

  // Tiny twinkling star specks inside the cosmic window
  const stars = [[-6, -9], [7, -8], [-7, 2], [6, 4], [-3, 7], [4, -10]];
  stars.forEach(([sx, sy], i) => {
    const tw = (((f + i * 5) % 16) + 16) % 16;
    if (tw < 4) o.px(cx + sx, cy + sy, tw < 2 ? 'W' : 'g0');
  });

  // Pulsing bold ? centered in the mystic window
  const pulse = 0.5 + 0.5 * Math.sin((f / N) * TAU * 2);
  const qCol = pulse > 0.72 ? 'W' : pulse > 0.32 ? 'g0' : 'g1';
  drawGlyph(o, cx, cy - 1, qCol, 'v3');
}

function rareScene(f = 0) {
  const o = mk();
  const post = [];

  const bob = Math.round(Math.sin((f / N) * TAU) * 2);
  const cx = 35;
  const cy = 24 + bob;

  // 1. Foreground subjects: altar + floating mystery gem
  drawAltar(o, f);
  drawGem(o, cx, cy, f);

  // 2. Dark cartoon outline around foreground subjects
  o.outline('K');

  // 3. Post-outline effects: mystic aura, orbiting golden motes (back & front), sparkles
  post.push(() => {
    // Soft pulsing golden aura behind the gem (drawn on empty cells only)
    const auraR = 20 + Math.sin((f / N) * TAU * 2) * 2;
    for (let y = 2; y < 48; y++) {
      for (let x = 10; x < 60; x++) {
        const d = Math.hypot(x - cx, (y - cy) * 0.95);
        if (d < auraR && d > auraR - 6 && (x + y) % 2 === 0) {
          o.bpx(x, y, 'gl');
        } else if (d <= auraR - 6 && (x + y) % 2 === 0) {
          o.bpx(x, y, (x + y) % 4 === 0 ? 'gl2' : 'gl');
        }
      }
    }

    // Orbiting golden motes: 4 sparks on a tilted 3D ellipse
    for (let k = 0; k < 4; k++) {
      const a = (f / N) * TAU + (k * TAU) / 4;
      const ox = cx + Math.cos(a) * 23;
      const oy = cy + 3 + Math.sin(a) * 6 + Math.cos(a) * 2;
      const inFront = Math.sin(a) > 0;
      const drawFn = inFront ? 'px' : 'bpx';
      o[drawFn](ox, oy, 'W');
      // 1px trailing tail
      const aPrev = a - 0.16;
      const tx = cx + Math.cos(aPrev) * 23;
      const ty = cy + 3 + Math.sin(aPrev) * 6 + Math.cos(aPrev) * 2;
      o[drawFn](tx, ty, 'Y');
    }

    // Seamless 16-period 4-point sparkles
    sparkle16(o, 13, 13, f, 0, 'W', 'Y');
    sparkle16(o, 57, 15, f, 4, 'W', 'Y');
    sparkle16(o, 15, 38, f, 8, 'W', 'Y');
    sparkle16(o, 55, 36, f, 12, 'W', 'Y');
  });

  post.forEach((fn) => fn());

  // 4. Shared Dino Island backdrop (pass n=0 so only our seamless sparkles are drawn)
  backdrop(o, f, 0);

  return o.g;
}

const RARE_PAL = {
  ...COMMON,
  // Royal twilight sky so the gold gem pops from the back of the room
  bg: '#3b2a7e',
  s0: '#3b2a7e',
  s1: '#6544ad',
  s2: '#9b62c8',
  s3: '#e5a8d8',
  // Gold aura
  gl: '#f7d27a',
  gl2: '#fff2b0',
  // Gold gem ramp
  g0: '#fff7b8',
  g1: '#ffd23a',
  g2: '#e59a14',
  g3: '#a8600e',
  // Cosmic violet core
  v0: '#7a62e0',
  v1: '#4935a8',
  v2: '#271a6e',
  v3: '#140c40',
  // Ancient stone altar
  q0: '#e0dad0',
  q1: '#b8b0a2',
  q2: '#857d70',
  q3: '#524b43',
};

module.exports = {
  W,
  H,
  N,
  sprites: [rareScene],
  PAL: [RARE_PAL],
  names: ['card'],
  prefix: 'rare_',
  frames: 64,
};
