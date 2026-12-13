// THE FUSE MARKS: THE ROOM THEY NEED, THEIR HALVED PIECES, AND THE ASH TIP TO TIP (MARKS, Dec 12, 2026; the
// keeper's rows O2686, O2699: the changed copies of src/world/marks/paint.ts, fuseMarks l.471 to l.523, that
// stood every test reaching them). tests/world/marks/fuse.test.ts reads the marks on the card's own ring at
// one fine point; HERE the same words of the file are asked where that file does not ask them:
//   "no nearer than keeps the bead and its surround clear of the pale edge": at a coarse point, where the
//     bead and not the set length says where the line lies;
//   "A ring too small to hold marks longer than a bead wears none": over a run of small rings;
//   "the pieces are the mark's run halved again and again (numbers.ts, FUSE.halvings)";
//   "The ash lies where the cord stood, tip to tip", "laid once (pieces of a circle end to end and a half
//     disc at its end, no part over another)", "A mark burnt out: its ash is round at its near end too".
// Every law is of places and parts; no picture is read and no look is judged (the GUARD). The geometry is
// the painter's by its own words, as fuse.test.ts takes it; the points, the rings and the places are the test's.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { kitCardNumber, kitNumber, settingNumber } from '../../../src/data/index';
import { FUSE, paintNumbers } from '../../../src/world/marks/numbers';
import { hazard, widths } from '../../../src/world/marks/paint';
import { count, item, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

// The test's own: the item's place, the tick it goes live on, the fine point of fuse.test.ts and a coarse
// one (the coarse one whole in binary), a small ring for the coarse point, and how far beside a seam a place is asked (L).
const AT = { x: -2.3, y: 1.9 };
const LIVE_AT = 400;
const FINE = 1 / 80;
const COARSE = 1 / 8;
const SMALL_R = 1.25;
const BESIDE_L = 0.0004;
const TURN = Math.PI * 2;
const TOP = -Math.PI / 2;
const RAD = Math.PI / 180;

// The card's, by the names the role reads them by (as tests/world/marks/fuse.test.ts).
const COUNT = kitNumber(FUSE.card, 'Tell', 'count');
const R = kitCardNumber(FUSE.card, 'Tell', 'radius_L');
const EACH = Math.max(1, Math.round(kitCardNumber(FUSE.card, 'Tell', 'time_s') * settingNumber('sim_step_hz')));
const n = paintNumbers();

/** Where the marks lie on a ring of the radius `r` at the point `pointL`, by the painter's own words (numbers.ts, FUSE; as fuse.test.ts). */
function geo(pointL: number, r: number) {
  const w = widths(n, pointL, true, 0);
  const painted = r + n.outsetL;
  const cord = w.pale * FUSE.cordOfPale;
  const all = cord + w.surround * 2;
  const bead = Math.max(FUSE.beadMinL, cord * FUSE.beadOfCord) / 2;
  const mid = painted - Math.max(FUSE.insetL, w.dark + w.pale + w.surround + bead);
  const span = TURN / COUNT - FUSE.gapDeg * RAD;
  const capA = all / 2 / mid;
  const ash = all * FUSE.ashOfCord;
  return { w, painted, cord, all, bead, mid, span, capA, run: span - capA * 2, ash, on: (all - ash) / 2 / mid, r, pointL };
}
type Geo = ReturnType<typeof geo>;
/** The middle of the gap before the mark `k`, and the middles of its near and far caps. */
const gapOf = (k: number): number => TOP + (TURN * k) / COUNT;
const nearOf = (g: Geo, k: number): number => gapOf(k) + (TURN / COUNT - g.span) / 2 + g.capA;
const farOf = (g: Geo, k: number): number => nearOf(g, k) + g.run;

const barrel = (r: number): WorldItem => item('hazard', { look: 'circle.Heavy', form: 'tell', ...AT, size: r, t: 0.5, liveAt: LIVE_AT, mark: FUSE.word });
/** The fuse marks alone, with so many marks' time left: the parts the marked item lays that the same item with no word does not. */
function marks(g: Geo, left: number): Part[] {
  const fused = recorder(g.pointL, LIVE_AT - left * EACH);
  hazard(barrel(g.r), fused.sink);
  const plain = recorder(g.pointL, LIVE_AT - left * EACH);
  hazard({ ...barrel(g.r), mark: undefined }, plain.sink);
  const seen = new Set(plain.parts.map((p) => JSON.stringify(p)));
  return fused.parts.filter((p) => !seen.has(JSON.stringify(p)));
}
const ashes = (parts: readonly Part[]): Part[] => parts.filter((p) => p.colour === n.edge && p.alpha === FUSE.ashStrength);
/** How many parts of the ash lie on the marks' circle at an angle, `off` outward of the line's middle. */
function ashAt(parts: readonly Part[], g: Geo, angle: number, off = 0): number {
  return count(ashes(parts), AT.x + Math.cos(angle) * (g.mid + off), AT.y + Math.sin(angle) * (g.mid + off));
}
/** A part's farthest place from the ring's middle (as fuse.test.ts reads it). */
function farOfPart(p: Part): number {
  if (p.shape !== 'box') return Math.hypot(p.x - AT.x, p.y - AT.y) + p.sx;
  let far = 0;
  for (const u of [-1, 1]) for (const v of [-1, 1]) {
    const x = p.x + (Math.cos(p.rot) * p.sx * u - Math.sin(p.rot) * p.sy * v) / 2;
    const y = p.y + (Math.sin(p.rot) * p.sx * u + Math.cos(p.rot) * p.sy * v) / 2;
    far = Math.max(far, Math.hypot(x - AT.x, y - AT.y));
  }
  return far;
}

// The last mark clockwise burns first: the one asked.
const K = COUNT - 1;
// The two rings the ash is asked on: the card's at the fine point, a small one at the coarse point.
const RINGS = [geo(FINE, R), geo(COARSE, SMALL_R)];

describe('the fuse marks at a coarse point and on small rings', () => {
  it('where the bead says where the line lies, the marks lie clear inside the pale edge, bead and all', () => {
    for (const pointL of [COARSE, 1 / 5]) {
      const g = geo(pointL, R);
      // The test's own patch: at this point the bead, and not the set length, says where the line lies.
      expect(g.w.dark + g.w.pale + g.w.surround + g.bead, `at the point ${pointL}`).toBeGreaterThan(FUSE.insetL);
      for (const left of [COUNT, COUNT - 0.5, 1.25, 0.1]) {
        const got = marks(g, left);
        expect(got.length, `${left} left at the point ${pointL}`).toBeGreaterThan(0);
        for (const p of got) {
          expect(['box', 'disc', 'sector']).toContain(p.shape);
          expect(farOfPart(p), `${p.shape}, ${left} left at the point ${pointL}`).toBeLessThanOrEqual(g.painted - g.w.dark - g.w.pale + 1e-9);
        }
      }
    }
  });

  it('a ring wears the marks where a mark is longer than a bead is across and the line clears the bead, and none where not', () => {
    let worn = 0;
    let bare = 0;
    let shortOnly = 0;
    for (let i = 30; i <= 140; i++) {
      const g = geo(COARSE, i / 100);
      const long = g.run * g.mid - g.bead * 2;
      const clear = g.mid - (g.bead + g.w.surround);
      // No ring is asked on the edge of either rule.
      if (Math.abs(long) < 1e-6 || Math.abs(clear) < 1e-6) continue;
      const holds = long > 0 && clear > 0;
      expect(marks(g, COUNT).length > 0, `a ring of ${i / 100} L`).toBe(holds);
      if (holds) worn++; else bare++;
      if (!holds && clear > 0) shortOnly++;
    }
    // The test's own patch: rings that wear them, rings that wear none, and rings whose line is clear but whose marks are too short.
    expect(worn).toBeGreaterThan(10);
    expect(bare).toBeGreaterThan(10);
    expect(shortOnly).toBeGreaterThan(5);
  });

  it('a burning cord is laid in the mark\'s run halved `halvings` times: so many sizes of piece and no more, the least the whole run halved so often', () => {
    const g = RINGS[0]!;
    const sizes = new Set<number>();
    for (let i = 0; i < 256; i++) {
      for (const p of marks(g, K + (i + 0.5) / 256)) {
        if (p.shape === 'sector' && p.colour === n.palette.bright && p.alpha === 1 && p.x === AT.x && p.y === AT.y) sizes.add(p.p0);
      }
    }
    expect(sizes.size).toBe(FUSE.halvings + 1);
    expect(Math.max(...sizes) / Math.min(...sizes)).toBe(2 ** FUSE.halvings);
  });
});

describe('the ash of the fuse marks: where the cord stood, tip to tip, laid once', () => {
  it('a mark that stands wears no ash', () => {
    for (const g of RINGS) expect(ashes(marks(g, COUNT)).length, `at the point ${g.pointL}`).toBe(0);
  });

  it('a mark burnt out: its ash runs on past each cap\'s middle to the cap\'s tip at its own breadth, and no further', () => {
    for (const g of RINGS) {
      const got = marks(g, K);
      for (const [end, way] of [[farOf(g, K), 1], [nearOf(g, K), -1]] as const) {
        for (const f of [0.1, 0.5, 0.9]) {
          const a = end + way * g.on * f;
          const where = `${f} of the way to the ${way > 0 ? 'far' : 'near'} tip at the point ${g.pointL}`;
          for (const off of [-0.45, 0, 0.45]) expect(ashAt(got, g, a, off * g.ash), `${off} of the ash across, ${where}`).toBe(1);
          for (const off of [-0.75, 0.75]) expect(ashAt(got, g, a, off * g.ash), `${off} of the ash across, ${where}`).toBe(0);
        }
      }
    }
  });

  it('a mark burnt out: one part of the ash and no more lies beside every seam of it, and its two ends are half discs of its breadth', () => {
    for (const g of RINGS) {
      const got = marks(g, K);
      const beside = BESIDE_L / g.mid;
      for (const [end, way] of [[farOf(g, K), 1], [nearOf(g, K), -1]] as const) {
        const tip = end + way * g.on;
        const where = `the ${way > 0 ? 'far' : 'near'} end at the point ${g.pointL}`;
        // The seam at the cap's middle, on the line's middle; the seam at the tip, across the ash.
        for (const side of [-1, 1]) {
          expect(ashAt(got, g, end + side * beside), `beside the cap's middle, ${where}`).toBe(1);
          for (const off of [-0.4, 0, 0.4]) expect(ashAt(got, g, tip + side * beside, off * g.ash), `beside the tip, ${off} of the ash across, ${where}`).toBe(1);
        }
      }
    }
  });

  it('a mark that burns wears ash behind its bead alone: none where it stands, none at its near tip, and the bare rim before it stays bare', () => {
    for (const g of RINGS) {
      const got = marks(g, K + 0.6);
      expect(ashes(got).length, `at the point ${g.pointL}`).toBeGreaterThan(0);
      expect(ashAt(got, g, farOf(g, K) - g.run * 0.2), `behind the bead at the point ${g.pointL}`).toBe(1);
      expect(ashAt(got, g, nearOf(g, K) + g.run * 0.3), `where it stands at the point ${g.pointL}`).toBe(0);
      expect(ashAt(got, g, nearOf(g, K) - g.on / 2), `at its near tip at the point ${g.pointL}`).toBe(0);
      expect(ashAt(got, g, gapOf(K)), `in the bare rim before it at the point ${g.pointL}`).toBe(0);
    }
  });
});
