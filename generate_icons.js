const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

// CRC32 implementation for PNG chunks
const crcTable = [];
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  }
  crcTable[n] = c;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

// Helper to create a PNG chunk
function makeChunk(type, data) {
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);

  const typeBuf = Buffer.from(type, 'ascii');
  const typeAndData = Buffer.concat([typeBuf, data]);

  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(typeAndData), 0);

  return Buffer.concat([lenBuf, typeAndData, crcBuf]);
}

// Generate PNG file content from raw RGBA buffer
function generatePNG(width, height, rgbaBuffer) {
  const signature = Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]);

  // IHDR chunk
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData[8] = 8; // Bit depth: 8 bits per channel
  ihdrData[9] = 6; // Color type: RGBA (6)
  ihdrData[10] = 0; // Compression method: 0 (deflate)
  ihdrData[11] = 0; // Filter method: 0 (adaptive filtering)
  ihdrData[12] = 0; // Interlace method: 0 (no interlace)
  const ihdrChunk = makeChunk('IHDR', ihdrData);

  // IDAT chunk (pixel data with filter byte prefix per scanline)
  // PNG scanline format: [Filter Type (0)] [Pixel 1 (R,G,B,A)] [Pixel 2...]
  const scanlineWidth = width * 4 + 1;
  const filteredData = Buffer.alloc(height * scanlineWidth);

  for (let y = 0; y < height; y++) {
    const srcOffset = y * width * 4;
    const destOffset = y * scanlineWidth;
    filteredData[destOffset] = 0; // Filter Type 0 (None)
    rgbaBuffer.copy(filteredData, destOffset + 1, srcOffset, srcOffset + width * 4);
  }

  const compressedData = zlib.deflateSync(filteredData, { level: 9 });
  const idatChunk = makeChunk('IDAT', compressedData);

  // IEND chunk
  const iendChunk = makeChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

// Drawing function to generate the pixel data
// Draws a beautiful icon symbolizing Full-Width <-> Half-Width conversion.
// Left: thick Zenkaku block. Center: bidirectional arrow. Right: thin Hankaku block.
function drawIcon(size) {
  const buffer = Buffer.alloc(size * size * 4);

  // Set pixel color helper
  function setPixel(x, y, r, g, b, a) {
    if (x < 0 || x >= size || y < 0 || y >= size) return;
    const offset = (y * size + x) * 4;
    buffer[offset] = r;
    buffer[offset + 1] = g;
    buffer[offset + 2] = b;
    buffer[offset + 3] = a;
  }

  // Draw background: rounded square with gradient
  const radius = size * 0.22;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Calculate distance for rounded corners
      let dx = 0;
      let dy = 0;
      if (x < radius) dx = radius - x;
      else if (x > size - 1 - radius) dx = x - (size - 1 - radius);
      if (y < radius) dy = radius - y;
      else if (y > size - 1 - radius) dy = y - (size - 1 - radius);

      let isInside = true;
      if (dx > 0 && dy > 0) {
        isInside = (dx * dx + dy * dy) <= radius * radius;
      }

      if (isInside) {
        // Gradient color: Indigo to Teal
        const ratio = (x + y) / (size * 2);
        const r = Math.round(59 + ratio * (6 - 59));   // #3b82f6 (59, 130, 246) to #14b8a6 (20, 184, 166)
        const g = Math.round(130 + ratio * (184 - 130));
        const b = Math.round(246 + ratio * (166 - 246));
        setPixel(x, y, r, g, b, 255);
      } else {
        setPixel(x, y, 0, 0, 0, 0); // Transparent corner
      }
    }
  }

  // Draw icon graphic:
  // Left: wide bar (Full-width). Right: narrow bar (Half-width).
  // Mid: bidirectional arrows (⇄).
  const margin = Math.max(1, Math.round(size * 0.18));
  const centerY = size / 2;

  // Let's define the colors for the bars and arrows (Sleek white / translucent white)
  const barR = 255, barG = 255, barB = 255;

  // 1. Draw wide vertical bar (representing Zenkaku) on the left
  const leftBarXStart = margin;
  const leftBarWidth = Math.round(size * 0.18);
  const barHeight = Math.round(size * 0.45);
  const barYStart = Math.round(centerY - barHeight / 2);

  for (let y = barYStart; y < barYStart + barHeight; y++) {
    for (let x = leftBarXStart; x < leftBarXStart + leftBarWidth; x++) {
      setPixel(x, y, barR, barG, barB, 255);
    }
  }

  // 2. Draw narrow vertical bar (representing Hankaku) on the right
  const rightBarWidth = Math.round(size * 0.08);
  const rightBarXStart = size - margin - rightBarWidth;

  for (let y = barYStart; y < barYStart + barHeight; y++) {
    for (let x = rightBarXStart; x < rightBarXStart + rightBarWidth; x++) {
      setPixel(x, y, barR, barG, barB, 255);
    }
  }

  // 3. Draw horizontal conversion arrows in the middle (⇄)
  // Arrow 1 (Rightwards, upper): from leftBarXStart + leftBarWidth + gap to rightBarXStart - gap
  const arrowGap = Math.round(size * 0.06);
  const arrowXStart = leftBarXStart + leftBarWidth + arrowGap;
  const arrowXEnd = rightBarXStart - arrowGap;
  const arrowLength = arrowXEnd - arrowXStart;

  const arrowY1 = Math.round(centerY - size * 0.08);
  const arrowY2 = Math.round(centerY + size * 0.08);

  // Rightwards arrow (top)
  for (let x = arrowXStart; x <= arrowXEnd; x++) {
    setPixel(x, arrowY1, barR, barG, barB, 230);
  }
  // Arrow head (right side, pointing right)
  const headSize = Math.max(1, Math.round(size * 0.06));
  for (let i = 0; i <= headSize; i++) {
    setPixel(arrowXEnd - i, arrowY1 - i, barR, barG, barB, 230);
    setPixel(arrowXEnd - i, arrowY1 + i, barR, barG, barB, 230);
  }

  // Leftwards arrow (bottom)
  for (let x = arrowXStart; x <= arrowXEnd; x++) {
    setPixel(x, arrowY2, barR, barG, barB, 230);
  }
  // Arrow head (left side, pointing left)
  for (let i = 0; i <= headSize; i++) {
    setPixel(arrowXStart + i, arrowY2 - i, barR, barG, barB, 230);
    setPixel(arrowXStart + i, arrowY2 + i, barR, barG, barB, 230);
  }

  // Apply subtle anti-aliasing / smoothing (simple box blur on transparency edges)
  // To keep it simple and clean, since it's a vector-like pixel-perfect drawing, the math works well.

  return buffer;
}

// Generate the icons directory and files
const iconsDir = path.join(__dirname, 'icons');
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir);
}

const sizes = [16, 48, 128];
sizes.forEach(size => {
  const rgba = drawIcon(size);
  const png = generatePNG(size, size, rgba);
  fs.writeFileSync(path.join(iconsDir, `icon${size}.png`), png);
  console.log(`Successfully generated icons/icon${size}.png`);
});
