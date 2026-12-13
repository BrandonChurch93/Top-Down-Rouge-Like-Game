// EVERY KEY OF THE FOX PLUNDER-RIDER REACHES NO FARTHER THAN THE PACK KEEPS OF ITS FRAMES.
// The giants' painter's reader of the tops (src/world/bodies/big/tops.mjs, `read`) stops on a key whose farthest
// pixels are of a cover the pack clears (pipeline/art/lib/image.mjs, cleanAlpha): "Cure the files (the part's own
// maker lays no pixel the pack clears)". FOUND Dec 10, 2026, 3:27 AM MT by `node src/world/bodies/big/tops.mjs
// --check` on the knight's painter's tree: the death's last key, whose loose coins the cut took out at eb52722f,
// kept flecks of the faintest cover in the air where the coins had been the farthest paint; with the coins gone
// the flecks were the key's farthest pixels and the reader stopped, so the tops could not be made again.
// This file reads the part as his reader does, by his own functions (read here, never written): for each key,
// the corners of its frames' reach as painted are the corners as the pack keeps them. No number is typed.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { corners, groundOf, keyOf, reach, reachKept } from '../../../src/world/bodies/big/tops.mjs';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own, and none stands on
// vitest's. This file decodes every frame file of one part once and walks each twice; it rides no loop of the game.
const LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const DIR = join('assets-src', 'body-la1-fox-plunder-rider');
interface Frame { name: string; file: string; canvas?: string; anchor?: unknown }
interface Part { anchor: number[]; frames: Frame[] }
type Pair = [number, number];

describe("the Fox Plunder-Rider's keys, as the reader of the tops reads them", () => {
  it('reach no farther than the pack keeps of their frames: no key ends in cover the pack clears', () => {
    const part = JSON.parse(readFileSync(join(ROOT, DIR, 'part.json'), 'utf8')) as Part;
    const painted = new Map<string, Pair[]>(), kept = new Map<string, Pair[]>();
    for (const f of part.frames) {
      const picture = decodePng(readFileSync(join(ROOT, DIR, f.file)), f.file);
      const ground = groundOf(part, f) as [number, number];
      const r = reach(picture, ground), k = reachKept(picture, ground);
      expect(r, `${f.name} is clear all over`).not.toBeNull();
      const key = keyOf(f.name);
      painted.set(key, [...(painted.get(key) ?? []), [r!.topPx, r!.sidePx]]);
      if (k !== null) kept.set(key, [...(kept.get(key) ?? []), [k.topPx, k.sidePx]]);
    }
    expect(painted.size).toBeGreaterThan(0);
    const faint = [...painted].filter(([key, pairs]) => JSON.stringify(corners(pairs)) !== JSON.stringify(corners(kept.get(key) ?? []))).map(([key]) => key);
    expect(faint, `these keys end in cover the pack clears: ${faint.join(', ')}`).toEqual([]);
  });
});
