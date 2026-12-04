// A PNG read to its pixels and written from them, with no library: the helper commands crops, sheet, seq and
// pack cut and lay pictures pixel for pixel (kit/05-ARCHITECTURE.md, the helper commands: "full-size crops";
// kit/07-QUALITY-BAR.md, Packs: "full-detail crops"). A picture here is { width, height, data }, data being
// four bytes a pixel (red, green, blue, alpha), row by row from the top.
//
// Read: 8 and 16 bits a channel (16 keeps its high byte), grey, grey with alpha, colour, colour with alpha
// and palette, not interlaced. Written: 8 bits, colour with alpha, and nothing but the picture: no text, no
// time, no block of the maker, so a file written here says only what it shows.
import { createHash } from 'node:crypto';
import { deflateSync, inflateSync } from 'node:zlib';

const SIGN = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const CHANNELS = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 };

let table = null;
/** The check sum of a chunk (the PNG's own, CRC-32). */
export function crc32(bytes) {
  if (table === null) {
    table = new Uint32Array(256);
    for (let n = 0; n < 256; n += 1) {
      let c = n;
      for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      table[n] = c >>> 0;
    }
  }
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i += 1) c = table[(c ^ bytes[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/** Is this file a PNG by its first bytes? */
export const isPng = (bytes) => bytes.length >= SIGN.length && SIGN.every((b, i) => bytes[i] === b);

/**
 * The pixels of a PNG file.
 * @param {Uint8Array} bytes
 * @returns {{ width: number, height: number, data: Uint8Array }}
 */
export function decodePng(bytes) {
  if (!isPng(bytes)) throw new Error('not a PNG file');
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let head = null;
  let palette = null;
  let clear = null;
  const packed = [];
  for (let at = SIGN.length; at + 12 <= bytes.length;) {
    const length = view.getUint32(at);
    const type = String.fromCharCode(bytes[at + 4], bytes[at + 5], bytes[at + 6], bytes[at + 7]);
    const data = bytes.subarray(at + 8, at + 8 + length);
    if (at + 12 + length > bytes.length) throw new Error(`the chunk ${type} runs past the file's end`);
    if (type === 'IHDR') head = { width: view.getUint32(at + 8), height: view.getUint32(at + 12), depth: data[8], kind: data[9], interlace: data[12] };
    else if (type === 'PLTE') palette = data;
    else if (type === 'tRNS') clear = data;
    else if (type === 'IDAT') packed.push(data);
    else if (type === 'IEND') break;
    at += 12 + length;
  }
  if (head === null) throw new Error('the PNG has no head (IHDR)');
  const { width, height, depth, kind } = head;
  if (head.interlace !== 0) throw new Error('an interlaced PNG is not read here');
  if (!(kind in CHANNELS) || (depth !== 8 && depth !== 16) || (kind === 3 && depth !== 8)) throw new Error(`a PNG of colour kind ${kind} at ${depth} bits is not read here`);
  if (kind === 3 && palette === null) throw new Error('the PNG names a palette and holds none');
  const channels = CHANNELS[kind];
  const wide = depth / 8;
  const bpp = channels * wide;
  const stride = width * bpp;
  const raw = inflateSync(Buffer.concat(packed.map((p) => Buffer.from(p.buffer, p.byteOffset, p.byteLength))));
  if (raw.length < (stride + 1) * height) throw new Error('the PNG holds fewer rows than its head says');
  // Each row is undone from its filter in place, over the row above.
  const rows = new Uint8Array(stride * height);
  for (let y = 0; y < height; y += 1) {
    const filter = raw[y * (stride + 1)];
    const from = y * (stride + 1) + 1;
    const to = y * stride;
    for (let x = 0; x < stride; x += 1) {
      const left = x >= bpp ? rows[to + x - bpp] : 0;
      const up = y > 0 ? rows[to + x - stride] : 0;
      const corner = x >= bpp && y > 0 ? rows[to + x - stride - bpp] : 0;
      let add = 0;
      if (filter === 1) add = left;
      else if (filter === 2) add = up;
      else if (filter === 3) add = (left + up) >> 1;
      else if (filter === 4) {
        const p = left + up - corner;
        const a = Math.abs(p - left);
        const b = Math.abs(p - up);
        const c = Math.abs(p - corner);
        add = a <= b && a <= c ? left : b <= c ? up : corner;
      } else if (filter !== 0) throw new Error(`row ${y} of the PNG has a filter this reader does not know (${filter})`);
      rows[to + x] = (raw[from + x] + add) & 255;
    }
  }
  const data = new Uint8Array(width * height * 4);
  for (let i = 0, n = width * height; i < n; i += 1) {
    const s = i * bpp;
    const d = i * 4;
    if (kind === 6) { data[d] = rows[s]; data[d + 1] = rows[s + wide]; data[d + 2] = rows[s + 2 * wide]; data[d + 3] = rows[s + 3 * wide]; }
    else if (kind === 2) {
      data[d] = rows[s]; data[d + 1] = rows[s + wide]; data[d + 2] = rows[s + 2 * wide];
      // One colour may be named as the clear one.
      data[d + 3] = clear && clear.length >= 6 && wide === 1 && clear[1] === data[d] && clear[3] === data[d + 1] && clear[5] === data[d + 2] ? 0 : 255;
    } else if (kind === 0) { data[d] = data[d + 1] = data[d + 2] = rows[s]; data[d + 3] = clear && clear.length >= 2 && wide === 1 && clear[1] === rows[s] ? 0 : 255; }
    else if (kind === 4) { data[d] = data[d + 1] = data[d + 2] = rows[s]; data[d + 3] = rows[s + wide]; }
    else {
      const p = rows[s] * 3;
      if (p + 2 >= palette.length) throw new Error('a pixel names a colour the palette does not hold');
      data[d] = palette[p]; data[d + 1] = palette[p + 1]; data[d + 2] = palette[p + 2];
      data[d + 3] = clear && rows[s] < clear.length ? clear[rows[s]] : 255;
    }
  }
  return { width, height, data };
}

/** The colour kinds of a PNG that hold an alpha channel (the PNG's own numbers: grey with alpha, colour with alpha). */
const KINDS_WITH_ALPHA = [4, 6];

/**
 * What a PNG file says of itself, for a picture a store asks to be opaque (the app icon): its size, whether the
 * file holds an alpha channel or a clear colour, the count of its pixels that are not opaque, and the colour
 * space it names. PICK (no line of the plan says how a PNG names sRGB): the chunk sRGB, or a profile (iCCP)
 * whose name holds "sRGB", whatever the case of its letters; a file that names neither is not said to be sRGB.
 * @param {Uint8Array} bytes
 * @returns {{ width: number, height: number, alpha: string | null, notOpaque: number, space: string | null, srgb: boolean }}
 */
export function pictureFacts(bytes) {
  const picture = decodePng(bytes);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let kind = null;
  let clear = false;
  let space = null;
  let srgb = false;
  for (let at = SIGN.length; at + 12 <= bytes.length;) {
    const length = view.getUint32(at);
    const type = String.fromCharCode(bytes[at + 4], bytes[at + 5], bytes[at + 6], bytes[at + 7]);
    const data = bytes.subarray(at + 8, at + 8 + length);
    if (type === 'IHDR') kind = data[9];
    else if (type === 'tRNS') clear = true;
    else if (type === 'sRGB') { space = 'sRGB (the chunk sRGB)'; srgb = true; } else if (type === 'iCCP' && space === null) {
      const end = data.indexOf(0);
      const name = String.fromCharCode(...data.subarray(0, end === -1 ? 0 : end));
      space = `the profile "${name}" (iCCP)`;
      srgb = /srgb/i.test(name);
    } else if (type === 'IEND') break;
    at += 12 + length;
  }
  let notOpaque = 0;
  for (let i = 3; i < picture.data.length; i += 4) if (picture.data[i] !== 255) notOpaque += 1;
  const alpha = KINDS_WITH_ALPHA.includes(kind) ? 'an alpha channel' : clear ? 'a clear colour (tRNS)' : null;
  return { width: picture.width, height: picture.height, alpha, notOpaque, space, srgb };
}

const u32 = (n) => Uint8Array.from([(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]);
function chunk(type, data) {
  const body = new Uint8Array(4 + data.length);
  for (let i = 0; i < 4; i += 1) body[i] = type.charCodeAt(i);
  body.set(data, 4);
  return [u32(data.length), body, u32(crc32(body))];
}

/**
 * A PNG file of these pixels and of nothing else. The same pixels give the same bytes on the same Node.
 * @param {{ width: number, height: number, data: Uint8Array }} picture
 * @returns {Buffer}
 */
export function encodePng(picture) {
  const { width, height, data } = picture;
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1) throw new Error(`a picture of ${width} x ${height} cannot be written`);
  if (data.length !== width * height * 4) throw new Error('the picture does not hold four bytes a pixel');
  const stride = width * 4;
  const raw = new Uint8Array((stride + 1) * height);
  for (let y = 0; y < height; y += 1) raw.set(data.subarray(y * stride, (y + 1) * stride), y * (stride + 1) + 1);
  const head = new Uint8Array(13);
  head.set(u32(width), 0);
  head.set(u32(height), 4);
  head.set([8, 6, 0, 0, 0], 8);
  return Buffer.concat([SIGN, ...chunk('IHDR', head), ...chunk('IDAT', deflateSync(raw, { level: 6 })), ...chunk('IEND', new Uint8Array(0))]);
}

/** A new empty picture, every pixel of one colour ([r, g, b, a]). */
export function blank(width, height, colour = [0, 0, 0, 0]) {
  const data = new Uint8Array(width * height * 4);
  for (let i = 0; i < data.length; i += 4) data.set(colour, i);
  return { width, height, data };
}

/**
 * A part of a picture, pixel for pixel, never scaled. The box must lie in the picture.
 * @param {{ width: number, height: number, data: Uint8Array }} picture
 * @param {{ x: number, y: number, w: number, h: number }} box
 */
export function crop(picture, box) {
  const { x, y, w, h } = box;
  if (![x, y, w, h].every(Number.isInteger) || w < 1 || h < 1 || x < 0 || y < 0 || x + w > picture.width || y + h > picture.height) {
    throw new Error(`the box ${x},${y},${w},${h} does not lie in the picture of ${picture.width} x ${picture.height}`);
  }
  const out = new Uint8Array(w * h * 4);
  for (let row = 0; row < h; row += 1) out.set(picture.data.subarray(((y + row) * picture.width + x) * 4, ((y + row) * picture.width + x + w) * 4), row * w * 4);
  return { width: w, height: h, data: out };
}

/** Lays a picture on another at a place, pixel for pixel (no blending: the laid pixel stands); what falls outside is left off. */
export function paste(onto, picture, x, y) {
  for (let row = 0; row < picture.height; row += 1) {
    const ty = y + row;
    if (ty < 0 || ty >= onto.height) continue;
    const from = Math.max(0, -x);
    const to = Math.min(picture.width, onto.width - x);
    if (to <= from) continue;
    onto.data.set(picture.data.subarray((row * picture.width + from) * 4, (row * picture.width + to) * 4), (ty * onto.width + x + from) * 4);
  }
  return onto;
}

/**
 * A picture made smaller to fit a box, its shape kept, each new pixel the mean of the pixels it covers
 * (colour weighed by alpha). A picture that already fits is given back as it is: nothing is ever made larger.
 */
export function fit(picture, maxWidth, maxHeight) {
  const scale = Math.min(1, maxWidth / picture.width, maxHeight / picture.height);
  if (scale >= 1) return picture;
  const width = Math.max(1, Math.round(picture.width * scale));
  const height = Math.max(1, Math.round(picture.height * scale));
  const data = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    const y0 = Math.floor((y * picture.height) / height);
    const y1 = Math.max(y0 + 1, Math.floor(((y + 1) * picture.height) / height));
    for (let x = 0; x < width; x += 1) {
      const x0 = Math.floor((x * picture.width) / width);
      const x1 = Math.max(x0 + 1, Math.floor(((x + 1) * picture.width) / width));
      let r = 0; let g = 0; let b = 0; let a = 0;
      for (let sy = y0; sy < y1; sy += 1) {
        for (let sx = x0; sx < x1; sx += 1) {
          const s = (sy * picture.width + sx) * 4;
          const alpha = picture.data[s + 3];
          r += picture.data[s] * alpha; g += picture.data[s + 1] * alpha; b += picture.data[s + 2] * alpha; a += alpha;
        }
      }
      const d = (y * width + x) * 4;
      const n = (y1 - y0) * (x1 - x0);
      if (a > 0) { data[d] = Math.round(r / a); data[d + 1] = Math.round(g / a); data[d + 2] = Math.round(b / a); }
      data[d + 3] = Math.round(a / n);
    }
  }
  return { width, height, data };
}

/** The sha256 of some bytes, in hex. */
export const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

/** The sha256 of a picture's pixels with its size: two files that show the same are equal by it, whatever else they hold. */
export const pixelsSha256 = (picture) => createHash('sha256').update(`${picture.width}x${picture.height}:`).update(picture.data).digest('hex');
