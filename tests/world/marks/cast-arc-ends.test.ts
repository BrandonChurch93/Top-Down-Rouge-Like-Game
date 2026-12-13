// WHERE THE ONE ARC OF A CAST ENDS (the keeper's row O2686, the sweep judged by groups: paint.ts, the group
// of l.712 to l.736, `wipeRuns`, and of l.664 to l.666, the arc's caps in paintPatch).
//
// patch.test.ts holds that the cast's arc "drains about the cast's middle, clockwise from 12 o'clock", read
// place by place with a hundredth of a turn left unasked about each end. NOT HELD before this file: WHERE
// the line ends. The slow pass (ride B part 2, Dec 12, 2026, on 68ec0f5d) left the changed copies of the
// halving that finds the end standing (paint.ts l.717 to l.719): with no halving a line ends up to half a
// degree short of the hand.
//
// THE LAW ASKED (paint.ts, PICK 38: "the line wiped as by a clock's hand about" the cast's middle, the mean
// of the discs' middles; wipeRuns: "the places whose bearing about that middle, from 12 o'clock clockwise
// on the screen (y down), is less than `upTo`"; paintPatch: "The surround runs round the line's two ends"):
//   - a pale line of a patch's arc ENDS ON THE HAND or on the middle's 12 o'clock: a hair inside each end
//     the place is one the hand has not come to, a hair outside it is one the hand has passed;
//   - the pale line stands at every place asked that the hand has not come to and at none it has passed;
//   - a patch the hand has not reached wears its arc whole, as one closed line; one the hand has passed
//     wears none;
//   - the dark surround runs past each end of a pale line by its own breadth, and round a whole line by
//     nothing.
// The cast is two discs that DO NOT MEET, so each patch is laid whole (shareOf: "Their painted outlines do
// not meet: nothing of this patch is the other's") and its pieces are read as the painter laid them: no
// picture is read. The places are the test's own.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { paintNumbers, widths } from '../../../src/world/marks/index';
import { hazard } from '../../../src/world/marks/paint';
import { PATCH } from '../../../src/world/marks/numbers';
import { item, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The test's own: the length of a point in L, the discs, the two ticks, a hair of a way on a circle, the ways asked. */
const POINT_L = 1 / 80;
const R = 0.7;
const LIVE_AT = 100;
const END_AT = 280;
const HAIR = 1e-6;
const WAYS = 3600;
const TURN = Math.PI * 2;
const HALF = Math.PI / 2;
type Disc = { x: number; y: number; r: number };
const CAST: readonly Disc[] = [{ x: 3.1, y: -1.7, r: R }, { x: 5.7, y: -0.4, r: R }];
const MIDDLE = { x: (CAST[0]!.x + CAST[1]!.x) / 2, y: (CAST[0]!.y + CAST[1]!.y) / 2 };

const n = paintNumbers();
const w = widths(n, POINT_L, true, 0);
/** The arc's middle radius (patch.test.ts): its pale line's outer side so far inside the painted outline. */
const ARC = R + n.outsetL - Math.max(PATCH.arcInsetL, w.dark + w.pale + w.surround) - w.pale / 2;
const CAP = w.surround / ARC;

/** A place's bearing about the cast's middle: 0 at 12 o'clock, growing clockwise on the screen (y down). */
function bearing(k: number, a: number): number {
  const b = Math.atan2(CAST[k]!.x + Math.cos(a) * ARC - MIDDLE.x, -(CAST[k]!.y + Math.sin(a) * ARC - MIDDLE.y));
  return b < 0 ? b + TURN : b;
}

/** What the painter lays of the patch `k` of the cast at the share `spent` of its live time. */
function paint(k: number, spent: number): Part[] {
  const got = recorder(POINT_L, LIVE_AT + (END_AT - LIVE_AT) * spent);
  const it = { ...item('hazard', { look: 'circle.Graze', form: 'live', id: k + 1, x: CAST[k]!.x, y: CAST[k]!.y, size: R, t: 1, liveAt: LIVE_AT, endAt: END_AT, mark: PATCH.word }), cast: CAST } as WorldItem;
  hazard(it, got.sink);
  return got.parts;
}

/**
 * The lines of a patch's arc of one colour and one breadth: the boxes whose middle lies on the arc's circle,
 * each from its way less half its span to its way and half its span, joined where one begins where the last
 * ended; each line as its two ways, growing clockwise from -HALF on. A line that closes on itself is one line
 * of a whole turn.
 */
function lines(parts: readonly Part[], k: number, colour: number, broad: number): [number, number][] {
  const d = CAST[k]!;
  const spans = parts
    .filter((p) => p.shape === 'box' && p.colour === colour && p.alpha === 1 && Math.abs(p.sy - broad) < 1e-9 && Math.abs(Math.hypot(p.x - d.x, p.y - d.y) - ARC) < 1e-9)
    .map((p) => {
      let a = Math.atan2(p.y - d.y, p.x - d.x);
      if (a < -HALF) a += TURN;
      const half = Math.asin(p.sx / (2 * (ARC + broad / 2)));
      return [a - half, a + half] as [number, number];
    })
    .sort((p, q) => p[0] - q[0]);
  const out: [number, number][] = [];
  for (const s of spans) {
    const last = out[out.length - 1];
    if (last && Math.abs(last[1] - s[0]) < 1e-9) last[1] = s[1];
    else out.push([s[0], s[1]]);
  }
  // A line through the way the count begins at is one line: its end past the turn.
  const first = out[0];
  const last = out[out.length - 1];
  if (out.length > 1 && first && last && Math.abs(last[1] - TURN - first[0]) < 1e-9) { out.pop(); out.shift(); out.push([last[0], first[1] + TURN]); }
  return out;
}

const pale = (k: number, spent: number): [number, number][] => lines(paint(k, spent), k, n.palette.bright, w.pale);
const dark = (k: number, spent: number): [number, number][] => lines(paint(k, spent), k, n.edge, w.pale + w.surround * 2);

/** The shares of the live time asked: none spent, then the hand through the first patch of the list, between the two, through the second, past both. */
const SHARES = [0, 0.05, 0.1, 0.16, 0.2, 0.24, 0.5, 0.62, 0.66, 0.7, 0.8, 0.95] as const;

describe('where the one arc of a cast ends (paint.ts, wipeRuns; PICK 38)', () => {
  it('the test\'s own ground: the two discs do not meet, the hand goes through each, and each wears a broken line at some share and a whole one at another', () => {
    expect(Math.hypot(CAST[1]!.x - CAST[0]!.x, CAST[1]!.y - CAST[0]!.y)).toBeGreaterThan(2 * (R + n.outsetL));
    for (const k of [0, 1]) {
      const kinds = new Set(SHARES.map((spent) => { const got = pale(k, spent); return got.length === 0 ? 'none' : got[0]![1] - got[0]![0] > TURN - 1e-6 ? 'whole' : 'broken'; }));
      expect([...kinds].sort(), `patch ${k}`).toEqual(['broken', 'none', 'whole']);
    }
  });

  it.each(SHARES)('at the share %f of the live time each pale line ends on the hand: a hair inside its end the hand has not come, a hair outside it has', (spent) => {
    const upTo = TURN * (1 - spent);
    for (const k of [0, 1]) {
      for (const [from, to] of pale(k, spent)) {
        if (to - from > TURN - 1e-6) continue;
        expect(bearing(k, from + HAIR) < upTo, `patch ${k}, from ${from}: inside`).toBe(true);
        expect(bearing(k, to - HAIR) < upTo, `patch ${k}, to ${to}: inside`).toBe(true);
        expect(bearing(k, from - HAIR) < upTo, `patch ${k}, from ${from}: outside`).toBe(false);
        expect(bearing(k, to + HAIR) < upTo, `patch ${k}, to ${to}: outside`).toBe(false);
      }
    }
  });

  it.each(SHARES)('at the share %f the pale line stands at every way asked the hand has not come to and at none it has passed', (spent) => {
    const upTo = TURN * (1 - spent);
    for (const k of [0, 1]) {
      const got = pale(k, spent);
      const on = (a: number): boolean => got.some(([from, to]) => (a > from && a < to) || (a + TURN > from && a + TURN < to));
      const ends = got.flatMap(([from, to]) => [from, to, from - TURN, to - TURN]);
      let asked = 0;
      for (let i = 0; i < WAYS; i++) {
        const a = -HALF + ((i + 0.37) / WAYS) * TURN;
        if (ends.some((e) => Math.abs(e - a) < HAIR)) continue;
        expect(on(a), `patch ${k}, way ${a}`).toBe(bearing(k, a) < upTo);
        asked++;
      }
      expect(asked).toBeGreaterThan(WAYS - 8);
    }
  });

  it.each(SHARES)('at the share %f the dark surround runs past each end of a pale line by its own breadth, and round a whole line by nothing', (spent) => {
    for (const k of [0, 1]) {
      const lines = pale(k, spent);
      const around = dark(k, spent);
      expect(around, `patch ${k}`).toHaveLength(lines.length);
      for (let i = 0; i < lines.length; i++) {
        const whole = lines[i]![1] - lines[i]![0] > TURN - 1e-6;
        if (whole) expect(lines[i]![1] - lines[i]![0], `patch ${k}, line ${i}: a whole line is one turn`).toBeCloseTo(TURN, 9);
        expect(lines[i]![0] - around[i]![0], `patch ${k}, line ${i}: its begin`).toBeCloseTo(whole ? 0 : CAP, 9);
        expect(around[i]![1] - lines[i]![1], `patch ${k}, line ${i}: its end`).toBeCloseTo(whole ? 0 : CAP, 9);
      }
    }
  });

  // A run of the line whose begin is no number is laid as boxes whose numbers are no numbers: unseen by a
  // reading of places, and handed to the sink all the same.
  it.each(SHARES)('at the share %f every number of every part handed to the sink is a number', (spent) => {
    for (const k of [0, 1]) {
      const parts = paint(k, spent);
      expect(parts.length, `patch ${k}`).toBeGreaterThan(0);
      for (const p of parts) for (const v of [p.x, p.y, p.sx, p.sy, p.rot, p.alpha, p.p0, p.p1]) expect(Number.isFinite(v), `patch ${k}, a ${p.shape}`).toBe(true);
    }
  });
});
