// THE WORST RIM OF THE GAME, WITH AND WITHOUT THE FADE, IN PARTS (the lead's order of Dec 7, 2026, 4:25 AM MT:
// "The trigger is a measure and not a guess: on the worst rim of the game (name it: the largest mark with the
// cap of bodies standing on it) count the parts and the indices with and without the fade and send the row;
// I rule on that row"; his rule of Dec 5, 2026, 2:20 AM MT: "a figure of a builders own probe is STATED until
// a test holds it"). A part is one shape handed to the sink (WorldSink.add). The indices are a drawn page's
// word and are not counted here.
//
// PICK (the largest mark, named): the tell of the Quake Stomp, kit card B3 (src/data/kit-cards.json, B3,
// Tell: "drawn as its full path: the band from 1 L out to the ring wall ... with one gap 70 degrees wide";
// Strike: "to_L" 6). Of the kit cards' marks it has the longest outline: its outer arc alone is longer than
// the outline of the next (the Skylord's lane of 12 L, S1). The lords' own cards were searched by their
// words for a length in L and name none longer; no test holds that search.
// PICK (the cap of bodies, named): each window's cap and each window's cap in an event (settings, cap_phone,
// cap_ipad, cap_computer, cap_event_phone, cap_event_ipad, cap_event_computer), the largest last.
// PICK (standing on it, two ways, both counted): ALONG THE OUTLINE, the bodies evenly along the outer arc,
// each across both lines (the dearest a body can stand: with more bodies than the arc holds side by side the
// boxes close the line and the parts FALL); and OVER THE BAND, the same bodies in rows across the whole band,
// as a crowd stands on a mark. A body's box is this test's own (as edge-fade-cost.test.ts has it).
//
// THE NEAREST-BOX LAW (the lead's order of Dec 7, 2026, 11:01 AM MT; edge-ends.ts): a body beside a line
// dims it now, where before only a body ON it cut it; so the tables below were recorded anew that day:
// along the outline under a cap 26-28 parts became 40-46, over the band 40-44 became 182-200 under the
// caps of 220 and more (150 over: 156 became 160), the dearest crowd along the outline 186 (38 bodies)
// became 182 (37), and the crowd ruled on 152 became 166. The lead's ruling of 12:26 PM MT: "That rise is
// named in the status as the price of the cure."
//
// LAW 3 ON A RING (Dec 7, 2026; edge-fade.ts, "ON THE RING'S OWN CORNERS"; the lead's word of 4:09 PM MT:
// "sectors on the rings own corners and the straight runs on its own sides"): a fade on a ring is a run a
// step of the ring's corners, and a run that does not end in nothing is two parts (the flat box under its
// fading one); so the tables below were recorded anew: along the outline under a cap 40-46 parts became
// 114-130 (MORE than the square cut's 58-62 now), over the band 160-200 became 352-368, the dearest crowd
// along the outline 182 (37 bodies) became 341 (40), and the crowd ruled on 166 became 314. The square
// counts are as they were but the dearest crowd's, which is another crowd. THE PRICE OF THAT CURE, said
// in the report (MARKS 120) and asked of the lead there.
//
// HELD: the counts of the day, part for part (the report: the square cut as counted for MARKS 108; the fade
// since the cure of Dec 7, 2026, 5:20 AM MT, the fading box of src/world/marks/edge-fade.ts, MARKS 111:
// before it the fade was the steps of box-fade.ts, 300 to 356 parts along the outline under a cap, 1,063 to
// 2,268 over the band, and 3,926 at the dearest crowd of 24 along the outline). A change is a red to look
// at and to count again, not a law of the game.
import { describe, expect, it, vi } from 'vitest';
import type { LaidBox, WorldItem, WorldSink } from '../../../src/contracts/world';
import { kitCardNumber, settingNumber } from '../../../src/data/index';
import { cardOf, paintNumbers } from '../../../src/world/marks/index';
import { ACCENT_TICKS, EDGE_FADE } from '../../../src/world/marks/numbers';
import { edgesLess } from '../../../src/world/marks/paint';
import { item, kindOf, recorder, type Part } from './raster';
import { leastTimes } from './least-time';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

// The test's own: the length of a point in L; the tick the mark went live and a moment well after it; half
// the breadth and the height of a body's box (L); how many rows of bodies stand across the band.
const POINT_L = 1 / 80;
const LIVE_AT = 500;
const LATER = LIVE_AT + ACCENT_TICKS + 7;
const BODY = { halfWide: 0.25, halfHigh: 0.35 } as const;
const ROWS = 6;
const RAD = Math.PI / 180;

const N = paintNumbers();
const AT = { x: 10.3, y: 8.1 } as const;
const INNER = kitCardNumber('B3', 'Tell', 'inside_L');
const OUTER = kitCardNumber('B3', 'Strike', 'to_L');
const HALF = ((360 - kitCardNumber('B3', 'Tell', 'wide_deg')) / 2) * RAD;
const QUAKE = item('hazard', { look: 'sector.Hit', ...AT, size: OUTER, size2: INNER, angle: 0.4, arc: HALF, form: 'live', t: 1, liveAt: LIVE_AT });
const CAPS = ['cap_phone', 'cap_ipad', 'cap_event_phone', 'cap_computer', 'cap_event_ipad', 'cap_event_computer'] as const;

function lay(boxes: readonly LaidBox[], steps: number): Part[] {
  const got = recorder(POINT_L, LATER);
  (got.sink as { flashing?: string }).flashing = 'on';
  edgesLess({ ...QUAKE, line: true, edges: true } as WorldItem, got.sink as WorldSink, boxes, steps);
  return got.parts;
}
const about = (x: number, y: number): LaidBox => ({ x0: x - BODY.halfWide, y0: y - BODY.halfHigh, x1: x + BODY.halfWide, y1: y + BODY.halfHigh });
/** `n` bodies evenly along the arc of the radius `r`, inside the mark's own angle. */
function along(n: number, r: number): LaidBox[] {
  const card = cardOf(QUAKE);
  return Array.from({ length: n }, (_, i) => {
    const a = QUAKE.angle - HALF + ((i + 0.5) / n) * 2 * HALF;
    return about(card.x + Math.cos(a) * r, card.y + Math.sin(a) * r);
  });
}
/** `n` bodies over the band: `ROWS` arcs from the inner outline to the outer, each with its share by its length. */
function over(n: number): LaidBox[] {
  const radii = Array.from({ length: ROWS }, (_, k) => INNER - N.outsetL + ((OUTER + N.outsetL - (INNER - N.outsetL)) * k) / (ROWS - 1));
  const whole = radii.reduce((s, r) => s + r, 0);
  const out: LaidBox[] = [];
  let left = n;
  radii.forEach((r, k) => {
    const share = k === ROWS - 1 ? left : Math.min(left, Math.round((n * r) / whole));
    left -= share;
    out.push(...along(share, r));
  });
  return out;
}
const count = (boxes: readonly LaidBox[]): { square: number; faded: number } => ({ square: lay(boxes, 0).length, faded: lay(boxes, EDGE_FADE.steps).length });

// The counts of the day (the head), the caps in the order of CAPS.
const WHOLE = 16;
const ALONG: Record<string, { square: number; faded: number }> = {
  cap_phone: { square: 62, faded: 130 },
  cap_ipad: { square: 58, faded: 126 },
  cap_event_phone: { square: 58, faded: 126 },
  cap_computer: { square: 58, faded: 122 },
  cap_event_ipad: { square: 58, faded: 122 },
  cap_event_computer: { square: 62, faded: 114 },
};
const OVER: Record<string, { square: number; faded: number }> = {
  // 364: 360 until Dec 11, 2026 (edge-ends.ts seeks the place where another box becomes the nearest beside a
  // covered place too, and a third such place between two asked ones: four bends more are found here).
  cap_phone: { square: 1020, faded: 364 },
  cap_ipad: { square: 104, faded: 360 },
  cap_event_phone: { square: 104, faded: 360 },
  cap_computer: { square: 128, faded: 352 },
  cap_event_ipad: { square: 128, faded: 352 },
  cap_event_computer: { square: 108, faded: 368 },
};
// The dearest count of bodies along the outer outline by its faded parts, of every count from one to the
// largest cap; and the crowd that was the dearest by the steps of before, which the lead's ruling of
// Dec 7, 2026, 5:20 AM MT was made on ("24 along the rim").
// 342: 341 until Dec 11, 2026 (the same cure of edge-ends.ts: one bend more is found).
const DEAREST = { n: 40, square: 1130, faded: 342 } as const;
const RULED_ON = { n: 24, square: 1030, faded: 314 } as const;
// THE WORK OF THE LAYING, IN TIME (MEASURED on a page of the day, Dec 7, 2026, software card: with the
// largest cap of a window over the band the faded laying took 57 ms a picture where the square one took 9:
// the reading of the boxes grew with the square of the crowd). No law of the game: a guard of the test's
// own. How many rounds the two layings are timed, in turn, the least time of each counting (./least-time,
// MARKS 157: until then each was timed so many times on end and the middle counted, and the clause of 24
// bodies was red three times in a list run side by side, green alone each time), and how many times the
// square laying's time the faded one may take, the crowd being the largest cap over the band.
const TIMED = 9;
const TIMES_SQUARE = 2;
// THE LAYING WITH BODIES ALONG THE OUTLINE (the lead's ruling of Dec 7, 2026, 12:26 PM MT: "the time of the
// laying is cured BEFORE the hand-in, red first, with a ceiling in milliseconds against the square laying").
// Since the nearest-box law every body beside a line is asked at every place of it: MEASURED on a page of
// the day, the view's own drawing with 24 along the rim went from 3.87 to 6.46 ms, and the laying alone
// here from under 1 ms to 6. How many milliseconds more than the square laying of the same crowd the faded
// one may take, the crowd being the one ruled on and the dearest. A guard of the test's own machine: red at
// 3.4 and 5.6 over (the red rev, ceiling 1), and after the cure of the time 0.4 to 1.6 over from run to run
// (the first runs of a code are its slowest, and nine are timed), so the ceiling stands at 2. Those figures
// are of the middle time; by the least time of MARKS 157 the faded laying stands nearer the square one, and
// the ceiling is left where it was.
const OVER_SQUARE_MS = 2;

describe('the worst rim of the game with and without the fade, in parts (the Quake Stomp\'s tell under each cap of bodies)', () => {
  it('the mark is the kit card\'s: a band from its inner radius to the ring wall with its gap, and its outline is whole with nobody on it', () => {
    expect(INNER).toBeGreaterThan(0);
    expect(OUTER).toBeGreaterThan(INNER);
    const whole = lay([], EDGE_FADE.steps);
    expect(lay([], 0)).toEqual(whole);
    expect(whole.filter((p) => p.alpha < 1).length).toBe(0);
    expect(whole.length).toBe(WHOLE);
  });

  for (const cap of CAPS) {
    it(`${cap}: the bodies along the outer outline, and over the band: the parts, square and faded`, () => {
      const n = settingNumber(cap);
      const a = count(along(n, OUTER + N.outsetL));
      const o = count(over(n));
      expect(a).toEqual(ALONG[cap]);
      expect(o).toEqual(OVER[cap]);
    });
  }

  it('the dearest crowd along the outer outline, of every count to the largest cap: no cap is dearer than it', () => {
    const most = Math.max(...CAPS.map((c) => settingNumber(c)));
    let dear = { n: 0, square: 0, faded: 0 };
    for (let n = 1; n <= most; n++) {
      const c = count(along(n, OUTER + N.outsetL));
      if (c.faded > dear.faded) dear = { n, ...c };
    }
    expect(dear).toEqual(DEAREST);
    for (const cap of CAPS) expect(ALONG[cap]!.faded).toBeLessThanOrEqual(DEAREST.faded);
    expect(count(along(RULED_ON.n, OUTER + N.outsetL))).toEqual({ square: RULED_ON.square, faded: RULED_ON.faded });
    // The fade is the scene's fading box, no steps: a part of that crowd that is neither whole nor a fading
    // box is the flat box UNDER one (a line that rises from a strength above nothing, where a second body
    // stands beside it: the nearest-box law of Dec 7, 2026, 11:01 AM MT; edge-fade.ts) or a flat run between
    // two bodies, so there are no more of them than fading boxes. Before that law there was none.
    const parts = lay(along(RULED_ON.n, OUTER + N.outsetL), EDGE_FADE.steps);
    const fades = parts.filter((p) => kindOf(p.shape) === 'fading').length;
    expect(fades).toBeGreaterThan(0);
    expect(parts.filter((p) => kindOf(p.shape) !== 'fading' && p.alpha < 1).length).toBeLessThanOrEqual(fades);
  });

  for (const crowd of [RULED_ON, DEAREST]) {
    it(`${crowd.n} bodies along the outer outline: the faded laying takes no more than OVER_SQUARE_MS over the square one`, () => {
      const boxes = along(crowd.n, OUTER + N.outsetL);
      lay(boxes, 0);
      lay(boxes, EDGE_FADE.steps);
      const [square, faded] = leastTimes([() => lay(boxes, 0), () => lay(boxes, EDGE_FADE.steps)], TIMED) as [number, number];
      expect(faded, `faded ${faded.toFixed(2)} ms, square ${square.toFixed(2)} ms`).toBeLessThanOrEqual(square + OVER_SQUARE_MS);
    });
  }

  it('the largest cap over the band: the faded laying takes no more than TIMES_SQUARE the time of the square one', () => {
    const boxes = over(Math.max(...CAPS.map((c) => settingNumber(c))));
    // Once each before the count, so that neither pays for the first run of its code.
    lay(boxes, 0);
    lay(boxes, EDGE_FADE.steps);
    const [square, faded] = leastTimes([() => lay(boxes, 0), () => lay(boxes, EDGE_FADE.steps)], TIMED) as [number, number];
    expect(faded, `faded ${faded.toFixed(2)} ms, square ${square.toFixed(2)} ms`).toBeLessThanOrEqual(square * TIMES_SQUARE);
  });
});
