// THE BRIGAND CROSSBOWMAN'S KEYS AT THE LIGHTNESS OF HIS APPROVED PICTURE (assets-src/body-la1-brigand-crossbowman,
// lift.py). The lead's ruling of Dec 5, 2026, 10:04 AM MT on the tougher form's keys under the plan's pair gate:
// "THE CURE IS OF THE PICTURE: your road first (the regulars keys brought to the lightness of his approved picture,
// which lifts the pair)"; cut by the lead's word of 11:31 AM MT on the one sheet. The pair gate itself is held in
// bodies-tougher.test.ts, his other gates in bodies-part, bodies-pale-line, bodies-release and bodies-quarrel-edge.
// What is held here: every key is a lifted key, and it stands at the approved figure's lightness.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own. This file decodes
// one body's keys and one approved figure, and rides no loop of the game.
const LIMIT_MS = 120_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const DIR = join('assets-src', 'body-la1-brigand-crossbowman');
/** A pixel is paint above this alpha: the quarrel test's own line and lift.py's (`ALPHA`), a unit of the picture. */
const PAINT_ALPHA = 127;
/**
 * PICK (the knight's painter, Dec 5, 2026): how far a key's mean lightness may stand from the approved figure's, of
 * the 100 of the CIE lightness. A unit of the picture, not of the game. As cut, 21 of his 23 keys stood further off.
 */
const NEAR_L = 1.5;

interface Frame { name: string; file: string; of?: string[] }
interface Part { frames: Frame[] }
interface Lift { approved: string; keys: Record<string, { sha256: string }> }
interface Quarrel { keys: Record<string, { changed: string[] }> }
const json = <T>(rel: string): T => JSON.parse(readFileSync(join(ROOT, DIR, rel), 'utf8')) as T;
const sha256 = (rel: string): string => createHash('sha256').update(readFileSync(join(ROOT, DIR, rel))).digest('hex');
// A key of the part: the frame whose baked picture is made of keys/<key>.png (the bake of Dec 6, 2026: the frame's
// file is baked/<key>.png and `of` names the key's own picture first; bodies-baked.test.ts holds that). The lift
// is of the key's own picture under keys/, which the bake does not touch.
const keys = (): string[] => json<Part>('part.json').frames.filter((f) => f.of?.[0] === `keys/${f.name}.png`).map((f) => f.name).sort();

/** The mean CIE lightness (0 to 100) of a picture's paint. */
const lightness = (rel: string): number => {
  const p = decodePng(readFileSync(join(ROOT, DIR, rel))) as { width: number; height: number; data: Uint8Array };
  const linear = (v: number): number => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  let sum = 0, n = 0;
  for (let i = 0; i < p.width * p.height; i += 1) {
    if (p.data[i * 4 + 3]! <= PAINT_ALPHA) continue;
    const y = 0.2126 * linear(p.data[i * 4]!) + 0.7152 * linear(p.data[i * 4 + 1]!) + 0.0722 * linear(p.data[i * 4 + 2]!);
    sum += y > 0.008856 ? 116 * Math.cbrt(y) - 16 : 903.3 * y;
    n += 1;
  }
  return sum / n;
};

describe('the Brigand Crossbowman\'s keys, lifted to his approved picture\'s lightness', () => {
  it('names every key of the part in the lift\'s record and no other', () => {
    expect(Object.keys(json<Lift>(join('keys', 'lift.json')).keys).sort()).toEqual(keys());
  });

  it('lies as the lift wrote it on every key the quarrel\'s pass did not change after it', () => {
    const lift = json<Lift>(join('keys', 'lift.json')).keys, quarrel = json<Quarrel>(join('keys', 'quarrel.json')).keys;
    const untouched = keys().filter((key) => quarrel[key]!.changed.length === 0);
    expect(untouched.length).toBeGreaterThan(0);
    for (const key of untouched) expect(sha256(join('keys', `${key}.png`)), key).toBe(lift[key]!.sha256);
  });

  it('stands at the approved figure\'s lightness on every key', () => {
    const approved = lightness(join('passed-in', `${json<Lift>(join('keys', 'lift.json')).approved}-cut.png`));
    const far = keys().filter((key) => Math.abs(lightness(join('keys', `${key}.png`)) - approved) > NEAR_L);
    expect(far).toEqual([]);
  });
});
