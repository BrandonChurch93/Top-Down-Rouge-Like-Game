// NO EDGE FILE HOLDS A PIXEL THE PACK CLEARS. The pack cleans a frame's alpha before it trims it
// (pipeline/art/lib/image.mjs, cleanAlpha: the faintest alphas come out as none). An edge file that still holds
// such a pixel reaches farther than the frame the pack makes of it, and the top the painter reads stands a pixel
// off the pack (MEASURED by the sheets' builder on Dec 6, 2026, on the Redcap Cutthroat and the Gloam Hound;
// tests/world/bodies/big/top.test.ts). Since 6f94dee1 the maker lays no such pixel
// (src/world/bodies/big/dev/build.py, derive: "NO PIXEL THE PACK CLEARS IS LAID"), and that commit made anew the
// edges of those two bodies alone. Row O3327 (Dec 12, 2026): the edge files of four parts cut before it still
// hold the faint ring, so today's build.py does not make them as they stand. This file holds every part
// build.py makes (a part of the unit that holds a prepared.json) to the maker's rule, on the files on disk.
// The floor is asked of the pack's own cleaner, alpha by alpha; nothing here is a number of the game.
// A part cut by hand (its own derive.py) is not held here: its row is O3330.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { cleanAlpha } from '../../../../pipeline/art/lib/image.mjs';
import { readPng } from '../png';
import type { Picture } from '../png';

/** The limit of a test of this file, in milliseconds: it reads every edge file of every prepared giant. A limit of the machine's time, not an expect of the game. */
const FILE_LIMIT_MS = 600_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const ROOT = join(__dirname, '../../../..');
const PARTS = Object.keys((JSON.parse(readFileSync(join(ROOT, 'src/world/bodies/big/keys.json'), 'utf8')) as { parts: Record<string, unknown> }).parts);
/** The parts build.py makes: it reads a part's prepared.json, and a part cut by hand has none. */
const BUILT = PARTS.filter((p) => existsSync(join(ROOT, 'assets-src', p, 'prepared.json')));
/** Every alpha a byte holds, in its order. */
const ALPHAS = Array.from({ length: 2 ** 8 }, (_, a) => a);
/** Does the pack's own cleaner clear this alpha: asked of it on one pixel. */
const cleared = (alpha: number): boolean => cleanAlpha({ width: 1, height: 1, data: new Uint8Array([0, 0, 0, alpha]) }).data[3] === 0;
/** FAINT[a]: an alpha above none that the pack clears. */
const FAINT = ALPHAS.map((a) => a > 0 && cleared(a));
/** How many pixels of a picture are faint. */
function faintOf(p: Picture): number {
  let n = 0;
  for (let i = 3; i < p.rgba.length; i += 4) if (FAINT[p.rgba[i]!]) n += 1;
  return n;
}
const edgesOf = (part: string): string[] => {
  const dir = join(ROOT, 'assets-src', part, 'edge');
  return existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.png')).sort() : [];
};

describe('the edge files of the parts build.py makes, and what the pack clears', () => {
  it('reads the unit\'s list and the pack\'s cleaner: some alpha above none is cleared, and a solid pixel is not', () => {
    expect(BUILT.length).toBeGreaterThan(0);
    expect(BUILT.length).toBeLessThan(PARTS.length);
    expect(FAINT.some((f) => f)).toBe(true);
    expect(FAINT[0]).toBe(false);
    expect(FAINT[ALPHAS.length - 1]).toBe(false);
    // what is cleared is the low end whole: no alpha above a kept one is cleared
    const first = FAINT.lastIndexOf(true);
    expect(ALPHAS.filter((a) => a > 0 && a <= first).every((a) => FAINT[a])).toBe(true);
  });

  it('CONTROL: counts a faint pixel where one stands, and none in a picture of clear and solid pixels alone', () => {
    const faintest = FAINT.indexOf(true), strongest = FAINT.lastIndexOf(true), solid = ALPHAS.length - 1;
    const of = (...alphas: number[]): Picture => ({ width: alphas.length, height: 1, rgba: new Uint8Array(alphas.flatMap((a) => [0, 0, 0, a])) });
    expect(faintOf(of(0, solid, 0, solid))).toBe(0);
    expect(faintOf(of(0, solid, strongest + 1))).toBe(0);
    expect(faintOf(of(0, faintest, solid))).toBe([faintest].length);
    expect(faintOf(of(strongest, faintest, solid, strongest))).toBe([strongest, faintest, strongest].length);
  });

  it('finds an edge file for every key of every part build.py makes', () => {
    for (const part of BUILT) {
      const keys = readdirSync(join(ROOT, 'assets-src', part, 'keys')).filter((f) => f.endsWith('.png')).sort();
      const edges = edgesOf(part);
      expect(edges.length, part).toBeGreaterThan(0);
      expect(edges, `${part}: its edge files are its keys', name for name`).toEqual(keys);
    }
  });

  it('finds no pixel the pack clears in any edge file of a part build.py makes', () => {
    const holding: string[] = [];
    for (const part of BUILT) {
      let files = 0, pixels = 0;
      const edges = edgesOf(part);
      for (const e of edges) {
        const n = faintOf(readPng(join(ROOT, 'assets-src', part, 'edge', e)));
        if (n > 0) { files += 1; pixels += n; }
      }
      if (files > 0) holding.push(`${part}: ${files} of its ${edges.length} edge files hold ${pixels} pixels the pack clears`);
    }
    expect(holding).toEqual([]);
  });
});
