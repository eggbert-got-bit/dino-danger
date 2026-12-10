// Exports assets/pixel/change_card.png (64 frames, 70x64) and an optional preview GIF or contact sheet.
// Run from project root:
//   node tools/pixel/change_export.js
//   node tools/pixel/change_export.js --gif assets/pixel/change_preview.gif
//   node tools/pixel/change_export.js --sheet assets/pixel/change_sheet.png 0 8 16 24 32 40 48 56
const fs = require('fs');
const zlib = require('zlib');
const lib = require('./sprites_change.js');
const { W, H, N, sprites, PAL } = lib;
const FRAMES = lib.frames || 64;

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (b) => {
  let c = 0xffffffff;
  for (const x of b) c = crcTable[(c ^ x) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (t, d) => {
  const l = Buffer.alloc(4); l.writeUInt32BE(d.length);
  const td = Buffer.concat([Buffer.from(t), d]);
  const c = Buffer.alloc(4); c.writeUInt32BE(crc32(td));
  return Buffer.concat([l, td, c]);
};
function encodePng(w, h, rgba) {
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (w * 4 + 1)] = 0;
    rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));

function exportSheet() {
  const fn = sprites[0], P = PAL[0];
  const sw = W * FRAMES, buf = Buffer.alloc(sw * H * 4);
  for (let f = 0; f < FRAMES; f++) {
    const g = fn((f * N) / FRAMES);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const key = g[y][x];
        const col = hex(key === '.' ? P.bg : P[key]);
        const o = (y * sw + f * W + x) * 4;
        buf[o] = col[0]; buf[o + 1] = col[1]; buf[o + 2] = col[2]; buf[o + 3] = 255;
      }
    }
  }
  const out = 'assets/pixel/change_card.png';
  fs.writeFileSync(out, encodePng(sw, H, buf));
  console.log('wrote', out, sw + 'x' + H, FRAMES, 'frames of', W + 'x' + H);
}

function exportContactSheet(outPath, frameNums, scale = 3) {
  const fn = sprites[0], P = PAL[0];
  const gap = 6;
  const sw = frameNums.length * W * scale + (frameNums.length - 1) * gap;
  const sh = H * scale;
  const buf = Buffer.alloc(sw * sh * 4);
  // Dark background
  for (let i = 0; i < sw * sh; i++) {
    buf[i * 4] = 16; buf[i * 4 + 1] = 28; buf[i * 4 + 2] = 44; buf[i * 4 + 3] = 255;
  }
  frameNums.forEach((f, idx) => {
    const g = fn((f * N) / FRAMES);
    const ox = idx * (W * scale + gap);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const key = g[y][x];
        const col = hex(key === '.' ? P.bg : P[key]);
        for (let dy = 0; dy < scale; dy++) {
          for (let dx = 0; dx < scale; dx++) {
            const o = ((y * scale + dy) * sw + ox + x * scale + dx) * 4;
            buf[o] = col[0]; buf[o + 1] = col[1]; buf[o + 2] = col[2]; buf[o + 3] = 255;
          }
        }
      }
    }
  });
  fs.writeFileSync(outPath, encodePng(sw, sh, buf));
  console.log('wrote contact sheet', outPath, sw + 'x' + sh, 'frames:', frameNums.join(','));
}

function exportGif(outPath, scale = 4) {
  const fn = sprites[0], P = PAL[0];
  const pal = [[16, 28, 44]], idx = new Map([['16,28,44', 0]]);
  const col = (c) => {
    const k = c.join();
    if (!idx.has(k)) { idx.set(k, pal.length); pal.push(c); }
    return idx.get(k);
  };
  const sw = W * scale, sh = H * scale;
  const frames = Array.from({ length: FRAMES }, (_, f) => {
    const px = new Uint8Array(sw * sh);
    const g = fn((f * N) / FRAMES);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const key = g[y][x];
        const c = col(hex(key === '.' ? P.bg : P[key]));
        for (let dy = 0; dy < scale; dy++) {
          for (let dx = 0; dx < scale; dx++) {
            px[(y * scale + dy) * sw + x * scale + dx] = c;
          }
        }
      }
    }
    return px;
  });
  if (pal.length > 256) throw new Error('too many colors: ' + pal.length);
  function lzw(data) {
    const clear = 256, eoi = 257;
    let cur = 0, n = 0;
    const out = [];
    const put = (code, size) => {
      cur |= code << n; n += size;
      while (n >= 8) { out.push(cur & 255); cur >>= 8; n -= 8; }
    };
    let size = 9, next = 258, dict = new Map();
    put(clear, size);
    let w = data[0];
    for (let i = 1; i < data.length; i++) {
      const c = data[i], key = w * 256 + c;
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
    if (n > 0) out.push(cur & 255);
    return Buffer.from(out);
  }
  const sub = (b) => {
    const o = [];
    for (let i = 0; i < b.length; i += 255) {
      const c = b.subarray(i, i + 255);
      o.push(Buffer.from([c.length]), c);
    }
    o.push(Buffer.from([0]));
    return Buffer.concat(o);
  };
  const hdr = Buffer.alloc(13);
  hdr.write('GIF89a'); hdr.writeUInt16LE(sw, 6); hdr.writeUInt16LE(sh, 8); hdr[10] = 0xf7;
  const gct = Buffer.alloc(768);
  pal.forEach((c, i) => { gct[i * 3] = c[0]; gct[i * 3 + 1] = c[1]; gct[i * 3 + 2] = c[2]; });
  const parts = [hdr, gct, Buffer.from([0x21, 0xff, 0x0b, ...Buffer.from('NETSCAPE2.0'), 3, 1, 0, 0, 0])];
  const delay = Math.round(100 / 16); // 16 fps
  for (const px of frames) {
    parts.push(Buffer.from([0x21, 0xf9, 4, 0, delay, 0, 0, 0]));
    const id = Buffer.alloc(10);
    id[0] = 0x2c; id.writeUInt16LE(sw, 5); id.writeUInt16LE(sh, 7);
    parts.push(id, Buffer.from([8]), sub(lzw(px)));
  }
  parts.push(Buffer.from([0x3b]));
  fs.writeFileSync(outPath, Buffer.concat(parts));
  console.log('wrote', outPath, sw + 'x' + sh, frames.length, 'frames,', pal.length, 'colors');
}

const arg = process.argv[2];
if (arg === '--gif') {
  exportGif(process.argv[3] || 'assets/pixel/change_preview.gif', Number(process.env.SCALE) || 4);
} else if (arg === '--sheet') {
  const out = process.argv[3] || 'assets/pixel/change_sheet.png';
  const nums = process.argv.slice(4).map(Number).filter((n) => !isNaN(n));
  exportContactSheet(out, nums.length ? nums : [0, 8, 16, 24, 32, 40, 48, 56], Number(process.env.SCALE) || 3);
} else {
  exportSheet();
}
