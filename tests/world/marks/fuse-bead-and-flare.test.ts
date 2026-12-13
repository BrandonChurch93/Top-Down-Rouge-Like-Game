// THE FUSE MARKS: THE BEAD OF EVERY MARK THAT BURNS, AND THE FLARE BEHIND IT (MARKS, Dec 12, 2026; the
// keeper's rows O2686, O2699: the changed copies of src/world/marks/paint.ts, fuseMarks l.556 to l.572, that
// stood every test reaching them). tests/world/marks/fuse.test.ts reads the bead and its flare on the last
// mark, half burnt, by what is seen at some places; HERE the same words are asked of the parts laid, on
// every mark and at the shares where the mark's far cap says how long the flare may be:
//   "a bead at the burning end" (numbers.ts, PICK 39): on every mark of the card, not on the last alone;
//   "`flareOfBead`: the pale flare behind the bead reaches so many bead's breadths from the bead's middle"
//     (numbers.ts, PICK 46);
//   "over the ash, no farther than the mark's far cap" (paint.ts, fuseMarks);
//   "discs that grow smaller the farther from the bead, each a quarter of the cord on from the last" (the same);
//   "narrower the farther from the bead, in a dark surround of its own", and no broader than the cord
//     (fuse.test.ts, (iii), which reads the flare's breadth up to the cord's and no further).
// Every law is of places and parts; no picture is read and no look is judged (the GUARD). The geometry is
// the painter's by its own words, as fuse.test.ts takes it; the shares and the places are the test's.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { kitCardNumber, kitNumber, settingNumber } from '../../../src/data/index';
import { FUSE, paintNumbers } from '../../../src/world/marks/numbers';
import { hazard, widths } from '../../../src/world/marks/paint';
import { item, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

// The test's own: the item's place, the tick it goes live on, the point of fuse.test.ts, how far past or
// short of the flare's reach a far cap's tip is set (L), and how near two lengths are to be one (L).
const AT = { x: -2.3, y: 1.9 };
const LIVE_AT = 400;
const POINT_L = 1 / 80;
const HAIR_L = 0.004;
const EXACT_L = 1e-9;
const TURN = Math.PI * 2;
const TOP = -Math.PI / 2;
const RAD = Math.PI / 180;

// The card's, by the names the role reads them by (as tests/world/marks/fuse.test.ts).
const COUNT = kitNumber(FUSE.card, 'Tell', 'count');
const R = kitCardNumber(FUSE.card, 'Tell', 'radius_L');
const EACH = Math.max(1, Math.round(kitCardNumber(FUSE.card, 'Tell', 'time_s') * settingNumber('sim_step_hz')));
const n = paintNumbers();

// Where the marks lie on the card's ring, by the painter's own words (numbers.ts, FUSE; as fuse.test.ts).
const w = widths(n, POINT_L, true, 0);
const cord = w.pale * FUSE.cordOfPale;
const all = cord + w.surround * 2;
const bead = Math.max(FUSE.beadMinL, cord * FUSE.beadOfCord) / 2;
const mid = R + n.outsetL - Math.max(FUSE.insetL, w.dark + w.pale + w.surround + bead);
const span = TURN / COUNT - FUSE.gapDeg * RAD;
const capA = all / 2 / mid;
const run = span - capA * 2;
/** How far behind the bead's middle the flare reaches, by the data's word (numbers.ts, `flareOfBead`). */
const REACH = bead * 2 * FUSE.flareOfBead;
/** The middle of the near cap of the mark `k`. */
const nearOf = (k: number): number => TOP + (TURN * k) / COUNT + (TURN / COUNT - span) / 2 + capA;
/** An angle brought into the half turn either side of nought. */
const turned = (a: number): number => a - TURN * Math.round(a / TURN);

const barrel = (): WorldItem => item('hazard', { look: 'circle.Heavy', form: 'tell', ...AT, size: R, t: 0.5, liveAt: LIVE_AT, mark: FUSE.word });
/** The fuse marks alone, with so many marks' time left: the parts the marked item lays that the same item with no word does not. */
function marks(left: number): Part[] {
  const fused = recorder(POINT_L, LIVE_AT - left * EACH);
  hazard(barrel(), fused.sink);
  const plain = recorder(POINT_L, LIVE_AT - left * EACH);
  hazard({ ...barrel(), mark: undefined }, plain.sink);
  const seen = new Set(plain.parts.map((p) => JSON.stringify(p)));
  return fused.parts.filter((p) => !seen.has(JSON.stringify(p)));
}

/** A mark that burns: what is laid, the angle of its burning end, and how far behind that end its far cap's tip lies along the line (L). */
interface Burn { parts: Part[]; end: number; tip: number }
/** The mark `k` with the share `s` of it standing. */
const burning = (k: number, s: number): Burn => ({ parts: marks(k + s), end: nearOf(k) + run * s, tip: run * (1 - s) * mid + all / 2 });
/** The share of a mark that stands when its far cap's tip lies `tip` L behind its burning end. */
const shareAt = (tip: number): number => 1 - (tip - all / 2) / (run * mid);
/** How far behind the burning end a part's middle lies along the line (L), and how far off the line's middle. */
const behind = (b: Burn, p: Part): number => turned(Math.atan2(p.y - AT.y, p.x - AT.x) - b.end) * mid;
const offLine = (p: Part): number => Math.abs(Math.hypot(p.x - AT.x, p.y - AT.y) - mid);
/** The whole discs of one colour among the parts, in the order they were laid. */
const discs = (b: Burn, colour: number): Part[] => b.parts.filter((p) => p.shape === 'disc' && p.colour === colour && p.alpha === 1);
/**
 * The pale discs of the flare, nearest the bead first: the pale discs whose middles lie behind the burning
 * end, as far as the middle of the bare rim past the mark's far tip (the bead's own lies on the end itself).
 */
function flareOf(b: Burn): Part[] {
  const upTo = b.tip + (FUSE.gapDeg * RAD * mid) / 2;
  return discs(b, n.palette.bright).filter((p) => behind(b, p) > EXACT_L && behind(b, p) < upTo).sort((p, q) => behind(b, p) - behind(b, q));
}
/** The far faces of the flare's discs behind the burning end (L), nearest first; the last is how far the flare reaches. */
const facesOf = (b: Burn): number[] => flareOf(b).map((p) => behind(b, p) + p.sx);
/** The dark disc on the same middle as a pale one, laid before it; undefined where none is. */
function darkUnder(b: Burn, pale: Part): Part | undefined {
  const upTo = b.parts.indexOf(pale);
  return discs(b, n.edge).find((p) => Math.abs(p.x - pale.x) <= EXACT_L && Math.abs(p.y - pale.y) <= EXACT_L && b.parts.indexOf(p) < upTo);
}

// The shares of a mark asked. FAR: its far cap's tip lies farther behind the bead than the flare reaches (a
// mark half burnt, one a fifth burnt, one whose tip lies a hair past the reach). NEAR: the tip lies nearer
// (a hair short of the reach, and at half of it).
const FAR = [0.5, 0.8, shareAt(REACH + HAIR_L)];
const NEAR = [shareAt(REACH - HAIR_L), shareAt(REACH / 2)];
const EVERY: Burn[] = [];
for (let k = 0; k < COUNT; k++) for (const s of [...FAR, ...NEAR]) EVERY.push(burning(k, s));

describe('the bead of a fuse mark that burns, and the flare behind it', () => {
  it('the test\'s own patch: the shares asked lie inside a mark, on the side of the reach they are named for, and every mark wears a flare of some discs at each', () => {
    expect(bead).toBeGreaterThan(all / 2);
    expect(w.surround).toBeGreaterThan(0);
    for (const s of [...FAR, ...NEAR]) {
      expect(s).toBeGreaterThan(0);
      expect(s).toBeLessThan(1);
    }
    for (const s of FAR) expect(burning(0, s).tip).toBeGreaterThan(REACH);
    for (const s of NEAR) expect(burning(0, s).tip).toBeLessThan(REACH);
    expect(EVERY.length).toBe(COUNT * 5);
    for (const b of EVERY) expect(flareOf(b).length).toBeGreaterThan(2);
  });

  it('every mark of the card wears a bead while it burns: one pale disc so broad on its burning end, on a dark one a surround broader', () => {
    for (let k = 0; k < COUNT; k++) {
      const b = burning(k, 0.5);
      const pale = discs(b, n.palette.bright).filter((p) => Math.abs(behind(b, p)) <= EXACT_L && offLine(p) <= EXACT_L);
      expect(pale.length, `the mark ${k}`).toBe(1);
      expect(pale[0].sx).toBeCloseTo(bead, 12);
      expect(pale[0].sy).toBeCloseTo(bead, 12);
      const dark = darkUnder(b, pale[0]);
      expect(dark, `the mark ${k}`).toBeDefined();
      expect(dark?.sx).toBeCloseTo(bead + w.surround, 12);
      expect(dark?.sy).toBeCloseTo(bead + w.surround, 12);
    }
  });

  it('where the mark\'s far tip lies farther, the flare reaches `flareOfBead` bead\'s breadths behind the bead\'s middle', () => {
    for (let k = 0; k < COUNT; k++) for (const s of FAR) {
      const faces = facesOf(burning(k, s));
      expect(faces[faces.length - 1], `the mark ${k}, ${s} of it standing`).toBeCloseTo(REACH, 9);
    }
  });

  it('where the mark\'s far tip lies nearer, no disc of the flare reaches past it', () => {
    for (let k = 0; k < COUNT; k++) for (const s of NEAR) {
      const b = burning(k, s);
      for (const face of facesOf(b)) expect(face, `the mark ${k}, ${s} of it standing`).toBeLessThanOrEqual(b.tip + EXACT_L);
    }
  });

  it('the flare\'s discs follow one another evenly, no more than a quarter of the cord on from the last, and no closer than an even parting of its reach needs', () => {
    for (const b of EVERY) {
      const faces = facesOf(b);
      const step = faces[1] - faces[0];
      for (let j = 1; j < faces.length; j++) expect(faces[j] - faces[j - 1]).toBeCloseTo(step, 9);
      expect(step).toBeLessThanOrEqual(cord / 4 + EXACT_L);
      // One disc fewer over the same reach would follow more than a quarter of the cord apart (or just that).
      const reach = faces[faces.length - 1];
      const parted = Math.round(reach / step);
      expect(parted).toBeGreaterThan(1);
      expect(reach / (parted - 1)).toBeGreaterThanOrEqual(cord / 4 - EXACT_L);
    }
  });

  it('the flare tapers: every disc of it round, no broader than the cord, narrower than the one before it, on a dark disc a surround broader all round', () => {
    for (const b of EVERY) {
      const flare = flareOf(b);
      for (let j = 0; j < flare.length; j++) {
        const p = flare[j];
        expect(p.sy).toBeCloseTo(p.sx, 12);
        expect(p.sx * 2).toBeLessThanOrEqual(cord + EXACT_L);
        if (j > 0) expect(p.sx).toBeLessThan(flare[j - 1].sx);
        const dark = darkUnder(b, p);
        expect(dark).toBeDefined();
        expect(dark?.sx).toBeCloseTo(p.sx + w.surround, 12);
        expect(dark?.sy).toBeCloseTo(p.sx + w.surround, 12);
      }
    }
  });
});
