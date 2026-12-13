// THE STITCHES OF THE FUSE MARKS' CORDS: ACROSS THE PALE, AT THEIR SLANT, AND NONE PAST A CAP'S MIDDLE (MARKS,
// Dec 12, 2026; the keeper's rows O2686, O2699: the changed copies of src/world/marks/paint.ts, fuseMarks
// l.528 to l.552, that stood every test reaching them). tests/world/marks/fuse.test.ts reads the stitches
// along the middle of a cord (their steps, and that they stay as the mark burns); HERE the file's other
// words of them are asked of the stitches themselves:
//   numbers.ts, FUSE: "a dark slant across the cord's pale ..., at so many degrees to the cord's line";
//   paint.ts, fuseMarks: "How far a stitch reaches along the cord from its own middle: a whole mark's last
//     one ends before the cap", asked over a run of rings so that the last stitch comes to lie everywhere
//     in its step; and by the same reach none begins before the near cap's middle.
// Every law is of the parts' own places; no picture is read and no look is judged (the GUARD). No word
// names the hand of the slant, nor where the first stitch lies: neither is asked. The geometry is the
// painter's by its own words, as fuse.test.ts takes it; the rings and the room beside a cap are the test's.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { kitCardNumber, kitNumber, settingNumber } from '../../../src/data/index';
import { FUSE, paintNumbers } from '../../../src/world/marks/numbers';
import { hazard, widths } from '../../../src/world/marks/paint';
import { item, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

// The test's own: the item's place, the tick it goes live on, the point of fuse.test.ts, how many rings are
// asked and how much larger each is than the last (L), and the room a corner is given beside a cap's middle
// (L: a corner lies off the line's middle, so its angle says its place along the line a little long).
const AT = { x: -2.3, y: 1.9 };
const LIVE_AT = 400;
const POINT_L = 1 / 80;
const RINGS = 40;
const RING_STEP_L = 0.002;
const ROOM_L = 0.002;
const TURN = Math.PI * 2;
const TOP = -Math.PI / 2;
const RAD = Math.PI / 180;

// The card's, by the names the role reads them by (as tests/world/marks/fuse.test.ts).
const COUNT = kitNumber(FUSE.card, 'Tell', 'count');
const R = kitCardNumber(FUSE.card, 'Tell', 'radius_L');
const EACH = Math.max(1, Math.round(kitCardNumber(FUSE.card, 'Tell', 'time_s') * settingNumber('sim_step_hz')));
const n = paintNumbers();
const w = widths(n, POINT_L, true, 0);
const cord = w.pale * FUSE.cordOfPale;
const all = cord + w.surround * 2;
const bead = Math.max(FUSE.beadMinL, cord * FUSE.beadOfCord) / 2;
const span = TURN / COUNT - FUSE.gapDeg * RAD;

/** Where the marks lie on a ring of the radius `r`, by the painter's own words (numbers.ts, FUSE; as fuse.test.ts). */
function geo(r: number) {
  const mid = r + n.outsetL - Math.max(FUSE.insetL, w.dark + w.pale + w.surround + bead);
  const capA = all / 2 / mid;
  return { r, mid, capA, run: span - capA * 2 };
}
type Geo = ReturnType<typeof geo>;
/** The middle of the near cap of the mark `k`. */
const nearOf = (g: Geo, k: number): number => TOP + (TURN * k) / COUNT + (TURN / COUNT - span) / 2 + g.capA;
/** An angle brought into the half turn either side of nought. */
const turned = (a: number): number => a - TURN * Math.round(a / TURN);

const barrel = (r: number): WorldItem => item('hazard', { look: 'circle.Heavy', form: 'tell', ...AT, size: r, t: 0.5, liveAt: LIVE_AT, mark: FUSE.word });
/** The stitches of the marks while all of them stand: the boxes the marked item lays that the same item with no word does not. */
function stitches(g: Geo): Part[] {
  const fused = recorder(POINT_L, LIVE_AT - COUNT * EACH);
  hazard(barrel(g.r), fused.sink);
  const plain = recorder(POINT_L, LIVE_AT - COUNT * EACH);
  hazard({ ...barrel(g.r), mark: undefined }, plain.sink);
  const seen = new Set(plain.parts.map((p) => JSON.stringify(p)));
  return fused.parts.filter((p) => p.shape === 'box' && !seen.has(JSON.stringify(p)));
}
/** The angle of a place about the ring's middle, and how far it lies from it. */
const angleOf = (x: number, y: number): number => Math.atan2(y - AT.y, x - AT.x);
const radiusOf = (x: number, y: number): number => Math.hypot(x - AT.x, y - AT.y);
/** The mark a stitch lies on: the share of the turn from 12 o'clock its middle lies in. */
const markOf = (p: Part): number => Math.floor((((angleOf(p.x, p.y) - TOP) % TURN) + TURN) % TURN / (TURN / COUNT));
/** The two ends of a stitch's long line, and its four corners. */
const endsOf = (p: Part): { x: number; y: number }[] => [-1, 1].map((u) => ({ x: p.x + (Math.cos(p.rot) * p.sx * u) / 2, y: p.y + (Math.sin(p.rot) * p.sx * u) / 2 }));
const cornersOf = (p: Part): { x: number; y: number }[] => [-1, 1].flatMap((u) => [-1, 1].map((v) => ({
  x: p.x + (Math.cos(p.rot) * p.sx * u - Math.sin(p.rot) * p.sy * v) / 2,
  y: p.y + (Math.sin(p.rot) * p.sx * u + Math.cos(p.rot) * p.sy * v) / 2,
})));

const CARD = geo(R);

describe('the stitches of a standing cord of the fuse marks', () => {
  it('the test\'s own patch: the data asks stitches, every mark of the card\'s ring wears some, each longer than broad, in the edge\'s dark', () => {
    expect(FUSE.stitchStep).toBeGreaterThan(0);
    const got = stitches(CARD);
    for (let k = 0; k < COUNT; k++) expect(got.filter((p) => markOf(p) === k).length, `the mark ${k}`).toBeGreaterThan(2);
    for (const p of got) {
      expect(p.sx).toBeGreaterThan(p.sy);
      expect(p.colour).toBe(n.edge);
      expect(p.alpha).toBe(1);
    }
  });

  it('a stitch is a slant across the cord\'s pale: its two ends lie beyond the pale\'s two faces, one on either side', () => {
    for (const p of stitches(CARD)) {
      const offs = endsOf(p).map((e) => radiusOf(e.x, e.y) - CARD.mid);
      expect(Math.max(...offs)).toBeGreaterThanOrEqual(cord / 2);
      expect(Math.min(...offs)).toBeLessThanOrEqual(-cord / 2);
    }
  });

  it('a stitch lies at `stitchDeg` degrees to the cord\'s line where it crosses it', () => {
    for (const p of stitches(CARD)) {
      // The cord's line at the stitch's middle runs square to the radius there; a line has no hand, so the angle is read under a half turn.
      const to = (((p.rot - (angleOf(p.x, p.y) + Math.PI / 2)) % Math.PI) + Math.PI) % Math.PI;
      expect(Math.min(to, Math.PI - to) / RAD).toBeCloseTo(FUSE.stitchDeg, 6);
    }
  });

  it('over a run of rings no stitch of a whole mark reaches past the middle of its far cap, nor back past the middle of its near one', () => {
    const counts = new Set<number>();
    for (let i = 0; i < RINGS; i++) {
      const g = geo(R + i * RING_STEP_L);
      const got = stitches(g);
      counts.add(got.filter((p) => markOf(p) === 0).length);
      for (const p of got) {
        const from = nearOf(g, markOf(p));
        for (const c of cornersOf(p)) {
          const along = turned(angleOf(c.x, c.y) - from) * g.mid;
          expect(along, `a ring of ${g.r} L`).toBeGreaterThanOrEqual(-ROOM_L);
          expect(along, `a ring of ${g.r} L`).toBeLessThanOrEqual(g.run * g.mid + ROOM_L);
        }
      }
    }
    // The test's own patch: over the run a mark comes to hold one stitch more, so its last one has lain everywhere in its step.
    expect(counts.size).toBeGreaterThan(1);
  });
});
