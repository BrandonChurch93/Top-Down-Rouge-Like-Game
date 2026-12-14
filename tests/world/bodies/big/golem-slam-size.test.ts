// THE GIANT SANDSTONE GOLEM'S SLAM STRIKE AT THE SIZE OF ITS CLIP (row O3833; the lead's gp254 of Dec 13, 2026,
// 4:37 PM MT, (4): "Each its own head, a failing test first, no take, by an own factor in the parts cut.json").
// A WORKING PICK of the giants painter's, nothing called finished before the look sample.
//
// What the part's own recipe asks of every sheet: one body at one scale in every key (build.py brings each sheet to
// the reference pose by one factor; cut.json's `scale` names a key's own factor on top of it where the size is
// MEASURED on the cut keys). The picture tool painted the one figure of the Slam's strike smaller than the keys
// round it on the same clip. THE RULER, read by this file off the pictures themselves, no mark set by eye: the rear
// foot's broadest row, which is the leftmost run of paint in the rows of the feet that hold both feet. The rear foot
// stands flat and planted in every key of the Slam (its tell, its strike, its recovery), so its breadth is the
// body's own scale and no pose's. The strike key is held between the least and the greatest of the keys round it.
// What is asked is what a player sees, the key's size on the field, and not the means: the part's RECIPE.md says
// by which factor of cut.json the key was cut again. No count and no size of the game is typed here: the keys are
// read from the part's own sets.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { decodePng } from '../../../../pipeline/art/lib/png.mjs';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own, and none stands on
// vitest's. This file decodes the keys of three sets of one body and rides no loop of the game.
const LIMIT_MS = 120_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..', '..');
const PART = 'assets-src/body-la4-giant-sandstone-golem';
/** The key held, and the sets of its clip that stand round it: the Slam's wind-up before it, its recovery after it. */
const HELD = 'slam-strike';
const ROUND_IT = ['slam-tell', 'slam-recovery'] as const;
/** A pixel counts as paint at more than half cover: a unit of the picture, not of the game. */
const PAINT_ALPHA = 128;
/** The rows of the feet: the lowest share of a key's paint that build.py reads the feet in (its own line, `0.12`),
 *  taken of the part's first rest key so that every key is read over the same rows above its own lowest. */
const FEET_SHARE = 0.12;

interface Part { looks: { sets: Record<string, string[]> }[] }
interface Picture { width: number; height: number; data: Uint8Array }
const json = <T>(rel: string): T => JSON.parse(readFileSync(join(ROOT, rel), 'utf8')) as T;
const picture = (key: string): Picture => decodePng(readFileSync(join(ROOT, PART, 'keys', `${key}.png`))) as Picture;
const painted = (p: Picture, x: number, y: number): boolean => p.data[(y * p.width + x) * 4 + 3]! > PAINT_ALPHA;
/** The first and the last row that hold paint. */
const rows = (p: Picture): [number, number] => {
  let top = -1, low = -1;
  for (let y = 0; y < p.height; y += 1) {
    for (let x = 0; x < p.width; x += 1) if (painted(p, x, y)) { if (top < 0) top = y; low = y; break; }
  }
  return [top, low];
};
/** The runs of paint of one row, left to right, each as [first column, last column]. */
const runs = (p: Picture, y: number): [number, number][] => {
  const out: [number, number][] = [];
  for (let x = 0; x < p.width; x += 1) {
    if (!painted(p, x, y)) continue;
    const last = out[out.length - 1];
    if (last !== undefined && last[1] === x - 1) last[1] = x; else out.push([x, x]);
  }
  return out;
};
/** THE RULER: the rear foot's broadest row, in px of the key. `feet` is how many rows above the lowest are read. */
const rearFoot = (key: string, feet: number): number => {
  const p = picture(key), low = rows(p)[1];
  let broadest = 0;
  for (let y = low - feet; y <= low; y += 1) {
    const r = runs(p, y);
    if (r.length >= 2) broadest = Math.max(broadest, r[0]![1] - r[0]![0] + 1);
  }
  return broadest;
};

describe('the Giant Sandstone Golem: the Slam\'s strike stands at the size of the keys round it', () => {
  const sets = json<Part>(join(PART, 'part.json')).looks[0]!.sets;
  const [top, low] = rows(picture(sets.rest![0]!));
  const feet = Math.round((low + 1 - top) * FEET_SHARE);
  const round = ROUND_IT.flatMap((set) => sets[set]!).map((key) => [key, rearFoot(key, feet)] as const);
  const least = Math.min(...round.map(([, px]) => px));
  const greatest = Math.max(...round.map(([, px]) => px));

  it('the ruler reads a foot in every key round it', () => {
    // a key the ruler read nothing of would set the least at nothing, and the strike would pass at any size
    for (const [key, px] of round) expect(px, key).toBeGreaterThan(0);
  });

  it.each(sets[HELD]!)('%s: its rear foot is no narrower than the narrowest and no broader than the broadest of the Slam\'s other keys', (key) => {
    const px = rearFoot(key, feet);
    const said = `${key}: its rear foot ${px} px; the keys round it ${round.map(([k, v]) => `${k} ${v}`).join(', ')}`;
    expect(px, said).toBeGreaterThanOrEqual(least);
    expect(px, said).toBeLessThanOrEqual(greatest);
  });
});
