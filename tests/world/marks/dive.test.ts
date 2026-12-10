// MARKS 184. THE LANDING RING OF A FLIER'S DIVE: ONE BREAK AND A TURNING PAIR (numbers.ts, DIVE; dive.ts).
// THE LEAD'S ORDER of Dec 9, 2026, 8:42 AM MT, on the second A1 sheet: "FORM 2, one break and two arrowheads
// ... ONE break, not the four turning breaks of FX6-6 ... THE CLOSE PAIR stands"; "The arrowheads ride INSIDE
// the rim, pointing the turn, at the size you laid (0.29 L long, 0.24 L across)"; "one whole turn clockwise at
// an even speed, home (the middle of the pair under the middle of the break) at the first and at the last
// step of the tell"; "THE BREAK AT 6 OCLOCK, the foot of the ring, not at 12"; "one turn in the 0.95 s of the
// tell (l.441)"; "You paint no shadow"; "the turning pair in; the growing head of today out of a Fliers Dive".
// THE PLAN: game-plan/ENEMIES-behaviours.md l.50 ("Ticks make one turn from a fixed rim notch and return to
// it as the dive starts"), l.441 ("Landing ring FX6-6, 0.95 s. Two bright ticks turn clockwise across a still
// outer edge"), l.443 ("0.28 s total, first 0.18 s is harmless downward movement"); game-plan/
// GAME-PLAN-settings.md l.136 ("A glyph's own size ... and every line weight are not scaled"), l.137 ("Every
// pale line is `Bright interior motion` at full strength, with the dark surround ... All of it lies inside
// the two edge lines. The order of painting is wash, fill, surround, pale lines, dark edge, pale edge"),
// l.103 (Reduce Motion: "a steady positional step at 0%, 50% and 90% of the authored tell ... with the
// endpoint reached at the same release event").
//
// THE LAW:
//   - the word asks, in the TELL of a whole round mark, the pair and the break IN PLACE of the disk's growing
//     head; the wash stays what it is without the word;
//   - the rim's two lines are broken ONCE, about 6 o'clock, over DIVE's length of the outline: nothing of the
//     two lines lies there; each end of the rim is closed in the dark over the dark line's breadth; the rest
//     of the rim is the plain ring's, dark outside and pale inside;
//   - the pair: two pale triangles at full strength, each DIVE's length long and DIVE's breadth across its
//     base, on one circle about the mark's middle, DIVE's step apart along it, each pointing clockwise along
//     that circle; each in the dark surround, whole about it, laid before it;
//   - all of the pair, its surround too, lies inside the two edge lines, and rides at them (touches the pale
//     edge's inner side);
//   - the order of painting: the surrounds, the pale triangles, the dark edge, the pale edge;
//   - the turn: the middle of the pair stands under the middle of the break at the tell's first step, goes
//     once round clockwise at an even speed, and is home again as the dive starts: with the rules' ticks,
//     the card's harmless descent before the mark goes live; it stands home through that descent. With no
//     clock the turn is the tell's own share;
//   - Reduce Motion: the pair stands at the turn's share of the data's three steps, and home once the turn is whole;
//   - the lengths are the same on a ring of every radius of the Flier's cards (0.90, 1.05, 1.15 L);
//   - nothing but the dark and the pale is laid over the wash: no shadow, no core, no glow;
//   - the strike, a ring with a hole, a lane, a cone, and a ring too small for the pair: as without the word.
//
// Written BEFORE the painter (red first). The items carry the word by hand: no builder writes it. No picture
// is read. The rings' places are the test's own.
import { describe, expect, it, vi } from 'vitest';
import type { LaidBox, WorldItem, WorldSink } from '../../../src/contracts/world';
import { settingNumber, views } from '../../../src/data/index';
import { DIVE, REDUCE_MOTION_BIT, chevronStep, diveDescentTicks, paintNumbers } from '../../../src/world/marks/numbers';
import { edgesLess, hazard, widths } from '../../../src/world/marks/paint';
import { item, outline, inPart, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The test's own: the length of a point in L, how near two numbers are one. */
const POINT_L = 1 / 96;
const EPS = 1e-6;
const TURN = Math.PI * 2;
const SIX = Math.PI / 2;
const AT = { x: 1.7, y: -0.9 };
const RADII = [0.9, 1.05, 1.15];

const n = paintNumbers();
const w = widths(n, POINT_L);
const BRIGHT = n.palette.bright;
const DARK = n.edge;

function ring(r: number, t: number, word: string | undefined, more: Partial<WorldItem> = {}): WorldItem {
  return item('hazard', { look: 'circle.Hit', form: 'tell', t, x: AT.x, y: AT.y, size: r, ...(word === undefined ? {} : { mark: word }), ...more } as Partial<WorldItem>);
}

/** What the game's painter lays of an item: its wash apart from the rest. */
function laid(it: WorldItem, now = 0): { parts: Part[]; wash: Part[] } {
  const rec = recorder(POINT_L, now);
  const sink = rec.sink as { -readonly [K in keyof WorldSink]: WorldSink[K] };
  const wash: Part[] = [];
  sink.wash = (shape, x, y, sx, sy, rot, colour, alpha, p0 = 0, p1 = 0) => { wash.push({ shape, x, y, sx, sy, rot, colour, alpha, p0, p1 }); };
  hazard(it, sink);
  return { parts: rec.parts, wash };
}

const key = (p: Part): string => [p.shape, p.x, p.y, p.sx, p.sy, p.rot, p.colour, p.alpha, p.p0, p.p1].map((v) => (typeof v === 'number' ? v.toFixed(9) : v)).join(' ');
const keys = (parts: readonly Part[]): string[] => parts.map(key);

/** The part that shows at a place: the last laid there; null where none lies. */
function top(parts: readonly Part[], x: number, y: number): Part | null {
  for (let i = parts.length - 1; i >= 0; i--) if (inPart(parts[i]!, x, y)) return parts[i]!;
  return null;
}
const at = (r: number, a: number): [number, number] => [AT.x + Math.cos(a) * r, AT.y + Math.sin(a) * r];
const tone = (parts: readonly Part[], r: number, a: number): string => {
  const p = top(parts, ...at(r, a));
  return p === null ? 'bare' : p.alpha === 1 && p.colour === DARK ? 'dark' : p.alpha === 1 && p.colour === BRIGHT ? 'pale' : 'other';
};
/** An angle held to (-pi, pi]. */
const near = (a: number): number => { const v = ((a + Math.PI) % TURN + TURN) % TURN - Math.PI; return v === -Math.PI ? Math.PI : v; };

/** The measures of a ring of the radius `r`, by the plan's words. */
function measures(r: number): { R: number; rin: number; breakHalf: number; capRad: number } {
  const R = r + n.outsetL;
  return { R, rin: R - w.dark - w.pale, breakHalf: DIVE.breakL / 2 / R, capRad: w.dark / R };
}

/** The pair of an item: its two pale triangles in the order of the turn (the one behind first), their circle, the pair's middle. */
function pairOf(parts: readonly Part[]): { heads: Part[]; angles: number[]; radius: number; middle: number; first: number; lastDark: number } {
  const heads = parts.filter((p) => p.shape === 'tri' && p.colour === BRIGHT && p.alpha === 1);
  expect(heads.length, 'two pale triangles').toBe(2);
  const polar = heads.map((p) => ({ p, r: Math.hypot(p.x - AT.x, p.y - AT.y), a: Math.atan2(p.y - AT.y, p.x - AT.x) }));
  // The one behind: the other stands a short way clockwise of it.
  if (near(polar[1]!.a - polar[0]!.a) < 0) polar.reverse();
  expect(polar[0]!.r).toBeCloseTo(polar[1]!.r, 9);
  const step = near(polar[1]!.a - polar[0]!.a);
  const rimAt = parts.findIndex((p) => p.shape === 'sector' && Math.abs(p.x - AT.x) < EPS && Math.abs(p.y - AT.y) < EPS);
  const first = Math.min(...heads.map((p) => parts.indexOf(p)));
  let lastDark = -1;
  parts.forEach((p, i) => { if (i < rimAt && p.colour === DARK) lastDark = i; });
  return { heads: polar.map((q) => q.p), angles: polar.map((q) => q.a), radius: polar[0]!.r, middle: near(polar[0]!.a + step / 2), first, lastDark };
}

/** Where the middle of the pair stands at a share of the turn. */
const home = (turn: number): number => near(SIX + TURN * turn);
// How far from the mark's middle a part reaches: an arrowhead by its three corners, a piece of the rim (a
// sector about the mark's middle) by its own radius, a disc or a box by its rim (raster.ts, outline).
function reach(p: Part): number {
  if (p.shape === 'tri') {
    const c = Math.cos(p.rot);
    const s = Math.sin(p.rot);
    return Math.max(...[[p.sx / 2, 0], [-p.sx / 2, p.sy / 2], [-p.sx / 2, -p.sy / 2]].map(([u, v]) => Math.hypot(p.x + u! * c - v! * s - AT.x, p.y + u! * s + v! * c - AT.y)));
  }
  if (p.shape === 'sector') {
    expect(Math.hypot(p.x - AT.x, p.y - AT.y)).toBeLessThan(EPS);
    return p.sx;
  }
  return Math.max(...outline(p, 96).map((q) => Math.hypot(q.x - AT.x, q.y - AT.y)));
}

describe('MARKS 184: the Landing ring of a Flier\'s Dive (numbers.ts, DIVE; dive.ts)', () => {
  it('the numbers are the lead\'s and the fixture\'s', () => {
    expect(DIVE.word).toBe('dive');
    expect(DIVE.headLongL).toBeCloseTo(0.29, 9);
    expect(DIVE.headAcrossL).toBeCloseTo(0.24, 9);
    // The fixture's notch: 22 degrees at 1.11 L (research/round6/tools/mark_paint.py, FX6-6): 0.43 L of the outline.
    expect(DIVE.breakL).toBeCloseTo((22 * Math.PI / 180) * 1.11, 9);
    expect(DIVE.breakL).toBeGreaterThan(0.42);
    expect(DIVE.breakL).toBeLessThan(0.44);
    expect(DIVE.breakAtDeg).toBe(90);
    expect(DIVE.pairStepL).toBeGreaterThan(DIVE.headLongL + 2 * w.surround);
    expect(DIVE.pairStepL).toBeLessThan(DIVE.headLongL * 1.5);
    // The harmless descent, the data's (ENEMIES-behaviours.md l.443, l.454: 0.18 s in both cards), in the rules' ticks.
    const hz = settingNumber('sim_step_hz');
    const cards = views.behaviourAttacks.cards as Record<string, { numbers: Record<string, number> } | undefined>;
    expect(cards['Dive, Flier']!.numbers['descent_s']).toBe(0.18);
    expect(cards['Echo Dive, elite Flier']!.numbers['descent_s']).toBe(0.18);
    expect(diveDescentTicks()).toBe(Math.round(0.18 * hz));
    expect(diveDescentTicks()).toBe(11);
  });

  it('the word takes the growing head out of the tell and leaves the wash as it is', () => {
    for (const r of RADII) for (const t of [0, 0.3, 0.77, 1]) {
      const plain = laid(ring(r, t, undefined));
      const dive = laid(ring(r, t, DIVE.word));
      expect(keys(dive.wash)).toEqual(keys(plain.wash));
      expect(plain.parts.some((p) => p.shape === 'discBig')).toBe(true);
      // Nothing but the dark and the pale at full strength: no core, no glow, no shadow.
      for (const p of dive.parts) {
        expect(p.alpha, `${p.shape} at full strength`).toBe(1);
        expect([DARK, BRIGHT], `${p.shape} is dark or pale`).toContain(p.colour);
      }
      expect(dive.parts.some((p) => p.shape === 'discBig' || p.shape === 'annulus' || p.shape === 'fade')).toBe(false);
    }
  });

  it('the rim is broken once, about 6 o\'clock, each end closed in the dark, and whole elsewhere', () => {
    for (const r of RADII) for (const t of [0.25, 0.6]) {
      const { R, breakHalf, capRad } = measures(r);
      const plain = laid(ring(r, t, undefined)).parts;
      // The rim alone: the pair is told apart by its place (it lies inside the two lines).
      const dive = laid(ring(r, t, DIVE.word)).parts;
      const outer = R - w.dark / 2;
      const inner = R - w.dark - w.pale / 2;
      let bare = 0;
      for (let k = -1800; k < 1800; k++) {
        const b = (k + 0.5) * (Math.PI / 1800);
        const a = SIX + b;
        expect(tone(plain, outer, a)).toBe('dark');
        expect(tone(plain, inner, a)).toBe('pale');
        const off = Math.abs(b);
        // A hair's breadth at each seam is not asked.
        if (Math.abs(off - breakHalf) < 1e-4 || Math.abs(off - breakHalf - capRad) < 1e-4) continue;
        if (off < breakHalf) {
          expect(tone(dive, outer, a), `the break at ${k}`).toBe('bare');
          expect(tone(dive, inner, a), `the break at ${k}`).toBe('bare');
          bare++;
        } else if (off < breakHalf + capRad) {
          expect(tone(dive, outer, a), `the end at ${k}`).toBe('dark');
          expect(tone(dive, inner, a), `the end at ${k}`).toBe('dark');
        } else {
          expect(tone(dive, outer, a), `the rim at ${k}`).toBe('dark');
          expect(tone(dive, inner, a), `the rim at ${k}`).toBe('pale');
        }
      }
      // The break's length along the outline, by the places counted.
      expect(bare * (Math.PI / 1800) * R).toBeGreaterThan(DIVE.breakL - 0.01);
      expect(bare * (Math.PI / 1800) * R).toBeLessThanOrEqual(DIVE.breakL + EPS);
      // Nothing of the mark lies outside the painted outline.
      for (const p of dive) expect(reach(p)).toBeLessThanOrEqual(R + EPS);
    }
  });

  it('the pair: two pale arrowheads of the said size, a step apart on one circle, pointing clockwise', () => {
    for (const r of RADII) for (const t of [0, 0.2, 0.5, 0.83]) {
      const pair = pairOf(laid(ring(r, t, DIVE.word)).parts);
      pair.heads.forEach((p, i) => {
        expect(p.sx).toBeCloseTo(DIVE.headLongL, 9);
        expect(p.sy).toBeCloseTo(DIVE.headAcrossL, 9);
        // The tip leads: a quarter turn on from the way out of the middle, the way the angle grows (clockwise, y down).
        expect(near(p.rot - (pair.angles[i]! + Math.PI / 2))).toBeCloseTo(0, 9);
      });
      expect(near(pair.angles[1]! - pair.angles[0]!) * pair.radius).toBeCloseTo(DIVE.pairStepL, 9);
    }
  });

  it('each arrowhead stands in its dark surround, and all of the pair lies inside the two edge lines, at them', () => {
    for (const r of RADII) for (const t of [0, 0.37, 0.5, 0.9]) {
      const { rin } = measures(r);
      const { parts } = laid(ring(r, t, DIVE.word));
      const pair = pairOf(parts);
      // The order of painting: the surrounds, the pale, the dark edge, the pale edge; and over both edge
      // lines, last, the two closed ends of the break (PICK 77: the plan's order names no closed end).
      const sectors = parts.map((p, i) => ({ p, i })).filter(({ p }) => p.shape === 'sector' && Math.abs(p.x - AT.x) < EPS && Math.abs(p.y - AT.y) < EPS);
      expect(sectors.length).toBeGreaterThanOrEqual(2);
      const rimAt = sectors[0]!.i;
      expect(pair.lastDark).toBeGreaterThanOrEqual(0);
      expect(pair.lastDark).toBeLessThan(pair.first);
      expect(Math.max(...pair.heads.map((p) => parts.indexOf(p)))).toBeLessThan(rimAt);
      const rim = parts.slice(rimAt);
      expect(rim.map((p) => p.shape)).toEqual(['sector', 'sector', 'sector', 'sector']);
      expect(rim.map((p) => p.colour)).toEqual([DARK, BRIGHT, DARK, DARK]);
      const own = parts.slice(0, rimAt);
      // Inside the two edge lines, and at them.
      const far = Math.max(...own.map(reach));
      expect(far).toBeLessThanOrEqual(rin + EPS);
      expect(far).toBeGreaterThan(rin - 1e-3);
      // The surround: about each arrowhead's three sides and three corners the dark shows, the surround's
      // breadth wide and no wider at a side's middle.
      for (const head of pair.heads) {        const c = Math.cos(head.rot);
        const s = Math.sin(head.rot);
        const world = (u: number, v: number): [number, number] => [head.x + u * c - v * s, head.y + u * s + v * c];
        const corners: [number, number][] = [[head.sx / 2, 0], [-head.sx / 2, head.sy / 2], [-head.sx / 2, -head.sy / 2]];
        // Its middle shows pale.
        expect(top(own, ...world(-head.sx / 6, 0))).toBe(head);
        for (let e = 0; e < 3; e++) {
          const [ax, ay] = corners[e]!;
          const [bx, by] = corners[(e + 1) % 3]!;
          const len = Math.hypot(bx - ax, by - ay);
          // The side's way out: off the triangle's own middle (-1/6 of its length, 0).
          let nx = (by - ay) / len;
          let ny = -(bx - ax) / len;
          if (nx * ((ax + bx) / 2 + head.sx / 6) + ny * ((ay + by) / 2) < 0) { nx = -nx; ny = -ny; }
          for (let k = 0; k <= 10; k++) {
            const u = ax + ((bx - ax) * k) / 10;
            const v = ay + ((by - ay) * k) / 10;
            const shown = top(own, ...world(u + nx * w.surround * 0.9, v + ny * w.surround * 0.9));
            expect(shown !== null && shown.colour === DARK && shown.alpha === 1, `the surround at side ${e}, ${k}`).toBe(true);
          }
          expect(top(own, ...world((ax + bx) / 2 + nx * w.surround * 1.1, (ay + by) / 2 + ny * w.surround * 1.1)), `no wider at side ${e}`).toBeNull();
          // About a corner: the way out of it from the triangle's middle.
          const out = Math.hypot(ax + head.sx / 6, ay);
          const corner = top(own, ...world(ax + ((ax + head.sx / 6) / out) * w.surround * 0.9, ay + (ay / out) * w.surround * 0.9));
          expect(corner !== null && corner.colour === DARK, `the surround at corner ${e}`).toBe(true);
        }
      }
    }
  });

  it('with no clock: home at the first step, once round clockwise at an even speed, home at the last', () => {
    for (const r of RADII) {
      const first = laid(ring(r, 0, DIVE.word)).parts;
      expect(near(pairOf(first).middle - SIX)).toBeCloseTo(0, 9);
      expect(keys(laid(ring(r, 1, DIVE.word)).parts)).toEqual(keys(first));
      // A quarter: 9 o'clock; the half: 12; three quarters: 3 (clockwise as the player sees it, y down).
      expect(near(pairOf(laid(ring(r, 0.25, DIVE.word)).parts).middle - Math.PI)).toBeCloseTo(0, 9);
      expect(near(pairOf(laid(ring(r, 0.5, DIVE.word)).parts).middle + Math.PI / 2)).toBeCloseTo(0, 9);
      expect(near(pairOf(laid(ring(r, 0.75, DIVE.word)).parts).middle)).toBeCloseTo(0, 9);
      for (let k = 1; k < 40; k++) expect(near(pairOf(laid(ring(r, k / 40, DIVE.word)).parts).middle - home(k / 40))).toBeCloseTo(0, 9);
      // The rim stands still: the same at every share.
      const rim = (parts: readonly Part[]): string[] => keys(parts.filter((p) => p.shape === 'sector'));
      for (const t of [0.1, 0.5, 0.99]) expect(rim(laid(ring(r, t, DIVE.word)).parts)).toEqual(rim(first));
    }
  });

  it('with the rules\' ticks: one turn over the tell alone, home as the dive starts and through the harmless descent', () => {
    const hz = settingNumber('sim_step_hz');
    const down = diveDescentTicks();
    // The Dive's tell (l.441), the Echo Dive's two (l.452): each with the descent before the mark is live.
    for (const tellS of [0.95, 1.12, 1.0]) {
      const tell = Math.round(tellS * hz);
      const whole = tell + down;
      const from = 4321;
      const at0 = keys(laid(ring(0.9, 0, DIVE.word, { liveAt: from + whole }), from).parts);
      for (let k = 0; k <= whole * 2; k++) {
        const now = from + k / 2;
        const t = Math.min(1, (now - from) / whole);
        const { parts } = laid(ring(0.9, t, DIVE.word, { liveAt: from + whole }), now);
        const turn = (now - from) / tell;
        if (turn >= 1) expect(keys(parts), `home at step ${k / 2} of ${whole}`).toEqual(at0);
        else expect(near(pairOf(parts).middle - home(turn)), `step ${k / 2} of ${whole}`).toBeCloseTo(0, 7);
      }
    }
  });

  it('Reduce Motion: the pair stands at the data\'s steps of the turn, and home once the turn is whole', () => {
    const more = { flags: REDUCE_MOTION_BIT };
    const first = keys(laid(ring(0.9, 0, DIVE.word, more)).parts);
    expect(first).toEqual(keys(laid(ring(0.9, 0, DIVE.word)).parts));
    for (let k = 0; k < 50; k++) {
      const t = k / 50;
      expect(near(pairOf(laid(ring(0.9, t, DIVE.word, more)).parts).middle - home(chevronStep(t))), `share ${t}`).toBeCloseTo(0, 9);
    }
    expect(keys(laid(ring(0.9, 1, DIVE.word, more)).parts)).toEqual(first);
    // With the ticks: the steps are of the turn, not of the mark's whole time.
    const down = diveDescentTicks();
    for (let k = 0; k <= 57 + down; k++) {
      const { parts } = laid(ring(0.9, k / (57 + down), DIVE.word, { ...more, liveAt: 900 + 57 + down }), 900 + k);
      if (k >= 57) expect(keys(parts)).toEqual(first);
      else expect(near(pairOf(parts).middle - home(chevronStep(k / 57))), `step ${k}`).toBeCloseTo(0, 7);
    }
  });

  it('the strike, a ring with a hole, a lane, a cone and a ring too small for the pair: as without the word', () => {
    const same = (make: (word: string | undefined) => WorldItem): void => {
      const a = laid(make(DIVE.word));
      const b = laid(make(undefined));
      expect(keys(a.parts)).toEqual(keys(b.parts));
      expect(keys(a.wash)).toEqual(keys(b.wash));
    };
    same((word) => ring(0.9, 1, word, { form: 'live' }));
    same((word) => ring(1.6, 0.4, word, { look: 'ring.Hit', size2: 0.5 }));
    same((word) => ring(0.4, 0.4, word, { look: 'capsule.Hit', x2: AT.x + 3, y2: AT.y + 1 }));
    same((word) => ring(2.2, 0.4, word, { look: 'sector.Hit', angle: 0.3, arc: 0.6 }));
    same((word) => ring(0.1, 0.4, word));
    // And the ring that holds it is not as without the word.
    expect(keys(laid(ring(0.9, 0.4, DIVE.word)).parts)).not.toEqual(keys(laid(ring(0.9, 0.4, undefined)).parts));
  });

  // THE MARK'S OTHER TWO LISTINGS (the contract, WorldItem.line and WorldItem.edges): the pale line laid a
  // second time, and the two edge lines laid above the weapons less the bodies' boxes. Each would close the
  // break again if it laid the whole rim.
  // ADDED Dec 9, 2026, after the first stills (MARKS 184, the same sha): on the upright phone ONE pale pixel
  // stood bare in the break beside a closed end: the pale line ended on the very line the closed end ends on,
  // and the screen's grid gave that pixel to the line. The pale line now ends under the middle of the closed end.
  it('the pale line ends under each closed end, on neither of its two edges', () => {
    for (const r of RADII) for (const t of [0, 0.5]) {
      const { breakHalf, capRad } = measures(r);
      const rim = laid(ring(r, t, DIVE.word)).parts.filter((p) => p.shape === 'sector' && Math.hypot(p.x - AT.x, p.y - AT.y) < EPS && p.alpha === 1);
      const pale = rim.filter((p) => p.colour === BRIGHT);
      expect(pale.length, 'one pale line').toBe(1);
      // Its end, as an angle from the foot of the ring.
      const end = Math.PI - pale[0]!.p0;
      expect(end, `r ${r}`).toBeGreaterThan(breakHalf + capRad * 0.25);
      expect(end, `r ${r}`).toBeLessThan(breakHalf + capRad * 0.75);
      // The dark line ends where the break begins, and the closed ends lie over the pale line's ends, after it.
      const dark = rim.filter((p) => p.colour === DARK);
      expect(dark.length).toBe(3);
      expect(Math.PI - dark[0]!.p0).toBeCloseTo(breakHalf, 9);
      expect(rim.indexOf(pale[0]!)).toBeLessThan(rim.indexOf(dark[1]!));
      for (const cap of dark.slice(1)) expect(cap.p0).toBeCloseTo(capRad / 2, 9);
    }
  });

  it('the pale line\'s own listing is broken too, its ends short of the closed ends; whole without the word', () => {
    for (const r of RADII) for (const t of [0, 0.4]) {
      const { R, breakHalf, capRad } = measures(r);
      const dive = laid(ring(r, t, DIVE.word, { line: true })).parts;
      const plain = laid(ring(r, t, undefined, { line: true })).parts;
      expect(dive.length).toBeGreaterThan(0);
      for (const p of dive) expect(p.colour).toBe(BRIGHT);
      for (let k = -1800; k < 1800; k++) {
        const b = (k + 0.5) * (Math.PI / 1800);
        const off = Math.abs(b);
        expect(tone(plain, R - w.dark - w.pale / 2, SIX + b)).toBe('pale');
        expect(tone(dive, R - w.dark / 2, SIX + b)).toBe('bare');
        if (Math.abs(off - breakHalf - capRad) < 1e-4) continue;
        expect(tone(dive, R - w.dark - w.pale / 2, SIX + b), `the line at ${k}`).toBe(off < breakHalf + capRad ? 'bare' : 'pale');
      }
    }
  });

  it('the edges\' listing above the weapons is broken too: by the fading box and by the steps of before', () => {
    for (const r of RADII) {
      const { R, breakHalf, capRad } = measures(r);
      // A body at the head of the ring, far from the break; and one standing on the break.
      const head: LaidBox = { x0: AT.x - 0.3, y0: AT.y - R - 0.3, x1: AT.x + 0.3, y1: AT.y - R + 0.3 };
      const foot: LaidBox = { x0: AT.x - 0.5, y0: AT.y + R - 0.3, x1: AT.x + 0.5, y1: AT.y + R + 0.3 };
      for (const steps of [3, 0]) for (const box of [head, foot]) {
        const rec = recorder(POINT_L, 0);
        edgesLess(ring(r, 0.4, DIVE.word, { line: true, edges: true }), rec.sink, [box], steps);
        const whole = recorder(POINT_L, 0);
        edgesLess(ring(r, 0.4, undefined, { line: true, edges: true }), whole.sink, [box], steps);
        expect(rec.parts.length).toBeGreaterThan(0);
        let closed = 0;
        for (let k = -600; k < 600; k++) {
          const b = (k + 0.5) * (Math.PI / 1800);
          const off = Math.abs(b);
          if (Math.abs(off - breakHalf) < 1e-4 || Math.abs(off - breakHalf - capRad) < 1e-4) continue;
          const outer = tone(rec.parts, R - w.dark / 2, SIX + b);
          const inner = tone(rec.parts, R - w.dark - w.pale / 2, SIX + b);
          if (off < breakHalf) {
            expect(outer, `the break at ${k}, ${steps} steps`).toBe('bare');
            expect(inner, `the break at ${k}, ${steps} steps`).toBe('bare');
            if (tone(whole.parts, R - w.dark / 2, SIX + b) !== 'bare') closed++;
          } else if (box === head) {
            // Far from the body: the rim as the first listing lays it.
            expect(outer, `the rim at ${k}, ${steps} steps`).toBe('dark');
            expect(inner, `the rim at ${k}, ${steps} steps`).toBe(off < breakHalf + capRad ? 'dark' : 'pale');
          }
        }
        // Without the word the same listing lays the rim there (where no body lies on it).
        if (box === head) expect(closed).toBeGreaterThan(0);
        for (const p of rec.parts) if (p.shape === 'sector' && Math.hypot(p.x - AT.x, p.y - AT.y) < EPS) expect(p.sx).toBeLessThanOrEqual(R + EPS);
      }
    }
  });

  // THE SAME PIXEL IN THE EDGES' LISTING (the lead's order of Dec 9, 2026, 10:08 AM MT, point 4: "one still at 300
  // percent of the break where the edges listing above a weapon draws it, and the same cure there if the pale
  // line ends bare"). MEASURED on the kept stills of 590289e7 (the upright phone, LA2, the rider standing in the
  // ring, the tell's tick 14): one pale pixel bare in the break beside the left closed end, at (846, 1134) of the
  // picture. With a body's box by the ring the listing is laid by the fading box (edge-fade.ts, fadedLine), whose
  // lines were laid to the break's own edge, the pale one too: MARKS 184 cured the first listing alone.
  // The fading box asks every stroke shape for shape the band's, so the band and both lines end under the
  // middle of the closed end, and the closed ends are laid over them, after.
  it('the edges\' listing ends its lines under each closed end too, on neither of its two edges, a body by the ring or none', () => {
    for (const r of RADII) {
      const { R, breakHalf, capRad } = measures(r);
      // A body at the head of the ring, far from the break; one at its side; and none.
      const head: LaidBox = { x0: AT.x - 0.3, y0: AT.y - R - 0.3, x1: AT.x + 0.3, y1: AT.y - R + 0.3 };
      const side: LaidBox = { x0: AT.x + R - 0.3, y0: AT.y - 0.3, x1: AT.x + R + 0.3, y1: AT.y + 0.3 };
      for (const steps of [3, 0]) for (const boxes of [[head], [side], []]) {
        const rec = recorder(POINT_L, 0);
        edgesLess(ring(r, 0.4, DIVE.word, { line: true, edges: true }), rec.sink, boxes, steps);
        const rim = rec.parts.filter((p) => p.shape === 'sector' && Math.hypot(p.x - AT.x, p.y - AT.y) < EPS);
        const pale = rim.filter((p) => p.colour === BRIGHT);
        expect(pale.length, `r ${r}, ${steps} steps, ${boxes.length} boxes`).toBeGreaterThan(0);
        // The pale line's two ends at the break, as angles from the foot of the ring: the nearest end on either side.
        const ends = pale.flatMap((p) => [near(p.rot - p.p0 - SIX), near(p.rot + p.p0 - SIX)]);
        const after = Math.min(...ends.filter((e) => e > 0));
        const before = Math.min(...ends.filter((e) => e < 0).map((e) => -e));
        for (const end of [after, before]) {
          expect(end, `r ${r}, ${steps} steps, ${boxes.length} boxes`).toBeGreaterThan(breakHalf + capRad * 0.25);
          expect(end, `r ${r}, ${steps} steps, ${boxes.length} boxes`).toBeLessThan(breakHalf + capRad * 0.75);
        }
        // The closed ends lie over those ends, laid after every line: the last two parts of the rim, whole.
        const caps = rim.slice(-2);
        for (const cap of caps) {
          expect(cap.colour).toBe(DARK);
          expect(cap.alpha).toBe(1);
          expect(cap.p0).toBeCloseTo(capRad / 2, 9);
          expect(Math.abs(near(cap.rot - SIX))).toBeCloseTo(breakHalf + capRad / 2, 9);
        }
      }
    }
  });
});
