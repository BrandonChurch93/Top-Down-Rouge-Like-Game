// THE GREAT BARREL'S THREE FUSE MARKS (the lead's rulings of Dec 5, 2026, 3:56 AM MT, point 3, and 4:22 AM
// MT: "NEXT the Great Barrel's three fuse marks and states ... red first, a sheet each"; card Bo4,
// game-plan/ENEMIES-bosses.md l.409: "one Landing ring of radius 3.5 L around the spot where the barrel is
// set; three fuse marks on its rim burn down one after another, 0.8 s each, so the rider can count
// (`bombardier.barrel.tell_s` = 2.4)"; l.1206 "Great Barrel: the three fuse marks on the ring's rim";
// game-plan/boss-cards/LA1-borderland-keep.md l.90 "One large Landing ring with three fuse marks burning in
// turn"; ENEMIES-behaviours.md l.281, the Lit Fuse's ring: "a bright bead runs along the rim").
// Written BEFORE the painter (red first): `FUSE` and the marks did not stand when it was first run.
//
// THE SECOND LOOK (the lead's ruling of Dec 5, 2026, 5:11 AM MT on the first sheet: "THE THREE LONG ARCS STAY
// ... with four mends": "(i) the mark is a CORD, not a line: about twice as broad as the rim's pale line and
// set a little further in ... Its dark surround stays whole along a mark ... (ii) The ash is the faintest
// thing on the ring: a third as broad, half strength ... (iii) The bead at least 0.12 L across, a pale core
// in its dark surround, a short pale flare behind it. (iv) Round caps at a mark's ends."; and of the burn's
// sense: "every draining arc of the game turns the same way as the patch's"). The tests of the four mends
// and of the sense were written before the painter was mended; the tests of the first look that name a
// place of the marks ask it of the cord's geometry from then on.
//
// The word that says a round mark's tell wears the card's fuse marks reaches the painter as the item's
// `mark` (numbers.ts, FUSE.word): no builder of the scene writes it yet, so every item here carries it by
// hand. No picture is read. The count of the marks, the time of each and the ring's radius are the data's
// by name; the item's place and ticks are the test's.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { kitCardNumber, kitNumber, settingNumber } from '../../../src/data/index';
import { paintNumbers, widths } from '../../../src/world/marks/index';
import { hazard, paintPatch } from '../../../src/world/marks/paint';
import { FUSE, PATCH } from '../../../src/world/marks/numbers';
import { inPart, item, reader, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

// The test's own: the length of a point in L, the item's place and the tick it goes live on.
const POINT_L = 1 / 80;
const AT = { x: -2.3, y: 1.9 };
const LIVE_AT = 400;
const TURN = Math.PI * 2;
const TOP = -Math.PI / 2;
const RAD = Math.PI / 180;

// The card's, by the names the role reads them by (src/sim/boss/bombardier.ts, `barrel`).
const COUNT = kitNumber(FUSE.card, 'Tell', 'count');
const EACH_S = kitCardNumber(FUSE.card, 'Tell', 'time_s');
const R = kitCardNumber(FUSE.card, 'Tell', 'radius_L');
const HZ = settingNumber('sim_step_hz');
/** The ticks one mark burns: the role's own rounding (ctx.ticks). */
const EACH = Math.max(1, Math.round(EACH_S * HZ));

const n = paintNumbers();
const w = widths(n, POINT_L, true, 0);
const painted = R + n.outsetL;

// Where the marks lie, by the painter's own words (numbers.ts, FUSE). A standing mark is a cord: its pale
// so many rim's pale lines broad, in its dark surround. The bead's pale core is so broad across, and no less
// than the lead's least. The middle of the marks' line lies so far inside the painted outline, and no nearer
// than keeps the bead and its surround clear of the pale edge. A mark is its share of the turn less the gap,
// the first from 12 o'clock on; its two ends are round, so the middles of its end caps lie half its breadth
// inside its span. The ash is a share of the cord's whole breadth, at a share of full strength.
const cord = w.pale * FUSE.cordOfPale;
const all = cord + w.surround * 2;
const beadR = Math.max(FUSE.beadMinL, cord * FUSE.beadOfCord) / 2;
const mid = painted - Math.max(FUSE.insetL, w.dark + w.pale + w.surround + beadR);
const lineOut = mid + cord / 2;
const gap = FUSE.gapDeg * RAD;
const span = TURN / COUNT - gap;
const capA = all / 2 / mid;
const ash = all * FUSE.ashOfCord;
const flare = beadR * 2 * FUSE.flareOfBead;
/** The angle of the share `s` (0 the middle of its near cap, 1 that of its far cap) of the mark `k`, clockwise on the screen from 12 o'clock. */
const angleOf = (k: number, s: number): number => TOP + (TURN * k) / COUNT + gap / 2 + capA + (span - capA * 2) * s;

const barrel = (more: Partial<WorldItem> = {}): WorldItem => item('hazard', { look: 'circle.Heavy', form: 'tell', ...AT, size: R, t: 0.5, liveAt: LIVE_AT, mark: FUSE.word, ...more });
/** What the painter lays for an item with so many marks' time left to the burst. */
function paint(it: WorldItem, left = COUNT): Part[] {
  const got = recorder(POINT_L, LIVE_AT - left * EACH);
  hazard(it, got.sink);
  return got.parts;
}
const pales = (parts: readonly Part[]): Part[] => parts.filter((p) => p.colour === n.palette.bright && p.alpha === 1);
const darks = (parts: readonly Part[]): Part[] => parts.filter((p) => p.colour === n.edge && p.alpha === 1);
/** What the paint that the word adds is: the parts of the marked item that the same item with no word does not lay. */
function added(it: WorldItem, left = COUNT): Part[] {
  const plain = paint({ ...it, mark: undefined }, left);
  const fused = paint(it, left);
  let i = 0;
  while (i < plain.length && JSON.stringify(plain[i]) === JSON.stringify(fused[i])) i++;
  const more = fused.length - plain.length;
  // The rest of the mark is the same mark, part for part, about one run of added parts.
  expect(more).toBeGreaterThanOrEqual(0);
  expect(fused.slice(i + more)).toEqual(plain.slice(i));
  return fused.slice(i, i + more);
}
/** What is seen at a place: the last part laid there, as its colour and strength; null where none lies. */
function top(parts: readonly Part[], x: number, y: number): { colour: number; alpha: number } | null {
  for (let i = parts.length - 1; i >= 0; i--) if (inPart(parts[i]!, x, y)) return { colour: parts[i]!.colour, alpha: parts[i]!.alpha };
  return null;
}
/** What is seen on the marks' circle at an angle, `off` outward of the line's middle and `along` further on along it (lengths in L). */
function seen(parts: readonly Part[], angle: number, off = 0, along = 0): 'pale' | 'dark' | 'ash' | 'none' | 'other' {
  const x = AT.x + Math.cos(angle) * (mid + off) - Math.sin(angle) * along;
  const y = AT.y + Math.sin(angle) * (mid + off) + Math.cos(angle) * along;
  const t = top(parts, x, y);
  if (!t) return 'none';
  if (t.colour === n.palette.bright && t.alpha === 1) return 'pale';
  if (t.colour === n.edge && t.alpha === 1) return 'dark';
  if (t.colour === n.edge && t.alpha === FUSE.ashStrength) return 'ash';
  return 'other';
}
// A stitch is a dark slant across the cord's pale: the pale is asked a little to either side as well.
const stitchA = FUSE.stitchStep > 0 ? (cord * FUSE.stitchStep) / mid : 0;
const NEAR = [0, -0.3, 0.3, -0.5, 0.5].map((f) => f * stitchA);
/**
 * A place of the marks' circle: whether the cord's pale lies on its middle (there or between the stitches
 * beside it), and what is seen in the cord's dark surround on both sides of it.
 */
function at(parts: readonly Part[], angle: number): { pale: boolean; mid: string; darkIn: string; darkOut: string } {
  const side = cord / 2 + w.surround / 2;
  const pale = NEAR.some((d) => seen(parts, angle + d) === 'pale');
  return { pale, mid: pale ? 'pale' : seen(parts, angle), darkIn: seen(parts, angle, -side), darkOut: seen(parts, angle, side) };
}
/** The middle of the pale between two stitches that lies nearest an angle: where the cord is asked across. */
function between(parts: readonly Part[], angle: number): number {
  if (!(stitchA > 0)) return angle;
  const fine = stitchA / 200;
  let best = angle;
  let most = 0;
  let run = 0;
  for (let i = -300; i <= 300; i++) {
    if (seen(parts, angle + i * fine) === 'pale') { run++; if (run > most) { most = run; best = angle + (i - (run - 1) / 2) * fine; } } else run = 0;
  }
  return best;
}
const WHOLE = { pale: true, mid: 'pale', darkIn: 'dark', darkOut: 'dark' };
// A burnt mark's ash: a line a share of the cord's breadth at a share of full strength, nothing beside it.
const BURNT = { pale: false, mid: 'ash', darkIn: 'none', darkOut: 'none' };
const BARE = { pale: false, mid: 'none', darkIn: 'none', darkOut: 'none' };
// The shares of a mark's length asked, clear of its two ends and of a bead.
const ALONG = [0.04, 0.3, 0.5, 0.7, 0.96];

describe('the tell of a round mark with the word of the fuse wears the card\'s fuse marks on its rim', () => {
  it('the card names the count and the time of each, and the test asks three marks of it', () => {
    expect(COUNT).toBe(3);
    expect(EACH_S * COUNT).toBeCloseTo(settingNumber('bombardier.barrel.tell_s'), 9);
    expect(span).toBeGreaterThan(gap);
  });

  it('with the time of all of them left, each mark is a whole pale line in its dark surround, and between two marks the rim is bare', () => {
    const marks = added(barrel());
    expect(marks.length).toBeGreaterThan(0);
    for (let k = 0; k < COUNT; k++) {
      for (const s of ALONG) expect(at(marks, angleOf(k, s)), `mark ${k} at ${s}`).toEqual(WHOLE);
      // The middle of the gap before the mark (the first gap lies about 12 o'clock).
      expect(at(marks, angleOf(k, 0) - gap / 2), `the gap before mark ${k}`).toEqual(BARE);
    }
  });

  it('a tell longer than the marks\' time (a first loop\'s, l.146) wears them whole until their time begins', () => {
    expect(added(barrel(), COUNT + 1.5)).toEqual(added(barrel(), COUNT));
  });

  it('they burn down one after another, the card\'s time each: the last one clockwise first, from its far end back', () => {
    // Half of the last mark's time gone: its far half is burnt, its near half and the two before it stand.
    const first = added(barrel(), COUNT - 0.5);
    for (let k = 0; k < COUNT - 1; k++) for (const s of ALONG) expect(at(first, angleOf(k, s)), `mark ${k} at ${s}`).toEqual(WHOLE);
    for (const s of [0.04, 0.3, 0.44]) expect(at(first, angleOf(COUNT - 1, s)), `the last mark at ${s}`).toEqual(WHOLE);
    for (const s of [0.56, 0.7, 0.96]) expect(at(first, angleOf(COUNT - 1, s)), `the last mark at ${s}`).toEqual(BURNT);
    // One mark's time left: the first stands whole, every other is burnt.
    const one = added(barrel(), 1);
    for (const s of ALONG) expect(at(one, angleOf(0, s))).toEqual(WHOLE);
    for (let k = 1; k < COUNT; k++) for (const s of ALONG) expect(at(one, angleOf(k, s)), `mark ${k} at ${s}`).toEqual(BURNT);
    // A quarter of the first mark's time left: a quarter of it stands, from its near end.
    const late = added(barrel(), 0.25);
    for (const s of [0.04, 0.19]) expect(at(late, angleOf(0, s))).toEqual(WHOLE);
    for (const s of [0.31, 0.5, 0.96]) expect(at(late, angleOf(0, s))).toEqual(BURNT);
  });

  it('a burnt mark keeps its dark line, so that three are counted to the last, and the gaps stay bare', () => {
    const none = added(barrel(), 0);
    for (let k = 0; k < COUNT; k++) {
      for (const s of ALONG) expect(at(none, angleOf(k, s)), `mark ${k} at ${s}`).toEqual(BURNT);
      expect(at(none, angleOf(k, 0) - gap / 2)).toEqual(BARE);
    }
    expect(pales(none).length).toBe(0);
    expect(darks(none).length).toBe(0);
  });

  it('a pale bead in a dark surround, broader than the cord, stands at the burning end and nowhere else', () => {
    expect(beadR).toBeGreaterThan(all / 2);
    // Beside the cord, where the cord and its surround do not reach.
    const inBead = (all / 2 + beadR) / 2;
    const inRing = beadR + w.surround / 2;
    const burning = added(barrel(), COUNT - 0.5);
    const end = angleOf(COUNT - 1, 0.5);
    for (const side of [-1, 1]) {
      expect(seen(burning, end, inBead * side)).toBe('pale');
      expect(seen(burning, end, inRing * side)).toBe('dark');
    }
    // No bead on a mark that stands whole, on one that is burnt out, nor anywhere else along the burning one.
    for (const a of [angleOf(0, 0.5), angleOf(0, 1), angleOf(COUNT - 1, 0.2), angleOf(COUNT - 1, 0.8)]) expect(seen(burning, a, inBead), `at ${a}`).toBe('none');
    const whole = added(barrel(), COUNT);
    const none = added(barrel(), 0);
    for (let k = 0; k < COUNT; k++) for (const s of [0, 0.5, 1]) {
      expect(seen(whole, angleOf(k, s), inBead)).toBe('none');
      expect(seen(none, angleOf(k, s), inBead)).toBe('none');
    }
  });

  it('the marks lie inside the two edge lines and clear of them, bead and all, and the edges stand at every moment', () => {
    expect(lineOut + w.surround).toBeLessThanOrEqual(painted - w.dark - w.pale + 1e-9);
    for (const left of [COUNT, COUNT - 0.5, 1.25, 0.1]) {
      const marks = added(barrel(), left);
      for (const p of marks) {
        // Every added part is a box of a stitch, a disc of a cap, of the bead or of its flare, or a piece of a
        // circle (a cord's line, the ash, the ash's half-disc cap):
        // its farthest place from the ring's middle.
        expect(['box', 'disc', 'sector']).toContain(p.shape);
        let far = Math.hypot(p.x - AT.x, p.y - AT.y) + p.sx;
        if (p.shape === 'box') {
          far = 0;
          for (const u of [-1, 1]) for (const v of [-1, 1]) {
            const x = p.x + (Math.cos(p.rot) * p.sx * u - Math.sin(p.rot) * p.sy * v) / 2;
            const y = p.y + (Math.sin(p.rot) * p.sx * u + Math.cos(p.rot) * p.sy * v) / 2;
            far = Math.max(far, Math.hypot(x - AT.x, y - AT.y));
          }
        }
        expect(far, `${p.shape} at ${left}`).toBeLessThanOrEqual(painted - w.dark - w.pale + 1e-9);
      }
      const edge = reader(pales(paint(barrel(), left)));
      expect(edge(AT.x + painted - w.dark - w.pale / 2, AT.y)).toBeGreaterThan(0);
    }
  });

  it('nothing of the marks lies beyond a wall that cuts the mark', () => {
    const ring = { x: AT.x - 6, y: AT.y, r: 7.5 };
    const it2 = barrel({ paintCut: { ring } });
    const parts = paint(it2, COUNT - 0.5);
    const on = reader(parts.filter((p) => p.colour === n.palette.bright || p.colour === n.edge));
    let beyond = 0;
    let within = 0;
    for (let a = 0; a < TURN; a += TURN / 720) {
      for (const r of [mid, mid - cord / 2 - w.surround / 2]) {
        const x = AT.x + Math.cos(a) * r;
        const y = AT.y + Math.sin(a) * r;
        const d = Math.hypot(x - ring.x, y - ring.y) - ring.r;
        if (d > 0.01) { beyond++; expect(on(x, y)).toBe(0); } else if (d < -0.01 && on(x, y) > 0) within++;
      }
    }
    expect(beyond).toBeGreaterThan(100);
    expect(within).toBeGreaterThan(100);
  });
});

describe('the second look of the fuse marks (the lead\'s four mends of Dec 5, 2026, 5:11 AM MT)', () => {
  it('(i) a standing mark is a cord: its pale twice as broad as the rim\'s pale line, set further in than the fixture\'s notch, its dark surround whole along it', () => {
    expect(FUSE.cordOfPale).toBe(2);
    // mark_paint.py l.290 to l.292, FX6-6: the notch lies 1.35 less 1.11 inside its card's edge.
    expect(FUSE.insetL).toBeGreaterThan(1.35 - 1.11);
    const whole = added(barrel());
    for (let k = 0; k < COUNT; k++) {
      // Across the cord, between two stitches: pale to within a hair of its two sides, dark beyond them.
      const pale = between(whole, angleOf(k, 0.5));
      expect(seen(whole, pale), `mark ${k}`).toBe('pale');
      for (const side of [-1, 1]) {
        expect(seen(whole, pale, side * cord * 0.45)).toBe('pale');
        expect(seen(whole, pale, side * (cord / 2 + w.surround * 0.1))).toBe('dark');
        expect(seen(whole, pale, side * (all / 2 + w.surround * 0.1))).toBe('none');
      }
      // The surround along the whole mark, from cap to cap, on both sides: never parted.
      for (let i = 0; i <= 400; i++) for (const side of [-1, 1]) {
        expect(seen(whole, angleOf(k, i / 400), side * (cord / 2 + w.surround / 2)), `mark ${k} at ${i / 400}`).toBe('dark');
      }
    }
  });

  it('(i) the cord wears slanted stitches at even steps from its near end, which stay where they are as it burns; or none', () => {
    const whole = added(barrel());
    const half = added(barrel(), COUNT - 0.5);
    /** The angles of a mark where its middle turns from pale to dark going clockwise. */
    const turns = (parts: readonly Part[], k: number, upTo: number): number[] => {
      const out: number[] = [];
      let was = seen(parts, angleOf(k, 0));
      for (let i = 1; i <= 4000 * upTo; i++) {
        const now = seen(parts, angleOf(k, i / 4000));
        if (was === 'pale' && now === 'dark') out.push(i / 4000);
        was = now;
      }
      return out;
    };
    const k = COUNT - 1;
    const first = turns(whole, k, 1);
    if (!(FUSE.stitchStep > 0)) { expect(first.length).toBe(0); return; }
    const want = ((span - capA * 2) * mid) / (cord * FUSE.stitchStep);
    expect(first.length).toBeGreaterThanOrEqual(Math.floor(want) - 1);
    expect(first.length).toBeLessThanOrEqual(Math.ceil(want) + 1);
    for (let i = 1; i < first.length; i++) expect((first[i]! - first[i - 1]!) * (span - capA * 2) * mid).toBeCloseTo(cord * FUSE.stitchStep, 2);
    // Half burnt: the stitches of the part that stands (clear of the bead) are the same places.
    const clear = 0.5 - (beadR + w.surround) / ((span - capA * 2) * mid) - 0.001;
    expect(turns(half, k, clear)).toEqual(first.filter((s) => s <= clear));
    // No stitch on the ash.
    for (let i = 0; i <= 200; i++) expect(seen(half, angleOf(k, 0.7 + (0.3 * i) / 200))).toBe('ash');
  });

  it('(ii) the ash is the faintest thing on the ring: a third as broad as the cord with its surround, at half strength, laid once', () => {
    expect(FUSE.ashOfCord).toBeCloseTo(1 / 3, 9);
    expect(FUSE.ashStrength).toBe(0.5);
    for (const left of [COUNT - 0.5, 1, 0]) {
      const marks = added(barrel(), left);
      const ashes = marks.filter((p) => p.colour === n.edge && p.alpha === FUSE.ashStrength);
      const on = reader(ashes);
      const k = COUNT - 1;
      for (let i = 0; i <= 300; i++) {
        // Short of the far cap's middle, where the line's piece and its cap meet edge to edge.
        const a = angleOf(k, 0.6 + (0.395 * i) / 300);
        const c = Math.cos(a);
        const s = Math.sin(a);
        // Across the ash: one part at its middle and to within a hair of its two sides, none beyond them.
        for (const off of [0, ash * 0.45, -ash * 0.45]) expect(on(AT.x + c * (mid + off), AT.y + s * (mid + off)), `at ${left}, ${i}`).toBe(1);
        for (const off of [ash * 0.55, -ash * 0.55]) expect(on(AT.x + c * (mid + off), AT.y + s * (mid + off))).toBe(0);
      }
      // Nothing of the marks but the ash is translucent.
      for (const p of marks) expect(p.alpha === 1 || (p.colour === n.edge && p.alpha === FUSE.ashStrength)).toBe(true);
    }
  });

  it('(iii) the bead\'s pale core is at least 0.12 L across in its dark surround, and a short pale flare tapers behind it over the ash', () => {
    expect(FUSE.beadMinL).toBe(0.12);
    expect(beadR * 2).toBeGreaterThanOrEqual(0.12);
    const burning = added(barrel(), COUNT - 0.5);
    const end = angleOf(COUNT - 1, 0.5);
    for (const side of [-1, 1]) {
      expect(seen(burning, end, side * beadR * 0.95)).toBe('pale');
      expect(seen(burning, end, side * (beadR + w.surround / 2))).toBe('dark');
      expect(seen(burning, end, side * (beadR + w.surround * 1.1))).toBe('none');
    }
    // Behind the bead (the way it came from: the burnt side, clockwise): pale on the line's middle for the
    // flare's length and no farther, narrower the farther from the bead, in a dark surround of its own.
    const behind = (len: number): number => end + len / mid;
    expect(flare).toBeGreaterThan(beadR);
    expect(flare).toBeLessThan((span * mid) / 4);
    expect(seen(burning, behind(beadR + (flare - beadR) * 0.3))).toBe('pale');
    expect(seen(burning, behind(beadR + (flare - beadR) * 0.6))).toBe('pale');
    expect(seen(burning, behind(flare + w.surround * 1.5))).toBe('ash');
    const broad = (len: number): number => {
      let b = 0;
      while (b < cord && seen(burning, behind(len), b / 2 + cord / 40) === 'pale') b += cord / 20;
      return b;
    };
    const near = broad(beadR + (flare - beadR) * 0.25);
    const far = broad(beadR + (flare - beadR) * 0.75);
    // (The breadth is read in steps of a twentieth of the cord.)
    expect(near).toBeLessThanOrEqual(cord * 1.06);
    expect(far).toBeLessThan(near);
    expect(far).toBeGreaterThan(0);
    expect(seen(burning, behind(beadR + (flare - beadR) * 0.25), near / 2 + w.surround * 0.5)).toBe('dark');
    // Before the bead the cord stands as it stood, between two stitches: no flare.
    const before = between(burning, behind(-(beadR + w.surround) - (cord * FUSE.stitchStep) * 1.5));
    let whole = 0;
    while (whole < cord * 2 && seen(burning, before, whole / 2 + cord / 40) === 'pale') whole += cord / 20;
    expect(whole).toBeGreaterThanOrEqual(cord * 0.9);
    expect(whole).toBeLessThanOrEqual(cord * 1.06);
    // At a mark's first moment of burning the flare is no longer than what is burnt: nothing in the gap.
    const just = added(barrel(), COUNT - 0.01);
    expect(at(just, angleOf(COUNT - 1, 1) + (capA + gap / 2))).toEqual(BARE);
  });

  it('(iv) a mark\'s ends are round caps, standing or burnt, and the bare rim between two marks keeps its angle', () => {
    const whole = added(barrel());
    const none = added(barrel(), 0);
    for (let k = 0; k < COUNT; k++) for (const [s, way] of [[0, -1], [1, 1]] as const) {
      const a = angleOf(k, s);
      // On the line's middle, beyond the cap's middle: dark to the cap's tip and bare past it; pale within.
      expect(seen(whole, a, 0, way * cord * 0.4)).toBe('pale');
      expect(seen(whole, a, 0, way * (all / 2) * 0.9)).toBe('dark');
      expect(seen(whole, a, 0, way * (all / 2) * 1.1)).toBe('none');
      // The corner a square end would fill is bare: the cap is round.
      for (const side of [-1, 1]) {
        expect(seen(whole, a, side * (all / 2) * 0.8, way * (all / 2) * 0.8)).toBe('none');
        expect(seen(whole, a, side * (cord / 2) * 0.8, way * (cord / 2) * 0.8)).toBe('dark');
      }
      // The ash lies where the cord stood, tip to tip (the fuse's finding C5, MARKS 203): its round end is at
      // the cord's cap's tip, half the ash's breadth across, and bare past it.
      const tip = all / 2 - ash / 2;
      expect(seen(none, a, 0, way * (tip + (ash / 2) * 0.9))).toBe('ash');
      expect(seen(none, a, 0, way * (tip + (ash / 2) * 1.1))).toBe('none');
      for (const side of [-1, 1]) expect(seen(none, a, side * (ash / 2) * 0.8, way * (tip + (ash / 2) * 0.8))).toBe('none');
    }
    // The bare rim between two marks: the gap's own angle, from cap's tip to cap's tip; between two burnt
    // marks the same, and between a burnt one and a standing one.
    const steps = 2000;
    const bareAt = (parts: readonly Part[], k: number): number => {
      let bare = 0;
      for (let i = 0; i < steps; i++) if (seen(parts, TOP + (TURN / COUNT) * (k + i / steps - 0.5)) === 'none') bare++;
      return (bare / steps) * (TURN / COUNT);
    };
    expect(bareAt(whole, 0)).toBeCloseTo(gap, 2);
    for (let k = 0; k < COUNT; k++) expect(bareAt(none, k), `two burnt marks, the gap before mark ${k}`).toBeCloseTo(gap, 2);
    const one = added(barrel(), 1);
    for (let k = 0; k < COUNT; k++) expect(bareAt(one, k), `one mark left, the gap before mark ${k}`).toBeCloseTo(gap, 2);
    // A mark that burns: its ash reaches the tip its far cap had.
    const half = added(barrel(), COUNT - 0.5);
    const far = angleOf(COUNT - 1, 1);
    expect(seen(half, far, 0, all / 2 - (ash / 2) * 0.1)).toBe('ash');
    expect(seen(half, far, 0, all / 2 + (ash / 2) * 0.1)).toBe('none');
  });
});

describe('a mark that burns makes no shape of its own (the scene keeps a shape for every pair of numbers a piece of a circle is asked with: src/scenes/level/view.ts, `dynamicShape`)', () => {
  it('over every moment of a tell the marks ask the same few pieces of a circle, however finely the time is cut', () => {
    const asked = (moments: number): Set<string> => {
      const keys = new Set<string>();
      for (let i = 0; i <= moments; i++) {
        for (const p of added(barrel(), ((COUNT + 0.25) * i) / moments)) if (p.shape === 'sector' || p.shape === 'annulus') keys.add(`${p.shape}:${p.p0}:${p.p1}`);
      }
      return keys;
    };
    // The cord's dark, its pale and the ash, each in the lengths of the mark's run halved again and again, a half
    // disc, and the ash's one short piece on to the tip the cord's cap had (MARKS 203: the same at every moment).
    const most = 3 * (FUSE.halvings + 1) + 2;
    const coarse = asked(157);
    const fine = asked(1571);
    expect(fine.size).toBeLessThanOrEqual(most);
    expect(coarse.size).toBeLessThanOrEqual(most);
  });

  it('what the halved pieces leave of a burning cord and of its ash lies under the bead', () => {
    const least = ((span - capA * 2) * mid) / 2 ** FUSE.halvings;
    expect(least).toBeLessThan(beadR);
    // At many moments: the cord stands to the bead's very edge on its near side, and the ash to its edge behind the flare.
    for (let i = 1; i < 40; i++) {
      const s = i / 40 + 0.0037;
      const parts = added(barrel(), COUNT - 1 + s);
      const end = angleOf(COUNT - 1, s);
      const before = end - (beadR + w.surround * 1.05) / mid;
      expect(seen(parts, before, cord / 2 + w.surround / 2), `at ${s}`).toBe('dark');
      const behind = end + (flare + w.surround * 1.5) / mid;
      if (behind < angleOf(COUNT - 1, 1)) expect(seen(parts, behind), `at ${s}`).toBe('ash');
    }
  });
});

describe('every draining arc of the marks turns one way: what stands, stands from 12 o\'clock clockwise, and its end runs back to 12 o\'clock', () => {
  it('the lingering patch\'s arc and the fuse marks, a quarter and three quarters of the time gone', () => {
    const r = 0.7;
    const got = (spent: number): Part[] => {
      const rec = recorder(POINT_L, 0);
      paintPatch({ kind: 'round', x: AT.x, y: AT.y, r, hole: 0 }, spent, rec.sink);
      return rec.parts;
    };
    // The arc: the pale parts a patch wears while time is left and does not wear when it is spent.
    const plain = new Set(got(1).map((p) => JSON.stringify(p)));
    const arcOf = (spent: number): Part[] => got(spent).filter((p) => p.colour === n.palette.bright && !plain.has(JSON.stringify(p)));
    const lineAt = r + n.outsetL - Math.max(PATCH.arcInsetL, w.dark + w.pale + w.surround) - w.pale / 2;
    /** Whether a pale part of the patch's arc lies at so many turns clockwise from 12 o'clock, at any radius inside the two edges. */
    const patchAt = (spent: number, turn: number): boolean => reader(arcOf(spent))(AT.x + Math.cos(TOP + TURN * turn) * lineAt, AT.y + Math.sin(TOP + TURN * turn) * lineAt) > 0;
    expect(arcOf(0.5).length).toBeGreaterThan(0);
    const fuseAt = (left: number, turn: number): boolean => at(added(barrel(), left), TOP + TURN * turn).pale;
    for (const [gone, stands, burnt] of [[0.25, [0.1, 0.4, 0.6], [0.85, 0.95]], [0.75, [0.05, 0.15], [0.4, 0.6, 0.9]]] as const) {
      for (const turn of stands) {
        expect(patchAt(gone, turn), `the patch, ${gone} gone, at ${turn}`).toBe(true);
        expect(fuseAt(COUNT * (1 - gone), turn), `the fuses, ${gone} gone, at ${turn}`).toBe(true);
      }
      for (const turn of burnt) {
        expect(patchAt(gone, turn), `the patch, ${gone} gone, at ${turn}`).toBe(false);
        expect(fuseAt(COUNT * (1 - gone), turn), `the fuses, ${gone} gone, at ${turn}`).toBe(false);
      }
    }
  });
});

describe('what the word of the fuse does not change', () => {
  it('the strike is the mark\'s own strike, part for part: the fuses are burnt and the barrel bursts', () => {
    const live = { form: 'live', t: 1, endAt: LIVE_AT + 12 } as const;
    expect(paint(barrel(live), -0.1)).toEqual(paint(barrel({ ...live, mark: undefined }), -0.1));
  });

  it('a ring, a lane and a wedge with the word are painted as they are with none (the marks are a whole round mark\'s)', () => {
    const ring = { look: 'ring.Heavy', size: 3, size2: 2 };
    expect(paint(barrel(ring))).toEqual(paint(barrel({ ...ring, mark: undefined })));
    const lane = { look: 'capsule.Heavy', x2: AT.x + 2, y2: AT.y + 1, size: 0.3 };
    expect(paint(barrel(lane))).toEqual(paint(barrel({ ...lane, mark: 'lane' })));
  });

  it('the pale line above the bodies (R123) is the mark\'s pale edge alone: no fuse mark is laid a second time', () => {
    expect(paint(barrel({ line: true }), COUNT - 0.5)).toEqual(paint(barrel({ line: true, mark: undefined }), COUNT - 0.5));
  });

  it('an item or a sink that says no clock tells the time by the tell\'s own share among the marks, and throws nothing (a throw must never stop the picture)', () => {
    const bare = (it2: WorldItem): Part[] => {
      const got = recorder(POINT_L);
      const { now: _now, ...sink } = got.sink;
      hazard(it2, sink);
      return got.parts;
    };
    const cut = (parts: Part[], plain: Part[]): Part[] => parts.filter((p) => !plain.some((q) => JSON.stringify(q) === JSON.stringify(p)));
    for (const t of [0, 0.5, 1]) {
      const it2 = barrel({ t, liveAt: undefined });
      const marks = cut(bare(it2), bare({ ...it2, mark: undefined }));
      const byClock = added(barrel({ t }), COUNT * (1 - t));
      expect(marks, `at the share ${t}`).toEqual(byClock);
    }
    expect(() => bare(barrel({ t: Number.NaN, liveAt: Number.NaN }))).not.toThrow();
    expect(() => paint(barrel({ size: 0 }))).not.toThrow();
    expect(() => paint(barrel({ size: 0.05 }), 0.5)).not.toThrow();
  });
});
