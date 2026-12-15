// THE CLOCK OF A FLIER'S DIVE: WHAT paint.ts, diveOf, HANDS THE LANDING RING (the keeper's row O2699).
//
// THE HOLE: in the sweep of paint.ts (ride B, Dec 12, 2026) 21 changed copies of diveOf (l.406 to l.424) STOOD
// the quick tests and were not ridden against the one slow file that walks those lines (454 s a run). Read one
// by one (dive.ts, divePair: a turn that is not inside 0 and 1 is home), fourteen lay the same picture; SEVEN
// do not, and no test said so. Each of the seven is a line of the painter's own head (paint.ts l.396 to l.405):
//   - "With no clock, or no descent in the data: the item's own share": a live tick named with no clock, or a
//     live tick that is no number, is no clock (n 310); a descent of 0 is none, also at and past the live tick
//     (n 312); a descent of ONE tick is one (n 314);
//   - "the pair is home the card's harmless descent before that tick and stands home through it": past the
//     live tick and still told, whatever its share (n 328); and AT the tick the dive starts, with Reduce Motion
//     (n 331: one tick late, the sum comes out a hair under 1 for a tell of 6 ticks, and the pair jumps back to
//     the last of the data's steps);
//   - a ring too small for the pair wears what it wears without the word in its two other listings too, and
//     throws nothing (n 293);
//   - the room of the pale line's own listing is the room of the mark's painting: with `Highlight enemy attacks`
//     on the dark is broader, and the line ends short of the closed ends by THAT dark (n 291).
// The descent is the data's (numbers.ts, diveDescentTicks); for the two lines that speak of another descent
// the test stands in the place of that one reader (the real one, called through, wherever the test names none).
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { LaidBox, WorldItem, WorldSink } from '../../../src/contracts/world';
import { DIVE, REDUCE_MOTION_BIT, diveDescentTicks, paintNumbers } from '../../../src/world/marks/numbers';
import { edgesLess, hazard, widths } from '../../../src/world/marks/paint';
import { item, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

// The descent the test names; none named: the data's own.
const DESCENT = vi.hoisted(() => ({ ticks: undefined as number | undefined }));
vi.mock('../../../src/world/marks/numbers', async (original) => {
  const real = await original<typeof import('../../../src/world/marks/numbers')>();
  return { ...real, diveDescentTicks: () => DESCENT.ticks ?? real.diveDescentTicks() };
});
afterEach(() => { DESCENT.ticks = undefined; });

/** The test's own: the length of a point in L, a ring's place and size, a full turn, 6 o'clock (y down). */
const POINT_L = 1 / 96;
const AT = { x: 1.7, y: -0.9 };
const R = 0.9;
const TURN = Math.PI * 2;
const SIX = Math.PI / 2;

const n = paintNumbers();
const w = widths(n, POINT_L);
const BRIGHT = n.palette.bright;

function ring(r: number, t: number, word: string | undefined, more: Partial<WorldItem> = {}): WorldItem {
  return item('hazard', { look: 'circle.Hit', form: 'tell', t, x: AT.x, y: AT.y, size: r, ...(word === undefined ? {} : { mark: word }), ...more } as Partial<WorldItem>);
}

/** A recorder's sink at a clock, or with none; with the player's switch where it is asked. */
function sinkAt(now: number | undefined, highlight?: boolean): { sink: WorldSink; parts: Part[] } {
  const rec = recorder(POINT_L, 0);
  const sink = rec.sink as { -readonly [K in keyof WorldSink]: WorldSink[K] };
  if (now === undefined) delete sink.now;
  else sink.now = now;
  if (highlight !== undefined) sink.highlightAttacks = highlight;
  return rec;
}

/** What the game's painter lays of an item. */
function laid(it: WorldItem, now: number | undefined, highlight?: boolean): Part[] {
  const rec = sinkAt(now, highlight);
  hazard(it, rec.sink);
  return rec.parts;
}

const key = (p: Part): string => [p.shape, p.x, p.y, p.sx, p.sy, p.rot, p.colour, p.alpha, p.p0, p.p1].map((v) => (typeof v === 'number' ? v.toFixed(9) : v)).join(' ');
const keys = (parts: readonly Part[]): string[] => parts.map(key);
const near = (a: number): number => { const v = ((a + Math.PI) % TURN + TURN) % TURN - Math.PI; return v === -Math.PI ? Math.PI : v; };

/** Where the middle of the pair stands: between its two pale arrowheads, about the ring's middle. */
function middle(parts: readonly Part[]): number {
  const heads = parts.filter((p) => p.shape === 'tri' && p.colour === BRIGHT && p.alpha === 1);
  expect(heads.length, 'two pale triangles').toBe(2);
  const a = heads.map((p) => Math.atan2(p.y - AT.y, p.x - AT.x));
  return near(a[0]! + near(a[1]! - a[0]!) / 2);
}

/** How far the pair stands from where a share of the turn puts it (0 and 1: home, 6 o'clock). */
const off = (parts: readonly Part[], turn: number): number => near(middle(parts) - SIX - TURN * turn);

describe('O2699: the clock of a Flier\'s Dive, as paint.ts hands it to the Landing ring', () => {
  it('the test\'s own ground: the data names a descent, and with no clock the pair stands at the item\'s share', () => {
    expect(diveDescentTicks()).toBeGreaterThan(1);
    for (const t of [0.25, 0.4, 0.75]) expect(off(laid(ring(R, t, DIVE.word), undefined), t)).toBeCloseTo(0, 9);
    expect(off(laid(ring(R, 0, DIVE.word), undefined), 0)).toBeCloseTo(0, 9);
    expect(Math.abs(near(TURN * 0.4))).toBeGreaterThan(1);
  });

  it('a live tick named and no clock, or a live tick that is no number: the item\'s own share', () => {
    for (const t of [0.25, 0.4, 0.75]) {
      expect(off(laid(ring(R, t, DIVE.word, { liveAt: 500 }), undefined), t), `no clock, share ${t}`).toBeCloseTo(0, 9);
      expect(off(laid(ring(R, t, DIVE.word, { liveAt: Infinity }), 200), t), `no live tick, share ${t}`).toBeCloseTo(0, 9);
    }
  });

  it('no descent in the data: the item\'s own share, before, at and past the live tick', () => {
    DESCENT.ticks = 0;
    for (const now of [40, 100, 130]) for (const t of [0.25, 0.4, 0.75]) {
      expect(off(laid(ring(R, t, DIVE.word, { liveAt: 100 }), now), t), `tick ${now}, share ${t}`).toBeCloseTo(0, 9);
    }
  });

  it('a descent of one tick is a descent: the turn runs over the tell alone and is home one tick before the live one', () => {
    DESCENT.ticks = 1;
    const from = 300;
    const tell = 20;
    for (let k = 1; k < tell; k++) {
      const parts = laid(ring(R, k / (tell + 1), DIVE.word, { liveAt: from + tell + 1 }), from + k);
      expect(off(parts, k / tell), `step ${k} of ${tell}`).toBeCloseTo(0, 7);
    }
    expect(off(laid(ring(R, tell / (tell + 1), DIVE.word, { liveAt: from + tell + 1 }), from + tell), 0)).toBeCloseTo(0, 9);
  });

  it('in the descent and past the live tick, still told and whatever its share: home', () => {
    const down = diveDescentTicks();
    for (const left of [down, down / 2, 0, -down, -3 * down]) for (const t of [0.2, 0.5, 0.9]) {
      expect(off(laid(ring(R, t, DIVE.word, { liveAt: 100 }), 100 - left), 0), `${left} ticks left, share ${t}`).toBeCloseTo(0, 9);
    }
  });

  it('at the tick the dive starts the pair is home, with Reduce Motion too, for every tell of 1 to 240 ticks', () => {
    const down = diveDescentTicks();
    const from = 900;
    for (let tell = 1; tell <= 240; tell++) for (const flags of [0, REDUCE_MOTION_BIT]) {
      const it0 = ring(R, tell / (tell + down), DIVE.word, { liveAt: from + tell + down, flags });
      expect(off(laid(it0, from + tell), 0), `a tell of ${tell} ticks, flags ${flags}`).toBeCloseTo(0, 9);
    }
  });

  it('a ring too small for the pair: its line\'s listing and its edges\' listing as without the word, and no throw', () => {
    const small = 0.1;
    const box: LaidBox = { x0: AT.x - 0.05, y0: AT.y - small - 0.2, x1: AT.x + 0.05, y1: AT.y - small + 0.05 };
    for (const t of [0, 0.4]) {
      const plain = laid(ring(small, t, undefined, { line: true }), 0);
      expect(plain.length).toBeGreaterThan(0);
      expect(keys(laid(ring(small, t, DIVE.word, { line: true }), 0))).toEqual(keys(plain));
      for (const steps of [3, 0]) {
        const a = sinkAt(0);
        const b = sinkAt(0);
        edgesLess(ring(small, t, DIVE.word, { line: true, edges: true }), a.sink, [box], steps);
        edgesLess(ring(small, t, undefined, { line: true, edges: true }), b.sink, [box], steps);
        expect(b.parts.length).toBeGreaterThan(0);
        expect(keys(a.parts)).toEqual(keys(b.parts));
      }
    }
    // And the ring that holds the pair is not as without the word.
    expect(keys(laid(ring(R, 0.4, DIVE.word, { line: true }), 0))).not.toEqual(keys(laid(ring(R, 0.4, undefined, { line: true }), 0)));
  });

  it('with Highlight enemy attacks on, the pale line\'s own listing ends short of the closed ends by the broader dark', () => {
    const high = paintNumbers(true);
    const wide = widths(high, POINT_L);
    expect(wide.dark).toBeGreaterThan(w.dark + 1e-6);
    for (const [on, lines] of [[true, wide], [false, w]] as const) {
      const outline = R + (on ? high : n).outsetL;
      const rim = laid(ring(R, 0.4, DIVE.word, { line: true }), 0, on).filter((p) => p.shape === 'sector');
      expect(rim.length, 'one piece of rim').toBe(1);
      expect(rim[0]!.colour).toBe((on ? high : n).palette.bright);
      // Half of what the line covers, about the point across from the break: the half turn less half the
      // break and less one closed end (dive.ts, rimStroke).
      expect(rim[0]!.p0, `switch ${on}`).toBeCloseTo(Math.PI - DIVE.breakL / 2 / outline - lines.dark / outline, 9);
    }
  });
});
