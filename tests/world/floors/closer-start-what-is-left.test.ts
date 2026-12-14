// WHAT IS LEFT OF THE KEEPER'S ROW O1842 ("the floor is soft at the closer start, drawn about a third larger than
// its pictures were cut"), HELD BY A TEST (the keeper's LOT SN (3) of Dec 12, 2026, 1:36 AM MT: "is the row met on
// main, and what, if anything, is left of it").
//
// MET for the tile: the denser lay (look.ts, BASE_LAY; the lead's ruling of Dec 6, 2026, 7:23 AM MT) draws the tile
// no larger than it was cut where the field starts; floor.test.ts holds that ("the base is laid by the one figure
// of look.ts ..."), and this file says it once more beside what is left.
// LEFT: the decals of the field (the worn earth, the paving, the small stones, the flowers) are cut at the sharpest
// window's px at a view of 1 (frames.json, pxPerL) and laid at their painted sides, a tuft at a share of them
// (look.ts, `sizes`). So where the field starts closer than a view of 1 the sharpest window draws each larger than
// it was cut, by its share over the start. This file does not mend that: no cut of the pack is made before
// Brandon's look at the look sample (PICK of the floors' builder, Dec 9, 2026, said in work/reports/
// floors_builder.md; the guard, the lead's fb8). It holds the remainder BY NAME, so that the day the start moves,
// the pack is cut anew or a kind's lay changes, the row's line is read again: a red here is that day, not a fault.
//
// A test about the view: it holds at the start the data holds (field_zoom_start) AND at a view of 1, by name (the
// closer view rule). No figure of a view and no number of the game is typed; the kinds are named by look.ts.
// NOT HELD HERE: the solids (drawn at the sides the rules give them, solids.ts) and the Bridge's deck; and a look:
// whether the earth and the paving read as one ground with the grass is Brandon's.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { visibleArea } from '../../../src/core/window';
import { settingNumber } from '../../../src/data/settings';
import meta from '../../../src/world/floors/frames.json';
import { PART, TILE_L, decals, type FloorPart } from '../../../src/world/floors/layout';
import { DECALS } from '../../../src/world/floors/look';
import { SUMS_MS } from './limits';

const ROOT = join(import.meta.dirname, '..', '..', '..');
const windows = (JSON.parse(readFileSync(join(ROOT, 'config', 'showcase.json'), 'utf8')) as { windows: Record<string, { width: number; height: number }> }).windows;
const rule = { areaL2: settingNumber('view_area_L2'), minAspect: settingNumber('view_min_aspect'), maxAspect: settingNumber('view_max_aspect') };
const FOUR = ['wide', 'ipad', 'phoneUpright', 'phoneSideways'] as const;
/** The px of one L in the sharpest of the four windows, at a view of 1. */
const SHARPEST = Math.max(...FOUR.map((name) => visibleArea(windows[name]!.width, windows[name]!.height, rule).pxPerL));
/** The two views the closer view rule names: the data's own start, and a view of 1 by name. */
const STARTS = [{ said: 'the start the data holds', start: settingNumber('field_zoom_start') }, { said: 'a view of 1, by name', start: 1 }];
/** A slack for sums of floats; of the test alone. */
const EPS = 1e-6;

const sizes = meta.frames as Record<string, { wL: number; hL: number; px: number[] }>;
const nameOf = (d: FloorPart): string => d.frame.slice(PART.length + 1);
// a lot's pictures are its group's pieces (`<group>_p<n>`) and the joints of two of them (`<group>_j<u>_<v>`: pieces.py, joints_of; row O2869)
const kindOf = (name: string): (typeof DECALS)[number] | undefined => DECALS.find((k) => k.frames.includes(name) || (k.lots === true && k.frames.some((f) => name.startsWith(`${f}_p`) || name.startsWith(`${f}_j`))));
/** How many px of the sharpest window one px of the frame as it was cut covers, at a start: over 1 is drawn larger than cut. */
const over = (d: FloorPart, start: number): number => ((Math.abs(d.sx) / sizes[nameOf(d)]!.wL) * SHARPEST) / meta.pxPerL / start;
/** The greatest share of its painted sides a kind is laid at (look.ts, `sizes`; none: as painted). */
const greatest = (kind: (typeof DECALS)[number]): number => kind.sizes?.[1] ?? 1;
/**
 * What the case of a start asks of one kind, by how much larger than cut each of its decals is drawn there (`drawn`):
 * the two asks of that case, lifted here sign for sign so that the control can hand them a list of its own (row O3990
 * of work/OWED.md).
 */
function askKind(kind: (typeof DECALS)[number], drawn: readonly number[], start: number): void {
  expect(drawn.length, `${kind.name}: the lay holds decals of the kind`).toBeGreaterThan(0);
  const most = Math.max(...drawn);
  // never more than its greatest share over the start (a piece under a lot lies smaller, never larger)
  expect(most, kind.name).toBeLessThanOrEqual(greatest(kind) / start + EPS);
  // a kind laid as painted is drawn at the start's own measure: one px of the cut over `start` px of the window
  if (kind.sizes === undefined) expect(most, kind.name).toBeCloseTo(1 / start, 5);
}
/**
 * What the case of a start asks of a lay (`all`), whole: which kinds are drawn larger than cut there, then the two
 * asks of each kind. Lifted here sign for sign so that the control can hand it a lay of its own (row O3990).
 */
function askStart(all: readonly FloorPart[], start: number): void {
  const left = DECALS.filter((kind) => all.some((d) => kindOf(nameOf(d)) === kind && over(d, start) > 1 + EPS)).map((kind) => kind.name);
  // by the rows of look.ts alone: the kinds whose greatest share is over the start
  expect(left).toEqual(DECALS.filter((kind) => greatest(kind) > start + EPS).map((kind) => kind.name));
  for (const kind of DECALS) askKind(kind, all.filter((d) => kindOf(nameOf(d)) === kind).map((d) => over(d, start)), start);
}

describe('O1842, what is left of it: at the closer start the tile is drawn no larger than cut, the decals are', () => {
  const BIG = 40 * TILE_L;
  const all = decals(0, 0, BIG, BIG, 1);

  it('the frames were cut for the sharpest window at a view of 1: there no decal is drawn larger than it was cut', { timeout: SUMS_MS }, () => {
    expect(all.length).toBeGreaterThan(1000);
    expect(SHARPEST).toBeCloseTo(meta.pxPerL, 4);
    for (const d of all) expect(kindOf(nameOf(d)), d.frame).toBeDefined();
    expect(all.filter((d) => over(d, 1) > 1 + EPS).map((d) => d.frame)).toEqual([]);
  });

  for (const { said, start } of STARTS) {
    it(`at ${said}: the tile is drawn no larger than cut on the sharpest window`, { timeout: SUMS_MS }, () => {
      expect((TILE_L * SHARPEST) / start).toBeLessThanOrEqual(meta.frames.base.px[0]! + 1e-3);
    });

    it(`at ${said}: a kind is drawn larger than cut exactly where its greatest share of its painted sides is over the start, and by no more than that share over the start`, { timeout: SUMS_MS }, () => {
      askStart(all, start);
    });

    // THE CONTROL (row O3990 of work/OWED.md; a find of the floors' builder's own sweep of his tests' teeth, Dec 14,
    // 2026, by reads; narrowed twice that day: by the first ride of this control, 12:35 PM MT, and by floor reader
    // 2's read of 12:39 PM MT): of a kind the lay held no decal of, the greatest of none is less than every figure,
    // and the first ask of a kind passed on it. The case was a fault all the same where the kind's greatest share is
    // over the start (the kind is then looked for among those drawn larger than cut) and for a kind laid as painted
    // (no `sizes` in its row of look.ts: the second ask, in words that named no cause). It passed with nothing asked
    // for a kind with `sizes` at a start its greatest share is not over. CURED: askKind asks first, of every kind,
    // that the lay holds one.
    // WHO NEEDS IT: the title of the case above, "a kind is drawn larger than cut
    // exactly where ...", and LEFT in the head of this file, which names "the decals of the field (the worn earth,
    // the paving, the small stones, the flowers)" each as laid. Made here: for each kind by itself, the lay with
    // every decal of that kind taken out, handed to the case whole; the kinds the case passes without are named.
    it(`THE CONTROL (row O3990), at ${said}: of a lay that holds no decal of a kind, the case is a fault and no pass`, { timeout: SUMS_MS }, () => {
      const passed = DECALS.filter((kind) => { try { askStart(all.filter((d) => kindOf(nameOf(d)) !== kind), start); return true; } catch { return false; } }).map((kind) => kind.name);
      expect(passed, 'the kinds the case passes without one decal of').toEqual([]);
    });
  }

  it('THE ROW IS NOT MET WHILE THIS HOLDS: at the start the data holds, every kind of the field\'s decals is among those drawn larger than cut, or the start is a view of 1 and none is', { timeout: SUMS_MS }, () => {
    const start = settingNumber('field_zoom_start');
    const left = DECALS.filter((kind) => all.some((d) => kindOf(nameOf(d)) === kind && over(d, start) > 1 + EPS)).map((kind) => kind.name);
    // the day this goes red the pack was cut for the start, the start moved or a lay changed: read O1842's line anew
    expect(left, 'what is left of O1842 moved: say it to the keeper').toEqual(start < 1 ? DECALS.map((kind) => kind.name) : []);
  });
});
