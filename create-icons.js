#!/usr/bin/env node
// Generates icon48.png and icon128.png using raw PNG encoding (no external deps).

const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

// --- Minimal raw PNG encoder ---

function createPNG(width, height, pixels) {
  // pixels: Uint8Array of RGBA values, row-major

  // PNG signature
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  // IHDR chunk
  function uint32BE(n) {
    const b = Buffer.alloc(4);
    b.writeUInt32BE(n, 0);
    return b;
  }

  function chunk(type, data) {
    const typeBytes = Buffer.from(type, "ascii");
    const length = uint32BE(data.length);
    const crcData = Buffer.concat([typeBytes, data]);
    const crc = crc32(crcData);
    return Buffer.concat([length, typeBytes, data, uint32BE(crc >>> 0)]);
  }

  const ihdrData = Buffer.concat([
    uint32BE(width),
    uint32BE(height),
    Buffer.from([8, 2, 0, 0, 0]) // bit depth=8, colorType=2 (RGB), compression, filter, interlace
  ]);

  // Build raw image data (filter byte 0 = None per row)
  // We use RGBA pixels but PNG colorType=2 is RGB; let's use colorType=6 (RGBA)
  const ihdrDataRGBA = Buffer.concat([
    uint32BE(width),
    uint32BE(height),
    Buffer.from([8, 6, 0, 0, 0]) // bit depth=8, colorType=6 (RGBA)
  ]);

  const rawRows = [];
  for (let y = 0; y < height; y++) {
    rawRows.push(Buffer.from([0])); // filter type None
    rawRows.push(Buffer.from(pixels.slice(y * width * 4, (y + 1) * width * 4)));
  }
  const raw = Buffer.concat(rawRows);
  const compressed = zlib.deflateSync(raw, { level: 9 });

  const ihdrChunk = chunk("IHDR", ihdrDataRGBA);
  const idatChunk = chunk("IDAT", compressed);
  const iendChunk = chunk("IEND", Buffer.alloc(0));

  return Buffer.concat([sig, ihdrChunk, idatChunk, iendChunk]);
}

// CRC-32 table
const crcTable = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[i] = c;
  }
  return t;
})();

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) crc = crcTable[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

// --- Draw icon ---

function drawIcon(size) {
  const pixels = new Uint8Array(size * size * 4);

  // Background gradient: teal #0d9488 to dark #0f4f49
  const bgR1 = 13, bgG1 = 148, bgB1 = 136;  // #0d9488
  const bgR2 = 15, bgG2 = 79,  bgB2 = 73;   // #0f4f49

  for (let y = 0; y < size; y++) {
    const t = y / (size - 1);
    const r = Math.round(bgR1 + (bgR2 - bgR1) * t);
    const g = Math.round(bgG1 + (bgG2 - bgG1) * t);
    const b = Math.round(bgB1 + (bgB2 - bgB1) * t);
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      // Rounded corners via distance from corner
      const dx = Math.min(x, size - 1 - x);
      const dy = Math.min(y, size - 1 - y);
      const radius = size * 0.18;
      let alpha = 255;
      if (dx < radius && dy < radius) {
        const dist = Math.sqrt((radius - dx) ** 2 + (radius - dy) ** 2);
        if (dist > radius) alpha = 0;
        else if (dist > radius - 1.5) alpha = Math.round(255 * (radius - dist) / 1.5);
      }
      pixels[i]     = r;
      pixels[i + 1] = g;
      pixels[i + 2] = b;
      pixels[i + 3] = alpha;
    }
  }

  // Draw "QN" text using a simple pixel font scaled to icon size
  const text = "QN";
  const fontScale = size / 48; // design at 48px
  drawText(pixels, size, text, fontScale);

  return pixels;
}

// Minimal 5x7 pixel font for uppercase letters
const GLYPHS = {
  Q: [
    0b01110,
    0b10001,
    0b10001,
    0b10001,
    0b10101,
    0b10010,
    0b01101,
  ],
  N: [
    0b10001,
    0b11001,
    0b10101,
    0b10011,
    0b10001,
    0b10001,
    0b10001,
  ],
};

function drawText(pixels, size, text, scale) {
  const glyphW = 5, glyphH = 7;
  const gap = 1;
  const chars = text.split("");
  const totalW = Math.round((chars.length * glyphW + (chars.length - 1) * gap) * scale);
  const totalH = Math.round(glyphH * scale);
  let startX = Math.round((size - totalW) / 2);
  const startY = Math.round((size - totalH) / 2);

  for (const ch of chars) {
    const glyph = GLYPHS[ch];
    if (!glyph) { startX += Math.round((glyphW + gap) * scale); continue; }

    for (let gy = 0; gy < glyphH; gy++) {
      for (let gx = 0; gx < glyphW; gx++) {
        const bit = (glyph[gy] >> (glyphW - 1 - gx)) & 1;
        if (!bit) continue;

        // Draw a scaled pixel block
        const px0 = startX + Math.round(gx * scale);
        const py0 = startY + Math.round(gy * scale);
        const px1 = startX + Math.round((gx + 1) * scale);
        const py1 = startY + Math.round((gy + 1) * scale);

        for (let py = py0; py < py1; py++) {
          for (let px = px0; px < px1; px++) {
            if (px < 0 || px >= size || py < 0 || py >= size) continue;
            const i = (py * size + px) * 4;
            if (pixels[i + 3] === 0) continue; // outside rounded corner
            pixels[i]     = 255; // white
            pixels[i + 1] = 255;
            pixels[i + 2] = 255;
            pixels[i + 3] = 255;
          }
        }
      }
    }
    startX += Math.round((glyphW + gap) * scale);
  }
}

// Generate icons
for (const size of [48, 128]) {
  const pixels = drawIcon(size);
  const png = createPNG(size, size, pixels);
  const outPath = path.join(__dirname, `icon${size}.png`);
  fs.writeFileSync(outPath, png);
  console.log(`Created ${outPath} (${size}x${size})`);
}
