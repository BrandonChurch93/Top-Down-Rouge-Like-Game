// PNG in and out with Node alone (zlib), so the pack needs no package beyond the repo's own.
// Read: 8 and 16 bit, grey, grey with alpha, colour, colour with alpha, palette (1 to 8 bit), not interlaced.
// Write: 8 bit colour with alpha (or without, when every pixel is opaque), one way only, so the same
// pixels give the same bytes on every run.
import { deflateSync, inflateSync } from 'node:zlib';

const SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function paeth(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
}

/** A PNG file's bytes to `{ width, height, data }`, `data` being RGBA, 8 bit, not premultiplied. */
export function decodePng(bytes, name = 'the picture') {
  if (bytes.length < 8 || !bytes.subarray(0, 8).equals(SIGNATURE)) throw new Error(`${name} is not a PNG file`);
  let pos = 8;
  let width = 0, height = 0, depth = 0, colour = 0, interlace = 0;
  let palette = null, trns = null;
  const idat = [];
  while (pos < bytes.length) {
    const len = bytes.readUInt32BE(pos);
    const type = bytes.toString('latin1', pos + 4, pos + 8);
    const body = bytes.subarray(pos + 8, pos + 8 + len);
    pos += 12 + len;
    if (type === 'IHDR') {
      width = body.readUInt32BE(0); height = body.readUInt32BE(4);
      depth = body[8]; colour = body[9]; interlace = body[12];
    } else if (type === 'PLTE') palette = body;
    else if (type === 'tRNS') trns = body;
    else if (type === 'IDAT') idat.push(body);
    else if (type === 'IEND') break;
  }
  if (!width || !height) throw new Error(`${name} has no header`);
  if (interlace) throw new Error(`${name} is an interlaced PNG; save it without interlace`);
  const channels = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[colour];
  if (!channels) throw new Error(`${name} has an unknown colour type ${colour}`);
  const bpp = Math.max(1, (channels * depth) >> 3);
  const stride = Math.ceil((width * channels * depth) / 8);
  const raw = inflateSync(Buffer.concat(idat));
  if (raw.length < (stride + 1) * height) throw new Error(`${name} is cut short`);
  const px = new Uint8Array(stride * height);
  for (let y = 0; y < height; y++) {
    const f = raw[y * (stride + 1)];
    const src = y * (stride + 1) + 1;
    const dst = y * stride;
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? px[dst + x - bpp] : 0;
      const b = y > 0 ? px[dst - stride + x] : 0;
      const c = x >= bpp && y > 0 ? px[dst - stride + x - bpp] : 0;
      const v = raw[src + x];
      px[dst + x] = (f === 0 ? v : f === 1 ? v + a : f === 2 ? v + b : f === 3 ? v + ((a + b) >> 1) : v + paeth(a, b, c)) & 0xff;
    }
  }
  const data = new Uint8Array(width * height * 4);
  const sample = (row, i) => {
    // the i-th sample of a row, scaled to 8 bit
    if (depth === 8) return px[row + i];
    if (depth === 16) return px[row + i * 2];
    const bit = i * depth;
    const v = (px[row + (bit >> 3)] >> (8 - depth - (bit & 7))) & ((1 << depth) - 1);
    return colour === 3 ? v : Math.round((v * 255) / ((1 << depth) - 1));
  };
  const raw16 = (row, i) => (depth === 16 ? (px[row + i * 2] << 8) | px[row + i * 2 + 1] : -1);
  for (let y = 0; y < height; y++) {
    const row = y * stride;
    for (let x = 0; x < width; x++) {
      const o = (y * width + x) * 4;
      if (colour === 6) {
        data[o] = sample(row, x * 4); data[o + 1] = sample(row, x * 4 + 1); data[o + 2] = sample(row, x * 4 + 2); data[o + 3] = sample(row, x * 4 + 3);
      } else if (colour === 2) {
        data[o] = sample(row, x * 3); data[o + 1] = sample(row, x * 3 + 1); data[o + 2] = sample(row, x * 3 + 2); data[o + 3] = 255;
        if (trns && trns.length >= 6) {
          const key = depth === 16
            ? raw16(row, x * 3) === trns.readUInt16BE(0) && raw16(row, x * 3 + 1) === trns.readUInt16BE(2) && raw16(row, x * 3 + 2) === trns.readUInt16BE(4)
            : data[o] === trns[1] && data[o + 1] === trns[3] && data[o + 2] === trns[5];
          if (key) data[o + 3] = 0;
        }
      } else if (colour === 4) {
        const g = sample(row, x * 2);
        data[o] = g; data[o + 1] = g; data[o + 2] = g; data[o + 3] = sample(row, x * 2 + 1);
      } else if (colour === 0) {
        const g = sample(row, x);
        data[o] = g; data[o + 1] = g; data[o + 2] = g; data[o + 3] = 255;
        if (trns && trns.length >= 2) {
          const rawV = depth === 16 ? raw16(row, x) : depth === 8 ? px[row + x] : (px[row + ((x * depth) >> 3)] >> (8 - depth - ((x * depth) & 7))) & ((1 << depth) - 1);
          if (rawV === trns.readUInt16BE(0)) data[o + 3] = 0;
        }
      } else {
        if (!palette) throw new Error(`${name} has a palette colour type and no palette`);
        const i = sample(row, x);
        data[o] = palette[i * 3]; data[o + 1] = palette[i * 3 + 1]; data[o + 2] = palette[i * 3 + 2];
        data[o + 3] = trns && i < trns.length ? trns[i] : 255;
      }
    }
  }
  return { width, height, data };
}

function chunk(type, body) {
  const out = Buffer.alloc(12 + body.length);
  out.writeUInt32BE(body.length, 0);
  out.write(type, 4, 'latin1');
  body.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + body.length)), 8 + body.length);
  return out;
}

/**
 * `{ width, height, data }` (RGBA, 8 bit) to a PNG file's bytes. One filter a row, the one with the least
 * sum of absolute values (ties to the lower filter number), then zlib at level 9: no clock, no random number.
 */
export function encodePng(img) {
  const { width, height, data } = img;
  let opaque = true;
  for (let i = 3; i < data.length; i += 4) if (data[i] !== 255) { opaque = false; break; }
  const ch = opaque ? 3 : 4;
  const stride = width * ch;
  const rows = new Uint8Array(stride * height);
  if (opaque) for (let i = 0, o = 0; i < data.length; i += 4, o += 3) { rows[o] = data[i]; rows[o + 1] = data[i + 1]; rows[o + 2] = data[i + 2]; }
  else rows.set(data);
  const out = Buffer.alloc((stride + 1) * height);
  const tries = [0, 1, 2, 3, 4].map(() => new Uint8Array(stride));
  for (let y = 0; y < height; y++) {
    const cur = y * stride;
    let best = 0, bestSum = Infinity;
    for (let f = 0; f < 5; f++) {
      const t = tries[f];
      let sum = 0;
      for (let x = 0; x < stride; x++) {
        const v = rows[cur + x];
        const a = x >= ch ? rows[cur + x - ch] : 0;
        const b = y > 0 ? rows[cur - stride + x] : 0;
        const c = x >= ch && y > 0 ? rows[cur - stride + x - ch] : 0;
        const d = (f === 0 ? v : f === 1 ? v - a : f === 2 ? v - b : f === 3 ? v - ((a + b) >> 1) : v - paeth(a, b, c)) & 0xff;
        t[x] = d;
        sum += d < 128 ? d : 256 - d;
      }
      if (sum < bestSum) { bestSum = sum; best = f; }
    }
    out[y * (stride + 1)] = best;
    out.set(tries[best], y * (stride + 1) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0); ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; ihdr[9] = opaque ? 2 : 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([SIGNATURE, chunk('IHDR', ihdr), chunk('IDAT', deflateSync(out, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
