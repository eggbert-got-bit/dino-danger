// Animated pick-screen background exporter.
// node tools/pixel/ui_bg_anim.js [outDir] -> bg_sheet.png (48x 320x180 strip) + bg_preview.gif (4x)
const fs = require("fs");
const path = require("path");
const { frame, FRAMES, W, H } = require("./ui_bg.js");
const { png, hex } = require("./ui_fossil.js");

function sheet(out, frames) {
  const SW = W * FRAMES;
  const buf = Buffer.alloc(SW * H * 4);
  for (let f = 0; f < FRAMES; f++) {
    const g = frames[f];
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const v = hex(g[y][x]);
        const o = (y * SW + f * W + x) * 4;
        buf[o] = v[0];
        buf[o + 1] = v[1];
        buf[o + 2] = v[2];
        buf[o + 3] = 255;
      }
    }
  }
  fs.writeFileSync(out, png(SW, H, buf));
}

function gif(out, frames, S = 4, delay = 10) {
  const pal = [];
  const idx = new Map();
  const col = (c) => {
    const k = c.join();
    if (idx.has(k)) return idx.get(k);
    if (pal.length < 256) {
      const id = pal.length;
      idx.set(k, id);
      pal.push(c);
      return id;
    }
    // Nearest-color fallback if >256 colors
    let best = 0, bd = 1e9;
    for (let i = 0; i < pal.length; i++) {
      const p = pal[i];
      const d = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 + (p[2] - c[2]) ** 2;
      if (d < bd) { bd = d; best = i; }
    }
    idx.set(k, best);
    return best;
  };

  const SW = W * S, SH = H * S;
  const pxFrames = [];
  for (let f = 0; f < FRAMES; f++) {
    const g = frames[f];
    const px = new Uint8Array(SW * SH);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const c = col(hex(g[y][x]));
        for (let dy = 0; dy < S; dy++) {
          const rowOff = (y * S + dy) * SW + x * S;
          for (let dx = 0; dx < S; dx++) px[rowOff + dx] = c;
        }
      }
    }
    pxFrames.push(px);
  }

  const lzw = (data) => {
    const clear = 256, eoi = 257;
    let cur = 0, n = 0;
    const o = [];
    const put = (code, size) => {
      cur |= code << n;
      n += size;
      while (n >= 8) {
        o.push(cur & 255);
        cur >>= 8;
        n -= 8;
      }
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
        if (next >= 4095) {
          put(clear, size);
          dict = new Map();
          size = 9;
          next = 258;
        }
        w = c;
      }
    }
    put(w, size);
    put(eoi, size);
    if (n > 0) o.push(cur & 255);
    return Buffer.from(o);
  };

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
  hdr.write("GIF89a");
  hdr.writeUInt16LE(SW, 6);
  hdr.writeUInt16LE(SH, 8);
  hdr[10] = 0xF7;
  const gct = Buffer.alloc(768);
  pal.forEach((c, i) => {
    gct[i * 3] = c[0];
    gct[i * 3 + 1] = c[1];
    gct[i * 3 + 2] = c[2];
  });
  const parts = [
    hdr,
    gct,
    Buffer.from([0x21, 0xFF, 0x0B, ...Buffer.from("NETSCAPE2.0"), 3, 1, 0, 0, 0]),
  ];
  pxFrames.forEach((px) => {
    parts.push(Buffer.from([0x21, 0xF9, 4, 0, delay, 0, 0, 0]));
    const id = Buffer.alloc(10);
    id[0] = 0x2C;
    id.writeUInt16LE(SW, 5);
    id.writeUInt16LE(SH, 7);
    parts.push(id, Buffer.from([8]), sub(lzw(px)));
  });
  parts.push(Buffer.from([0x3B]));
  fs.writeFileSync(out, Buffer.concat(parts));
  return pal.length;
}

if (require.main === module) {
  const out = process.argv[2] || "assets/ui/bg";
  fs.mkdirSync(out, { recursive: true });
  const frames = Array.from({ length: FRAMES }, (_, f) => frame(f));
  sheet(path.join(out, "bg_sheet.png"), frames);
  const colors = gif(path.join(out, "bg_preview.gif"), frames, 4, 10);
  console.log("ok", FRAMES, "frames", `${W}x${H}`, "gifColors=" + colors, out);
}

module.exports = { sheet, gif };
