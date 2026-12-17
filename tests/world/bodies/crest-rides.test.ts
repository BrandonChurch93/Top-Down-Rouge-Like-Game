// What rides with the head when an elite's head travels (assets-src/<part>/crest.py, crest.json `rides`):
// a piece of the head that stands outside the head's oval (the helm's two cheek spikes of the tougher
// Ogre-Knight's first wind-up key) was cut in two by the oval; the half outside it stayed on the body, and the
// body was filled behind the other half, so that a brown patch and half a spike stood in the air right of the
// face while the head travelled (O3349 of work/OWED.md). crest.json names, for such a key, the place of the
// piece as a polygon on the key's canvas: the whole of the place goes with the head, and the body holds nothing
// there, for under it lies the ground.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { readPng } from './png';
import { BODY_TEST_LIMIT_MS } from './limit';

vi.setConfig({ testTimeout: BODY_TEST_LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const PART = 'body-la1-ogre-knight-elite';
/** The keys of the tougher Ogre-Knight in which the helm's cheek spikes stand outside the head's oval (seen at the keys' own size, Dec 12, 2026). */
const SPIKES_OUTSIDE_THE_OVAL = ['windup-1'];

type Corner = [number, number];
interface Crest { still: string[]; heads: Record<string, number[]>; rides?: Record<string, Corner[][]> }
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

describe(`${PART}: what rides with the head though it stands outside the oval`, () => {
  const dir = join(ROOT, 'assets-src', PART);
  const crest = JSON.parse(readFileSync(join(dir, 'crest.json'), 'utf8')) as Crest;
  const part = JSON.parse(readFileSync(join(dir, 'part.json'), 'utf8')) as { size: { px: number; L: number } };
  const index = JSON.parse(readFileSync(join(dir, 'keys', 'index.json'), 'utf8')) as { canvas: { width: number; height: number } };
  const rides = crest.rides ?? {};
  // the plan's dark edge at the key's own size: the body's own outline may reach into a place from its rim
  // by less than this, and a pixel this deep in a place is wholly in it
  const feather = (lines.values['edge_dark_L']!.value * part.size.px) / part.size.L;

  it('names only keys the head travels from, each place a polygon on the key\'s canvas', () => {
    for (const [key, places] of Object.entries(rides)) {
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

  it('names a place for the helm\'s cheek spikes in each key where they stand outside the oval (O3349)', () => {
    for (const key of SPIKES_OUTSIDE_THE_OVAL) expect(Object.keys(rides), key).toContain(key);
  });

  it('holds nothing of such a place in the body\'s layer, and the head keeps there what the key painted', () => {
    for (const key of new Set([...SPIKES_OUTSIDE_THE_OVAL, ...Object.keys(rides)])) {
      const places = rides[key] ?? [];
      const head = readPng(join(dir, 'crest', 'head', `${key}.png`));
      const body = readPng(join(dir, 'crest', 'nohead', `${key}.png`));
      const painted = readPng(join(dir, 'keys', `${key}.png`));
      expect(existsSync(join(dir, 'crest', 'flash-nohead', `${key}.png`)), key).toBe(true);
      const bodyFlash = readPng(join(dir, 'crest', 'flash-nohead', `${key}.png`));
      const headFlash = readPng(join(dir, 'crest', 'flash-head', `${key}.png`));
      let looked = 0;
      let solid = 0;
      let inBody = 0;
      let inFlash = 0;
      let lost = 0;
      let lostOfFlash = 0;
      for (const corners of places) {
        const xs = corners.map((c) => c[0]);
        const ys = corners.map((c) => c[1]);
        for (let y = Math.max(0, Math.floor(Math.min(...ys))); y <= Math.min(head.height - 1, Math.ceil(Math.max(...ys))); y++) {
          for (let x = Math.max(0, Math.floor(Math.min(...xs))); x <= Math.min(head.width - 1, Math.ceil(Math.max(...xs))); x++) {
            if (inside(x + 0.5, y + 0.5, corners) < feather) continue;
            looked++;
            const a = (y * head.width + x) * 4 + 3;
            if (body.rgba[a]! > 0) inBody++;
            if (bodyFlash.rgba[a]! > 0) inFlash++;
            // what the key painted there goes with the head: the head holds no less of it than the key. The keys' paint
            // stands a little under whole after the cut (MEASURED on windup-1 by this clause's first ride: no pixel
            // of the place at 255), so the measure is the key's own
            const k = painted.rgba[a]!;
            if (k > 0) {
              solid++;
              if (head.rgba[a]! < k) lost++;
              if (headFlash.rgba[a]! < k) lostOfFlash++;
            }
          }
        }
      }
      expect(looked, `${key}: pixels looked at`).toBeGreaterThan(0);
      expect(solid, `${key}: pixels the key painted in the place`).toBeGreaterThan(0);
      expect(inBody, `${key}: pixels of the place in the body's layer`).toBe(0);
      expect(inFlash, `${key}: pixels of the place in the body's white shape`).toBe(0);
      expect(lost, `${key}: pixels of the place where the head holds less than the key painted`).toBe(0);
      expect(lostOfFlash, `${key}: pixels of the place where the head's white shape holds less than the key painted`).toBe(0);
    }
  });
});
