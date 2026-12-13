// ROW O443 of work/OWED.md (the mark of the first ten minutes): "the Hounds cut-in is told by its crouch alone, a
// small difference at 100 percent" (the lead, Dec 8, 2026, 10:28 AM MT). A regular's Cut-in has no ground mark
// (game-plan/ENEMIES-behaviours.md l.130: "No ground mark for a regular ... The wind-up is the warning"), and
// game-plan/ENEMIES-animation.md l.76 says its "wind-up keys carry the warning". THE COUNT, at the size of the
// game and in each judged window: how far the top of the wound-up Hound stands under the lowest step of its own
// walk, beside how far that walk rises and falls by itself. The keys' heights are read from keys/index.json
// (the paint's box), the scale from part.json, the sink and the lean from the clip (src/world/bodies/clip.ts),
// the pixels a L from the window rule at the view a run begins with (`field_zoom_start`, read by name); no size is typed.
// PICK (mine; the plan gives no measure of how plainly a wind-up reads; l.76 above): a crouch is told from a
// walk only where it stands lower under the walk's lowest step than the walk itself rises and falls.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { visibleArea } from '../../../src/core/window';
import { settingNumber } from '../../../src/data/index';
import { clipsOf, poseAt } from '../../../src/world/bodies/clip';
import type { Pose } from '../../../src/world/bodies/clip';
import { bodyOfPlan } from '../../../src/world/bodies/plan';
import { BODY_TEST_LIMIT_MS } from './limit';

vi.setConfig({ testTimeout: BODY_TEST_LIMIT_MS });

const B = { id: 'enemy_la1_gargoyle_hound', part: 'body-la1-gargoyle-hound', card: 'Cut-in, Pack Flanker' } as const;
const read = <T>(file: string): T => JSON.parse(readFileSync(file, 'utf8')) as T;
const windows = read<{ windows: Record<string, { width: number; height: number }> }>('config/showcase.json').windows;
const size = read<{ size: { px: number; L: number } }>(`assets-src/${B.part}/part.json`).size;
const keys = read<{ keys: Record<string, { box: number[] }> }>(`assets-src/${B.part}/keys/index.json`).keys;
const clips = clipsOf(bodyOfPlan(B.id));
const cutIn = clips.attacks.get(B.card)!;

/** The pixels a L of a judged window, by the window rule, at the view a run begins with (the closer view, `field_zoom_start`). */
const pxPerL = (w: { width: number; height: number }): number =>
  visibleArea(w.width, w.height, { areaL2: settingNumber('view_area_L2'), minAspect: settingNumber('view_min_aspect'), maxAspect: settingNumber('view_max_aspect') }).pxPerL / settingNumber('field_zoom_start');
/** How high the top of a pose stands over the feet, in L: the key's painted height, sunk and leant as the clip says. */
const topL = (p: Pose): number => {
  const key = keys[`${p.clip}-${p.key + 1}`];
  expect(key, `${p.clip}-${p.key + 1}`).toBeDefined();
  return (key!.box[3]! / size.px) * size.L * (1 + p.squash) * Math.cos(p.tilt);
};

describe('ROW O443: the Gargoyle Hound\'s Cut-in is told by its crouch', () => {
  // one turn of the walk, tick by tick
  const walk = Array.from({ length: clips.move.ticks }, (_, t) => topL(poseAt(clips, { id: 0 }, t)));
  // the wound-up pose: from the last key's tick to the tell's end (ENEMIES-animation.md l.47)
  const tell = cutIn.windup, from = Math.ceil(tell.starts[tell.starts.length - 1]!);
  const held = Array.from({ length: tell.ticks - from }, (_, i) => topL(poseAt(clips, { id: 0, state: 'tell', until: tell.ticks, card: B.card }, from + i)));
  const walkLow = Math.min(...walk), walkHigh = Math.max(...walk), heldHigh = Math.max(...held), heldLow = Math.min(...held);

  it('walks and holds on the keys the clip says', () => {
    expect(walk.length).toBeGreaterThan(0);
    expect(held.length).toBeGreaterThan(0);
  });

  // THE LEAD'S MEASURE (bod231 of Dec 12, 2026, 7:09 PM MT): "A key that is lower and as long is a crouch. A key that
  // is smaller both along and up is a shrink, and a shrink in a wind-up is a fault". PICK (mine; no line of the plan
  // gives "as long" a measure): as long is no shorter, nose to tail tip, than the shortest key of the Hound's own
  // walk; lower is lower than the lowest key of that walk, and no key of the wind-up taller than the key before it.
  it('a crouch and no shrink: every wind-up key is lower than the walk\'s lowest key and as long as its shortest', () => {
    const named = (clip: string): number[][] => Object.entries(keys).filter(([k]) => k.startsWith(`${clip}-`)).sort(([a], [b]) => a.localeCompare(b, 'en', { numeric: true })).map(([, k]) => k.box);
    const steps = named('move'), coil = named('windup');
    expect(steps.length).toBeGreaterThan(0);
    expect(coil.length).toBe(tell.starts.length);
    const shortest = Math.min(...steps.map((b) => b[2]!)), lowest = Math.min(...steps.map((b) => b[3]!));
    console.log(`O443 CROUCH OR SHRINK: the walk's keys ${steps.map((b) => `${b[2]} long, ${b[3]} tall`).join('; ')}; the wind-up's ${coil.map((b) => `${b[2]} long, ${b[3]} tall`).join('; ')} (px of the key's canvas)`);
    coil.forEach((b, i) => {
      expect(b[2]!, `windup-${i + 1} is shorter than the walk's shortest key: a shrink`).toBeGreaterThanOrEqual(shortest);
      expect(b[3]!, `windup-${i + 1} is no lower than the walk's lowest key`).toBeLessThan(lowest);
      if (i > 0) expect(b[3]!, `windup-${i + 1} stands taller than the key before it`).toBeLessThanOrEqual(coil[i - 1]![3]!);
    });
  });

  for (const [name, w] of Object.entries(windows).filter(([, x]) => typeof x.width === 'number')) {
    it(`${name}: the wound-up Hound stands lower under its walk's lowest step than that walk rises and falls`, () => {
      const px = pxPerL(w);
      const drop = (walkLow - heldHigh) * px, range = (walkHigh - walkLow) * px;
      console.log(`O443 COUNT ${name}: ${px.toFixed(2)} px a L; the walk's top ${(walkLow * px).toFixed(1)} to ${(walkHigh * px).toFixed(1)} px, its own rise and fall ${range.toFixed(1)} px; the wound-up top ${(heldLow * px).toFixed(1)} to ${(heldHigh * px).toFixed(1)} px; under the walk's lowest step by ${drop.toFixed(1)} px`);
      expect(drop).toBeGreaterThan(range);
    });
  }
});
