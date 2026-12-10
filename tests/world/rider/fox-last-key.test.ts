// THE LAST KEY OF THE FOX PLUNDER-RIDER'S DEATH HOLDS NO COIN IN THE AIR (row O1497 of the list, its clause "the last
// keys hanging coins"; the keeper's dispatch of Dec 10, 2026, 2:42 AM MT). The lead's ruling of Dec 5, 2026, 7:52 AM
// MT as its painter has it: "the Fox Plunder-Rider's loose coins come out of every key and are hung by the laying
// code when the Fox's laying is written; until then the keys keep them". The death's last key stands and fades to the
// fall's end (src/world/bodies/big/big.ts, deathShares): a coin painted into it hangs still in the air for as long.
// It needs no layer of the laying: the cut alone takes it out (assets-src/body-la1-fox-plunder-rider/cut-keys.py,
// the word `looseTakenOut` of keys.json). The other keys keep their coins until the laying hangs them.
// What is held here is read from the folder as it lies; no count and no size is typed: the death's last key is the
// last name of the part's set `death`, and what counts as paint is the cut's own word (its ALPHA_MIN: a pixel of
// less cover is the scaling's faint rim, which the cut leaves and no eye sees; MEASURED Dec 10, 2026: the key holds
// 43 pieces of any cover at all, the body and its rim's flecks).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own, and none stands on
// vitest's. This file decodes three pictures of one key's canvas and walks each once; it rides no loop of the game.
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const DIR = join('assets-src', 'body-la1-fox-plunder-rider');
const CUT = join(DIR, 'cut-keys.py');
const SET = 'death';
const EDGE = 'edge-';
/** The channels of a pixel, and the place of its cover among them. */
const CHANNELS = 4, COVER = 3;

interface Frame { name: string; file: string }
interface Part { frames: Frame[]; looks: { sets: Record<string, string[]> }[] }
interface Picture { width: number; height: number; data: Uint8Array }
const json = <T>(rel: string): T => JSON.parse(readFileSync(join(ROOT, rel), 'utf8')) as T;
const picture = (rel: string): Picture => decodePng(readFileSync(join(ROOT, rel)), rel) as Picture;
const part = (): Part => json<Part>(join(DIR, 'part.json'));
/** The cover over which a pixel is paint, as the cut has it: read from the cut's own line, typed nowhere else. */
function paintOver(): number {
  const line = /^ALPHA_MIN\s*=\s*(\d+)/m.exec(readFileSync(join(ROOT, CUT), 'utf8'));
  if (!line) throw new Error(`${CUT} names no ALPHA_MIN`);
  return Number(line[1]);
}

/** The death's last key: the last name of the set `death` of the part's look. */
function lastKey(): string {
  const names = part().looks.flatMap((l) => l.sets[SET] ?? []);
  expect(names.length).toBeGreaterThan(0);
  return names[names.length - 1]!;
}
const fileOf = (name: string): string => {
  const f = part().frames.find((x) => x.name === name);
  if (!f) throw new Error(`part.json names no frame ${name}`);
  return join(DIR, f.file);
};

/** The four pixels that touch a pixel by a side: the cut joins paint so (scipy's `ndimage.label` as it stands). */
const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;

/**
 * The pieces of a picture's paint, as the cut counts them: each pixel of paint with the pixels of paint that touch
 * it by a side. Returns for each pixel the number of its piece (from 1; 0 is no paint), how many pieces there are
 * and the largest (the body).
 */
function pieces(p: Picture): { of: Int32Array; count: number; body: number } {
  const of = new Int32Array(p.width * p.height), over = paintOver();
  const paint = (i: number): boolean => p.data[i * CHANNELS + COVER]! > over;
  let count = 0, body = 0, most = 0;
  const stack: number[] = [];
  for (let start = 0; start < of.length; start++) {
    if (of[start] !== 0 || !paint(start)) continue;
    count += 1;
    of[start] = count;
    stack.push(start);
    let size = 0;
    while (stack.length > 0) {
      const i = stack.pop()!, x = i % p.width, y = (i - x) / p.width;
      size += 1;
      for (const [dx, dy] of SIDES) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= p.width || ny >= p.height) continue;
        const j = ny * p.width + nx;
        if (of[j] === 0 && paint(j)) { of[j] = count; stack.push(j); }
      }
    }
    if (size > most) { most = size; body = count; }
  }
  return { of, count, body };
}

describe("the Fox Plunder-Rider's death, its last key", () => {
  it('is one piece of paint: no coin hangs in the air beside the fallen body', () => {
    expect(pieces(picture(fileOf(lastKey()))).count).toBe(1);
  });

  it('has a flash of one piece, the shape of the key and no more', () => {
    const key = lastKey();
    expect(pieces(picture(join(DIR, 'flash', `${key}.png`))).count).toBe(1);
  });

  it('has an edge of which every piece lies against the body: no ring is drawn round a coin that is gone', () => {
    const key = lastKey();
    const body = picture(fileOf(key)), edge = picture(fileOf(EDGE + key));
    expect([edge.width, edge.height]).toEqual([body.width, body.height]);
    const whole = pieces(body), rings = pieces(edge);
    const against = new Set<number>();
    for (let i = 0; i < rings.of.length; i++) {
      const ring = rings.of[i]!;
      if (ring === 0 || against.has(ring)) continue;
      const x = i % edge.width, y = (i - x) / edge.width;
      // the edge's dark line stands just outside the key's paint: a pixel of it, or one beside it, is the body's
      for (let dy = -1; dy <= 1 && !against.has(ring); dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= body.width || ny >= body.height) continue;
        if (whole.of[ny * body.width + nx] === whole.body) { against.add(ring); break; }
      }
    }
    expect(rings.count).toBeGreaterThan(0);
    expect(against.size).toBe(rings.count);
  });
});
