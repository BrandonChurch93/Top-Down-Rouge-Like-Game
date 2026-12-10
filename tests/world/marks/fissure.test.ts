// MARKS 196. THE FISSURE'S CRACK AND ITS PALE HEAD (numbers.ts, FISSURE, PICK 81; fissure.ts).
// THE PLAN: game-plan/ENEMIES-behaviours.md l.467 (Erupt, Burrower: "Tell: Fissure strip, 0.95 s. An
// outward-travelling bright fault runs along its long axis from the seam inside a fixed rectangular
// footprint"), l.54 ("lengthwise sweep for Fissure ... with a separate pale head"); game-plan/GAME-PLAN-
// settings.md l.134 ("a fissure's cracks ... fills the painted footprint"), l.136 ("a Fissure's crack and
// pale head ... the same share of the painted footprint's length ... an angle is not changed. What the
// fixture keeps at a set distance from the shape's edge keeps that distance, in L, from the painted outline.
// A glyph's own size ... and every line weight are not scaled"), l.137 ("a Fissure's crack ... `Core stroke`
// at 0.82 strength. Every pale line is `Bright interior motion` at full strength, with the dark surround ...
// All of it lies inside the two edge lines. The order of painting is wash, fill, surround, pale lines, dark
// edge, pale edge"), l.103 (Reduce Motion: "a steady positional step at 0%, 50% and 90% of the authored
// tell"); the fixture (research/round6/tools/mark_paint.py, FX8-3).
//
// THE LAW:
//   - the contract's word `fissure` on a lane asks, in its TELL, the crack and the head IN PLACE of way B's
//     band, its head's line and its glow; the wash and the two edge lines stay what they are without the word;
//   - the crack: the fixture's seven places joined by six straight stretches as wide as a pale line, in the
//     core's colour at the plan's stripe strength, fixed and whole at every share of the tell; its two ends
//     keep the fixture's 0.09 L and 0.14 L from the painted outline's two ends, and never less than the two
//     edge lines' breadth and half the crack's own line (its flat end clear of them); between them the places are
//     spread as the fixture's, across by the same ratio as along (no angle changed), on a strip too narrow
//     for that as far across as the two edge lines leave; at each of the five bends the outer corner is
//     filled flat by one triangle whose tip is the bend;
//   - the head: one pale stretch, the fixture's slash at its own size and its own lean to the strip's way,
//     over one dark stretch that holds it with the surround's breadth on every side, on the strip's middle
//     line. ITS RUN: from the place the fixture's head has on its card at the tell's first frame, 0.285 L
//     from the CARD's first end (the seam of a Burrower's strip within 0.065 L: l.466, l.467 "from the
//     seam"), to where its surround touches the far end's pale edge line AT RELEASE; evenly with the tell
//     and never back. EDITED BEFORE ANY SHA (3:00 PM MT, Dec 9, 2026): the first writing of this file asked the
//     fixture's share (0.15 to 0.845) of the PAINTED length, which put the head's first place 0.39 L behind
//     the seam, under the body that comes up there, and its last short of the far end at release; the red
//     of this writing against the painter of the first is out/work/marks/a3/red3.log;
//   - all of it lies inside the two edge lines;
//   - Reduce Motion: the head stands where it stands at the data's step the tell has reached; the crack as ever;
//   - the strike, a strip whose head's run is shorter than the head is long, and the word on a mark that
//     is no lane: as without the word. It is never thrown for;
//   - a state that carries the word as its makers write it (a capsule that hurts, the strip's box in the
//     mark) comes through the scene's model to the painter with nothing handed by hand.
//
// Written BEFORE the painter (red first). No picture is read. The strips' places are the test's own.
import { describe, expect, it, vi } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { DANGER_MARK_KINDS, addHazard, makeFixture, shapeBox } from '../../../src/sim/contract/index';
import type { WorldItem } from '../../../src/contracts/world';
import { FISSURE, REDUCE_MOTION_BIT, chevronStep, paintNumbers } from '../../../src/world/marks/numbers';
import { hazard, widths } from '../../../src/world/marks/paint';
import { item, outline, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The test's own: the length of a point in L, how near two numbers are one. */
const POINT_L = 1 / 96;
const EPS = 1e-6;
const TURN = Math.PI * 2;

const n = paintNumbers();
const w = widths(n, POINT_L);
const o = n.outsetL;
const CORE = n.palette.core;
const BRIGHT = n.palette.bright;
const DARK = n.edge;
/** The two edge lines' breadth, in from the painted outline. */
const LINES = w.dark + w.pale;
/**
 * How near a painted end the crack's end place may stand: the two edge lines and half its own line, so that
 * its flat end, however the stretch leans, is clear of the pale edge line. EDITED AFTER THE PAINTER'S FIRST
 * RUN (two of this file's own laws could not both hold: the first writing asked the fixture's 0.09 L at the
 * first end, which is the two edge lines' own breadth, AND every corner inside them; the first stretch
 * leans, and its flat end's corner then lay 0.0056 L under the pale edge line: out/work/marks/a3/green1.log).
 */
const CLEAR = LINES + w.pale / 2;
/** The word of a lane with square ends that asks no form: what a Fissure wore before. */
const PLAIN = 'stampede';

/** A strip of the test, as a rectangle: its middle, half its length from flat end to flat end, half its width, the way of its length. */
interface Rect { x: number; y: number; half: number; w: number; way: number }
const STRIPS: Record<string, Rect> = {
  // Erupt (ENEMIES-behaviours.md l.469: "1.90 x 0.65 L"), and the tougher one's ("2.20 x 0.72").
  erupt: { x: 2.1, y: -1.3, half: 0.95, w: 0.325, way: 0.4 },
  tougher: { x: -3, y: 4, half: 1.1, w: 0.36, way: Math.PI },
  // Double Break's first (l.478: "2.40 x 0.80"), up the screen.
  doubleBreak: { x: 0.5, y: 0.5, half: 1.2, w: 0.4, way: -Math.PI / 2 + 0.2 },
  // A long thin branch: too narrow for the crack at its own ratio.
  branch: { x: 5, y: 5, half: 6, w: 0.1, way: 2.6 },
  // A strip a wall cut short.
  cut: { x: -1, y: -6, half: 0.3, w: 0.325, way: 1.1 },
};
const SHARES = [0, 0.2, 0.5, 0.77, 1];

/** The row the scene lists of a box (tests/world/marks/lane-whole.test.ts, rowOf): the capsule that lies in it, its half length, its way. */
function rowOf(r: Rect, more: Partial<WorldItem> = {}): WorldItem {
  const inner = Math.max(0, r.half - r.w);
  const ux = Math.cos(r.way);
  const uy = Math.sin(r.way);
  return {
    ...item('hazard', { look: 'capsule.Hit', form: 'tell', t: 0.5, x: r.x - ux * inner, y: r.y - uy * inner, x2: r.x + ux * inner, y2: r.y + uy * inner, size: r.w, size2: r.half, angle: r.way }),
    mark: FISSURE.word, ...more,
  } as WorldItem;
}

const laid = (it: WorldItem): Part[] => {
  const rec = recorder(POINT_L, 0);
  hazard(it, rec.sink);
  return rec.parts;
};
const same = (a: Part, b: Part): boolean => a.shape === b.shape && a.colour === b.colour && a.alpha === b.alpha
  && Math.abs(a.x - b.x) < EPS && Math.abs(a.y - b.y) < EPS && Math.abs(a.sx - b.sx) < EPS && Math.abs(a.sy - b.sy) < EPS && Math.abs(a.rot - b.rot) < EPS;
/** An angle held to (-pi, pi]. */
const near = (a: number): number => { const v = ((a + Math.PI) % TURN + TURN) % TURN - Math.PI; return v === -Math.PI ? Math.PI : v; };

/** A place in a strip's own frame: `a` along its way from its middle, `b` across it. */
const at = (r: Rect, a: number, b: number): [number, number] => [r.x + Math.cos(r.way) * a - Math.sin(r.way) * b, r.y + Math.sin(r.way) * a + Math.cos(r.way) * b];
/** A place of the picture in a strip's own frame. */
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
 * The front of a strip's tell, apart from what every lane wears: the parts between the wash (the first
 * parts, the same with the word and without it) and the two edges (the last parts, the same too).
 */
function frontOf(r: Rect, t: number, word: string = FISSURE.word, more: Partial<WorldItem> = {}): Part[] {
  const mine = laid(rowOf(r, { t, mark: word, ...more }));
  const other = laid(rowOf(r, { t, mark: word === PLAIN ? FISSURE.word : PLAIN, ...more }));
  let head = 0;
  while (head < mine.length && head < other.length && same(mine[head]!, other[head]!)) head++;
  let tail = 0;
  while (tail < mine.length - head && tail < other.length - head && same(mine[mine.length - 1 - tail]!, other[other.length - 1 - tail]!)) tail++;
  return mine.slice(head, mine.length - tail);
}

// THE LAW in numbers (numbers.ts, FISSURE; the fixture's).
const FIRST = FISSURE.crack[0]!;
const LAST = FISSURE.crack[FISSURE.crack.length - 1]!;
const SPAN = LAST[0] - FIRST[0];
const MOST = Math.max(...FISSURE.crack.map(([, y]) => Math.abs(y)));
/** The painted length of a strip, and the place of its painted first end along it from its middle. */
const paintedOf = (r: Rect): { long: number; back: number } => ({ long: (r.half + o) * 2, back: -(r.half + o) });
/** The crack's places on a strip, in its own frame. */
function crackOf(r: Rect): { a: number; b: number }[] {
  const { long, back } = paintedOf(r);
  const from = Math.max(FISSURE.endsL[0], CLEAR);
  const to = Math.max(FISSURE.endsL[1], CLEAR);
  const ratio = (long - from - to) / SPAN;
  const room = r.w + o - LINES - w.pale / 2;
  const across = Math.min(ratio, room / MOST);
  return FISSURE.crack.map(([x, y]) => ({ a: back + from + (x - FIRST[0]) * ratio, b: y * across }));
}
const [H0, H1] = FISSURE.head;
const HEAD_LONG = Math.hypot(H1[0] - H0[0], H1[1] - H0[1]);
const HEAD_LEAN = Math.atan2(H1[1] - H0[1], H1[0] - H0[0]);
/** The head's dark stretch on a strip, its middle `a` along the strip from the strip's middle. */
function surroundAt(r: Rect, a: number): Part {
  const [x, y] = at(r, a, (H0[1] + H1[1]) / 2);
  return { shape: 'box', x, y, sx: HEAD_LONG + w.surround * 2, sy: w.pale + w.surround * 2, rot: r.way + HEAD_LEAN, colour: 0, alpha: 1, p0: 0, p1: 0 };
}
/** How far inside the two edge lines the head's surround lies with its middle at `a` (below 0: beyond the pale edge line). */
const clearAt = (r: Rect, a: number): number => Math.min(...outline(surroundAt(r, a)).map((q) => inside(r, o - LINES, q.x, q.y)));
/** The head's run on a strip, in its own frame: its middle at the tell's first frame, and at release (found by halving, the test's own way). */
function runOf(r: Rect): { from: number; to: number } {
  const from = -r.half + FISSURE.startL + (H0[0] + H1[0]) / 2;
  let lo = from;
  let hi = r.half + o;
  if (clearAt(r, lo) < 0) return { from, to: from };
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (clearAt(r, mid) >= 0) lo = mid; else hi = mid;
  }
  return { from, to: lo };
}
/** The head's middle on a strip at a share of the tell, in the strip's own frame. */
function headOf(r: Rect, t: number): { a: number; b: number } {
  const { from, to } = runOf(r);
  return { a: from + (to - from) * t, b: (H0[1] + H1[1]) / 2 };
}
/** Whether a strip holds the form: the head's run at least as long as the data's count of the head's own length. */
function holds(r: Rect): boolean {
  const { from, to } = runOf(r);
  return to - from >= FISSURE.leastRunHeads * HEAD_LONG;
}

/** The corners of a part: a triangle's tip and its two feet (raster.ts, inPart: the tip the way of its turn); every other part's by raster.ts. */
function corners(p: Part): { x: number; y: number }[] {
  if (p.shape !== 'tri') return outline(p);
  const [c, s] = [Math.cos(p.rot), Math.sin(p.rot)];
  return [[0.5, 0], [-0.5, 0.5], [-0.5, -0.5]].map(([u, v]) => ({ x: p.x + c * u! * p.sx - s * v! * p.sy, y: p.y + s * u! * p.sx + c * v! * p.sy }));
}

const isCrack = (p: Part): boolean => p.colour === CORE && Math.abs(p.alpha - n.stripeStrength) < EPS;
const ends = (p: Part): { from: [number, number]; to: [number, number] } => {
  const dx = Math.cos(p.rot) * p.sx / 2;
  const dy = Math.sin(p.rot) * p.sx / 2;
  return { from: [p.x - dx, p.y - dy], to: [p.x + dx, p.y + dy] };
};

describe('MARKS 196: the Fissure\'s crack and its pale head (numbers.ts, FISSURE; fissure.ts)', () => {
  it('the numbers are the fixture\'s and the word is the contract\'s', () => {
    expect(DANGER_MARK_KINDS as readonly string[]).toContain(FISSURE.word);
    expect(FISSURE.word).toBe('fissure');
    expect(FISSURE.inGame).toBe(true);
    expect(FISSURE.cardLongL).toBe(1.9);
    expect(FISSURE.crack).toEqual([[-0.86, 0], [-0.61, -0.1], [-0.34, 0.11], [-0.05, -0.07], [0.2, 0.06], [0.53, -0.09], [0.81, 0.03]]);
    expect(FISSURE.endsL[0]).toBeCloseTo(FISSURE.cardLongL / 2 + FIRST[0], 9);
    expect(FISSURE.endsL[1]).toBeCloseTo(FISSURE.cardLongL / 2 - LAST[0], 9);
    expect(FISSURE.head).toEqual([[-0.05, 0.09], [0.04, -0.1]]);
    // The head's first place: the fixture's shift at its first stage (-.83 + 1.65 * .10) from its card's middle.
    expect(FISSURE.startL).toBeCloseTo(1.9 / 2 - 0.83 + 1.65 * 0.1, 9);
    expect(FISSURE.startL).toBe(0.285);
    expect(FISSURE.leastRunHeads).toBe(1);
    // The plan's strength of a line of the core's colour, by its name.
    expect(n.stripeStrength).toBe(0.82);
  });

  it('the word takes the band, its head\'s line and its glow out of the tell and leaves the wash and the two edge lines as they are', () => {
    for (const name of ['erupt', 'tougher', 'doubleBreak', 'branch']) {
      const r = STRIPS[name]!;
      for (const t of SHARES) {
        const mine = laid(rowOf(r, { t }));
        const plain = laid(rowOf(r, { t, mark: PLAIN }));
        const front = frontOf(r, t);
        const was = frontOf(r, t, PLAIN);
        // What is not the front is the same in both: the wash before it, the two edge lines after it.
        expect(mine.length - front.length, `${name} at ${t}`).toBe(plain.length - was.length);
        expect(mine.length - front.length, `${name} at ${t}: the wash and the two edge lines`).toBeGreaterThanOrEqual(3);
        // The front: the crack in the core's colour, then one dark stretch, then one pale one; nothing else.
        expect(front.length, `${name} at ${t}`).toBeGreaterThanOrEqual(3);
        const crack = front.slice(0, front.length - 2);
        expect(crack.every(isCrack), `${name} at ${t}: the crack first, at the stripe's strength`).toBe(true);
        const [dark, pale] = front.slice(front.length - 2) as [Part, Part];
        expect([dark.shape, dark.colour, dark.alpha], `${name} at ${t}: the surround`).toEqual(['box', DARK, 1]);
        expect([pale.shape, pale.colour, pale.alpha], `${name} at ${t}: the pale head`).toEqual(['box', BRIGHT, 1]);
        // No band: no part of the front is as broad as the strip.
        for (const p of front) expect(Math.min(p.sx, p.sy), `${name} at ${t}: a band`).toBeLessThan(r.w);
      }
    }
  });

  it('the crack: six stretches as wide as a pale line through the fixture\'s seven places, whole and the same at every share of the tell', () => {
    for (const name of ['erupt', 'tougher', 'doubleBreak', 'branch']) {
      const r = STRIPS[name]!;
      const places = crackOf(r).map((p) => at(r, p.a, p.b));
      let first: Part[] | null = null;
      for (const t of SHARES) {
        const front = frontOf(r, t);
        const crack = front.slice(0, front.length - 2);
        const stretches = crack.filter((p) => p.shape === 'box');
        expect(stretches.length, `${name} at ${t}`).toBe(FISSURE.crack.length - 1);
        stretches.forEach((p, i) => {
          const e = ends(p);
          expect(p.sy, `${name} at ${t}, stretch ${i}: its width`).toBeCloseTo(w.pale, 9);
          expect(Math.hypot(e.from[0] - places[i]![0], e.from[1] - places[i]![1]), `${name} at ${t}, stretch ${i}: where it begins`).toBeLessThan(EPS);
          expect(Math.hypot(e.to[0] - places[i + 1]![0], e.to[1] - places[i + 1]![1]), `${name} at ${t}, stretch ${i}: where it ends`).toBeLessThan(EPS);
        });
        if (first === null) first = crack;
        else {
          expect(crack.length, `${name} at ${t}`).toBe(first.length);
          crack.forEach((p, i) => expect(same(p, first![i]!), `${name} at ${t}: the crack moved`).toBe(true));
        }
      }
    }
  });

  it('the crack keeps the fixture\'s two distances from the painted ends (no nearer than clear of the two edge lines), and its angles where the strip is broad enough; on a narrow one it reaches the two edge lines and no farther', () => {
    for (const name of ['erupt', 'tougher', 'doubleBreak', 'branch']) {
      const r = STRIPS[name]!;
      const front = frontOf(r, 0.5);
      const stretches = front.slice(0, front.length - 2).filter((p) => p.shape === 'box');
      const from = into(r, ...ends(stretches[0]!).from);
      const to = into(r, ...ends(stretches[stretches.length - 1]!).to);
      const { long, back } = paintedOf(r);
      expect(from.a - back, `${name}: from the painted first end`).toBeCloseTo(Math.max(FISSURE.endsL[0], CLEAR), 6);
      expect(back + long - to.a, `${name}: from the painted far end`).toBeCloseTo(FISSURE.endsL[1], 6);
      expect(FISSURE.endsL[1], 'the far end keeps the fixture\'s own distance at this point size').toBeGreaterThan(CLEAR);
      const fixed = FISSURE.crack.slice(1).map(([x, y], i) => Math.atan2(y - FISSURE.crack[i]![1], x - FISSURE.crack[i]![0]));
      const reach = Math.max(...stretches.flatMap((p) => [into(r, ...ends(p).from).b, into(r, ...ends(p).to).b]).map(Math.abs));
      if (name === 'branch') {
        // Too narrow for the fixture's angles: the farthest place across stands half a line inside the pale edge line.
        expect(reach, name).toBeCloseTo(r.w + o - LINES - w.pale / 2, 6);
        stretches.forEach((p, i) => expect(Math.abs(near(p.rot - r.way)), `${name}, stretch ${i}: flatter than the fixture's`).toBeLessThan(Math.abs(fixed[i]!)));
      } else {
        stretches.forEach((p, i) => expect(Math.abs(near(p.rot - r.way - fixed[i]!)), `${name}, stretch ${i}: the fixture's angle`).toBeLessThan(EPS));
        expect(reach, name).toBeLessThan(r.w + o - LINES - w.pale / 2);
      }
    }
  });

  it('at each of the five bends the outer corner is filled flat: one triangle, its tip the bend, its two other corners the two stretches\' outer corners', () => {
    for (const name of ['erupt', 'branch']) {
      const r = STRIPS[name]!;
      const places = crackOf(r).map((p) => at(r, p.a, p.b));
      const front = frontOf(r, 0.5);
      const corners = front.slice(0, front.length - 2).filter((p) => p.shape === 'tri');
      expect(corners.length, name).toBe(FISSURE.crack.length - 2);
      corners.forEach((p, i) => {
        const bend = places[i + 1]!;
        const dir: [number, number] = [Math.cos(p.rot), Math.sin(p.rot)];
        const tip: [number, number] = [p.x + dir[0] * p.sx / 2, p.y + dir[1] * p.sx / 2];
        expect(Math.hypot(tip[0] - bend[0], tip[1] - bend[1]), `${name}, bend ${i + 1}: the tip`).toBeLessThan(EPS);
        // The way in and the way out of the bend, and the side the crack turns to.
        const unit = (a: readonly number[], b: readonly number[]): [number, number] => { const d = Math.hypot(b[0]! - a[0]!, b[1]! - a[1]!); return [(b[0]! - a[0]!) / d, (b[1]! - a[1]!) / d]; };
        const came = unit(places[i]!, bend);
        const goes = unit(bend, places[i + 2]!);
        const inner: [number, number] = [goes[0] - came[0], goes[1] - came[1]];
        for (const side of [-1, 1]) {
          const foot: [number, number] = [p.x - dir[0] * p.sx / 2 - dir[1] * side * p.sy / 2, p.y - dir[1] * p.sx / 2 + dir[0] * side * p.sy / 2];
          const off: [number, number] = [foot[0] - bend[0], foot[1] - bend[1]];
          // Half a line from the bend, square to one of the two stretches, on the side away from the turn.
          expect(Math.hypot(off[0], off[1]), `${name}, bend ${i + 1}`).toBeCloseTo(w.pale / 2, 6);
          expect(Math.min(Math.abs(off[0] * came[0] + off[1] * came[1]), Math.abs(off[0] * goes[0] + off[1] * goes[1])), `${name}, bend ${i + 1}: square to a stretch`).toBeLessThan(EPS);
          expect(off[0] * inner[0] + off[1] * inner[1], `${name}, bend ${i + 1}: the outer side`).toBeLessThan(0);
        }
      });
    }
  });

  it('the head: the fixture\'s slash at its own size and lean, in its dark surround, on the middle line; from the fixture\'s first place on the card to the far end\'s pale edge line at release, evenly and never back', () => {
    for (const name of ['erupt', 'tougher', 'doubleBreak', 'branch']) {
      const r = STRIPS[name]!;
      let before = -Infinity;
      for (const t of SHARES) {
        const front = frontOf(r, t);
        const [dark, pale] = front.slice(front.length - 2) as [Part, Part];
        const want = headOf(r, t);
        const [x, y] = at(r, want.a, want.b);
        expect(Math.hypot(pale.x - x, pale.y - y), `${name} at ${t}: its place`).toBeLessThan(EPS);
        expect(pale.sx, `${name} at ${t}: its length`).toBeCloseTo(HEAD_LONG, 9);
        expect(pale.sy, `${name} at ${t}: its width`).toBeCloseTo(w.pale, 9);
        expect(Math.abs(near(pale.rot - r.way - HEAD_LEAN)), `${name} at ${t}: its lean`).toBeLessThan(EPS);
        expect(Math.hypot(dark.x - pale.x, dark.y - pale.y), `${name} at ${t}: the surround about it`).toBeLessThan(EPS);
        expect(Math.abs(near(dark.rot - pale.rot)), `${name} at ${t}`).toBeLessThan(EPS);
        expect(dark.sx, `${name} at ${t}`).toBeCloseTo(pale.sx + w.surround * 2, 9);
        expect(dark.sy, `${name} at ${t}`).toBeCloseTo(pale.sy + w.surround * 2, 9);
        const along = into(r, pale.x, pale.y).a;
        expect(along, `${name} at ${t}: it ran back`).toBeGreaterThan(before);
        before = along;
      }
      // Straight with the tell's share: the middle of the run at the tell's half.
      const place = (t: number): number => { const f = frontOf(r, t); return into(r, f[f.length - 1]!.x, f[f.length - 1]!.y).a; };
      expect(place(0.5), name).toBeCloseTo((place(0) + place(1)) / 2, 6);
      // Its first place: the fixture's, from the CARD's first end. Its last: the surround touches the far end's pale edge line.
      expect(place(0) - (H0[0] + H1[0]) / 2 + r.half, `${name}: its first place`).toBeCloseTo(0.285, 6);
      expect(Math.abs(clearAt(r, place(1))), `${name}: at release it touches the far end's pale edge line`).toBeLessThan(1e-6);
      expect(place(1), `${name}: at release it is past the card's far end`).toBeGreaterThan(r.half);
    }
  });

  it('all of the front lies inside the two edge lines, at every share of the tell', () => {
    for (const name of ['erupt', 'tougher', 'doubleBreak', 'branch']) {
      const r = STRIPS[name]!;
      for (const t of SHARES) {
        for (const p of frontOf(r, t)) {
          for (const q of corners(p)) expect(inside(r, o - LINES, q.x, q.y), `${name} at ${t}: a ${p.shape} beyond the pale edge line`).toBeGreaterThanOrEqual(-EPS);
        }
      }
    }
  });

  it('Reduce Motion: the head stands where it stands at the data\'s step the tell has reached; the crack as ever', () => {
    const r = STRIPS.erupt!;
    const seen = new Set<string>();
    for (const t of [0, 0.1, 0.49, 0.5, 0.6, 0.89, 0.9, 0.99]) {
      const stepped = frontOf(r, t, FISSURE.word, { flags: REDUCE_MOTION_BIT });
      const stands = frontOf(r, chevronStep(t));
      expect(stepped.length, `${t}`).toBe(stands.length);
      expect(stepped.length, `${t}`).toBeGreaterThanOrEqual(3);
      stepped.forEach((p, i) => expect(same(p, stands[i]!), `${t}: part ${i}`).toBe(true));
      seen.add(stepped[stepped.length - 1]!.x.toFixed(6));
    }
    expect(seen.size, 'the head\'s places').toBe(3);
  });

  it('the strike is every lane\'s: the whole footprint filled, no crack and no head', () => {
    for (const name of Object.keys(STRIPS)) {
      const r = STRIPS[name]!;
      const mine = laid(rowOf(r, { form: 'live', t: 1 }));
      const plain = laid(rowOf(r, { form: 'live', t: 1, mark: PLAIN }));
      expect(mine.length, name).toBeGreaterThan(0);
      expect(mine.length, name).toBe(plain.length);
      mine.forEach((p, i) => expect(same(p, plain[i]!), `${name}: part ${i}`).toBe(true));
    }
  });

  it('a strip whose head\'s run is shorter than the head is long wears way B\'s band: never a tell without a front', () => {
    expect(holds(STRIPS.erupt!)).toBe(true);
    expect(holds(STRIPS.cut!)).toBe(true);
    let held = 0;
    let band = 0;
    for (const half of [0.02, 0.06, 0.1, 0.14, 0.16, 0.2, 0.3]) {
      const r = { ...STRIPS.cut!, half };
      for (const t of [0, 0.4, 1]) {
        const mine = laid(rowOf(r, { t }));
        const plain = laid(rowOf(r, { t, mark: PLAIN }));
        if (holds(r)) {
          held++;
          expect(mine.some(isCrack), `${half} at ${t}: no crack`).toBe(true);
          const front = frontOf(r, t);
          for (const p of front) for (const q of corners(p)) expect(inside(r, o - LINES, q.x, q.y), `${half} at ${t}`).toBeGreaterThanOrEqual(-EPS);
        } else {
          band++;
          expect(mine.length, `${half} at ${t}`).toBe(plain.length);
          mine.forEach((p, i) => expect(same(p, plain[i]!), `${half} at ${t}: part ${i}`).toBe(true));
          if (t > 0) expect(mine.some((p) => p.colour === CORE), `${half} at ${t}: a tell without a front`).toBe(true);
        }
      }
    }
    expect(held, 'strips that hold it').toBeGreaterThan(0);
    expect(band, 'strips that do not').toBeGreaterThan(0);
  });

  it('the word on a mark that is no lane changes nothing, and it is never thrown for', () => {
    for (const more of [{ look: 'circle.Hit', size: 1.4 }, { look: 'ring.Hit', size: 3, size2: 1 }, { look: 'sector.Hit', size: 2, angle: 0.3, arc: 0.5 }] as Partial<WorldItem>[]) {
      for (const t of [0, 0.5, 1]) {
        const said = laid(item('hazard', { form: 'tell', t, x: 1, y: 2, ...more, mark: FISSURE.word } as Partial<WorldItem>));
        const plain = laid(item('hazard', { form: 'tell', t, x: 1, y: 2, ...more } as Partial<WorldItem>));
        expect(said.length, `${more.look} at ${t}`).toBe(plain.length);
        said.forEach((p, i) => expect(same(p, plain[i]!), `${more.look} at ${t}: part ${i}`).toBe(true));
      }
    }
    const r = STRIPS.erupt!;
    for (const more of [{ t: NaN }, { size: NaN }, { size: 0 }, { x2: NaN }, { size2: NaN }, { angle: NaN }, { size2: Infinity }] as Partial<WorldItem>[]) {
      expect(() => laid(rowOf(r, more)), JSON.stringify(more)).not.toThrow();
    }
    // A share that is no number is the tell's first frame.
    const first = frontOf(r, 0);
    const none = frontOf(r, NaN);
    expect(none.length).toBe(first.length);
    none.forEach((p, i) => expect(same(p, first[i]!), `part ${i}`).toBe(true));
  });

  for (const reduce of [false, true]) {
    it(`a state that carries the word as its makers write it${reduce ? ', Reduce Motion on in the scene' : ''}: the scene's item says it and the painter lays the crack and the head, nothing handed by hand`, () => {
      const f = makeFixture();
      const tick = f.state.clock.tick;
      const mid = { x: f.state.rider.pos.x + 2, y: f.state.rider.pos.y + 1 };
      const way = 0.7;
      const [ux, uy] = [Math.cos(way), Math.sin(way)];
      const [half, wide] = [0.95, 0.325];
      const ticks = 57;
      const share = 0.6;
      const liveAt = tick + Math.round(ticks * (1 - share));
      // As src/sim/enemies/burrower.ts writes an Erupt: the capsule that lies in the strip hurts; the strip's own rectangle is the mark.
      const row = addHazard(f.state, {
        ownerId: -1, owner: 'enemies', attack: 'Erupt', class: 'Hit', phase: 'tell',
        shape: { kind: 'capsule', x0: mid.x - ux * (half - wide), y0: mid.y - uy * (half - wide), x1: mid.x + ux * (half - wide), y1: mid.y + uy * (half - wide), r: wide },
        tellAt: liveAt - ticks, liveAt, endAt: liveAt + 12, once: true, own: {},
        mark: { kind: FISSURE.word, shape: shapeBox(mid.x - ux * half, mid.y - uy * half, mid.x + ux * half, mid.y + uy * half, wide), from: liveAt - ticks },
      });
      const model = new SceneModel();
      if (reduce) model.setReduceMotion(true);
      model.tick(f.state, []);
      // The mark's first listing, ON THE GROUND: less its listing once more as its pale edge line and as its
      // edges over the weapons' shapes (src/contracts/world.ts, WorldItem.line, WorldItem.edges). EDITED AFTER
      // THE RED, before the painter was written: the first writing left the `line` listing in and counted two.
      const items = model.list(f.state, 0).filter((it) => it.kind === 'hazard' && it.id === row.id && it.edges !== true && it.line !== true).map((it) => ({ ...it }) as unknown as WorldItem);
      expect(items.length).toBe(1);
      const seen = items[0]!;
      expect(seen.mark).toBe(FISSURE.word);
      expect(seen.form).not.toBe('live');
      expect((seen.flags & REDUCE_MOTION_BIT) !== 0).toBe(reduce);
      expect(seen.t).toBeGreaterThan(0.5);
      expect(seen.t).toBeLessThan(0.7);
      const parts = laid(seen);
      const crack = parts.filter(isCrack);
      expect(crack.filter((p) => p.shape === 'box').length).toBe(FISSURE.crack.length - 1);
      // The head: the last pale stretch that is no edge line, at the share the scene says (stepped with Reduce Motion), from the end the maker wrote first.
      const r: Rect = { x: mid.x, y: mid.y, half, w: wide, way };
      const want = headOf(r, reduce ? chevronStep(seen.t) : seen.t);
      const [x, y] = at(r, want.a, want.b);
      const head = parts.filter((p) => p.shape === 'box' && p.colour === BRIGHT && p.alpha === 1 && Math.abs(p.sx - HEAD_LONG) < EPS && Math.abs(p.sy - w.pale) < EPS);
      expect(head.length).toBe(1);
      expect(Math.hypot(head[0]!.x - x, head[0]!.y - y)).toBeLessThan(1e-4);
      // No band: the same item without the word wears one.
      const plain = laid({ ...seen, mark: PLAIN });
      expect(plain.some(isCrack)).toBe(false);
      expect(plain.some((p) => p.colour === CORE && Math.min(p.sx, p.sy) >= wide)).toBe(true);
      expect(parts.some((p) => p.colour === CORE && Math.min(p.sx, p.sy) >= wide)).toBe(false);
    });
  }
});
