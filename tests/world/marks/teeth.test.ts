// A LANE'S TEETH (Castellan Vane's V3 Pike Wall; the mapper's row O1474). numbers.ts, TEETH (PICK 76).
// THE PLAN: game-plan/ENEMIES-lords.md l.86: "Tell: Stampede lane silhouette in two segments, 1.25 s. The fill
// slides from the wide gap outward to the rim, with short iron teeth ticking upward inside it. The gap stays
// clear"; game-plan/GAME-PLAN-settings.md l.137: "Every pale line is `Bright interior motion` at full
// strength, with the dark surround ... All of it lies inside the two edge lines"; l.103 (Reduce Motion): "a
// steady positional step at 0%, 50% and 90% of the authored tell".
//
// THE LAW:
//   - the word asks, in a lane's TELL, teeth OVER what the lane lays without it: nothing of the plain lane
//     is lost or moved;
//   - a tooth is a pale triangle, tip up the screen, laid after a dark triangle that holds it with the
//     surround's breadth about it; its middle stands on the lane's middle line;
//   - none at the tell's first frame; at its end as many as whole steps fit the lane, each whole, a step
//     apart, the first half a step from the lane's first end;
//   - they come up in the lane's order behind the fill: at every share those laid are the first of the row,
//     none taller than the one before it, and each one's foot stands in the fill laid;
//   - a tooth with its surround lies inside the lane's paint (never outside the rim's lines);
//   - no tooth stands on the fill's head: it comes up once the head's line and its surround are past it;
//   - Reduce Motion: the teeth the plain motion has brought up whole at the step the share has reached;
//   - the strike, a shape that is no lane, a word with a part unknown, and a lane no step fits: as without it.
//
// Written BEFORE the painter (red first). The items carry the word by hand: no builder writes it. No picture
// is read. The lanes' places and sizes are the test's own (V3's breadth as the card says it, l.88) and reach
// no picture of the game.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { REDUCE_MOTION_BIT, TEETH, chevronStep, paintNumbers } from '../../../src/world/marks/numbers';
import { hazard, widths } from '../../../src/world/marks/paint';
import { item, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The test's own: the length of a point in L, how near two numbers are one. */
const POINT_L = 1 / 96;
const EPS = 1e-6;
const UP = -Math.PI / 2;

interface Lane { x: number; y: number; way: number; len: number; half: number; square: boolean }
const LANES: Record<string, Lane> = {
  // A row of V3's breadth (l.88: "the two 0.8 L wide segments"), across the screen, square-ended.
  row: { x: -3.1, y: 1.2, way: 0, len: 5.2, half: 0.4, square: true },
  // The other row: the other way.
  back: { x: 2.4, y: -0.6, way: Math.PI, len: 5.2, half: 0.4, square: true },
  // A round-ended lane aslant.
  aslant: { x: 0.3, y: 0.2, way: 0.9, len: 4.1, half: 0.55, square: false },
  // One up the screen.
  upright: { x: 1.5, y: 3.5, way: UP, len: 3.3, half: 0.5, square: false },
};
const SHARES = [0, 0.02, 0.2, 0.4, 0.5, 0.6, 0.8, 0.9, 0.98, 1];

function row(l: Lane, t: number, word: string | undefined, more: Partial<WorldItem> = {}): WorldItem {
  const x2 = l.x + Math.cos(l.way) * l.len;
  const y2 = l.y + Math.sin(l.way) * l.len;
  const square = l.square ? { size2: l.len / 2 + l.half, angle: l.way } : {};
  return item('hazard', { look: 'capsule.Heavy', form: 'tell', t, x: l.x, y: l.y, x2, y2, size: l.half, ...square, ...(word === undefined ? {} : { mark: word }), ...more } as Partial<WorldItem>);
}

/** What the game's painter lays of an item, its wash apart. */
function laid(it: WorldItem): Part[] {
  const rec = recorder(POINT_L, 0);
  const sink = rec.sink as { -readonly [K in keyof WorldSink]: WorldSink[K] };
  sink.wash = () => {};
  hazard(it, sink);
  return rec.parts;
}

const key = (p: Part): string => [p.shape, p.x, p.y, p.sx, p.sy, p.rot, p.colour, p.alpha, p.p0, p.p1].map((v) => (typeof v === 'number' ? v.toFixed(9) : v)).join(' ');

/** The parts of `it` that `other` does not lay, and how many of `other`'s `it` does not. */
function own(it: WorldItem, other: WorldItem): { more: Part[]; lost: number } {
  const left = new Map<string, number>();
  for (const p of laid(other)) left.set(key(p), (left.get(key(p)) ?? 0) + 1);
  const more = laid(it).filter((p) => {
    const n = left.get(key(p)) ?? 0;
    if (n > 0) { left.set(key(p), n - 1); return false; }
    return true;
  });
  let lost = 0;
  for (const n of left.values()) lost += n;
  return { more, lost };
}

const n = paintNumbers();
const w = widths(n, POINT_L, true);
const isPale = (p: Part): boolean => p.colour === n.palette.bright && Math.abs(p.alpha - 1) < EPS;
const isDark = (p: Part): boolean => p.colour === n.edge && Math.abs(p.alpha - 1) < EPS;
const isCore = (p: Part): boolean => p.colour === n.palette.core && Math.abs(p.alpha - n.coreStrength) < EPS;

/** A triangle's three corners: its tip, and its base's two ends (the shape `tri`: the tip at half its length along its turn). */
function corners(p: Part): [number, number][] {
  const c = Math.cos(p.rot);
  const s = Math.sin(p.rot);
  const at = (u: number, v: number): [number, number] => [p.x + c * u * p.sx - s * v * p.sy, p.y + s * u * p.sx + c * v * p.sy];
  return [at(0.5, 0), at(-0.5, 0.5), at(-0.5, -0.5)];
}

/** Whether a place lies in a part (the shapes a lane's fill is laid in). */
function inPart(p: Part, x: number, y: number): boolean {
  const dx = x - p.x;
  const dy = y - p.y;
  const c = Math.cos(-p.rot);
  const s = Math.sin(-p.rot);
  const u = (dx * c - dy * s) / p.sx;
  const v = (dx * s + dy * c) / p.sy;
  switch (p.shape) {
    case 'box': return Math.abs(u) <= 0.5 + EPS && Math.abs(v) <= 0.5 + EPS;
    case 'tri': return u >= -0.5 - EPS && u <= 0.5 + EPS && Math.abs(v) <= 0.5 * (0.5 - u) + EPS;
    case 'disc': case 'discBig': return Math.hypot(u, v) <= 1 + EPS;
    default: return false;
  }
}

/** How far a place lies from the lane's middle line, between its two ends. */
function fromLine(l: Lane, x: number, y: number): number {
  const ux = Math.cos(l.way);
  const uy = Math.sin(l.way);
  const along = Math.min(l.len, Math.max(0, (x - l.x) * ux + (y - l.y) * uy));
  return Math.hypot(x - l.x - ux * along, y - l.y - uy * along);
}

interface Tooth { pale: Part; dark: Part; along: number; high: number }

const breadth = (l: Lane): number => l.half * 2;
const step = (l: Lane): number => TEETH.stepOf * breadth(l);
const count = (l: Lane): number => Math.floor(l.len / step(l) + EPS);
const whole = (l: Lane): number => TEETH.highOf * breadth(l);

/** The teeth of a lane at a share: the pale triangles the word adds, each with the dark one laid before it. */
function teeth(l: Lane, t: number, more: Partial<WorldItem> = {}): { teeth: Tooth[]; other: Part[]; lost: number } {
  const { more: parts, lost } = own(row(l, t, TEETH.word, more), row(l, t, undefined, more));
  const out: Tooth[] = [];
  const other: Part[] = [];
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i]!;
    if (p.shape === 'tri' && isDark(p) && parts[i + 1] && parts[i + 1]!.shape === 'tri' && isPale(parts[i + 1]!)) {
      const pale = parts[++i]!;
      // Its place on the lane is where the WHOLE tooth's middle stands: half a whole height above its foot.
      // (A tooth coming up has its own middle below that, off the line of a lane that runs up the screen.)
      const midY = pale.y + pale.sx / 2 - whole(l) / 2;
      out.push({ pale, dark: p, along: (pale.x - l.x) * Math.cos(l.way) + (midY - l.y) * Math.sin(l.way), high: pale.sx });
    } else other.push(p);
  }
  return { teeth: out, other, lost };
}

describe('a lane\'s teeth: the words (numbers.ts, TEETH; PICK 76)', () => {
  it('the word, and numbers that can be built', () => {
    expect(TEETH.word).toBe('teeth');
    for (const v of [TEETH.stepOf, TEETH.highOf, TEETH.baseOf, TEETH.riseOf]) expect(v).toBeGreaterThan(0);
    // A whole tooth is no taller than the card is broad, and comes up within the step it stands in.
    expect(TEETH.highOf).toBeLessThan(1);
    expect(TEETH.riseOf).toBeLessThanOrEqual(1);
  });
});

for (const [name, l] of Object.entries(LANES)) {
  describe(`a lane's teeth, the lane "${name}"`, () => {
    it('nothing of the plain lane is lost or moved, and the word adds teeth alone, at every share', () => {
      for (const t of SHARES) {
        const got = teeth(l, t);
        expect(got.lost, `share ${t}`).toBe(0);
        expect(got.other, `share ${t}`).toEqual([]);
      }
    });

    it('none at the first frame; at the tell\'s end as many as whole steps fit, each whole, a step apart, the first half a step in', () => {
      expect(teeth(l, 0).teeth).toEqual([]);
      const end = teeth(l, 1).teeth;
      expect(end.length).toBe(count(l));
      expect(end.length).toBeGreaterThan(2);
      end.forEach((tooth, i) => {
        expect(tooth.along).toBeCloseTo(step(l) * (i + 0.5), 6);
        expect(tooth.high).toBeCloseTo(whole(l), 6);
        expect(tooth.pale.sy).toBeCloseTo(whole(l) * TEETH.baseOf, 6);
      });
    });

    it('a tooth points up the screen, its middle on the lane\'s middle line, in a dark triangle that holds it with the surround about it', () => {
      for (const t of [0.4, 0.6, 1]) {
        for (const tooth of teeth(l, t).teeth) {
          expect(tooth.pale.rot).toBeCloseTo(UP, 9);
          expect(tooth.dark.rot).toBeCloseTo(UP, 9);
          // Whole, its middle is on the line; coming up, its foot is where the whole one's is.
          const foot = tooth.pale.y + tooth.pale.sx / 2;
          const lineY = l.y + Math.sin(l.way) * tooth.along;
          expect(foot).toBeCloseTo(lineY + whole(l) / 2, 6);
          expect(tooth.pale.x).toBeCloseTo(l.x + Math.cos(l.way) * tooth.along, 6);
          expect(fromLine(l, tooth.pale.x, foot - whole(l) / 2)).toBeLessThan(1e-6);
          // The dark one's base lies the surround below the pale one's, and every pale corner is inside it.
          const darkFoot = tooth.dark.y + tooth.dark.sx / 2;
          expect(darkFoot - foot).toBeCloseTo(w.surround, 6);
          for (const [x, y] of corners(tooth.pale)) expect(inPart(tooth.dark, x, y)).toBe(true);
          expect(tooth.dark.sx).toBeGreaterThan(tooth.pale.sx + w.surround * 2 - EPS);
          expect(tooth.dark.sy).toBeGreaterThan(tooth.pale.sy + w.surround * 2 - EPS);
        }
      }
    });

    it('they come up in the lane\'s order behind the fill: the first of the row, none taller than the one before, each foot in the fill laid', () => {
      let before = 0;
      let grew = 0;
      for (const t of SHARES) {
        const got = teeth(l, t).teeth;
        expect(got.length, `share ${t}`).toBeGreaterThanOrEqual(before);
        if (got.length > before) grew++;
        before = got.length;
        got.forEach((tooth, i) => {
          expect(tooth.along, `share ${t}, tooth ${i}`).toBeCloseTo(step(l) * (i + 0.5), 6);
          expect(tooth.high).toBeLessThanOrEqual(whole(l) + EPS);
          expect(tooth.high).toBeGreaterThan(0);
          if (i > 0) expect(tooth.high).toBeLessThanOrEqual(got[i - 1]!.high + EPS);
          // Its proportions are kept as it comes up.
          expect(tooth.pale.sy / tooth.pale.sx).toBeCloseTo(TEETH.baseOf, 6);
        });
        const fill = laid(row(l, t, TEETH.word)).filter(isCore);
        for (const tooth of got) {
          const fx = l.x + Math.cos(l.way) * tooth.along;
          const fy = l.y + Math.sin(l.way) * tooth.along;
          expect(fill.some((p) => inPart(p, fx, fy)), `share ${t}: the tooth at ${tooth.along} stands in the fill`).toBe(true);
        }
      }
      // They do not all come at once: the row grows at more than two of the shares.
      expect(grew).toBeGreaterThan(2);
    });

    // ADDED Dec 6, 2026, 4:49 AM MT, from the first sheet's close: a tooth just come up stood as a dark speck ON
    // the head's line (kit/FAULTS.md: visible seam or edge).
    it('no tooth stands on the fill\'s head: every tooth with its surround lies behind the head\'s line and its surround', () => {
      const ux = Math.cos(l.way);
      const uy = Math.sin(l.way);
      const turnOf = (rot: number): number => Math.abs(Math.cos(rot) * ux + Math.sin(rot) * uy);
      let read = 0;
      let behind = 0;
      for (const t of [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8]) {
        // The head's dark line: the one dark box across the lane that is as long as the pale line and its two surrounds.
        const lines = laid(row(l, t, undefined)).filter((p) => p.shape === 'box' && isDark(p) && Math.abs(p.sx - (w.pale + w.surround * 2)) < EPS && turnOf(p.rot) > 1 - EPS);
        if (lines.length !== 1) continue;
        read++;
        const rear = (lines[0]!.x - l.x) * ux + (lines[0]!.y - l.y) * uy - lines[0]!.sx / 2;
        for (const tooth of teeth(l, t).teeth) {
          behind++;
          for (const [x, y] of corners(tooth.dark)) expect((x - l.x) * ux + (y - l.y) * uy, `share ${t}`).toBeLessThanOrEqual(rear + EPS);
        }
      }
      expect(read).toBeGreaterThan(3);
      expect(behind).toBeGreaterThan(3);
    });

    it('a tooth with its surround lies inside the lane\'s paint', () => {
      for (const t of [0.5, 1]) {
        for (const tooth of teeth(l, t).teeth) {
          for (const [x, y] of corners(tooth.dark)) expect(fromLine(l, x, y)).toBeLessThanOrEqual(l.half + n.outsetL - w.dark + EPS);
        }
      }
    });

    // RESTATED Dec 6, 2026, 4:56 AM MT (before: "what is laid is what the plain motion lays at the step"; the
    // first sheet showed a tooth half come up standing still for a third of the tell: a stub, kit/FAULTS.md
    // "empty or unfinished area"): with Reduce Motion a tooth stands whole or not at all.
    it('Reduce Motion: the teeth the plain motion has brought up WHOLE at the step the share has reached, and no other', () => {
      const flag = { flags: REDUCE_MOTION_BIT } as Partial<WorldItem>;
      for (const t of SHARES) {
        const still = teeth(l, t, flag).teeth.map((x) => [x.along, x.high]);
        const all = teeth(l, chevronStep(t)).teeth;
        const moving = all.filter((x) => x.high > whole(l) - EPS).map((x) => [x.along, x.high]);
        expect(still.length, `share ${t}`).toBe(moving.length);
        still.forEach((pair, i) => {
          expect(pair[0]).toBeCloseTo(moving[i]![0]!, 6);
          expect(pair[1]).toBeCloseTo(moving[i]![1]!, 6);
        });
      }
    });

    it('the strike, and a word with a part unknown: as without the word', () => {
      const live = { form: 'live' } as Partial<WorldItem>;
      expect(laid(row(l, 0.5, TEETH.word, live)).map(key)).toEqual(laid(row(l, 0.5, undefined, live)).map(key));
      expect(laid(row(l, 0.7, `${TEETH.word}.none`)).map(key)).toEqual(laid(row(l, 0.7, undefined)).map(key));
    });
  });
}

describe('a lane\'s teeth: where none are laid', () => {
  it('a shape that is no lane: as without the word', () => {
    const ring = (mark: string | undefined): Part[] => laid({ ...item('hazard', { look: 'circle.Heavy', form: 'tell', x: 1, y: 2, size: 1.4, t: 0.5 }), ...(mark === undefined ? {} : { mark }) } as WorldItem);
    expect(ring(TEETH.word).map(key)).toEqual(ring(undefined).map(key));
    const cone = (mark: string | undefined): Part[] => laid({ ...item('hazard', { look: 'sector.Heavy', form: 'tell', x: 1, y: 2, size: 2, angle: 0.3, arc: 0.8, t: 0.5 }), ...(mark === undefined ? {} : { mark }) } as WorldItem);
    expect(cone(TEETH.word).map(key)).toEqual(cone(undefined).map(key));
  });

  it('a lane no whole step fits, and a lane of no length: as without the word, and no throw', () => {
    const short: Lane = { x: 0, y: 0, way: 0.4, len: 0.5, half: 0.4, square: false };
    const none: Lane = { x: 0, y: 0, way: 0, len: 0, half: 0.4, square: false };
    for (const l of [short, none]) {
      for (const t of [0, 0.5, 1]) expect(laid(row(l, t, TEETH.word)).map(key)).toEqual(laid(row(l, t, undefined)).map(key));
    }
  });
});
