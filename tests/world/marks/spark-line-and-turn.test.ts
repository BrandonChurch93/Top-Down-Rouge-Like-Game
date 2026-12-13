// THE SPARK OF A CUE: HOW BROAD ITS LINE MAY BE, AND HOW FAR A STAR IS TURNED (MARKS, Dec 12, 2026; the
// keeper's rows O2686, O2699: the changed copies of src/world/marks/paint.ts, brokenMark, the form `spark`,
// l.2005 to l.2013, that stood every test reaching them). tests/world/marks/looks.test.ts and
// tests/world/marks/dark-edge-within.test.ts read the star on circles large enough for the cue's whole
// line; HERE the file's own words are asked where those do not ask them:
//   "The cue's line is no wider than the floor between two rays at their inner ends" (paint.ts, brokenMark):
//     on small circles, where that floor and not the cue's own breadth says how broad the line is;
//   "Each star is turned by its own place ... by a share of the two rays' turn after which a star is itself
//     again" (numbers.ts, PICK 21): over many places the shares are of that whole turn, not of a part of it.
// A lozenge is "`broad` of the cue's line across at its middle" (numbers.ts, SPARK; dark-edge-within.test.ts),
// so the line's breadth is read from the lozenge's. The circles and the places are the test's own; they
// reach no picture of the game. No picture is read and no look is judged (the GUARD).
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { CUE, NEUTRAL, SPARK } from '../../../src/world/marks/numbers';
import { NEUTRAL_LOOK, warning } from '../../../src/world/marks/paint';
import { item, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

// The test's own: the picture's point (as dark-edge-within.test.ts), the small circles' middle and radii
// (L), the moments asked, and the places of the stars whose turns are read: a square field of so many a
// side, so far apart (L), from a corner of its own.
const POINT = 1 / 96;
const AT = { x: 1, y: -1 } as const;
const SMALL_R = [0.5, 1, 1.5] as const;
const MOMENTS: readonly Partial<WorldItem>[] = [{ t: 0.4 }, { form: 'live', t: 1, liveAt: 3 }];
const FIELD = 15;
const FIELD_STEP_L = 0.37;
const FIELD_FROM = { x: -3.1, y: 2.3 } as const;
const FIELD_R = 2;
const QUARTERS = 4;
const TURN = Math.PI * 2;
const RAD = Math.PI / 180;

const of = (x: number, y: number, size: number, over: Partial<WorldItem> = {}): WorldItem => item('warning', { look: NEUTRAL_LOOK, form: 'tell', t: 0.4, shape: 'circle', x, y, size, mark: 'spark', ...over });
/** The graphite triangles of a spark, in the order laid: each ray the one that points out and the one that points back (looks.test.ts). */
function graphite(it0: WorldItem): Part[] {
  const rec = recorder(POINT, 0);
  warning(it0, rec.sink);
  return rec.parts.filter((p) => p.shape === 'tri' && p.colour === NEUTRAL.outer);
}
type At = readonly [number, number];
/** A triangle's point. */
const tip = (p: Part): At => [p.x + (Math.cos(p.rot) * p.sx) / 2, p.y + (Math.sin(p.rot) * p.sx) / 2];
const apart = (a: At, b: At): number => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** The rays of a spark: of each its inner end, and how broad it is across at its middle (as dark-edge-within.test.ts reads a lozenge). */
function raysOf(it0: WorldItem): { inner: At; across: number; bearing: number }[] {
  const dark = graphite(it0);
  const rays: { inner: At; across: number; bearing: number }[] = [];
  for (let i = 0; i + 1 < dark.length; i += 2) {
    const out = dark[i]!;
    const back = dark[i + 1]!;
    rays.push({ inner: tip(back), across: Math.abs(out.sy) * (apart(tip(out), tip(back)) / 2 / Math.abs(out.sx)), bearing: out.rot });
  }
  return rays;
}

describe('the spark of a cue: its line on a small circle, and the turn of a star by its place', () => {
  it('on a small circle the cue\'s line is no wider than the floor between two rays at their inner ends', () => {
    for (const r of SMALL_R) for (const m of MOMENTS) {
      const say = `a circle of ${r} L at ${JSON.stringify(m)}`;
      const rays = raysOf(of(AT.x, AT.y, r, m));
      // The test's own patch: the star stands whole on a circle so small.
      expect(rays.length, say).toBe(SPARK.rays);
      for (let i = 0; i < rays.length; i++) {
        const ray = rays[i]!;
        // The floor between two rays at their inner ends: from this ray's inner end straight to each neighbour's.
        const floor = Math.min(apart(ray.inner, rays[(i + 1) % rays.length]!.inner), apart(ray.inner, rays[(i + rays.length - 1) % rays.length]!.inner));
        expect(floor, say).toBeGreaterThan(0);
        expect(ray.across / SPARK.broad, say).toBeLessThanOrEqual(floor);
      }
    }
  });

  it('over a field of places the stars\' turns are shares of the whole of the two rays\' turn: some in every quarter of it, none outside it', () => {
    const span = (TURN * 2) / SPARK.rays;
    const inQuarter = Array.from({ length: QUARTERS }, () => 0);
    for (let i = 0; i < FIELD; i++) for (let j = 0; j < FIELD; j++) {
      const rays = raysOf(of(FIELD_FROM.x + i * FIELD_STEP_L, FIELD_FROM.y + j * FIELD_STEP_L, FIELD_R, { form: 'live', t: 1, liveAt: 3 }));
      expect(rays.length).toBe(SPARK.rays);
      // The first ray's bearing past the cue's first, as a share of the two rays' turn.
      const share = (rays[0]!.bearing - CUE.firstDeg * RAD) / span;
      expect(share).toBeGreaterThanOrEqual(-1e-9);
      expect(share).toBeLessThan(1);
      const quarter = Math.min(QUARTERS - 1, Math.max(0, Math.floor(share * QUARTERS)));
      inQuarter[quarter] = inQuarter[quarter]! + 1;
    }
    for (let q = 0; q < QUARTERS; q++) expect(inQuarter[q], `the quarter ${q + 1} of the two rays' turn`).toBeGreaterThan(0);
  });
});
