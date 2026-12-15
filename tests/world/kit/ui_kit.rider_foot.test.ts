// THE RULE OF ROW O1615, CLAUSE BY CLAUSE, ON STILLS MADE BY HAND (KIT 183, Dec 12, 2026; the keeper's row O1615,
// work/OWED.md, MARKED a fault of the first ten minutes: the Title's rider hangs clear of the ground).
//
// WHY THIS FILE. tests/world/kit/ui_kit.lot_O1615.test.ts reads the rule on the painted stills of the game: a
// browser stands behind it and it draws for half an hour. It holds what the game draws TODAY. Of the rule itself
// it proved two things in every run (his paint on the Title stands; the same paint moved up hangs), and one more by
// a stand-in in src on Dec 11 (he lifted on every screen but the Title: 361 cells hang). NOT PROVED until now, and
// named so in the kit's record (KIT 171) and to the keeper (Dec 12, 8:59 AM MT): a lift of the pin on the Title
// itself; a rider cut off with nothing lifted; that a drawn button over his hooves is read as covered by the rule
// and not by the luck of today's stills. Here each clause of the rule (tests/world/kit/rider_foot.mjs, the code the
// lot's test reads its stills by) is held on small stills made in this file: a painting, the rider as a block of
// paint on it, a button. No browser, no file read, no picture of the game.
//
// THE LEAD'S WORDS THE RULE ANSWERS (kt82 of Dec 11, 2026, 10:05 PM MT): "change the rule of your test so that it
// tells covered from hanging: it must still turn red when he is lifted off his pin ... and must pass where a drawn
// button covers his feet on his pin."
//
// NO NUMBER OF THE GAME IS TYPED: the sizes below are of this file's own stills; the reach is the measure's
// (`WITHIN_PX`, tests/world/kit/lay_measure.mjs) and the step the rule's own (`STEP`, rider_foot.mjs).
import { describe, expect, it } from 'vitest';
import { WITHIN_PX } from './lay_measure.mjs';
import { STEP, groupsOf, paintOf, placeOf, readFoot } from './rider_foot.mjs';

/** The named limit of a test of this folder (the lead's rule of Dec 4, 2026); nothing here decodes a picture. */
const READS_MS = 60_000;

type Still = { width: number; height: number; data: Uint8Array };
type Seen = { mask: Uint8Array; count: number; top: number; foot: number; left: number; right: number; width: number; height: number; shown: Still };
type Place = ReturnType<typeof placeOf>;
type Read = { over: number; off: number; bare: number; covered: boolean; hangs: boolean };
type Box = { left: number; right: number; top: number; foot: number };

const WITHIN = WITHIN_PX as number;
const ONE_MORE = WITHIN + 1;
/** This file's stills: their size, and the bytes a px. */
const WIDE = 48, HIGH = 80, BYTES = 4;
/** The rider as the Title shows him: a block of paint; his foot is the row under his last. */
const RIDER: Box = { left: 16, right: 32, top: 20, foot: 60 };
/** Where his row sets his hooves, a share of the still's height: the foot of the block, so on the Title he stands. */
const HOOVES = RIDER.foot / HIGH;
/** How far a paint of this file stands from the painting under it in every channel: more than the step. */
const INK = 40, PLATE = 80;

/** The painting: every px its own colour by its place, no channel so light that paint over it would overflow. */
const painting = (): Still => {
  const data = new Uint8Array(WIDE * HIGH * BYTES);
  for (let y = 0; y < HIGH; y++) for (let x = 0; x < WIDE; x++) for (let k = 0; k < BYTES; k++) data[(y * WIDE + x) * BYTES + k] = 20 + ((x * 7 + y * 13 + k * 29) % 131);
  return { width: WIDE, height: HIGH, data };
};
/** A still with a box painted over it: every channel of every px of the box `by` lighter than the painting's. */
const over = (s: Still, box: Box, by: number): Still => {
  const base = painting();
  const data = Uint8Array.from(s.data);
  for (let y = Math.max(0, box.top); y < Math.min(HIGH, box.foot); y++) for (let x = Math.max(0, box.left); x < Math.min(WIDE, box.right); x++) for (let k = 0; k < BYTES; k++) data[(y * WIDE + x) * BYTES + k] = base.data[(y * WIDE + x) * BYTES + k]! + by;
  return { width: WIDE, height: HIGH, data };
};
/** A box moved. */
const moved = (b: Box, dx: number, dy: number): Box => ({ left: b.left + dx, right: b.right + dx, top: b.top + dy, foot: b.foot + dy });
/** One px of a still made `by` lighter in its first channel. */
const speck = (s: Still, x: number, y: number, by: number): Still => {
  const data = Uint8Array.from(s.data);
  data[(y * WIDE + x) * BYTES] = data[(y * WIDE + x) * BYTES]! + by;
  return { width: WIDE, height: HIGH, data };
};

const seenOf = (shown: Still, bare: Still): Seen => {
  const seen = paintOf(shown, bare, STEP) as Seen | null;
  if (seen === null) throw new Error('no paint of his is seen');
  return seen;
};
/** His place: of the Title that draws him in `at`, and the painting alone. */
const placeAt = (at: Box): Place => placeOf(seenOf(over(painting(), at, INK), painting()), painting(), WITHIN);
/** A cell read by the rule: the still that draws him and the still without his layer, against a place. */
const cell = (shown: Still, bare: Still, place: Place): Read & { foot: number } => {
  const seen = seenOf(shown, bare);
  return { ...(readFoot(seen.mask, seen.foot, seen.shown, place, HOOVES, WITHIN) as Read), foot: seen.foot };
};

describe('row O1615, the rule by which a still is read: each clause on stills made by hand, no browser (tests/world/kit/rider_foot.mjs)', { timeout: READS_MS }, () => {
  const TITLE = placeAt(RIDER);

  it('finds his paint as the px in which the two stills differ by more than the step, with its box and his foot; none where the two are one still; and it refuses two stills of two sizes', () => {
    const seen = seenOf(over(painting(), RIDER, INK), painting());
    expect([seen.left, seen.right, seen.top, seen.foot, seen.count]).toEqual([RIDER.left, RIDER.right, RIDER.top, RIDER.foot, (RIDER.right - RIDER.left) * (RIDER.foot - RIDER.top)]);
    expect(paintOf(painting(), painting(), STEP)).toBeNull();
    // A px that differs by the step and no more is the tool's own, not his paint; by one more it is.
    expect(paintOf(speck(painting(), 3, 70, STEP), painting(), STEP)).toBeNull();
    expect((paintOf(speck(painting(), 3, 70, STEP + 1), painting(), STEP) as Seen).count).toBe(1);
    const small: Still = { width: WIDE, height: HIGH - 1, data: new Uint8Array(WIDE * (HIGH - 1) * BYTES) };
    expect(() => paintOf(painting(), small, STEP)).toThrow(/not of one size/);
  });

  it('HE STANDS: on the Title, in a cell that draws him as the Title does, and where his foot is seen up to the reach over the place of his hooves', () => {
    const still = cell(over(painting(), RIDER, INK), painting(), TITLE);
    expect(still).toEqual({ over: 0, off: 0, bare: 0, covered: false, hangs: false, foot: RIDER.foot });
    const within = cell(over(painting(), moved(RIDER, 0, -WITHIN), INK), painting(), TITLE);
    expect([within.over, within.hangs, within.covered]).toEqual([WITHIN, false, false]);
  });

  it('HE HANGS, LIFTED OFF HIS PIN: his paint moved up by one px more than the reach is off his place and his foot is seen over the ground (kt82: "it must still turn red when he is lifted off his pin")', () => {
    const lifted = cell(over(painting(), moved(RIDER, 0, -ONE_MORE), INK), painting(), TITLE);
    expect(lifted.over).toBe(ONE_MORE);
    expect(lifted.off).toBeGreaterThan(0);
    expect([lifted.hangs, lifted.covered]).toEqual([true, false]);
    // Lifted, and a button drawn where his last rows stood: nothing of his place is bare, and he hangs all the same,
    // by the px of his paint that are off his place alone. A button does not hide a lift.
    const plate: Box = { left: RIDER.left - 4, right: RIDER.right + 4, top: RIDER.foot - ONE_MORE, foot: RIDER.foot + 8 };
    const hidden = cell(over(over(painting(), moved(RIDER, 0, -ONE_MORE), INK), plate, PLATE), over(painting(), plate, PLATE), TITLE);
    expect([hidden.over, hidden.bare]).toEqual([ONE_MORE, 0]);
    expect(hidden.off).toBeGreaterThan(0);
    expect([hidden.hangs, hidden.covered]).toEqual([true, false]);
  });

  it('HE HANGS, THE PIN ITSELF LIFTED: where the Title draws him one px more than the reach over the place of his hooves, every cell that draws him as that Title does hangs, though no px of his paint is off his place and none of it is bare', () => {
    const high = moved(RIDER, 0, -ONE_MORE);
    const lifted = placeAt(high);
    const onTitle = cell(over(painting(), high, INK), painting(), lifted);
    expect([onTitle.over, onTitle.off, onTitle.bare]).toEqual([ONE_MORE, 0, 0]);
    expect([onTitle.hangs, onTitle.covered]).toEqual([true, false]);
    // And a button over his last rows does not make a lifted pin read as covered.
    const plate: Box = { left: 0, right: WIDE, top: high.foot - ONE_MORE, foot: HIGH };
    const under = cell(over(over(painting(), high, INK), plate, PLATE), over(painting(), plate, PLATE), lifted);
    expect([under.hangs, under.covered]).toEqual([true, false]);
  });

  it('HE HANGS, CUT OFF WITH NOTHING LIFTED: his last rows are not drawn and the painting shows there as the Title has it without him', () => {
    const cut: Box = { ...RIDER, foot: RIDER.foot - ONE_MORE };
    const read = cell(over(painting(), cut, INK), painting(), TITLE);
    expect([read.over, read.off]).toEqual([ONE_MORE, 0]);
    expect(read.bare).toBe((RIDER.right - RIDER.left) * ONE_MORE);
    expect([read.hangs, read.covered]).toEqual([true, false]);
  });

  it('HE IS COVERED AND STANDS: a button drawn over his last rows, in the still with him and in the still without, on his pin (kt82: "must pass where a drawn button covers his feet on his pin")', () => {
    const plate: Box = { left: RIDER.left - 4, right: RIDER.right + 4, top: RIDER.foot - ONE_MORE, foot: RIDER.foot + 8 };
    const read = cell(over(over(painting(), RIDER, INK), plate, PLATE), over(painting(), plate, PLATE), TITLE);
    expect([read.foot, read.over, read.off, read.bare]).toEqual([plate.top, ONE_MORE, 0, 0]);
    expect([read.covered, read.hangs]).toEqual([true, false]);
    // His paint up to the reach aside of his place is on his pin still (the edge of a paint is not drawn to the px).
    const aside = cell(over(over(painting(), moved(RIDER, WITHIN, 0), INK), plate, PLATE), over(painting(), plate, PLATE), TITLE);
    expect([aside.over, aside.off, aside.bare]).toEqual([ONE_MORE, 0, 0]);
    expect([aside.covered, aside.hangs]).toEqual([true, false]);
    // What is missing of him OVER his foot as seen is not asked: the row is of his hooves and the ground.
    const headless: Box = { ...RIDER, top: RIDER.top + ONE_MORE };
    const cut = cell(over(over(painting(), headless, INK), plate, PLATE), over(painting(), plate, PLATE), TITLE);
    expect([cut.over, cut.off, cut.bare]).toEqual([ONE_MORE, 0, 0]);
    expect([cut.covered, cut.hangs]).toEqual([true, false]);
  });

  it('A BUTTON THAT DOES NOT REACH ACROSS HIM: where the rest of his last rows is drawn he stands by his foot as seen; where the rest is not drawn and the painting shows, he hangs by the px left bare', () => {
    const half: Box = { left: RIDER.left - 4, right: RIDER.right - 1, top: RIDER.foot - ONE_MORE, foot: RIDER.foot + 8 };
    const whole = cell(over(over(painting(), RIDER, INK), half, PLATE), over(painting(), half, PLATE), TITLE);
    expect([whole.foot, whole.over, whole.hangs, whole.covered]).toEqual([RIDER.foot, 0, false, false]);
    const cut: Box = { ...RIDER, foot: RIDER.foot - ONE_MORE };
    const bare = cell(over(over(painting(), cut, INK), half, PLATE), over(painting(), half, PLATE), TITLE);
    expect([bare.over, bare.off, bare.bare]).toEqual([ONE_MORE, 0, ONE_MORE]);
    expect([bare.hangs, bare.covered]).toEqual([true, false]);
  });

  it('WHERE HIS FOOT IS SEEN ON THE GROUND OR UNDER IT THE PIN IS NOT ASKED: moved sideways, or lower than the painter set him, he is read as standing, and how far under is told', () => {
    const aside = cell(over(painting(), moved(RIDER, ONE_MORE, 0), INK), painting(), TITLE);
    expect(aside.off).toBeGreaterThan(0);
    expect([aside.over, aside.hangs, aside.covered]).toEqual([0, false, false]);
    const low = cell(over(painting(), moved(RIDER, 0, ONE_MORE), INK), painting(), TITLE);
    expect([low.over, low.hangs, low.covered]).toEqual([-ONE_MORE, false, false]);
  });

  it('WHAT THE RULE CANNOT SEE, held as the lot\'s test says it so that it is not forgotten: a stray px under a lifted rider is read as his foot, and a px drawn over him in the very colour of the painting is read as bare', () => {
    // (1) Lifted, and one px of the still with him differs by more than the step where his foot stood: he "stands".
    const stray = cell(speck(over(painting(), moved(RIDER, 0, -ONE_MORE), INK), RIDER.left, RIDER.foot - 1, STEP + 1), painting(), TITLE);
    expect([stray.over, stray.hangs]).toEqual([0, false]);
    // (2) Covered by a plate of which one px over his last rows is the painting's own colour: he "hangs" by that px.
    const plate: Box = { left: RIDER.left - 4, right: RIDER.right + 4, top: RIDER.foot - ONE_MORE, foot: RIDER.foot + 8 };
    const hole: Box = { left: RIDER.left, right: RIDER.left + 1, top: plate.top, foot: plate.top + 1 };
    const read = cell(over(over(over(painting(), RIDER, INK), plate, PLATE), hole, 0), over(over(painting(), plate, PLATE), hole, 0), TITLE);
    expect([read.bare, read.hangs, read.covered]).toEqual([1, true, false]);
  });
});

// KIT 184 (Dec 12, 2026): THE STILLS OF THE LOT'S TEST IN GROUPS, so that few stand on the disk at a time. The
// lot's test draws a group, reads it and removes it; which cells make a group is `groupsOf` of rider_foot.mjs, and
// is held here with no browser, on cells made by hand. The names below are of this file's own cells, none of the game.
describe('the stills of row O1615 are drawn a group of one window\'s cells at a time (rider_foot.mjs `groupsOf`)', { timeout: READS_MS }, () => {
  type Asked = { window: string; moment: string };
  type Group = { window: string; cells: Asked[] };
  const NEAR = 'near', FAR = 'far', NONE = 'none';
  const OWN = 'own/';
  const first = (c: Asked): boolean => c.moment.startsWith(OWN);
  /** Seven cells of one window and three of another, as the files would be found: the Title's in their midst. */
  const ASKED: Asked[] = [
    ...['a/1', 'a/2', `${OWN}1`, `${OWN}2`, 'z/1', 'z/2', 'z/3'].map((moment) => ({ window: NEAR, moment })),
    ...['a/1', `${OWN}1`, 'z/1'].map((moment) => ({ window: FAR, moment })),
  ];
  const groups = (most: number, windows: string[] = [NEAR, FAR]): Group[] => groupsOf(ASKED, windows, most, first) as Group[];
  const said = (g: Group): string => `${g.window}: ${g.cells.map((c) => c.moment).join(' ')}`;

  it('EVERY CELL IS OF ONE GROUP AND NO OTHER; a group is of one window and holds no more than the count asked; the windows come in the order named', () => {
    for (const most of [2, 3, 4, ASKED.length, Number.POSITIVE_INFINITY]) {
      const all = groups(most);
      expect(all.flatMap((g) => g.cells).length, String(most)).toBe(ASKED.length);
      for (const c of ASKED) expect(all.filter((g) => g.cells.includes(c)).length, `${most}: ${c.window} ${c.moment}`).toBe(1);
      for (const g of all) {
        expect(g.cells.every((c) => c.window === g.window), said(g)).toBe(true);
        expect(g.cells.length > 0 && g.cells.length <= most, said(g)).toBe(true);
      }
      expect([...new Set(all.map((g) => g.window))], String(most)).toEqual([NEAR, FAR]);
    }
    expect(groups(3).map(said)).toEqual([`${NEAR}: ${OWN}1 ${OWN}2 a/1`, `${NEAR}: a/2 z/1 z/2`, `${NEAR}: z/3`, `${FAR}: ${OWN}1 a/1 z/1`]);
    expect(groups(Number.POSITIVE_INFINITY).map((g) => [g.window, g.cells.length])).toEqual([[NEAR, 7], [FAR, 3]]);
    expect(groups(3, [FAR, NEAR]).map((g) => g.window)).toEqual([FAR, NEAR, NEAR, NEAR]);
  });

  it('THE TITLE\'S CELLS OF A WINDOW STAND TOGETHER IN ITS FIRST GROUP, before any other cell, the others after them in the order asked; where they would not stand in one group nothing is grouped', () => {
    for (const most of [2, 3, 5]) for (const window of [NEAR, FAR]) {
      const mine = groups(most).filter((g) => g.window === window);
      const own = ASKED.filter((c) => c.window === window && first(c));
      expect(mine[0]!.cells.slice(0, own.length), `${most} ${window}`).toEqual(own);
      expect(mine.slice(1).flatMap((g) => g.cells).filter(first), `${most} ${window}`).toEqual([]);
      expect(mine.flatMap((g) => g.cells).filter((c) => !first(c)), `${most} ${window}`).toEqual(ASKED.filter((c) => c.window === window && !first(c)));
    }
    // Two cells of the Title in the near window: a group of one cannot hold his place's cells together.
    expect(() => groups(1)).toThrow(/his place is read from all of them/);
    expect(() => groups(1, [FAR])).not.toThrow();
    for (const none of [0, -1, Number.NaN]) expect(() => groups(none), String(none)).toThrow(/one cell at the least/);
  });

  it('a window that is not named is drawn in no group, and a named window with no cell makes none', () => {
    expect(groups(4, [FAR]).map(said)).toEqual([`${FAR}: ${OWN}1 a/1 z/1`]);
    expect(groups(4, [NONE])).toEqual([]);
    expect(groups(4, [NEAR, NONE, FAR]).map((g) => g.window)).toEqual([NEAR, NEAR, FAR]);
  });
});
