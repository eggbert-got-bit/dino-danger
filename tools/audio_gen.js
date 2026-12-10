'use strict';

const fs = require('fs');
const path = require('path');

const SAMPLE_RATE = 44100;
const TARGET_PEAK_DB = -6.0;
const TARGET_PEAK = Math.pow(10, TARGET_PEAK_DB / 20); // ~0.5012
const OUT_DIR = path.join(__dirname, '..', 'assets', 'audio');

// Deterministic PRNG (Mulberry32) so output is reproducible
function makeRng(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Basic waveforms
function sine(phase) {
  return Math.sin(2 * Math.PI * phase);
}

function square(phase, duty = 0.5) {
  const p = phase - Math.floor(phase);
  return p < duty ? 1 : -1;
}

function triangle(phase) {
  const p = phase - Math.floor(phase);
  return 4 * Math.abs(p - 0.5) - 1;
}

function saw(phase) {
  const p = phase - Math.floor(phase);
  return 2 * p - 1;
}

function expDecay(t, tau) {
  return Math.exp(-t / tau);
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

// Simple one-pole low-pass filter
function lowPass(samples, cutoffHz) {
  const rc = 1 / (2 * Math.PI * cutoffHz);
  const dt = 1 / SAMPLE_RATE;
  const alpha = dt / (rc + dt);
  const out = new Float64Array(samples.length);
  let y = 0;
  for (let i = 0; i < samples.length; i++) {
    y += alpha * (samples[i] - y);
    out[i] = y;
  }
  return out;
}

// Apply tiny edge fades to prevent clicks, then normalize to TARGET_PEAK (-6 dB)
function finalize(samples) {
  const out = new Float64Array(samples.length);
  const fadeIn = Math.min(Math.floor(SAMPLE_RATE * 0.002), samples.length);
  const fadeOut = Math.min(Math.floor(SAMPLE_RATE * 0.010), samples.length);
  let peak = 0;
  for (let i = 0; i < samples.length; i++) {
    let s = samples[i];
    if (i < fadeIn) s *= i / fadeIn;
    if (i >= samples.length - fadeOut) s *= (samples.length - 1 - i) / fadeOut;
    out[i] = s;
    const a = Math.abs(s);
    if (a > peak) peak = a;
  }
  const gain = peak > 1e-9 ? TARGET_PEAK / peak : 1.0;
  for (let i = 0; i < out.length; i++) {
    out[i] = clamp(out[i] * gain, -0.99, 0.99);
  }
  return out;
}

// Render helper
function render(durationSec, fn) {
  const n = Math.floor(durationSec * SAMPLE_RATE);
  const buf = new Float64Array(n);
  fn(buf, n);
  return finalize(buf);
}

// Write 16-bit mono PCM WAV
function writeWav(filePath, samples) {
  const numSamples = samples.length;
  const dataSize = numSamples * 2;
  const buf = Buffer.alloc(44 + dataSize);

  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write('WAVE', 8);

  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16); // PCM chunk size
  buf.writeUInt16LE(1, 20);  // PCM format
  buf.writeUInt16LE(1, 22);  // Mono
  buf.writeUInt32LE(SAMPLE_RATE, 24);
  buf.writeUInt32LE(SAMPLE_RATE * 2, 28); // Byte rate
  buf.writeUInt16LE(2, 32);  // Block align
  buf.writeUInt16LE(16, 34); // Bits per sample

  buf.write('data', 36);
  buf.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < numSamples; i++) {
    const v = Math.round(clamp(samples[i], -1, 1) * 32767);
    buf.writeInt16LE(v, 44 + i * 2);
  }

  fs.writeFileSync(filePath, buf);
}

// MIDI note to Hz
function midi(n) {
  return 440 * Math.pow(2, (n - 69) / 12);
}

// --- Sound definitions (all < 1.5s) ---

const SOUNDS = {
  // 1. Tile click: crisp retro stone/wood tap
  tile_click() {
    const rng = makeRng(101);
    return render(0.08, (buf, n) => {
      let phase = 0;
      for (let i = 0; i < n; i++) {
        const t = i / SAMPLE_RATE;
        const freq = 920 * expDecay(t, 0.018) + 280;
        phase += freq / SAMPLE_RATE;
        const body = triangle(phase) * expDecay(t, 0.016);
        const snap = (rng() * 2 - 1) * expDecay(t, 0.005) * 0.45;
        buf[i] = body + snap;
      }
    });
  },

  // 2. Pickaxe hit: metallic clink + rocky impact thud
  pickaxe_hit() {
    const rng = makeRng(202);
    return render(0.20, (buf, n) => {
      let p1 = 0, p2 = 0, pLow = 0;
      for (let i = 0; i < n; i++) {
        const t = i / SAMPLE_RATE;
        const fLow = 190 * expDecay(t, 0.03) + 65;
        pLow += fLow / SAMPLE_RATE;
        p1 += 1840 / SAMPLE_RATE;
        p2 += 2790 / SAMPLE_RATE;
        const thud = sine(pLow) * expDecay(t, 0.035) * 0.7;
        const clink = (square(p1, 0.25) * 0.45 + sine(p2) * 0.55) * expDecay(t, 0.045) * 0.6;
        const grit = (rng() * 2 - 1) * expDecay(t, 0.015) * 0.5;
        buf[i] = thud + clink + grit;
      }
    });
  },

  // 3. Tile shatter: crunchy stone break + tumbling rock shards
  tile_shatter() {
    const rng = makeRng(303);
    const raw = new Float64Array(Math.floor(0.38 * SAMPLE_RATE));
    // Initial crack + falling debris pops
    const hits = [0.0, 0.045, 0.09, 0.145, 0.21];
    const freqs = [520, 410, 340, 290, 230];
    for (let i = 0; i < raw.length; i++) {
      const t = i / SAMPLE_RATE;
      let v = (rng() * 2 - 1) * expDecay(t, 0.09) * 0.85;
      for (let h = 0; h < hits.length; h++) {
        const dt = t - hits[h];
        if (dt >= 0) {
          const f = freqs[h] * (1 - dt * 1.8);
          v += square(Math.max(80, f) * dt, 0.35) * expDecay(dt, 0.025) * 0.35;
        }
      }
      raw[i] = v;
    }
    return finalize(lowPass(raw, 3400));
  },

  // 4. Card flip: quick retro papery whoosh + crisp snap
  card_flip() {
    const rng = makeRng(404);
    const n = Math.floor(0.17 * SAMPLE_RATE);
    const raw = new Float64Array(n);
    let phase = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SAMPLE_RATE;
      const env = Math.sin(Math.PI * (t / 0.17));
      const freq = 320 + 950 * (t / 0.17);
      phase += freq / SAMPLE_RATE;
      const whoosh = (rng() * 2 - 1) * env * 0.55;
      const flick = triangle(phase) * env * 0.45;
      const snap = t > 0.11 ? (rng() * 2 - 1) * expDecay(t - 0.11, 0.012) * 0.5 : 0;
      raw[i] = whoosh + flick + snap;
    }
    return finalize(lowPass(raw, 4200));
  },

  // 5. Points gained: bright retro coin/chime 3-note arpeggio (C5-E5-G5-C6)
  points_gained() {
    const notes = [
      { start: 0.00, dur: 0.09, freq: midi(72) }, // C5
      { start: 0.07, dur: 0.09, freq: midi(76) }, // E5
      { start: 0.14, dur: 0.10, freq: midi(79) }, // G5
      { start: 0.21, dur: 0.24, freq: midi(84) }, // C6
    ];
    return render(0.46, (buf, n) => {
      for (let i = 0; i < n; i++) {
        const t = i / SAMPLE_RATE;
        let v = 0;
        for (const note of notes) {
          const dt = t - note.start;
          if (dt >= 0 && dt < note.dur) {
            const env = expDecay(dt, note.dur * 0.55);
            v += (square(note.freq * dt, 0.25) * 0.45 + triangle(note.freq * dt) * 0.55) * env;
          }
        }
        buf[i] = v;
      }
    });
  },

  // 6. Volcano rumble: deep rolling earth tremor
  volcano_rumble() {
    const rng = makeRng(606);
    const n = Math.floor(1.15 * SAMPLE_RATE);
    const raw = new Float64Array(n);
    let pSub = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SAMPLE_RATE;
      const attack = Math.min(1, t / 0.15);
      const release = t > 0.75 ? Math.max(0, 1 - (t - 0.75) / 0.40) : 1;
      const tremolo = 0.75 + 0.25 * Math.sin(2 * Math.PI * 7.5 * t);
      const env = attack * release * tremolo;
      const fSub = 48 + 14 * Math.sin(2 * Math.PI * 3.1 * t);
      pSub += fSub / SAMPLE_RATE;
      const noise = (rng() * 2 - 1) * 0.9;
      raw[i] = (noise + sine(pSub) * 0.7 + triangle(pSub * 1.5) * 0.35) * env;
    }
    return finalize(lowPass(raw, 220));
  },

  // 7. Meteor boom: falling retro whistle into punchy low explosion
  meteor_boom() {
    const rng = makeRng(707);
    const n = Math.floor(0.95 * SAMPLE_RATE);
    const raw = new Float64Array(n);
    let pWhistle = 0;
    let pBoom = 0;
    const impactTime = 0.28;
    for (let i = 0; i < n; i++) {
      const t = i / SAMPLE_RATE;
      let v = 0;
      if (t < impactTime) {
        const u = t / impactTime;
        const fW = 1400 * Math.pow(0.18, u);
        pWhistle += fW / SAMPLE_RATE;
        v += (sine(pWhistle) * 0.6 + triangle(pWhistle) * 0.4) * (0.3 + 0.7 * u) * 0.55;
      } else {
        const dt = t - impactTime;
        const fB = 130 * expDecay(dt, 0.10) + 36;
        pBoom += fB / SAMPLE_RATE;
        const sub = sine(pBoom) * expDecay(dt, 0.22) * 0.9;
        const blast = (rng() * 2 - 1) * expDecay(dt, 0.24) * 0.95;
        v += sub + blast;
      }
      raw[i] = v;
    }
    return finalize(lowPass(raw, 950));
  },

  // 8. Rare shimmer: sparkling crystal harp arpeggio
  rare_shimmer() {
    const notes = [72, 76, 79, 83, 84, 88, 91, 96]; // Cmaj7 -> C6 sparkle
    return render(0.88, (buf, n) => {
      for (let i = 0; i < n; i++) {
        const t = i / SAMPLE_RATE;
        let v = 0;
        for (let k = 0; k < notes.length; k++) {
          const start = k * 0.065;
          const dt = t - start;
          if (dt >= 0) {
            const f = midi(notes[k]);
            const env = expDecay(dt, 0.22);
            const vib = 1 + 0.008 * Math.sin(2 * Math.PI * 12 * dt);
            v += (sine(f * vib * dt) * 0.6 + triangle(f * 2 * dt) * 0.25 + square(f * dt, 0.15) * 0.15) * env;
          }
        }
        buf[i] = v;
      }
    });
  },

  // 9. Swap whoosh: bidirectional retro pitch-sweep whoosh
  swap_whoosh() {
    const rng = makeRng(909);
    const n = Math.floor(0.40 * SAMPLE_RATE);
    const raw = new Float64Array(n);
    let p1 = 0, p2 = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SAMPLE_RATE;
      const u = t / 0.40;
      const env = Math.sin(Math.PI * u);
      const fUp = 220 + 680 * u;
      const fDown = 900 - 680 * u;
      p1 += fUp / SAMPLE_RATE;
      p2 += fDown / SAMPLE_RATE;
      const tones = (triangle(p1) * 0.45 + triangle(p2) * 0.45) * env;
      const air = (rng() * 2 - 1) * env * 0.45;
      raw[i] = tones + air;
    }
    return finalize(lowPass(raw, 2600));
  },

  // 10. Correct: upbeat 2-note major chime (E5 -> B5)
  correct() {
    const notes = [
      { start: 0.00, dur: 0.13, freq: midi(76) }, // E5
      { start: 0.10, dur: 0.28, freq: midi(83) }, // B5
    ];
    return render(0.40, (buf, n) => {
      for (let i = 0; i < n; i++) {
        const t = i / SAMPLE_RATE;
        let v = 0;
        for (const note of notes) {
          const dt = t - note.start;
          if (dt >= 0 && dt < note.dur) {
            const env = expDecay(dt, note.dur * 0.6);
            v += (square(note.freq * dt, 0.30) * 0.4 + sine(note.freq * dt) * 0.6) * env;
          }
        }
        buf[i] = v;
      }
    });
  },

  // 11. Wrong: gentle retro descending two-tone bonk (classroom-friendly)
  wrong() {
    const notes = [
      { start: 0.00, dur: 0.17, freq: midi(58) }, // Bb3
      { start: 0.16, dur: 0.26, freq: midi(53) }, // F3
    ];
    const n = Math.floor(0.44 * SAMPLE_RATE);
    const raw = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const t = i / SAMPLE_RATE;
      let v = 0;
      for (const note of notes) {
        const dt = t - note.start;
        if (dt >= 0 && dt < note.dur) {
          const env = expDecay(dt, note.dur * 0.7);
          const f = note.freq * (1 - dt * 0.18);
          v += (saw(f * dt) * 0.45 + triangle(f * dt) * 0.55) * env;
        }
      }
      raw[i] = v;
    }
    return finalize(lowPass(raw, 1100));
  },

  // 12. Win fanfare: triumphant retro victory jingle (< 1.5s)
  win_fanfare() {
    const melody = [
      { start: 0.00, dur: 0.14, freq: midi(72) }, // C5
      { start: 0.14, dur: 0.14, freq: midi(76) }, // E5
      { start: 0.28, dur: 0.14, freq: midi(79) }, // G5
      { start: 0.42, dur: 0.22, freq: midi(84) }, // C6
      { start: 0.66, dur: 0.13, freq: midi(79) }, // G5
      { start: 0.80, dur: 0.56, freq: midi(84) }, // C6 (held)
    ];
    const harmony = [
      { start: 0.00, dur: 0.40, freq: midi(60) }, // C4
      { start: 0.42, dur: 0.22, freq: midi(64) }, // E4
      { start: 0.66, dur: 0.13, freq: midi(67) }, // G4
      { start: 0.80, dur: 0.56, freq: midi(76) }, // E5
      { start: 0.80, dur: 0.56, freq: midi(79) }, // G5
    ];
    return render(1.38, (buf, n) => {
      for (let i = 0; i < n; i++) {
        const t = i / SAMPLE_RATE;
        let v = 0;
        for (const note of melody) {
          const dt = t - note.start;
          if (dt >= 0 && dt < note.dur) {
            const env = Math.min(1, dt / 0.01) * expDecay(dt, note.dur * 0.85);
            v += (square(note.freq * dt, 0.25) * 0.55 + triangle(note.freq * dt) * 0.45) * env * 0.65;
          }
        }
        for (const note of harmony) {
          const dt = t - note.start;
          if (dt >= 0 && dt < note.dur) {
            const env = Math.min(1, dt / 0.01) * expDecay(dt, note.dur * 0.9);
            v += triangle(note.freq * dt) * env * 0.32;
          }
        }
        buf[i] = v;
      }
    });
  },
};

function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const names = Object.keys(SOUNDS);
  for (const name of names) {
    const samples = SOUNDS[name]();
    const outPath = path.join(OUT_DIR, `${name}.wav`);
    writeWav(outPath, samples);
    const dur = (samples.length / SAMPLE_RATE).toFixed(2);
    console.log(`wrote ${name}.wav (${dur}s, ${samples.length} samples)`);
  }
  console.log(`Generated ${names.length} WAV files in ${OUT_DIR}`);
}

main();
