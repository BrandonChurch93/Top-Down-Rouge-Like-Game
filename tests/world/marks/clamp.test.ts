// MARKS 198. THE CLAMP BOX'S TWO CLOSING SEAMS (numbers.ts, CLAMP, PICK 83; clamp.ts).
// THE PLAN: game-plan/ENEMIES-behaviours.md l.54 ("FX8-2 ... inward closing seams for Clamp ... Clamp
// squeezes toward its centreline in the card's fixed box (1.00 x 0.80 L for the Elite Shell Snap; a
// regular's 0.80 x 0.62 L hit box is not painted"), l.319 ("Clamp box, 0.75 s, with two bright longitudinal
// seams closing inward across the fixed rectangle"), l.330 ("Tell: 0.90 s Clamp box, full fixed footprint
// with two longitudinal seams pinching toward the middle"); game-plan/GAME-PLAN-settings.md l.136 ("a
// Clamp's two seams closing on the centreline ... What the fixture keeps at a set distance from the shape's
// edge keeps that distance, in L, from the painted outline ... every line weight [is] not scaled"), l.137
// ("Every pale line is `Bright interior motion` at full strength, with the dark surround ... All of it lies
// inside the two edge lines. The order of painting is wash, fill, surround, pale lines, dark edge, pale
// edge"), l.103 (Reduce Motion: "a steady positional step at 0%, 50% and 90% of the authored tell"); the
// fixture (research/round6/tools/mark_paint.py, FX8-2: on a card of 0.80 x 0.62 L two pale lines along its
// length, each from 0.11 L inside the one end to 0.11 L inside the other, 0.20 L from the middle line at
// the first stage, which is 0.11 L from the card's side, closing to 0.012 L from it).
//
// THE LAW:
//   - the contract's word `clamp` on a lane asks, in its TELL, the two seams IN PLACE of way B's band, its
//     head's line and its glow; the wash and the two edge lines stay what they are without the word;
//   - a seam: one pale stretch along the box's length, a pale line wide, over one dark stretch that holds
//     it with the surround's breadth on every side. Two of them, one to each side of the box's middle line,
//     as far from it the one as the other; both dark stretches are laid before both pale ones;
//   - THE RUN: at the tell's first frame each stands the fixture's 0.11 L inside the painted side, and no
//     nearer it than where its surround touches the side's pale edge line; AT RELEASE the two pale
//     stretches lie edge to edge on the middle line; between, evenly with the tell and never back;
//   - ITS LENGTH: each end keeps the fixture's 0.11 L from the painted end (and its surround clear of the
//     end's pale edge line), and beside the round of a painted corner it is as long as the corner leaves
//     its surround inside the two edge lines: a seam is never shorter at a later share than at an earlier;
//   - all of it lies inside the two edge lines;
//   - Reduce Motion: the seams stand where they stand at the data's step the tell has reached, and
//     together at release;
//   - the strike, a box too short for a seam of the data's least length at its first place, and the word
//     on a mark that is no lane: as without the word. It is never thrown for;
//   - a state that carries the word as its maker writes it (src/sim/enemies/splitter.ts: a capsule that
//     hurts, the card's rectangle in the mark) comes through the scene's model to the painter with nothing
//     handed by hand.
//
// Written BEFORE the painter (red first). No picture is read. The boxes' places are the test's own.
import { describe, expect, it, vi } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { DANGER_MARK_KINDS, addHazard, makeFixture, shapeBox } from '../../../src/sim/contract/index';
import type { WorldItem } from '../../../src/contracts/world';
import { CLAMP, REDUCE_MOTION_BIT, chevronStep, paintNumbers } from '../../../src/world/marks/numbers';
import { laneClamp } from '../../../src/world/marks/clamp';
import { hazard, widths } from '../../../src/world/marks/paint';
import type { Lay } from '../../../src/world/marks/shapes';
import { item, outline, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The test's own: the length of a point in L, how near two numbers are one. */
const POINT_L = 1 / 96;
const EPS = 1e-6;

const n = paintNumbers();
const w = widths(n, POINT_L);
const o = n.outsetL;
const CORE = n.palette.core;
const BRIGHT = n.palette.bright;
const DARK = n.edge;
/** The two edge lines' breadth, in from the painted outline. */
const LINES = w.dark + w.pale;
/** Half a seam's breadth with its surround. */
const H = w.pale / 2 + w.surround;
/** How near a painted end a seam's pale end may stand: the fixture's distance, and its surround clear of the end's pale edge line. */
const END = Math.max(CLAMP.endsL, LINES + w.surround);
/** The word of a lane with square ends that asks no form: what a Clamp wore before. */
const PLAIN = 'stampede';

/** A box of the test, as a rectangle: its middle, half its length from flat end to flat end, half its width, the way of its length. */
interface Rect { x: number; y: number; half: number; w: number; way: number }
const BOXES: Record<string, Rect> = {
  // The Elite Shell Snap (ENEMIES-behaviours.md l.332: "1.00 L long by 0.80 L wide").
  elite: { x: 2.1, y: -1.3, half: 0.5, w: 0.4, way: 0.4 },
  // A greater one's, the other way.
  great: { x: -3, y: 4, half: 0.9, w: 0.6, way: Math.PI },
  // Up the screen.
  up: { x: 0.5, y: 0.5, half: 0.5, w: 0.4, way: -Math.PI / 2 + 0.2 },
  // A long thin one.
  thin: { x: 5, y: 5, half: 3, w: 0.15, way: 2.6 },
  // A box a wall cut short.
  cut: { x: -1, y: -6, half: 0.3, w: 0.4, way: 1.1 },
};
const SHARES = [0, 0.2, 0.5, 0.77, 1];

/** The row the scene lists of a box (tests/world/marks/lane-whole.test.ts, rowOf): the capsule that lies in it, its half length, its way. */
function rowOf(r: Rect, more: Partial<WorldItem> = {}): WorldItem {
  const inner = Math.max(0, r.half - r.w);
  const ux = Math.cos(r.way);
  const uy = Math.sin(r.way);
  return {
    ...item('hazard', { look: 'capsule.Hit', form: 'tell', t: 0.5, x: r.x - ux * inner, y: r.y - uy * inner, x2: r.x + ux * inner, y2: r.y + uy * inner, size: r.w, size2: r.half, angle: r.way }),
    mark: CLAMP.word, ...more,
  } as WorldItem;
}

const laid = (it: WorldItem): Part[] => {
  const rec = recorder(POINT_L, 0);
  hazard(it, rec.sink);
  return rec.parts;
};
const same = (a: Part, b: Part): boolean => a.shape === b.shape && a.colour === b.colour && a.alpha === b.alpha
  && Math.abs(a.x - b.x) < EPS && Math.abs(a.y - b.y) < EPS && Math.abs(a.sx - b.sx) < EPS && Math.abs(a.sy - b.sy) < EPS && Math.abs(a.rot - b.rot) < EPS;
/** An angle held to (-pi/2, pi/2]: a stretch lies the same turned half round. */
const lean = (a: number): number => { const v = ((a % Math.PI) + Math.PI) % Math.PI; return v > Math.PI / 2 ? v - Math.PI : v; };

/** A place in a box's own frame: `a` along its way from its middle, `b` across it. */
const at = (r: Rect, a: number, b: number): [number, number] => [r.x + Math.cos(r.way) * a - Math.sin(r.way) * b, r.y + Math.sin(r.way) * a + Math.cos(r.way) * b];
/** A place of the picture in a box's own frame. */
const into = (r: Rect, x: number, y: number): { a: number; b: number } => ({
  a: (x - r.x) * Math.cos(r.way) + (y - r.y) * Math.sin(r.way),
  b: -(x - r.x) * Math.sin(r.way) + (y - r.y) * Math.cos(r.way),
});
/** How far a place lies inside the rectangle grown by `g` as a true offset (below 0: outside it). */
function inside(r: Rect, g: number, x: number, y: number): number {
  const p = into(r, x, y);
  const along = Math.abs(p.a) - r.half;
  const across = Math.abs(p.b) - r.w;
  const out = along > 0 || across > 0 ? Math.hypot(Math.max(along, 0), Math.max(across, 0)) : Math.max(along, across);
  return g - out;
}

/**
 * The front of a box's tell, apart from what every lane wears: the parts between the wash (the first
 * parts, the same with the word and without it) and the two edges (the last parts, the same too).
 */
function frontOf(r: Rect, t: number, word: string = CLAMP.word, more: Partial<WorldItem> = {}): Part[] {
  const mine = laid(rowOf(r, { t, mark: word, ...more }));
  const other = laid(rowOf(r, { t, mark: word === PLAIN ? CLAMP.word : PLAIN, ...more }));
  let head = 0;
  while (head < mine.length && head < other.length && same(mine[head]!, other[head]!)) head++;
  let tail = 0;
  while (tail < mine.length - head && tail < other.length - head && same(mine[mine.length - 1 - tail]!, other[other.length - 1 - tail]!)) tail++;
  return mine.slice(head, mine.length - tail);
}

// THE LAW in numbers (numbers.ts, CLAMP; the fixture's).
/** How far from the middle line a seam's middle stands at the tell's first frame, and at release. */
const firstOf = (r: Rect): number => Math.min(r.w + o - CLAMP.sideL, r.w + o - LINES - H);
const LAST = w.pale / 2;
const offsetAt = (r: Rect, t: number): number => firstOf(r) + (LAST - firstOf(r)) * t;
/** A seam's dark stretch on a box: its middle `b` from the middle line, its pale stretch `half` to each side of the box's middle. */
function surroundAt(r: Rect, b: number, half: number): Part {
  const [x, y] = at(r, 0, b);
  return { shape: 'box', x, y, sx: (half + w.surround) * 2, sy: H * 2, rot: r.way, colour: 0, alpha: 1, p0: 0, p1: 0 };
}
/** Whether a seam of that half length at that place lies, with its surround, inside the two edge lines. */
const clear = (r: Rect, b: number, half: number): boolean => outline(surroundAt(r, b, half)).every((q) => inside(r, o - LINES, q.x, q.y) >= -1e-10);
/**
 * Half the length of a seam at `b` from the middle line (found by halving, the test's own way): as long as
 * the fixture's distance from the painted ends leaves, and no longer than its surround lies inside the two
 * edge lines. Below 0: no seam can stand there.
 */
function longAt(r: Rect, b: number): number {
  let hi = r.half + o - END;
  if (hi < 0 || !clear(r, b, 0)) return -1;
  if (clear(r, b, hi)) return hi;
  let lo = 0;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (clear(r, b, mid)) lo = mid; else hi = mid;
  }
  return lo;
}
/** Whether a box holds the form: the seams have a run, and each is at least the data's least length where it first stands. */
const holds = (r: Rect): boolean => firstOf(r) - LAST >= w.pale && longAt(r, firstOf(r)) * 2 >= CLAMP.leastLongL;

/** The two seams of a front: its two dark stretches and its two pale ones, each pair the one to the box's left of its way first or not, as laid. */
function seamsOf(front: readonly Part[]): { dark: [Part, Part]; pale: [Part, Part] } {
  return { dark: [front[0]!, front[1]!], pale: [front[2]!, front[3]!] };
}

describe('MARKS 198: the Clamp box\'s two closing seams (numbers.ts, CLAMP; clamp.ts)', () => {
  it('the numbers are the fixture\'s and the word is the contract\'s', () => {
    expect(DANGER_MARK_KINDS as readonly string[]).toContain(CLAMP.word);
    expect(CLAMP.word).toBe('clamp');
    expect(CLAMP.inGame).toBe(true);
    // The fixture's card (0.80 x 0.62 L): its seams end 0.29 L from its middle and first stand 0.20 L from its middle line.
    expect(CLAMP.endsL).toBeCloseTo(0.8 / 2 - 0.29, 9);
    expect(CLAMP.sideL).toBeCloseTo(0.62 / 2 - 0.2, 9);
    expect(CLAMP.endsL).toBe(0.11);
    expect(CLAMP.sideL).toBe(0.11);
    // The game's tick is as long (numbers.ts, DIVE.headLongL): a seam shorter than it is a dash.
    expect(CLAMP.leastLongL).toBe(0.29);
  });

  it('the word takes the band, its head\'s line and its glow out of the tell and leaves the wash and the two edge lines as they are', () => {
    for (const name of ['elite', 'great', 'up', 'thin']) {
      const r = BOXES[name]!;
      for (const t of SHARES) {
        const mine = laid(rowOf(r, { t }));
        const plain = laid(rowOf(r, { t, mark: PLAIN }));
        const front = frontOf(r, t);
        const was = frontOf(r, t, PLAIN);
        // What is not the front is the same in both: the wash before it, the two edge lines after it.
        expect(mine.length - front.length, `${name} at ${t}`).toBe(plain.length - was.length);
        expect(mine.length - front.length, `${name} at ${t}: the wash and the two edge lines`).toBeGreaterThanOrEqual(3);
        // The front: two dark stretches, then two pale ones; nothing else, and nothing in the core's colour.
        expect(front.length, `${name} at ${t}`).toBe(4);
        const { dark, pale } = seamsOf(front);
        for (const p of dark) expect([p.shape, p.colour, p.alpha], `${name} at ${t}: a surround`).toEqual(['box', DARK, 1]);
        for (const p of pale) expect([p.shape, p.colour, p.alpha], `${name} at ${t}: a pale seam`).toEqual(['box', BRIGHT, 1]);
        expect(front.some((p) => p.colour === CORE), `${name} at ${t}: a band`).toBe(false);
        if (t > 0) expect(was.some((p) => p.colour === CORE), `${name} at ${t}: no band without the word`).toBe(true);
      }
    }
  });

  it('a seam: one pale stretch along the box\'s length, a pale line wide, in a dark one that holds it with the surround on every side; two of them, as far from the middle line the one as the other', () => {
    for (const name of ['elite', 'great', 'up', 'thin']) {
      const r = BOXES[name]!;
      for (const t of SHARES) {
        const { dark, pale } = seamsOf(frontOf(r, t));
        const places = pale.map((p) => into(r, p.x, p.y));
        for (let i = 0; i < 2; i++) {
          const p = pale[i]!;
          const d = dark[i]!;
          expect(p.sy, `${name} at ${t}: a pale line wide`).toBeCloseTo(w.pale, 9);
          expect(lean(p.rot - r.way), `${name} at ${t}: along the box's length`).toBeCloseTo(0, 9);
          // On the box's middle across its length.
          expect(places[i]!.a, `${name} at ${t}`).toBeCloseTo(0, 6);
          // Its surround: the same middle and way, the surround's breadth more on every side.
          expect(Math.hypot(d.x - p.x, d.y - p.y), `${name} at ${t}`).toBeLessThan(EPS);
          expect(lean(d.rot - p.rot), `${name} at ${t}`).toBeCloseTo(0, 9);
          expect(d.sx, `${name} at ${t}`).toBeCloseTo(p.sx + w.surround * 2, 9);
          expect(d.sy, `${name} at ${t}`).toBeCloseTo(p.sy + w.surround * 2, 9);
        }
        // One to each side, the same distance out, the same length.
        expect(places[0]!.b * places[1]!.b, `${name} at ${t}: both on one side`).toBeLessThan(0);
        expect(Math.abs(places[0]!.b), `${name} at ${t}`).toBeCloseTo(Math.abs(places[1]!.b), 6);
        expect(pale[0]!.sx, `${name} at ${t}`).toBeCloseTo(pale[1]!.sx, 9);
      }
    }
  });

  it('the run: from the fixture\'s distance inside the painted side (no nearer than its surround on the pale edge line) to edge on edge on the middle line at release, evenly and never back', () => {
    for (const name of ['elite', 'great', 'up', 'thin']) {
      const r = BOXES[name]!;
      let before = Infinity;
      for (const t of [0, 0.1, 0.2, 0.35, 0.5, 0.77, 0.9, 1]) {
        const { pale } = seamsOf(frontOf(r, t));
        const b = Math.abs(into(r, pale[0]!.x, pale[0]!.y).b);
        expect(b, `${name} at ${t}`).toBeCloseTo(offsetAt(r, t), 6);
        expect(b, `${name} at ${t}: back`).toBeLessThan(before);
        before = b;
      }
      // The first frame: 0.11 L inside the painted side, or where the surround touches the pale edge line's inner side.
      const first = Math.abs(into(r, seamsOf(frontOf(r, 0)).pale[0]!.x, seamsOf(frontOf(r, 0)).pale[0]!.y).b);
      expect(r.w + o - first, name).toBeGreaterThanOrEqual(CLAMP.sideL - EPS);
      expect(r.w + o - LINES - (first + H), name).toBeGreaterThanOrEqual(-EPS);
      expect(Math.min(r.w + o - first - CLAMP.sideL, r.w + o - LINES - (first + H)), `${name}: farther in than either asks`).toBeLessThan(EPS);
      // Release: the two pale stretches edge to edge on the middle line.
      const last = seamsOf(frontOf(r, 1)).pale.map((p) => into(r, p.x, p.y).b).sort((a, b) => a - b);
      expect(last[0]! + w.pale / 2, name).toBeCloseTo(0, 6);
      expect(last[1]! - w.pale / 2, name).toBeCloseTo(0, 6);
    }
  });

  it('its length: each end the fixture\'s distance from the painted end, and beside the round of a painted corner as long as the corner leaves its surround inside the two edge lines; never shorter later', () => {
    for (const name of ['elite', 'great', 'up', 'thin']) {
      const r = BOXES[name]!;
      let before = 0;
      for (const t of [0, 0.1, 0.2, 0.35, 0.5, 0.77, 0.9, 1]) {
        const { pale } = seamsOf(frontOf(r, t));
        const want = longAt(r, offsetAt(r, t)) * 2;
        expect(want, `${name} at ${t}`).toBeGreaterThan(0);
        // To 0.00005 L. EDITED AFTER THE PAINTER'S FIRST RUN (out/work/marks/a5/green1.log: 1 failed of 12, at
        // the first frame alone, by 0.000017 L): where a seam first stands its surround's corner touches the
        // round of the painted corner at the round's very top, and there this file's halving is only as near
        // as the root of its own hair (`clear`: 1e-10 L across is 0.0000087 L along).
        for (const p of pale) expect(p.sx, `${name} at ${t}`).toBeCloseTo(want, 4);
        expect(pale[0]!.sx, `${name} at ${t}: shorter than before`).toBeGreaterThanOrEqual(before - EPS);
        before = pale[0]!.sx;
      }
      // Once inside the card's own breadth: the painted length less the fixture's distance at each end
      // (no nearer than its surround clear of the end's pale edge line).
      expect(seamsOf(frontOf(r, 1)).pale[0]!.sx, name).toBeCloseTo((r.half + o - END) * 2, 9);
      // Where it first stands, beside the corners' round: shorter, and no shorter than the card less its surround at each end.
      const first = seamsOf(frontOf(r, 0)).pale[0]!.sx;
      expect(first, name).toBeLessThan((r.half + o - END) * 2);
      expect(first, name).toBeGreaterThanOrEqual((r.half - w.surround) * 2 - EPS);
    }
  });

  it('all of the front lies inside the two edge lines, at every share of the tell', () => {
    for (const name of ['elite', 'great', 'up', 'thin']) {
      const r = BOXES[name]!;
      for (const t of [0, 0.05, 0.1, 0.2, 0.3, 0.5, 0.77, 1]) {
        const front = frontOf(r, t);
        expect(front.length, `${name} at ${t}`).toBe(4);
        for (const p of front) for (const q of outline(p)) expect(inside(r, o - LINES, q.x, q.y), `${name} at ${t}: a stretch beyond the pale edge line`).toBeGreaterThanOrEqual(-EPS);
        // And each pale end the fixture's distance from the painted outline's end.
        for (const p of seamsOf(front).pale) expect(r.half + o - p.sx / 2, `${name} at ${t}`).toBeGreaterThanOrEqual(CLAMP.endsL - EPS);
      }
    }
  });

  it('Reduce Motion: the seams stand where they stand at the data\'s step the tell has reached, and together at release', () => {
    const r = BOXES.elite!;
    const seen = new Set<string>();
    for (const t of [0, 0.1, 0.49, 0.5, 0.6, 0.89, 0.9, 0.99]) {
      const stepped = frontOf(r, t, CLAMP.word, { flags: REDUCE_MOTION_BIT });
      const stands = frontOf(r, chevronStep(t));
      expect(stepped.length, `${t}`).toBe(4);
      expect(stepped.length, `${t}`).toBe(stands.length);
      stepped.forEach((p, i) => expect(same(p, stands[i]!), `${t}: part ${i}`).toBe(true));
      seen.add(Math.abs(into(r, stepped[2]!.x, stepped[2]!.y).b).toFixed(6));
    }
    expect(seen.size, 'the seams\' places').toBe(3);
    const end = frontOf(r, 1, CLAMP.word, { flags: REDUCE_MOTION_BIT });
    const whole = frontOf(r, 1);
    expect(end.length).toBe(4);
    end.forEach((p, i) => expect(same(p, whole[i]!), `release: part ${i}`).toBe(true));
    // And without the bit a share between two steps is its own place.
    expect(Math.abs(into(r, frontOf(r, 0.7)[2]!.x, frontOf(r, 0.7)[2]!.y).b)).toBeCloseTo(offsetAt(r, 0.7), 6);
  });

  it('the strike is every lane\'s: the whole footprint filled, no seam', () => {
    for (const name of Object.keys(BOXES)) {
      const r = BOXES[name]!;
      const mine = laid(rowOf(r, { form: 'live', t: 1 }));
      const plain = laid(rowOf(r, { form: 'live', t: 1, mark: PLAIN }));
      expect(mine.length, name).toBeGreaterThan(0);
      expect(mine.length, name).toBe(plain.length);
      mine.forEach((p, i) => expect(same(p, plain[i]!), `${name}: part ${i}`).toBe(true));
    }
  });

  it('a box too short for a seam of the least length where it first stands wears way B\'s band: never a tell without a front', () => {
    expect(holds(BOXES.cut!)).toBe(true);
    let held = 0;
    let band = 0;
    for (const half of [0.02, 0.06, 0.1, 0.15, 0.17, 0.18, 0.2, 0.3]) {
      const r = { ...BOXES.cut!, half };
      for (const t of [0, 0.4, 1]) {
        const mine = laid(rowOf(r, { t }));
        const plain = laid(rowOf(r, { t, mark: PLAIN }));
        if (holds(r)) {
          held++;
          const front = frontOf(r, t);
          expect(front.length, `${half} at ${t}: no seams`).toBe(4);
          expect(seamsOf(front).pale[0]!.sx, `${half} at ${t}`).toBeGreaterThanOrEqual(CLAMP.leastLongL - EPS);
          for (const p of front) for (const q of outline(p)) expect(inside(r, o - LINES, q.x, q.y), `${half} at ${t}`).toBeGreaterThanOrEqual(-EPS);
        } else {
          band++;
          expect(mine.length, `${half} at ${t}`).toBe(plain.length);
          mine.forEach((p, i) => expect(same(p, plain[i]!), `${half} at ${t}: part ${i}`).toBe(true));
          if (t > 0) expect(mine.some((p) => p.colour === CORE), `${half} at ${t}: a tell without a front`).toBe(true);
        }
      }
    }
    expect(held, 'boxes that hold it').toBeGreaterThan(0);
    expect(band, 'boxes that do not').toBeGreaterThan(0);
  });

  it('the word on a mark that is no lane changes nothing, and it is never thrown for', () => {
    for (const more of [{ look: 'circle.Hit', size: 1.4 }, { look: 'ring.Hit', size: 3, size2: 1 }, { look: 'sector.Hit', size: 2, angle: 0.3, arc: 0.5 }] as Partial<WorldItem>[]) {
      for (const t of [0, 0.5, 1]) {
        const said = laid(item('hazard', { form: 'tell', t, x: 1, y: 2, ...more, mark: CLAMP.word } as Partial<WorldItem>));
        const plain = laid(item('hazard', { form: 'tell', t, x: 1, y: 2, ...more } as Partial<WorldItem>));
        expect(said.length, `${more.look} at ${t}`).toBe(plain.length);
        said.forEach((p, i) => expect(same(p, plain[i]!), `${more.look} at ${t}: part ${i}`).toBe(true));
      }
    }
    const r = BOXES.elite!;
    for (const more of [{ t: NaN }, { size: NaN }, { size: 0 }, { x2: NaN }, { size2: NaN }, { angle: NaN }, { size2: Infinity }] as Partial<WorldItem>[]) {
      expect(() => laid(rowOf(r, more)), JSON.stringify(more)).not.toThrow();
    }
    // A share that is no number is the tell's first frame.
    const first = frontOf(r, 0);
    const none = frontOf(r, NaN);
    expect(first.length).toBe(4);
    expect(none.length).toBe(first.length);
    none.forEach((p, i) => expect(same(p, first[i]!), `part ${i}`).toBe(true));
  });

  // ADDED AFTER THE PAINTER (Dec 9, 2026, 3:48 PM MT), by its controls: a lane whose row carries the word is
  // square-ended always (paint.ts, squareEnded: the data has no round-ended term of the word), and a strike's
  // row asks no form (paint.ts, clampOf), so through `hazard` neither a capsule nor a strike can reach the
  // child. Its own word is asked here by hand.
  it('the child itself says no to a lane with round ends and lays nothing; the same lane with square ends it takes', () => {
    const c = { kind: 'lane', x: 1, y: -2, x2: 3.5, y2: -0.5, r: 0.4 } as const;
    for (const t of [0, 0.5, 1]) {
      for (const square of [false, true]) {
        const rec = recorder(POINT_L, 0);
        const lay = (colour: number): Lay => (shape, x, y, sx, sy, rot) => rec.sink.add(shape, x, y, sx, sy, rot, colour, 1);
        const card = square ? { ...c, square: true } : c;
        expect(laneClamp(card, t, lay(DARK), lay(BRIGHT), o, LINES, w.pale, w.surround, { stepped: false }), `${square} at ${t}`).toBe(square);
        expect(rec.parts.length, `${square} at ${t}`).toBe(square ? 4 : 0);
      }
    }
  });

  for (const reduce of [false, true]) {
    it(`a state that carries the word as its maker writes it${reduce ? ', Reduce Motion on in the scene' : ''}: the scene's item says it and the painter lays the two seams, nothing handed by hand`, () => {
      const f = makeFixture();
      const tick = f.state.clock.tick;
      const mid = { x: f.state.rider.pos.x + 2, y: f.state.rider.pos.y + 1 };
      const way = 0.7;
      const [ux, uy] = [Math.cos(way), Math.sin(way)];
      const [half, wide] = [0.5, 0.4];
      const ticks = 54;
      const share = 0.6;
      const liveAt = tick + Math.round(ticks * (1 - share));
      // As src/sim/enemies/splitter.ts writes an Elite Shell Snap: the capsule that lies in the box hurts; the card's own rectangle is the mark.
      const row = addHazard(f.state, {
        ownerId: -1, owner: 'enemies', attack: 'Elite Shell Snap', class: 'Hit', phase: 'tell',
        shape: { kind: 'capsule', x0: mid.x - ux * (half - wide), y0: mid.y - uy * (half - wide), x1: mid.x + ux * (half - wide), y1: mid.y + uy * (half - wide), r: wide },
        tellAt: liveAt - ticks, liveAt, endAt: liveAt + 7, once: true, own: {},
        mark: { kind: CLAMP.word, shape: shapeBox(mid.x - ux * half, mid.y - uy * half, mid.x + ux * half, mid.y + uy * half, wide), from: liveAt - ticks },
      });
      const model = new SceneModel();
      if (reduce) model.setReduceMotion(true);
      model.tick(f.state, []);
      // The mark's first listing, ON THE GROUND: less its listing once more as its pale edge line and as its
      // edges over the weapons' shapes (src/contracts/world.ts, WorldItem.line, WorldItem.edges).
      const items = model.list(f.state, 0).filter((it) => it.kind === 'hazard' && it.id === row.id && it.edges !== true && it.line !== true).map((it) => ({ ...it }) as unknown as WorldItem);
      expect(items.length).toBe(1);
      const seen = items[0]!;
      expect(seen.mark).toBe(CLAMP.word);
      expect(seen.form).not.toBe('live');
      expect((seen.flags & REDUCE_MOTION_BIT) !== 0).toBe(reduce);
      expect(seen.t).toBeGreaterThan(0.5);
      expect(seen.t).toBeLessThan(0.7);
      const parts = laid(seen);
      // The two seams: the pale stretches along the box's way at the share the scene says (stepped with Reduce Motion).
      const r: Rect = { x: mid.x, y: mid.y, half, w: wide, way };
      const b = offsetAt(r, reduce ? chevronStep(seen.t) : seen.t);
      const long = longAt(r, b) * 2;
      for (const side of [-1, 1]) {
        const [x, y] = at(r, 0, side * b);
        const seam = parts.filter((p) => p.shape === 'box' && p.colour === BRIGHT && p.alpha === 1 && Math.abs(p.sy - w.pale) < EPS && Math.hypot(p.x - x, p.y - y) < 1e-4);
        expect(seam.length, `side ${side}`).toBe(1);
        expect(seam[0]!.sx, `side ${side}`).toBeCloseTo(long, 4);
        expect(lean(seam[0]!.rot - way), `side ${side}`).toBeCloseTo(0, 6);
      }
      // No band: the same item without the word wears one.
      const plain = laid({ ...seen, mark: PLAIN });
      expect(plain.some((p) => p.colour === CORE && Math.min(p.sx, p.sy) >= wide)).toBe(true);
      expect(parts.some((p) => p.colour === CORE && Math.min(p.sx, p.sy) >= wide)).toBe(false);
    });
  }
});
