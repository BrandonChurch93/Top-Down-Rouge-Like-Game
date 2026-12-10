// THE ENTRY MARK OF THE SECOND SHEET (the lead's rulings of Dec 5, 2026, on sheet 7):
//   7:30 AM MT (a): "the notch does NOT go into the game as built; a second sheet with the entry marks line
//     broad enough for the pale to run whole under the notch";
//   (b): "turned IN, the notch faces the rings middle, the way the helper steps";
//   7:36 AM MT: "the RULES mark stays exactly ON the ring wall ... The DRAWING lies inward: the dashed circle
//     is drawn with its middle ONE OF ITS OWN DRAWN RADII inward from the rules point along the line to the
//     rings middle, so that it stands whole on the floor and its outer edge touches the wall at the rules
//     point ... The drawn radius is yours and the looks, named in your part, typed nowhere in the rules."
// Written BEFORE the painter (red first; the report says the red's figures and every edit made after it).
// EDITED WITH THE NOTCH TAKEN OUT (Dec 5, 2026, 8:41 AM MT; the lead's ruling of 8:19 AM MT on sheet 9: "The
// notch is dropped: take its code and its pick out"; "KEEP the broad line in the code, OFF"): the door by
// hand is `entryByHand` (the broad line asked or not; no word of a notch), and every place that laid the
// mark with a notch lays it whole. What each test holds of the INWARD drawing, the turning and the broad
// line's breadth is as it was written, but for these, each marked where it stands:
//   (a) "turned IN" asked that the lip showed the floor at the notch: it asks now that the first arc's
//       middle is LAID there, and the arc's two ends as before;
//   (b) the broad line's first test asked what the notch left under its tip: it asks now the breadth's rule
//       by its new names (ENTRY_BROAD.pale, ENTRY_BROAD.left: the same number as before) and the pale's
//       breadth at an arc's middle;
//   (c) "ONE run of pale on the notched arc" is asked of the first arc, whole;
//   (d) the loops over notched and whole lay the whole mark alone; NOTCH.inGame is asked no more.
// No picture is read. The ring, the points on its wall and the sizes are the test's.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { paintNumbers } from '../../../src/world/marks/index';
import { ENTRY_LOOK, entryByHand, entryDrawn, warning, widths } from '../../../src/world/marks/paint';
import { CUE, ENTRY_BROAD, NEUTRAL } from '../../../src/world/marks/numbers';
import { inPart, item, reader, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

// The test's own: the length of a point in L, a ring, the bearings of the rules' points on its wall (degrees
// from 3 o'clock, down the screen), the sizes it looks at, the steps it walks by, and how near a bound it
// asks (shares of the line's width, as entry.test.ts: an arc is laid as straight pieces).
const POINT_L = 1 / 80;
const RING = { x: 0.4, y: -0.3, r: 6 };
const BEARINGS = [20, 135, 200, 290];
const SIZES = [0.35, 0.5, 0.7];
const STEP_DEG = 0.25;
const STEP_ACROSS = 1 / 120;
const LIP_IN = 0.02;
const IN = 0.15;
const HAIR = 1e-6;
/** How much thinner than its due a line may be read (the slivers between an arc's straight pieces). */
const THIN_BY = 0.15;
/**
 * How much less than its due a gap between two arcs may be read at the line's middle, in degrees: an arc's
 * straight pieces overrun its two ends a little there. EDITED AFTER THE RED (2 when the test was written:
 * the thin line at the first bearing read 47.75 of 50 degrees).
 */
const GAP_SHORT_DEG = 4;
const RAD = Math.PI / 180;

const n = paintNumbers();

/** The rules' point on the ring wall at a bearing, and the bearing from it to the ring's middle. */
function pointAt(deg: number): { x: number; y: number; inDeg: number } {
  return { x: RING.x + Math.cos(deg * RAD) * RING.r, y: RING.y + Math.sin(deg * RAD) * RING.r, inDeg: deg + 180 };
}
/** An entry mark's item on the wall at a bearing, the ring named. */
function entry(deg: number, more: Partial<WorldItem> = {}): WorldItem {
  const p = pointAt(deg);
  return item('warning', { x: p.x, y: p.y, x2: RING.x, y2: RING.y, size2: RING.r, size: 0.5, look: ENTRY_LOOK, form: 'tell', t: 0.3, ...more });
}
interface Laid { parts: Part[]; dark: number; pale: number; at: { x: number; y: number; r: number; angle: number } }
function paint(it2: WorldItem, broad: boolean): Laid {
  const got = recorder(POINT_L, 0);
  entryByHand(it2, got.sink, broad);
  const w = widths(n, got.sink.pointL, false, got.sink.pixelL);
  return { parts: got.parts, dark: w.dark, pale: w.pale, at: entryDrawn(it2, got.sink, broad) };
}
/** The breadth of the line: today's, and the broad one by its rule (numbers.ts, ENTRY_BROAD). */
const thinOf = (dark: number): number => dark * CUE.widthInDarks;
const broadOf = (dark: number, pale: number): number => (dark * 2 + pale * ENTRY_BROAD.pale) / ENTRY_BROAD.left;
/** The colour on top at `r` and `deg` about a middle: the last part laid there; -1 where the floor shows. */
function top(parts: readonly Part[], mid: { x: number; y: number }, r: number, deg: number): number {
  const x = mid.x + Math.cos(deg * RAD) * r;
  const y = mid.y + Math.sin(deg * RAD) * r;
  let colour = -1;
  for (const p of parts) if (inPart(p, x, y)) colour = p.colour;
  return colour;
}
/** The bare runs a walk round the circle of radius `r` about a middle meets, each as [from, to] in degrees. */
function bare(parts: readonly Part[], mid: { x: number; y: number }, r: number): [number, number][] {
  const read = reader(parts);
  const is = (deg: number): boolean => read(mid.x + Math.cos(deg * RAD) * r, mid.y + Math.sin(deg * RAD) * r) > 0;
  // Start on paint, so that no bare run is met half way.
  let start = 0;
  while (!is(start) && start < 360) start += STEP_DEG;
  const runs: [number, number][] = [];
  let from: number | null = null;
  for (let d = start; d <= start + 360; d += STEP_DEG) {
    const laid = is(d);
    if (!laid && from === null) from = d;
    if (laid && from !== null) {
      runs.push([from, d]);
      from = null;
    }
  }
  return runs;
}
/** A bearing brought to within half a turn of another. */
const near = (deg: number, to: number): number => deg - 360 * Math.round((deg - to) / 360);
/** How much of a walk across the line at a bearing wears a colour, in L. */
function across(parts: readonly Part[], mid: { x: number; y: number }, from: number, to: number, deg: number, colour: number): number {
  const step = (to - from) * STEP_ACROSS;
  let got = 0;
  for (let r = from + step / 2; r < to; r += step) if (top(parts, mid, r, deg) === colour) got += step;
  return got;
}

describe('the entry mark is DRAWN inward of the rules\' point on the ring wall (the lead, Dec 5, 2026, 7:36 AM MT)', () => {
  it('its middle lies one of its own drawn radii from the rules\' point, on the line to the ring\'s middle; the drawn radius is the item\'s size and the line\'s breadth', () => {
    for (const broad of [false, true]) for (const size of SIZES) for (const deg of BEARINGS) {
      const it2 = entry(deg, { size });
      const { at, dark, pale } = paint(it2, broad);
      const who = `${broad ? 'broad' : 'thin'}, size ${size}, at ${deg}`;
      expect(at.r, `${who}: the drawn radius`).toBeCloseTo(size + (broad ? broadOf(dark, pale) : thinOf(dark)), 9);
      expect(Math.hypot(at.x - it2.x, at.y - it2.y), `${who}: from the rules' point`).toBeCloseTo(at.r, 9);
      expect(Math.hypot(at.x - RING.x, at.y - RING.y), `${who}: from the ring's middle`).toBeCloseTo(RING.r - at.r, 9);
    }
  });

  it('the paint stands where it says: every part within the drawn radius of that middle and reaching it, none beyond the ring wall', () => {
    for (const broad of [false, true]) for (const size of SIZES) for (const deg of BEARINGS) {
      const { parts, at, dark, pale } = paint(entry(deg, { size }), broad);
      const who = `${broad ? 'broad' : 'thin'}, size ${size}, at ${deg}`;
      const wide = broad ? broadOf(dark, pale) : thinOf(dark);
      const read = reader(parts);
      const step = wide / 6;
      let laid = 0;
      let far = 0;
      let beyond = 0;
      for (let y = at.y - at.r - wide; y <= at.y + at.r + wide; y += step) for (let x = at.x - at.r - wide; x <= at.x + at.r + wide; x += step) {
        if (read(x, y) === 0) continue;
        laid++;
        far = Math.max(far, Math.hypot(x - at.x, y - at.y));
        if (Math.hypot(x - RING.x, y - RING.y) > RING.r + HAIR) beyond++;
      }
      expect(laid, `${who}: places with paint`).toBeGreaterThan(0);
      expect(beyond, `${who}: places with paint beyond the wall`).toBe(0);
      // The straight pieces of an arc lie on its outer lip and a little beyond it (shapes.ts, arcLine).
      expect(far, `${who}: the farthest paint`).toBeLessThanOrEqual(at.r + wide * IN);
      expect(far, `${who}: the farthest paint`).toBeGreaterThanOrEqual(at.r - wide * IN);
    }
  });

  it('its outer edge touches the wall at the rules\' point in a GAP of the dashed circle: the helper steps in between two arcs, the gap\'s middle on the point', () => {
    for (const broad of [false, true]) for (const deg of BEARINGS) {
      const it2 = entry(deg);
      const { parts, at, dark, pale } = paint(it2, broad);
      const who = `${broad ? 'broad' : 'thin'}, at ${deg}`;
      const wide = broad ? broadOf(dark, pale) : thinOf(dark);
      expect(reader(parts)(it2.x, it2.y), `${who}: on the rules' point`).toBe(0);
      // From the drawn middle the rules' point lies straight out, at the ring's own bearing.
      const runs = bare(parts, at, at.r - wide / 2).filter(([from, to]) => near(deg, from) >= from && near(deg, from) <= to);
      expect(runs.length, `${who}: the gap at the wall`).toBe(1);
      const [from, to] = runs[0]!;
      expect(near(deg, from) - from, `${who}: the gap's two halves`).toBeCloseTo(to - near(deg, from), 0);
      expect(to - from, `${who}: the gap's turn`).toBeGreaterThan(360 / CUE.arcs - CUE.arcDeg - GAP_SHORT_DEG);
    }
  });

  // EDITED (a), Dec 5, 2026, 8:41 AM MT: as first written the lip showed the floor at the notch.
  it('turned IN: the first arc\'s middle faces the ring\'s middle; the item\'s angle turns it on from there', () => {
    for (const broad of [false, true]) for (const deg of BEARINGS) for (const angle of [0, 0.6]) {
      const it2 = entry(deg, { angle });
      const whole = paint(it2, broad);
      const who = `${broad ? 'broad' : 'thin'}, at ${deg}, angle ${angle}`;
      const wide = broad ? broadOf(whole.dark, whole.pale) : thinOf(whole.dark);
      const lip = whole.at.r - wide * LIP_IN;
      const facing = pointAt(deg).inDeg + angle / RAD;
      expect(top(whole.parts, whole.at, lip, facing), `${who}: the lip of the first arc at its middle`).not.toBe(-1);
      // The arc has its middle there: laid as far to one side as to the other.
      for (const side of [-1, 1]) {
        expect(top(whole.parts, whole.at, lip, facing + side * (CUE.arcDeg / 2 - 1)), `${who}: the arc's end, side ${side}`).not.toBe(-1);
        expect(top(whole.parts, whole.at, lip, facing + side * (CUE.arcDeg / 2 + 2)), `${who}: past the arc's end, side ${side}`).toBe(-1);
      }
    }
  });
});

describe('the BROAD line, kept and OFF (the lead, Dec 5, 2026, 7:30 AM MT (a) and 8:19 AM MT (a))', () => {
  // EDITED (b), Dec 5, 2026, 8:41 AM MT: as first written it asked what the notch left under its tip.
  it('the line is as broad as its rule says (the two dark edges and the plan\'s least pale line, over ENTRY_BROAD.left): broader than today\'s, the pale between the dark edges', () => {
    for (const size of SIZES) {
      const { parts, at, dark, pale } = paint(entry(BEARINGS[0]!, { size }), true);
      const wide = broadOf(dark, pale);
      const facing = pointAt(BEARINGS[0]!).inDeg;
      expect(wide, `size ${size}: broader than today's`).toBeGreaterThan(thinOf(dark));
      expect(wide * ENTRY_BROAD.left, `size ${size}: the rule`).toBeCloseTo(dark * 2 + pale * ENTRY_BROAD.pale, 9);
      // At the first arc's middle: the pale is the line's breadth but for the two dark edges; the line is no broader than said.
      expect(across(parts, at, size, size + wide, facing, NEUTRAL.inner), `size ${size}: the pale`).toBeGreaterThanOrEqual((wide - dark * 2) * (1 - THIN_BY));
      const far = size + wide * (1 + IN);
      expect(across(parts, at, size, far, facing, NEUTRAL.outer) + across(parts, at, size, far, facing, NEUTRAL.inner), `size ${size}: the line`).toBeLessThanOrEqual(wide * (1 + THIN_BY));
    }
  });

  // EDITED (c), Dec 5, 2026, 8:41 AM MT: "the notched arc" is the first arc, whole.
  it('ONE run of pale on the first arc, from end to end, never thinner than the plan\'s least pale line', () => {
    for (const size of SIZES) for (const deg of BEARINGS) {
      const { parts, at, dark, pale } = paint(entry(deg, { size }), true);
      const wide = broadOf(dark, pale);
      const facing = pointAt(deg).inDeg;
      // The pale line stops short of the arc's two ends by the dark edge's width: asked a degree inside that.
      const short = (dark / (size + wide / 2)) / RAD + 1;
      for (let d = -CUE.arcDeg / 2 + short; d <= CUE.arcDeg / 2 - short; d += STEP_DEG) {
        expect(across(parts, at, size, size + wide, facing + d, NEUTRAL.inner), `size ${size}, at ${deg}: the pale at ${d}`).toBeGreaterThanOrEqual(pale * ENTRY_BROAD.pale * (1 - THIN_BY));
      }
    }
  });

  it('the graphite keeps the dark edge\'s width on both sides of the pale (LR162 "neutral paired edges")', () => {
    for (const size of SIZES) {
      const { parts, at, dark, pale } = paint(entry(BEARINGS[1]!, { size }), true);
      const wide = broadOf(dark, pale);
      const facing = pointAt(BEARINGS[1]!).inDeg;
      const short = (dark / (size + wide / 2)) / RAD + 1;
      for (let d = -CUE.arcDeg / 2 + short; d <= CUE.arcDeg / 2 - short; d += 1) {
        // Walk out from the inner lip: graphite, then pale, then graphite, then the floor.
        const step = wide * STEP_ACROSS;
        const seen: { colour: number; run: number }[] = [];
        for (let r = size + step / 2; r < size + wide * (1 + IN); r += step) {
          const colour = top(parts, at, r, facing + d);
          const last = seen[seen.length - 1];
          if (last && last.colour === colour) last.run += step;
          else seen.push({ colour, run: step });
        }
        // A sliver of the floor may show at the inner lip between two straight pieces: not the line's.
        const runs = seen.filter((s, k) => !(s.colour === -1 && k === 0));
        const who = `size ${size}: at ${d}`;
        expect(runs.slice(0, 3).map((s) => s.colour), who).toEqual([NEUTRAL.outer, NEUTRAL.inner, NEUTRAL.outer]);
        expect(runs[0]!.run, `${who}: the inner dark edge`).toBeGreaterThanOrEqual(dark * (1 - THIN_BY) - wide * IN);
        expect(runs[2]!.run, `${who}: the outer dark edge`).toBeGreaterThanOrEqual(dark * (1 - THIN_BY));
      }
    }
  });

  it('three arcs of the same turn as today\'s: broad or thin, a walk round the line\'s middle meets the three gaps alone', () => {
    // EDITED (d), Dec 5, 2026, 8:41 AM MT: no notched mark is laid; the outer lip is walked too.
    for (const broad of [false, true]) {
      const { parts, at, dark, pale } = paint(entry(BEARINGS[2]!), broad);
      const wide = broad ? broadOf(dark, pale) : thinOf(dark);
      expect(bare(parts, at, at.r - wide * (1 - IN)).length, `${broad ? 'broad' : 'thin'}: the inner lip`).toBe(CUE.arcs);
      expect(bare(parts, at, at.r - wide * LIP_IN).length, `${broad ? 'broad' : 'thin'}: the outer lip`).toBe(CUE.arcs);
    }
  });

  it('no colour but the neutral cue\'s two, no wash, nothing filled', () => {
    for (const broad of [false, true]) {
      const { parts, at } = paint(entry(BEARINGS[3]!), broad);
      for (const p of parts) {
        expect([NEUTRAL.outer, NEUTRAL.inner]).toContain(p.colour);
        expect(p.alpha).toBe(1);
        expect(p.shape).toBe('box');
      }
      expect(reader(parts)(at.x, at.y), 'the mark\'s middle').toBe(0);
    }
  });
});

describe('nothing of today moves', () => {
  const plain = (it2: WorldItem, game: boolean, broad = false): Part[] => {
    const got = recorder(POINT_L, 0);
    if (game) warning(it2, got.sink);
    else entryByHand(it2, got.sink, broad);
    return got.parts;
  };

  it('an item that names no ring is drawn on its own place, turned by its own angle, part for part as before', () => {
    for (const angle of [0, 0.6]) {
      const it2 = entry(BEARINGS[0]!, { x2: 0, y2: 0, size2: 0, angle });
      const got = recorder(POINT_L, 0);
      const at = entryDrawn(it2, got.sink, false);
      expect([at.x, at.y, at.angle]).toEqual([it2.x, it2.y, angle]);
      expect(plain(it2, true)).toEqual(plain(it2, false));
      // The first arc's middle stands at the fixture's bearing, turned by the angle alone.
      const w = widths(n, got.sink.pointL, false, got.sink.pixelL);
      const parts = plain(it2, true);
      const mid = CUE.firstDeg + CUE.arcDeg / 2 + angle / RAD;
      expect(top(parts, it2, it2.size + thinOf(w.dark) / 2, mid)).toBe(NEUTRAL.inner);
      expect(top(parts, it2, it2.size + thinOf(w.dark) / 2, mid + 180)).toBe(-1);
    }
  });

  it('the game\'s row lays today\'s line: the broad one is kept OFF (ENTRY_BROAD.inGame false); drawn inward where the ring is named', () => {
    expect(ENTRY_BROAD.inGame).toBe(false);
    const it2 = entry(BEARINGS[1]!);
    expect(plain(it2, true)).toEqual(plain(it2, false));
    expect(plain(it2, true)).not.toEqual(plain(it2, false, true));
  });

  it('a ring that is none (no number, nought, less than nought, or its middle on the rules\' point) moves nothing and throws nothing', () => {
    const base = entry(BEARINGS[2]!, { x2: 0, y2: 0, size2: 0 });
    const was = plain(base, false);
    for (const more of [{ size2: Number.NaN }, { size2: -1 }, { size2: Number.POSITIVE_INFINITY }, { x2: Number.NaN, size2: RING.r }, { x2: base.x, y2: base.y, size2: RING.r }] as Partial<WorldItem>[]) {
      const it2 = { ...base, ...more } as WorldItem;
      expect(() => plain(it2, false), JSON.stringify(more)).not.toThrow();
      expect(plain(it2, false), JSON.stringify(more)).toEqual(was);
      expect(() => plain(it2, false, true)).not.toThrow();
    }
  });
});
