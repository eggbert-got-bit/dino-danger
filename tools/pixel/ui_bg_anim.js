// Animated pick-screen background exporter (v2: 640x360, 48 frames).
// node tools/pixel/ui_bg_anim.js [outDir] -> bg_sheet.png (48x 640x360 strip) + bg_preview.gif (2x)
// node tools/pixel/ui_bg_anim.js --inspect [dir] -> stills, 4x zoom crops, and mock board overlay
const fs = require("fs");
const path = require("path");
const { frame, FRAMES, W, H, PAL_RGB, LAVA_BOMBS } = require("./ui_bg.js");
const { png } = require("./ui_fossil.js");

function toRgba(buf, w, h, scale = 1) {
  const sw = w * scale, sh = h * scale;
  const rgba = Buffer.alloc(sw * sh * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const rgb = PAL_RGB[buf[y * w + x]] || [0, 0, 0];
      for (let dy = 0; dy < scale; dy++) {
        let o = ((y * scale + dy) * sw + x * scale) * 4;
        for (let dx = 0; dx < scale; dx++) {
          rgba[o] = rgb[0];
          rgba[o + 1] = rgb[1];
          rgba[o + 2] = rgb[2];
          rgba[o + 3] = 255;
          o += 4;
        }
      }
    }
  }
  return rgba;
}

function writeCrop(out, buf, cx, cy, cw, ch, scale = 4) {
  const sw = cw * scale, sh = ch * scale;
  const rgba = Buffer.alloc(sw * sh * 4);
  for (let y = 0; y < ch; y++) {
    const sy = Math.min(H - 1, Math.max(0, cy + y));
    for (let x = 0; x < cw; x++) {
      const sx = Math.min(W - 1, Math.max(0, cx + x));
      const rgb = PAL_RGB[buf[sy * W + sx]] || [0, 0, 0];
      for (let dy = 0; dy < scale; dy++) {
        let o = ((y * scale + dy) * sw + x * scale) * 4;
        for (let dx = 0; dx < scale; dx++) {
          rgba[o] = rgb[0];
          rgba[o + 1] = rgb[1];
          rgba[o + 2] = rgb[2];
          rgba[o + 3] = 255;
          o += 4;
        }
      }
    }
  }
  fs.writeFileSync(out, png(sw, sh, rgba));
}

function writeMockBoard(out, buf) {
  // 2x scale = 1280x720 with top slab bar, bottom scoreboard bar, and 7-column grid of 99px tiles
  const SW = W * 2, SH = H * 2;
  const rgba = toRgba(buf, W, H, 2);
  const fillRect = (x0, y0, rw, rh, r, g, b, a = 255) => {
    for (let y = Math.max(0, y0); y < Math.min(SH, y0 + rh); y++) {
      for (let x = Math.max(0, x0); x < Math.min(SW, x0 + rw); x++) {
        const o = (y * SW + x) * 4;
        if (a === 255) {
          rgba[o] = r; rgba[o + 1] = g; rgba[o + 2] = b; rgba[o + 3] = 255;
        } else {
          const al = a / 255;
          rgba[o] = Math.round(rgba[o] * (1 - al) + r * al);
          rgba[o + 1] = Math.round(rgba[o + 1] * (1 - al) + g * al);
          rgba[o + 2] = Math.round(rgba[o + 2] * (1 - al) + b * al);
        }
      }
    }
  };
  const drawBox = (x0, y0, rw, rh, fill, border) => {
    fillRect(x0, y0, rw, rh, border[0], border[1], border[2]);
    fillRect(x0 + 3, y0 + 3, rw - 6, rh - 6, fill[0], fill[1], fill[2]);
  };

  // Top slab bar
  drawBox(180, 14, 920, 64, [214, 192, 138], [23, 18, 13]);
  // Bottom scoreboard slab bar (middle-bottom)
  drawBox(240, 628, 800, 76, [186, 158, 108], [23, 18, 13]);

  // 7-column x 4-row grid of 99px light squares centred in the middle
  const cols = 7, rows = 4, tile = 99, gap = 12;
  const gridW = cols * tile + (cols - 1) * gap;
  const gridH = rows * tile + (rows - 1) * gap;
  const gx0 = Math.floor((SW - gridW) / 2);
  const gy0 = Math.floor((SH - gridH) / 2) - 4;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (r === 3 && c >= 5) continue; // 26 letters
      drawBox(gx0 + c * (tile + gap), gy0 + r * (tile + gap), tile, tile, [236, 220, 174], [23, 18, 13]);
    }
  }
  fs.writeFileSync(out, png(SW, SH, rgba));
}

function writeBombStrip(out, bomb, scale = 3) {
  // 8 key frames covering launch, mid-flight, descent, impact, splash/drip/ripple
  const offsets = [
    Math.round(bomb.flightFrames * 0.25),
    Math.round(bomb.flightFrames * 0.60),
    bomb.flightFrames - 2,
    bomb.flightFrames - 1,
    bomb.flightFrames,
    bomb.flightFrames + 2,
    bomb.flightFrames + 5,
    bomb.flightFrames + 10,
  ];
  const cw = 96, ch = 120;
  const cx = Math.max(0, Math.min(W - cw, Math.round(bomb.landX - cw / 2)));
  const cy = Math.max(0, Math.min(H - ch, Math.round(bomb.landY - ch * 0.72)));
  const gap = 2;
  const sw = offsets.length * cw * scale + (offsets.length - 1) * gap;
  const sh = ch * scale;
  const rgba = Buffer.alloc(sw * sh * 4);
  for (let i = 0; i < offsets.length; i++) {
    const f = (bomb.startFrame + offsets[i]) % FRAMES;
    const buf = frame(f);
    const ox = i * (cw * scale + gap);
    for (let y = 0; y < ch; y++) {
      const sy = Math.min(H - 1, Math.max(0, cy + y));
      for (let x = 0; x < cw; x++) {
        const sx = Math.min(W - 1, Math.max(0, cx + x));
        const rgb = PAL_RGB[buf[sy * W + sx]] || [0, 0, 0];
        for (let dy = 0; dy < scale; dy++) {
          let o = ((y * scale + dy) * sw + ox + x * scale) * 4;
          for (let dx = 0; dx < scale; dx++) {
            rgba[o] = rgb[0]; rgba[o + 1] = rgb[1]; rgba[o + 2] = rgb[2]; rgba[o + 3] = 255;
            o += 4;
          }
        }
      }
    }
  }
  fs.writeFileSync(out, png(sw, sh, rgba));
}

function sheet(out, frames) {
  const SW = W * FRAMES;
  const rgba = Buffer.alloc(SW * H * 4);
  for (let f = 0; f < FRAMES; f++) {
    const g = frames[f];
    for (let y = 0; y < H; y++) {
      const srcRow = y * W;
      let dst = (y * SW + f * W) * 4;
      for (let x = 0; x < W; x++) {
        const rgb = PAL_RGB[g[srcRow + x]] || [0, 0, 0];
        rgba[dst] = rgb[0];
        rgba[dst + 1] = rgb[1];
        rgba[dst + 2] = rgb[2];
        rgba[dst + 3] = 255;
        dst += 4;
      }
    }
  }
  fs.writeFileSync(out, png(SW, H, rgba));
}

function gif(out, frames, S = 2, delay = 10) {
  const SW = W * S, SH = H * S;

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
      const c = data[i], key = (w << 8) | c;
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
  hdr[10] = 0xF7; // 256-entry GCT
  const gct = Buffer.alloc(768);
  PAL_RGB.forEach((c, i) => {
    gct[i * 3] = c[0];
    gct[i * 3 + 1] = c[1];
    gct[i * 3 + 2] = c[2];
  });

  const parts = [
    hdr,
    gct,
    Buffer.from([0x21, 0xFF, 0x0B, ...Buffer.from("NETSCAPE2.0"), 3, 1, 0, 0, 0]),
  ];

  const px = new Uint8Array(SW * SH);
  for (let f = 0; f < FRAMES; f++) {
    const g = frames[f];
    for (let y = 0; y < H; y++) {
      const srcRow = y * W;
      for (let dy = 0; dy < S; dy++) {
        const dstRow = (y * S + dy) * SW;
        for (let x = 0; x < W; x++) {
          const c = g[srcRow + x];
          const base = dstRow + x * S;
          for (let dx = 0; dx < S; dx++) px[base + dx] = c;
        }
      }
    }
    parts.push(Buffer.from([0x21, 0xF9, 4, 0, delay, 0, 0, 0]));
    const id = Buffer.alloc(10);
    id[0] = 0x2C;
    id.writeUInt16LE(SW, 5);
    id.writeUInt16LE(SH, 7);
    parts.push(id, Buffer.from([8]), sub(lzw(px)));
  }
  parts.push(Buffer.from([0x3B]));
  fs.writeFileSync(out, Buffer.concat(parts));
  return PAL_RGB.length;
}

if (require.main === module) {
  if (process.argv[2] === "--inspect") {
    const dir = process.argv[3] || ".inspect_bg";
    fs.mkdirSync(dir, { recursive: true });
    for (const f of [0, 12, 24, 36]) {
      const buf = frame(f);
      fs.writeFileSync(path.join(dir, `frame_${String(f).padStart(2, "0")}.png`), png(W, H, toRgba(buf, W, H, 1)));
    }
    const f0 = frame(0);
    writeCrop(path.join(dir, "crop_volcano_4x.png"), f0, 380, 10, 260, 250, 4);
    writeCrop(path.join(dir, "crop_left_4x.png"), f0, 0, 70, 160, 220, 4);
    writeCrop(path.join(dir, "crop_fossils_left_4x.png"), f0, 0, 270, 210, 90, 4);
    writeCrop(path.join(dir, "crop_fossils_right_4x.png"), f0, 440, 270, 200, 90, 4);
    writeMockBoard(path.join(dir, "mock_board.png"), f0);
    if (LAVA_BOMBS && LAVA_BOMBS.length > 5) {
      writeBombStrip(path.join(dir, "bomb_water_strip.png"), LAVA_BOMBS[0], 2);
      writeBombStrip(path.join(dir, "bomb_rock_strip.png"), LAVA_BOMBS[5], 2);
    }
    console.log("inspect ok ->", dir);
  } else {
    const out = process.argv[2] || "assets/ui/bg";
    fs.mkdirSync(out, { recursive: true });
    const frames = Array.from({ length: FRAMES }, (_, f) => frame(f));
    sheet(path.join(out, "bg_sheet.png"), frames);
    const colors = gif(path.join(out, "bg_preview.gif"), frames, 2, 10);
    console.log("ok", FRAMES, "frames", `${W}x${H}`, "colors=" + colors, out);
  }
}

module.exports = { sheet, gif };
