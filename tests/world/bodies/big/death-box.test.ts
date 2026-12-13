// The box of a dying big body's own picture (work/OWED.md, O1098; src/world/bodies/big/index.ts, bigDeathBoxL):
// what the effects' painter reads of a dying giant, elite or boss of this folder, by the form of the small
// bodies' `deathBoxL` (src/world/bodies/index.ts). No number of the game is typed: the frame's facts and the
// place of the item are the test's own.
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../../src/contracts/world';
import type { FrameBook, FrameFacts } from '../../../../src/world/bodies/regular';
import { BODIES, TOPS, WAITING, bigDeathBoxL, bigTopL, deathTicks, ogreBody } from '../../../../src/world/bodies/big/index';
import type { WaitingLine } from '../../../../src/world/bodies/big/index';
import keysJson from '../../../../src/world/bodies/big/keys.json';
import { partKeys } from '../../../../src/world/bodies/big/plan';
import type { PartName } from '../../../../src/world/bodies/big/plan';
import { STANDARD_PART, standardBody, standardPainter } from '../../../../src/world/bodies/big/standard';

const KEYS = Object.keys(keysJson.parts) as PartName[];

/** A frame of a test: wider to the right of its anchor than to the left, taller above it than under it. */
const FACTS: FrameFacts = { wL: 4, hL: 2, ax: 0.25, ay: 0.875 };
const every: FrameBook = () => FACTS;
const partOf = (look: string, form: string): PartName => KEYS.find((k) => partKeys(k).look === look && partKeys(k).form === form)!;
/** A part with a death of its own: one that holds a death clip. The Warchief's standard holds none (the rules fade it with its boss). */
const dies = (look: string, form: string): boolean => partKeys(partOf(look, form)).clips['death'] !== undefined;

describe('bigDeathBoxL: a dying big body\'s own picture', () => {
  it('answers every big body the game names: its first death key about its place, and a death that lasts', () => {
    expect(BODIES.length).toBeGreaterThan(0);
    expect(BODIES.some((b) => dies(b.look, b.form))).toBe(true);
    for (const b of BODIES.filter((l) => dies(l.look, l.form))) {
      const part = partOf(b.look, b.form);
      const only: FrameBook = (asked) => (asked === `${part}/death-1` ? FACTS : null);
      const box = bigDeathBoxL(b.look, b.form, undefined, only);
      expect(box, `${b.look} ${b.form}`).toMatchObject({ left: 1, right: 3, up: 1.75, down: 0.25 });
      expect(box!.ticks, b.look).toBeGreaterThan(0);
    }
  });

  it('grows with the item\'s size as the body\'s top does, and is the size of the data where no size is given', () => {
    for (const t of TOPS.filter((l) => dies(l.look, l.form))) {
      const plain = bigDeathBoxL(t.look, t.form, undefined, every)!;
      const top = bigTopL(t.look, t.form)!, twice = bigTopL(t.look, t.form, 1)! / top;
      const grown = bigDeathBoxL(t.look, t.form, 1, every)!;
      expect(grown.left / plain.left, t.look).toBeCloseTo(twice, 9);
      expect(grown.up / plain.up, t.look).toBeCloseTo(twice, 9);
      expect(grown.right / plain.right, t.look).toBeCloseTo(twice, 9);
      expect(grown.down / plain.down, t.look).toBeCloseTo(twice, 9);
      expect(grown.ticks).toBe(plain.ticks);
      expect(bigDeathBoxL(t.look, t.form, 0, every)).toEqual(plain);
    }
  });

  it('is the box a boss\'s painter lays the first death key in once the hitstop is over, and its ticks are the death\'s', async () => {
    const { bigPainter } = await import('../../../../src/world/bodies/big/painter');
    const body = ogreBody(), frames = every, laid: number[][] = [];
    const first = `${body.part}/death-1`, dead = 100, now = dead + body.clips.times.deathHitstop;
    const sink = { now, add: () => { /* none */ }, picture: (frame: string, x: number, y: number, sx: number, sy: number, _r: number, _t: number, _a: number, ax = 0.5, ay = 0.5) => { if (frame === first) laid.push([x - sx * ax, x + sx * (1 - ax), y - sy * ay, y + sy * (1 - ay)]); } } as unknown as WorldSink;
    bigPainter(body, frames)({ kind: 'enemy', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: body.id, form: 'boss', t: 0, value: 1, flags: 0, deadAt: dead } as WorldItem, sink);
    const box = bigDeathBoxL(body.id, 'boss', undefined, frames)!;
    expect(laid.length).toBeGreaterThan(0);
    for (const b of laid) {
      expect(b[0]).toBeCloseTo(3 - box.left, 9);
      expect(b[1]).toBeCloseTo(3 + box.right, 9);
      expect(b[2]).toBeCloseTo(4 - box.up, 9);
      expect(b[3]).toBeCloseTo(4 + box.down, 9);
    }
    expect(box.ticks).toBe(deathTicks(body.clips));
  });

  it('gives no side under 0 where the anchor lies off the paint', () => {
    const b = BODIES[0]!, off: FrameBook = () => ({ wL: 2, hL: 2, ax: -0.5, ay: 1.5 });
    expect(bigDeathBoxL(b.look, b.form, undefined, off)).toMatchObject({ left: 0, right: 3, up: 3, down: 0 });
  });

  it('is null for a look or a form no big body has, for a body that waits for its pack (no top is answered of it either), and while the pack holds no such key', () => {
    const b = BODIES[0]!;
    expect(bigDeathBoxL('enemy_of_no_land', b.form, undefined, every)).toBeNull();
    expect(bigDeathBoxL(b.look, 'no_such_form', undefined, every)).toBeNull();
    expect(bigDeathBoxL(b.look, b.form, undefined, () => null)).toBeNull();
    for (const w of WAITING) expect(bigDeathBoxL(w.look, w.form, undefined, every), w.look).toBeNull();
    // No body waits since Dec 6, 2026 (./index.ts, WAITING, holds no row), so the loop above asks nothing, and
    // until Dec 13, 2026 no line asked what the name says of a body that waits (found by reading, O3693).
    // PICK (the giants painter's, RULE 24): a row is laid in the exported list from a test, for the length of
    // this case alone. The row is of the first body and this test's own (no file names it); the list is read at
    // each asking (./index.ts, `waits`), and the row is taken out again whatever comes.
    // To undo: the row, the push and the splice out, with `answered` and the expect under them; the name of this
    // case then says of a body that waits what no line asks, and loses those words.
    const list = WAITING as WaitingLine[], row: WaitingLine = { look: b.look, form: b.form, why: 'a row of this test alone' };
    /** Whether a box, and whether a top, is answered of that body. */
    const answered = (): boolean[] => [bigDeathBoxL(b.look, b.form, undefined, every) !== null, bigTopL(b.look, b.form) !== undefined];
    const before = answered();
    list.push(row);
    let waiting: boolean[];
    try { waiting = answered(); } finally { list.splice(list.indexOf(row), 1); }
    // before the row, with it, and after it: answered, not answered, answered again and the row gone
    expect([before, waiting, WAITING.includes(row), answered()]).toEqual([[true, true], [false, false], false, [true, true]]);
  });

  it('answers a part of a boss that has no death key of its own, and is null for it only while the book holds none of its keys', () => {
    const none = BODIES.filter((b) => !dies(b.look, b.form));
    expect(none.length).toBeGreaterThan(0);
    // such a line is a part laid as an item of its own, under the look of a boss the game names with a death
    for (const b of none) {
      expect(BODIES.some((o) => o.look === b.look && o.form !== b.form && dies(o.look, o.form)), `${b.look} ${b.form}`).toBe(true);
      expect(bigDeathBoxL(b.look, b.form, undefined, every), `${b.look} ${b.form}`).not.toBeNull();
      expect(bigDeathBoxL(b.look, b.form, undefined, () => null), `${b.look} ${b.form}`).toBeNull();
    }
  });
});

// The Warchief's standard dies with its boss in the keys it lives in (src/world/bodies/big/standard.ts,
// standardPoseAt): its death box is the box of that whole fall (standardDeathBox). The frames, the item's place
// and the ticks walked are this test's own; the body's radius and times are read from the body.
describe('bigDeathBoxL: the Warchief\'s standard, a part that falls and pales with its boss', () => {
  const body = standardBody(STANDARD_PART), keys = partKeys(STANDARD_PART), R = body.radiusL;
  /** A planted key of this test: 2 by 4, its foot at the middle of its lower side. */
  const STANDS: FrameFacts = { wL: 2, hL: 4, ax: 0.5, ay: 1 };
  /** A toppled key of this test: 6 by 1, its foot at its lower left corner. */
  const LONG: FrameFacts = { wL: 6, hL: 1, ax: 0, ay: 1 };
  const bookOf = (lie: FrameFacts | null): FrameBook => (name) => (name.includes('/edge-') || name.includes('/flash-') || !name.startsWith(`${STANDARD_PART}/`) ? null : name === `${STANDARD_PART}/lie-1` ? lie : name.startsWith(`${STANDARD_PART}/stand-`) ? STANDS : null);
  const far = Math.hypot(1, 4);   // the far upper corner of STANDS from its foot

  it('is the box of the whole fall about the item\'s place: the pole upright, turned a quarter about its foot, and lying', () => {
    expect(R).toBeGreaterThan(0);
    // no toppled key in the book: the planted keys swept through the quarter turn, the foot the radius to the side it faces
    const swept = bigDeathBoxL(keys.look, keys.form, undefined, bookOf(null))!;
    // (to the side it does not face: as far as to the side it faces, for a standard that fell away from its facing lies
    // from the other rim of its circle)
    expect(swept.left).toBeCloseTo(far + R, 9);
    expect(swept.right).toBeCloseTo(far + R, 9);
    expect(swept.up).toBeCloseTo(far, 9);
    expect(swept.down).toBeCloseTo(1, 9);
    // with the toppled key: it is laid as long from its foot as the planted key stands tall (standard.ts,
    // standardLieScale), so it lies inside the pole's own sweep and the box is the same
    const whole = bigDeathBoxL(keys.look, keys.form, undefined, bookOf(LONG))!;
    expect(whole).toEqual(swept);
    // a toppled key far higher than it is long (2 by 8 from its foot, laid 4 long and 16 high): the box rises to hold it at
    // the size it is laid, not the size it was painted
    const high = bigDeathBoxL(keys.look, keys.form, undefined, bookOf({ wL: 2, hL: 8, ax: 0, ay: 1 }))!;
    expect(high.up).toBeGreaterThanOrEqual(16);
    expect(high.up).toBeGreaterThan(swept.up);
    expect(high.down).toBe(swept.down);
  });

  /** Every picture the standard's painter lays through its boss's death, however it stood on the tick he died: how far they reach from the item's place. */
  function walk(frames: FrameBook, away = true): { laid: number; turned: number; lying: number; reach: { left: number; right: number; up: number; down: number } } {
    const at = { x: 3, y: 4 }, dead = 1000, d = body.death, paint = standardPainter(body, frames);
    const stood: Record<string, unknown>[] = [
      {},                                                                        // planted, no word
      { stand: { how: 'planted', since: 0 } },
      { stand: { how: 'lie', since: 0 } },                                       // lay long before
      { stand: { how: 'lie', since: dead - 1 } },                                // tipping on the tick he died
      { stand: { how: 'lie', since: dead - body.fall - 1 } },                    // the skull bouncing
      { stand: { how: 'lie', since: 0, until: dead + 2 * body.fall - 1 } },      // being heaved up, the heave just begun
      // and the same four fallen to the side it does not face (WorldItem.stand.fall): the pole lies the other way, from the other rim
      ...(away ? [
        { stand: { how: 'lie', since: 0, fall: -1 } },
        { stand: { how: 'lie', since: dead - 1, fall: -1 } },
        { stand: { how: 'lie', since: dead - body.fall - 1, fall: -1 } },
        { stand: { how: 'lie', since: 0, until: dead + 2 * body.fall - 1, fall: -1 } },
      ] : []),
    ];
    let laid = 0, turned = 0, lying = 0, reach = { left: 0, right: 0, up: 0, down: 0 };
    for (const how of stood) {
      for (let now = dead; now <= dead + d.hitstop + d.fall; now++) {
        const sink = { now, picture: (frame: string, x: number, y: number, sx: number, sy: number, rot: number, _t: number, _a: number, ax = 0.5, ay = 0.5) => {
          laid++; if (rot !== 0) turned++; if (frame.endsWith('/lie-1')) lying++;
          for (const cx of [-sx * ax, sx * (1 - ax)]) for (const cy of [-sy * ay, sy * (1 - ay)]) {
            const px = x + cx * Math.cos(rot) - cy * Math.sin(rot), py = y + cx * Math.sin(rot) + cy * Math.cos(rot);
            reach = { left: Math.max(reach.left, at.x - px), right: Math.max(reach.right, px - at.x), up: Math.max(reach.up, at.y - py), down: Math.max(reach.down, py - at.y) };
          }
        } } as unknown as WorldSink;
        paint({ kind: 'enemy', id: 7, x: at.x, y: at.y, x2: 0, y2: 0, size: R, size2: 0, angle: 0, arc: 0, facing: 1, flags: 0, look: keys.look, form: keys.form, deadAt: dead, ...how } as unknown as WorldItem, sink);
      }
    }
    return { laid, turned, lying, reach };
  }

  it('holds every picture its painter lays through its boss\'s death, however it stood on the tick he died', () => {
    const frames = bookOf(LONG), box = bigDeathBoxL(keys.look, keys.form, undefined, frames)!;
    const { laid, turned, lying, reach } = walk(frames);
    expect(laid).toBeGreaterThan(0);
    expect(turned).toBeGreaterThan(0);
    expect(lying).toBeGreaterThan(0);
    for (const side of ['left', 'right', 'up', 'down'] as const) expect(reach[side], side).toBeLessThanOrEqual(box[side] + 1e-9);
    // and it is no looser than the fall: the pole upright reaches its top, the toppled key lies as far as the pole is tall
    expect(reach.right).toBeGreaterThanOrEqual(4 + R - 1e-9);
    expect(reach.up).toBeGreaterThanOrEqual(4);
    // fallen to the side it does not face it lies as far the other way, from the other rim of its circle, and the box holds that too
    expect(reach.left).toBeGreaterThanOrEqual(4 + R - 1e-9);
    // red control: that reach is of the fall away alone; with no such word the pole never comes so far to that side
    expect(walk(frames, false).reach.left).toBeLessThan(reach.left);
  });

  it('holds the skull\'s bounce: the toppled key alone in the book, its far end lifted over where it lies flat', () => {
    const lieOnly: FrameBook = (name) => (name === `${STANDARD_PART}/lie-1` ? LONG : null);
    const box = bigDeathBoxL(keys.look, keys.form, undefined, lieOnly)!;
    const { lying, turned, reach } = walk(lieOnly);
    expect(lying).toBeGreaterThan(0);
    expect(turned).toBeGreaterThan(0);
    // flat, the toppled key of this test reaches 1 up from its foot: the bounce lifts it further, and the box holds that
    expect(reach.up).toBeGreaterThan(1);
    for (const side of ['left', 'right', 'up', 'down'] as const) expect(reach[side], side).toBeLessThanOrEqual(box[side] + 1e-9);
    expect(box.right).toBeCloseTo(6 + R, 9);
    expect(box.down).toBeCloseTo(0, 9);
  });

  it('lasts as long as its boss\'s death, and grows with the item\'s size', () => {
    const chief = BODIES.find((b) => b.look === keys.look && dies(b.look, b.form))!;
    const plain = bigDeathBoxL(keys.look, keys.form, undefined, bookOf(LONG))!;
    expect(plain.ticks).toBeGreaterThan(0);
    expect(plain.ticks).toBe(bigDeathBoxL(chief.look, chief.form, undefined, every)!.ticks);
    const grown = bigDeathBoxL(keys.look, keys.form, 2 * R, bookOf(LONG))!;
    expect(grown.right).toBeCloseTo(2 * plain.right, 9);
    expect(grown.up).toBeCloseTo(2 * plain.up, 9);
    expect(grown.down).toBeCloseTo(2 * plain.down, 9);
    expect(grown.left).toBeCloseTo(2 * plain.left, 9);
    expect(grown.ticks).toBe(plain.ticks);
    expect(bigDeathBoxL(keys.look, keys.form, 0, bookOf(LONG))).toEqual(plain);
  });
});
