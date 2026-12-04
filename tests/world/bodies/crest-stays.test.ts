// What stays with the body when an elite's head travels (assets-src/<part>/crest.py, crest.json `stays`):
// a leg that passes under the jaw lies inside the head's oval, and an oval cannot part the two; a piece of the
// leg travelled with the head (O421 of work/OWED.md). crest.json names, for such a key, the place of the leg
// as a polygon on the key's canvas; nothing of that place may stand in the head's own layer, and the body keeps
// it as the key painted it.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { inflateSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';

const ROOT = join(__dirname, '..', '..', '..');
const ELITES = ['body-la1-boar-raider-elite', 'body-la1-gargoyle-hound-elite'] as const;
/** The keys of the elite Gargoyle Hound in which the near or the far foreleg passes under the jaw (seen at the keys' own size, Dec 3, 2026). */
const HOUND_LEG_UNDER_JAW = ['windup-3', 'strike-1', 'strike-2', 'strike-3', 'recovery-1'];

type Corner = [number, number];
interface Crest { still: string[]; heads: Record<string, number[]>; stays?: Record<string, Corner[][]> }
interface Picture { width: number; height: number; rgba: Uint8Array }

/** A PNG of 8 bits a channel with clearness, not interlaced (what crest.py and the keys' cutter write), read whole. */
function readPng(path: string): Picture {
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

/** How far the point lies inside the polygon, in pixels: under 0 outside it. */
function inside(x: number, y: number, corners: Corner[]): number {
  let within = false;
  let near = Infinity;
  for (let i = 0; i < corners.length; i++) {
    const [ax, ay] = corners[i]!;
    const [bx, by] = corners[(i + 1) % corners.length]!;
    if ((ay > y) !== (by > y) && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) within = !within;
    const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)));
    near = Math.min(near, Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)));
  }
  return within ? near : -near;
}

const lines = JSON.parse(readFileSync(join(ROOT, 'src/world/bodies/plan-lines.json'), 'utf8')) as { values: Record<string, { value: number }> };

describe.each(ELITES)('%s: what stays with the body while the head travels', (partName) => {
  const dir = join(ROOT, 'assets-src', partName);
  const crest = JSON.parse(readFileSync(join(dir, 'crest.json'), 'utf8')) as Crest;
  const part = JSON.parse(readFileSync(join(dir, 'part.json'), 'utf8')) as { size: { px: number; L: number } };
  const index = JSON.parse(readFileSync(join(dir, 'keys', 'index.json'), 'utf8')) as { canvas: { width: number; height: number } };
  const stays = crest.stays ?? {};
  // the feather of crest.py: the plan's dark edge at the key's own size; a pixel this deep in a place is wholly in it
  const feather = (lines.values['edge_dark_L']!.value * part.size.px) / part.size.L;

  it('names only keys the head travels from, each place a polygon on the key\'s canvas', () => {
    for (const [key, places] of Object.entries(stays)) {
      expect(Object.keys(crest.heads), key).toContain(key);
      expect(crest.still, key).not.toContain(key);
      expect(places.length, key).toBeGreaterThan(0);
      for (const corners of places) {
        expect(corners.length, key).toBeGreaterThanOrEqual(3);
        for (const [x, y] of corners) {
          expect(x, key).toBeGreaterThanOrEqual(0);
          expect(y, key).toBeGreaterThanOrEqual(0);
          expect(x, key).toBeLessThanOrEqual(index.canvas.width);
          expect(y, key).toBeLessThanOrEqual(index.canvas.height);
        }
      }
    }
  });

  it.skipIf(partName !== 'body-la1-gargoyle-hound-elite')('names a place for the leg in each key where a foreleg passes under the jaw (O421)', () => {
    for (const key of HOUND_LEG_UNDER_JAW) expect(Object.keys(stays), key).toContain(key);
  });

  it('holds nothing of such a place in the head\'s own layer, and the body keeps there what the key painted', () => {
    for (const [key, places] of Object.entries(stays)) {
      const head = readPng(join(dir, 'crest', 'head', `${key}.png`));
      const body = readPng(join(dir, 'crest', 'nohead', `${key}.png`));
      const painted = readPng(join(dir, 'keys', `${key}.png`));
      expect(existsSync(join(dir, 'crest', 'flash-head', `${key}.png`)), key).toBe(true);
      const flash = readPng(join(dir, 'crest', 'flash-head', `${key}.png`));
      let looked = 0;
      let inHead = 0;
      let inFlash = 0;
      let lost = 0;
      for (const corners of places) {
        const xs = corners.map((c) => c[0]);
        const ys = corners.map((c) => c[1]);
        for (let y = Math.max(0, Math.floor(Math.min(...ys))); y <= Math.min(head.height - 1, Math.ceil(Math.max(...ys))); y++) {
          for (let x = Math.max(0, Math.floor(Math.min(...xs))); x <= Math.min(head.width - 1, Math.ceil(Math.max(...xs))); x++) {
            if (inside(x + 0.5, y + 0.5, corners) < feather) continue;
            looked++;
            const a = (y * head.width + x) * 4 + 3;
            if (head.rgba[a]! > 0) inHead++;
            if (flash.rgba[a]! > 0) inFlash++;
            // what the key painted solid there stays solid in the body
            if (painted.rgba[a]! === 255 && body.rgba[a]! < 255) lost++;
          }
        }
      }
      expect(looked, key).toBeGreaterThan(0);
      expect(inHead, `${key}: pixels of the place in the head's layer`).toBe(0);
      expect(inFlash, `${key}: pixels of the place in the head's white shape`).toBe(0);
      expect(lost, `${key}: solid pixels of the key the body lost in the place`).toBe(0);
    }
  });
});
