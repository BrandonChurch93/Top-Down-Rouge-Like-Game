// THE STANDING PALE LINE OF THE KNIGHT AND THE DESTRIER (the lead's ruling of Dec 4, 2026, 2:47 PM MT, `THE OUTLINE,
// RULED`: `THE STANDING PALE LINE GOES FROM EVERY BODY AND FROM THE KNIGHT. The dark edge stays as it is: colour,
// width, place ... your baking scripts (... build-rig.py edge_of) lay the pale band at that strength, read by name,
// nothing typed; the edge frames baked anew`). The strength is the data's `edge_ivory_strength` (the data agent's
// mail of 3:11 PM MT: `multiply the pale band's share of a pixel by it. At 1 a frame is the frame as it was; at 0 it
// carries no pale line`). The plan's pair is game-plan/BALANCE-feel.md l.214 to l.217.
// What is held here is read from the frames themselves (assets-src/rider/edge, assets-src/mount-destrier/edge, cut
// by assets-src/rider/build-rig.py) and from the measure the script writes beside them.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { settings } from '../../../src/data/index';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own, and none stands on
// vitest's. This file's tests read some tens of small pictures from the disk and ride no loop of the game.
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const held = settings as unknown as Record<string, { value: unknown } | undefined>;
const STRENGTH = held['edge_ivory_strength']!.value as number;
const rgbOf = (name: string): number[] => {
  const h = String(held[name]!.value).replace('#', '');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
};
const DARK = rgbOf('edge_dark_rgb');
const PALE = rgbOf('edge_ivory_rgb');

const FRAMES: string[] = [];
for (const part of ['mount-destrier', 'rider']) {
  for (const name of readdirSync(join(ROOT, 'assets-src', part, 'edge')).sort()) {
    if (name.endsWith('.png')) FRAMES.push(`assets-src/${part}/edge/${name}`);
  }
}
const sha = (rel: string): string => createHash('sha256').update(readFileSync(join(ROOT, rel))).digest('hex');

/** How much of a frame's ink is pale: the sum, over its inked pixels, of the pixel's cover times its way from the dark edge's colour to the pale line's (0 dark, 1 pale). */
function inkOf(rel: string): { inked: number; pale: number } {
  const p = decodePng(readFileSync(join(ROOT, rel)), rel) as { width: number; height: number; data: Uint8Array };
  let inked = 0, pale = 0;
  for (let i = 0; i < p.data.length; i += 4) {
    const a = p.data[i + 3]!;
    if (a === 0) continue;
    inked += 1;
    let way = 0;
    for (let c = 0; c < 3; c += 1) way = Math.max(way, Math.abs(p.data[i + c]! - DARK[c]!) / Math.abs(PALE[c]! - DARK[c]!));
    pale += way * a / 255;
  }
  return { inked, pale };
}

const proof = JSON.parse(readFileSync(join(ROOT, 'assets-src/rider/proof/edge.json'), 'utf8')) as {
  strength: { name: string; value: number };
  frames: Record<string, { inkedPx: number; palePx: number; palePxAtOne: number; sha256: string; sha256AtOne: string }>;
};

describe('the standing pale line of the knight and the Destrier', () => {
  it('is laid at the data\'s named strength in every edge frame: at 0 every inked pixel is the dark edge\'s own colour, above 0 some are paler', () => {
    expect(FRAMES.length).toBeGreaterThan(0);
    for (const f of FRAMES) {
      const ink = inkOf(f);
      expect(ink.inked, f).toBeGreaterThan(0);                 // the dark edge stays
      if (STRENGTH === 0) expect(ink.pale, f).toBe(0);
      else expect(ink.pale, f).toBeGreaterThan(0);
    }
  });

  it('was measured by the baking script at the strength that stands, on the frames that stand, each by its sha256', () => {
    expect(proof.strength.name).toBe('edge_ivory_strength');
    expect(proof.strength.value).toBe(STRENGTH);
    expect(Object.keys(proof.frames).sort()).toEqual([...FRAMES].sort());
    for (const f of FRAMES) expect(proof.frames[f]!.sha256, f).toBe(sha(f));
  });

  it('carries, by the script\'s own measure, the named share of the whole pale line and no more, and the whole line when the strength is whole', () => {
    for (const f of FRAMES) {
      const m = proof.frames[f]!;
      expect(m.palePxAtOne, f).toBeGreaterThan(0);               // the whole line is there to come back
      expect(m.palePx, f).toBeLessThanOrEqual(m.palePxAtOne * STRENGTH + 1e-6);
      if (STRENGTH === 0) expect(m.palePx, f).toBe(0);
      if (STRENGTH === 1) expect(m.sha256, f).toBe(m.sha256AtOne);
    }
  });
});
