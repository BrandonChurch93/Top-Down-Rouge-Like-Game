// A reader of the PNG files of assets-src/ for the tests of the bodies: no package of the game reads a PNG's
// pixels under node, and what a test says of a made picture is said of its pixels.
import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';

export interface Picture { width: number; height: number; rgba: Uint8Array }

/** A PNG of 8 bits a channel with clearness, not interlaced (what crest.py and the keys' cutter write), read whole. */
export function readPng(path: string): Picture {
  const file = readFileSync(path);
  let at = 8;
  let width = 0;
  let height = 0;
  const data: Buffer[] = [];
  while (at < file.length) {
    const size = file.readUInt32BE(at);
    const kind = file.toString('latin1', at + 4, at + 8);
    const body = file.subarray(at + 8, at + 8 + size);
    if (kind === 'IHDR') {
      width = body.readUInt32BE(0);
      height = body.readUInt32BE(4);
      // 8 bits, colour kind 6 (red, green, blue, clearness), no interlace
      if (body[8] !== 8 || body[9] !== 6 || body[12] !== 0) throw new Error(`${path}: not a plain RGBA PNG of 8 bits`);
    } else if (kind === 'IDAT') data.push(body);
    at += 12 + size;
  }
  const raw = inflateSync(Buffer.concat(data));
  const row = width * 4;
  const rgba = new Uint8Array(row * height);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (row + 1)]!;
    const from = y * (row + 1) + 1;
    for (let i = 0; i < row; i++) {
      const left = i >= 4 ? rgba[y * row + i - 4]! : 0;
      const up = y > 0 ? rgba[(y - 1) * row + i]! : 0;
      const corner = i >= 4 && y > 0 ? rgba[(y - 1) * row + i - 4]! : 0;
      let add = 0;
      if (filter === 1) add = left;
      else if (filter === 2) add = up;
      else if (filter === 3) add = (left + up) >> 1;
      else if (filter === 4) {
        const p = left + up - corner;
        const pa = Math.abs(p - left);
        const pb = Math.abs(p - up);
        const pc = Math.abs(p - corner);
        add = pa <= pb && pa <= pc ? left : pb <= pc ? up : corner;
      }
      rgba[y * row + i] = (raw[from + i]! + add) & 255;
    }
  }
  return { width, height, rgba };
}
