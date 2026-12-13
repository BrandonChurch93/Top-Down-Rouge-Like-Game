// A SWEPT CONE'S EDGE (Castellan Vane's V1 Gate Sweep and V5 Banner Reversal; the mapper's row O1474:
// "Castellan Vane's cones, lanes and rows are drawn as the generic mark"; the lead's order of Dec 6, 2026,
// 2:39 AM MT: "take the first OPEN row ... in your own area ... and begin it"; his ruling of Dec 5, 3:56 AM
// MT: "red first on a dev lay that hands the word by hand, a sheet each ... TO ME FIRST").
//
// THE PLAN (game-plan/ENEMIES-lords.md l.64, V1: "Tell: Cone, 1.25 s. A bright edge sweeps through the fill
// in the blade's direction"; l.108, V5: "A pale stripe sweeps in the opposite direction to V1"; l.113: "Stay
// out until the moving fill makes the reversal clear"; l.58: "Expect ... the arc fill to show which side he
// sweeps"; game-plan/LEAD-RULINGS.md l.361, LR274: "the band at 26.7% (m2) and 53.3% (m3) of the cone's 110
// degrees", the mark "runs linearly from 0 on tell frame 1 to 1 on the snap frame"; GAME-PLAN-settings.md
// l.136: "an angle is not changed"; l.137: "Every pale line is Bright interior motion at full strength, with
// the dark surround ... All of it lies inside the two edge lines"; l.103, Reduce Motion: "a steady
// positional step at 0%, 50% and 90% of the authored tell").
//
// THE LAW ASKED (src/world/marks/numbers.ts, SWEEP, PICK 75; sweep.ts; paint.ts), as the lead cured it on
// Dec 6, 2026, 3:15 AM MT: "(a) the edge runs over the PAINTED fan, from its painted entering side to its
// painted far side: at 0 no fill, at the tell's end the whole painted fan filled, no pale band left at the
// far side. (b) the single pixels along the entering side's join: none. (c) the early fill is not fainter
// than today's fill at the same moment."
//   A cone with no hole, in its tell, whose item carries the word of the sweep lays, in the crescent's place:
//   - ONE straight pale line at full strength in its dark surround, out to under the rim. It lies on the
//     PAINTED entering side at the tell's first frame and on the PAINTED far side at its end: it slides in
//     to the card's side, turns about the apex across the card's angle and slides out, at one speed
//     measured at the card's reach: with the state's growing angle for the plain word, against it for the
//     word `against`;
//   - with the fill asked, the core's colour at the core's strength ONCE on every place of the painted fan
//     the line has crossed: none at the first frame, the whole painted fan at the end, none ahead of the
//     line (a round corner and a half of the round apex are laid whole, under the line's own surround);
//   - no two pieces of the fill lie on one line without sharing the whole side, but under the rim's two
//     lines or under the edge and its surround;
//   - the wash of the cone without the word under it, and every piece of the fill at the core's whole strength;
//   - nothing outside the painted outline; no made shape of its own for a frame;
//   - with the row's bit of Reduce Motion, what it lays without the bit at the last of the data's three
//     steps the tell has reached.
//   Its strike, and every mark that is no cone without a hole, are laid as without the word.
//
// THE EDGE'S INNER END (MARKS 175, Dec 8, 2026; the painter's pick mailed 2:08 PM MT, the lead's word of 3:12 PM
// MT: "GO ON as you wrote, a failing test first ... my ruling on the pick itself comes with that look"; RULED
// by the lead at 4:11 PM MT on his look at the held sheet: "(a) YES: the edge is the whole chord of the painted
// fan and its inner end lies under the rims pale line at the round corner about the apex. (b) YES: on a cone
// wider than a quarter turn the line carried back ends at the other sides painted line."). THE
// FAULT: on a cone with no hole the edge ended SQUARE IN THE OPEN: at the apex while it turned, and while it
// slid beside a side on the back line of the fan's middle, each a free end of a pale line in its dark surround
// inside the fan, short of the rim (Castellan Vane's V1 and V5). THE LAW NOW: the edge is the WHOLE CHORD of the
// painted fan along its line. Its inner end is carried back along the line to under the rim's pale line: at
// the round corner about the apex, and on a fan wider than a quarter turn, where the line carried back leaves
// the fan beside a side, at that side's painted line. Its far end, its place and its direction are what they
// were, and so is the fill. A cone with a hole is not touched: its inner end lay under the hole's own pale line.
// The test finds the inner end by halving on the distance outside the card (raster.ts, outside): it reads none
// of the painter's figures.
//
// Written BEFORE the painter (red first). The items carry the word by hand: no builder writes it. No picture
// is read. The cones' places and sizes are the test's own (V1's and V5's angles and reaches as the cards
// say them, l.66 and l.110) and reach no picture of the game.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { REDUCE_MOTION_BIT, SWEEP, chevronStep, paintNumbers } from '../../../src/world/marks/numbers';
import { hazard, widths } from '../../../src/world/marks/paint';
import type { Lay } from '../../../src/world/marks/shapes';
import { sweepAsk, sweepStrike } from '../../../src/world/marks/sweep';
import { item, outside, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The test's own: the length of a point in L, how near two numbers are one. */
const POINT_L = 1 / 96;
const EPS = 1e-6;
const DEG = Math.PI / 180;

interface Cone { x: number; y: number; r: number; half: number; dir: number; hole: number }
const PIES: Record<string, Cone> = {
  // V1 Gate Sweep (l.66: "a 115-degree fan out to 2.6 L").
  v1: { x: 1.3, y: -0.7, r: 2.6, half: 57.5 * DEG, dir: 0.4, hole: 0 },
  // V5 Banner Reversal (l.110: "a 145-degree fan out to 2.5 L").
  v5: { x: -4.2, y: 3.1, r: 2.5, half: 72.5 * DEG, dir: -2.2, hole: 0 },
  // A narrow one, up the screen.
  thin: { x: 0.5, y: 0.25, r: 1.2, half: 20 * DEG, dir: -Math.PI / 2 + 0.1, hole: 0 },
};
// THE CONE WITH THE HOLE (the lead's ruling of Dec 6, 2026, 4:36 AM MT: "W2 Crooked Axe: SWEPT, a build of its
// own for the cone with the hole (the pocket under the haft stays unfilled), red first";
// game-plan/ENEMIES-lords.md l.153: "Warn the outer 1.05 L to 2.5 L of a 100-degree sweep, with the unfilled
// pocket under the haft. A wedge moves left to right through the edge"). The same law on the band between the
// hole and the reach: the edge runs from under the hole's edge to under the rim, the fill lies on the painted
// band alone, each side ends on the hole with a round corner in the round apex's place, and NOTHING of the
// sweep lies in the pocket. RED FIRST, Dec 6, 2026 (the stamp is in the report).
const BANDS: Record<string, Cone> = {
  // W2 Crooked Axe (l.153).
  w2: { x: -0.9, y: 1.4, r: 2.5, half: 50 * DEG, dir: 2.1, hole: 1.05 },
  // A thin band far out, down the screen.
  far: { x: 2.2, y: -3.3, r: 3.1, half: 32 * DEG, dir: Math.PI / 2 - 0.3, hole: 2.2 },
};
const CONES: Record<string, Cone> = { ...PIES, ...BANDS };

const WITH = SWEEP.word;
const AGAINST = `${SWEEP.word}.${SWEEP.asAgainst}`;
const named = (word: string, look: string): string => `${word}.${look}`;

function row(c: Cone, t: number, word: string | undefined, more: Partial<WorldItem> = {}): WorldItem {
  return item('hazard', { look: 'sector.Heavy', form: 'tell', t, x: c.x, y: c.y, size: c.r, size2: c.hole, angle: c.dir, arc: c.half, ...(word === undefined ? {} : { mark: word }), ...more } as Partial<WorldItem>);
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

/** The parts of `it` that the same item with another word (or none) does not lay. */
function own(it: WorldItem, other: WorldItem): Part[] {
  const left = new Map<string, number>();
  for (const p of laid(other)) left.set(key(p), (left.get(key(p)) ?? 0) + 1);
  return laid(it).filter((p) => {
    const n = left.get(key(p)) ?? 0;
    if (n > 0) { left.set(key(p), n - 1); return false; }
    return true;
  });
}

/** The sweep's own parts at a share of the tell: what the plain cone of the same row does not lay. */
const swept = (c: Cone, t: number, word: string, more: Partial<WorldItem> = {}): Part[] => own(row(c, t, word, more), row(c, t, undefined, more));
/**
 * Every part of a cone asked with the fill, at a share of the tell: the fill is read of these and not of the
 * sweep's own parts, since a plain cone with a hole lays a box of its own on a side's grown strip that the
 * sweep lays too once the strip is whole (the two would be struck out as one).
 */
const filled = (c: Cone, t: number, word: string): Part[] => laid(row(c, t, named(word, SWEEP.asFilled)));

const n = paintNumbers();
const w = widths(n, POINT_L, true);
const isPale = (p: Part): boolean => p.colour === n.palette.bright && Math.abs(p.alpha - 1) < EPS;
const isDark = (p: Part): boolean => p.colour === n.edge && Math.abs(p.alpha - 1) < EPS;
const isCore = (p: Part): boolean => p.colour === n.palette.core && Math.abs(p.alpha - n.coreStrength) < EPS;
/** The strength the edge's two parts have at a share of the tell: whole, and over the last share falling evenly to none (numbers.ts, SWEEP.fadeOf). */
const strengthAt = (t: number): number => Math.min(1, Math.max(0, (1 - t) / SWEEP.fadeOf));
/** The test's own: a share of the tell so near its end that the edge stands on the far side, and is not yet gone. */
const LAST_BREATH = 1e-5;

/** Whether a place lies in a part (raster.ts, inPart, for the three shapes a sweep may lay and the made ones). */
function inPart(p: Part, x: number, y: number): boolean {
  const dx = x - p.x;
  const dy = y - p.y;
  const c = Math.cos(-p.rot);
  const s = Math.sin(-p.rot);
  const u = (dx * c - dy * s) / p.sx;
  const v = (dx * s + dy * c) / p.sy;
  const d = Math.hypot(u, v);
  switch (p.shape) {
    case 'box': return Math.abs(u) <= 0.5 && Math.abs(v) <= 0.5;
    case 'tri': return u >= -0.5 && u <= 0.5 && Math.abs(v) <= 0.5 * (0.5 - u);
    case 'sector': return d <= 1 && d >= p.p1 && Math.abs(Math.atan2(v, u)) <= p.p0;
    case 'annulus': return d <= 1 && d >= p.p0;
    case 'disc': case 'discBig': return d <= 1;
    case 'half': return u >= 0 && d <= 1;
    default: throw new Error(`the test reads no shape "${p.shape}"`);
  }
}
const on = (parts: Part[], x: number, y: number): number => parts.reduce((got, p) => got + (inPart(p, x, y) ? 1 : 0), 0);

/** The corners of a part, for the shapes with corners; a made round shape's rim, in points. */
function corners(p: Part): { x: number; y: number }[] {
  const unit = p.shape === 'box' ? [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]
    : p.shape === 'tri' ? [[0.5, 0], [-0.5, -0.5], [-0.5, 0.5]]
      // A made sector with a hole of its own has its inner rim in the centre's place.
      : p.shape === 'sector' ? [...(p.p1 > 0 ? [-1, 0, 1].map((k) => [Math.cos(k * p.p0) * p.p1, Math.sin(k * p.p0) * p.p1]) : [[0, 0]]), ...Array.from({ length: 9 }, (_, i) => { const a = -p.p0 + (p.p0 * 2 * i) / 8; return [Math.cos(a), Math.sin(a)]; })]
        : null;
  if (unit === null) throw new Error(`the test reads no corners of "${p.shape}"`);
  const c = Math.cos(p.rot);
  const s = Math.sin(p.rot);
  return unit.map(([u, v]) => ({ x: p.x + u! * p.sx * c - v! * p.sy * s, y: p.y + u! * p.sx * s + v! * p.sy * c }));
}

/** A place in a cone's own frame: `a` along a side from the apex, `b` across it the way `side` (radians from the side's line). */
const frame = (c: Cone, line: number, across: number) => (a: number, b: number): [number, number] => [c.x + Math.cos(line) * a + Math.cos(across) * b, c.y + Math.sin(line) * a + Math.sin(across) * b];
const cardOf = (c: Cone) => ({ kind: 'wedge' as const, x: c.x, y: c.y, r: c.r, hole: c.hole, dir: c.dir, half: c.half });
const WAYS: [string, 1 | -1][] = [[WITH, 1], [AGAINST, -1]];

/** What is translucent ends here outside the card (paint.ts, paintDanger); half the edge's breadth with its surround. */
const under = n.outsetL - w.dark - w.pale / 2;
const bandHalf = w.pale / 2 + w.surround;
/** The test's own: how near a line of the paint a place is not asked (L). */
const AWAY = 0.004;

/**
 * THE LAW OF THE EDGE'S WAY (the lead's cure (a) of Dec 6, 2026, 3:15 AM MT: "the edge runs over the PAINTED
 * fan, from its painted entering side to its painted far side"). The painted sides lie `under` outside the
 * card's and beside them, so no one turn about the apex joins them: the edge SLIDES in from the painted
 * entering side to the card's, TURNS about the apex across the card's angle, and SLIDES out to the painted
 * far side, at ONE speed measured at the card's reach: each slide takes the share `under` of the whole way
 * `2 under + (the card's angle) r`.
 */
const slideOf = (c: Cone): number => under / (2 * under + 2 * c.half * c.r);
/** Where the edge stands at a share: how far outside the entering side (`lam`), the angle crossed (`span`), how far outside the far side (`mu`). */
interface Stand { lam: number; span: number; mu: number }
function standAt(c: Cone, t: number): Stand {
  const slide = slideOf(c);
  if (t < slide) return { lam: under * (1 - t / slide), span: 0, mu: 0 };
  if (t > 1 - slide) return { lam: 0, span: 2 * c.half, mu: Math.min(under, (under * (t - (1 - slide))) / slide) };
  return { lam: 0, span: (2 * c.half * (t - slide)) / (1 - 2 * slide), mu: 0 };
}
/**
 * How far back from a place inside the painted fan, against a line's way, the middle of the rim's pale line
 * lies: where the place is `under` outside the card (raster.ts, outside: the true distance). Found by halving:
 * the distance outside a shape with no dent grows no slower the farther a straight way leaves it, so the way
 * crosses that distance once. None of the painter's figures is read.
 */
function carriedBack(c: Cone, x: number, y: number, line: number): number {
  const card = cardOf(c);
  let lo = 0;
  let hi = 2 * (c.r + under) + 1;
  for (let i = 0; i < 64; i++) {
    const mid = (lo + hi) / 2;
    if (outside(card, x - Math.cos(line) * mid, y - Math.sin(line) * mid) <= under) lo = mid;
    else hi = mid;
  }
  return lo;
}
/** The edge's middle line at a share, from its near end to its far end. */
function lineAt(c: Cone, t: number, turn: 1 | -1): { ax: number; ay: number; bx: number; by: number } {
  const st = standAt(c, t);
  const from = c.dir - turn * c.half;
  const far = c.dir + turn * c.half;
  // How far beyond the card's reach a line beside a side runs inside the painted outline; and how far short
  // of the hole: a side of a cone with a hole ends on the hole with a round corner. With no hole the line is
  // carried back from beside the apex to under the rim's pale line (MARKS 175; the head of this file).
  const back = (off: number, line: number, across: number): number => c.hole > 0 ? c.hole - Math.sqrt(Math.max(0, under * under - off * off)) : -carriedBack(c, c.x + Math.cos(across) * off, c.y + Math.sin(across) * off, line);
  const fore = (off: number): number => c.r + Math.sqrt(Math.max(0, under * under - off * off));
  if (st.lam > 0) {
    const at = frame(c, from, from - turn * (Math.PI / 2));
    const [ax, ay] = at(back(st.lam, from, from - turn * (Math.PI / 2)), st.lam);
    const [bx, by] = at(fore(st.lam), st.lam);
    return { ax, ay, bx, by };
  }
  if (st.mu > 0) {
    const at = frame(c, far, far + turn * (Math.PI / 2));
    const [ax, ay] = at(back(st.mu, far, far + turn * (Math.PI / 2)), st.mu);
    const [bx, by] = at(fore(st.mu), st.mu);
    return { ax, ay, bx, by };
  }
  const head = from + turn * st.span;
  // Turning: from under the rim's pale line behind the apex, or from under the hole's edge, out to under the rim.
  const near = c.hole > 0 ? c.hole - under : -carriedBack(c, c.x, c.y, head);
  return { ax: c.x + Math.cos(head) * near, ay: c.y + Math.sin(head) * near, bx: c.x + Math.cos(head) * (c.r + under), by: c.y + Math.sin(head) * (c.r + under) };
}
const toLine = (l: { ax: number; ay: number; bx: number; by: number }, x: number, y: number): number => {
  const vx = l.bx - l.ax;
  const vy = l.by - l.ay;
  const len2 = vx * vx + vy * vy;
  const k = len2 > 0 ? Math.min(1, Math.max(0, ((x - l.ax) * vx + (y - l.ay) * vy) / len2)) : 0;
  return Math.hypot(x - l.ax - vx * k, y - l.ay - vy * k);
};
/** The shares asked of a cone: the two ends, the middle of each slide, the two joins, and the turn between. */
const sharesOf = (c: Cone): number[] => { const s = slideOf(c); return [0, s / 2, s, 0.25, 0.5, 0.8, 1 - s, 1 - s / 2, 1]; };

/**
 * What the fill owes a place at a share: 1, the core once; 0, none; null, not asked (under the rim's two
 * lines, under the edge and its surround, on the seam of the apex's two halves, or a round corner or half
 * apex while the edge slides beside it: those two are laid whole, and so not before the edge has all but
 * crossed them).
 */
function owedAt(c: Cone, st: Stand, line: Side, turn: 1 | -1, x: number, y: number): 0 | 1 | null {
  const out = outside(cardOf(c), x, y);
  if (out > under + w.pale / 2 + AWAY) return 0;
  if (out > under - AWAY * 3) return null;
  if (st.mu >= under) return 1;
  if (toLine(line, x, y) <= bandHalf + AWAY) return null;
  const from = c.dir - turn * c.half;
  const dx = x - c.x;
  const dy = y - c.y;
  const d = Math.hypot(dx, dy);
  // The angle from the entering side the way the edge goes, from the apex's back line round to it again.
  const backAt = c.half - Math.PI;
  let phi = turn * (Math.atan2(dy, dx) - from);
  while (phi <= backAt) phi += Math.PI * 2;
  while (phi > backAt + Math.PI * 2) phi -= Math.PI * 2;
  if (c.hole === 0 && (d < AWAY * 3 || Math.min(phi - backAt, backAt + Math.PI * 2 - phi) * d < AWAY * 3)) return null;
  const a = dx * Math.cos(from) + dy * Math.sin(from);
  if (phi < 0) {
    // Outside the entering side.
    if (!(st.lam > 0)) return 1;
    const off = -(dx * Math.cos(from + turn * (Math.PI / 2)) + dy * Math.sin(from + turn * (Math.PI / 2)));
    if (off < st.lam) return 0;
    return a >= c.hole && a <= c.r ? 1 : null;
  }
  if (phi <= 2 * c.half) {
    if (st.lam > 0) return 0;
    return phi < st.span ? 1 : 0;
  }
  // Outside the far side.
  if (!(st.mu > 0)) return 0;
  const far = c.dir + turn * c.half;
  const a2 = dx * Math.cos(far) + dy * Math.sin(far);
  const off2 = dx * Math.cos(far + turn * (Math.PI / 2)) + dy * Math.sin(far + turn * (Math.PI / 2));
  if (off2 > st.mu) return 0;
  return a2 >= c.hole && a2 <= c.r ? 1 : null;
}

const owed = (c: Cone, t: number, turn: 1 | -1, x: number, y: number): 0 | 1 | null => owedAt(c, standAt(c, t), lineAt(c, t, turn), turn, x, y);

/** The straight sides of a part and its arcs (a made sector's rim and inner rim, as the circle's own). */
interface Side { ax: number; ay: number; bx: number; by: number }
interface Arc { x: number; y: number; r: number; from: number; to: number }
function sidesOf(p: Part): { sides: Side[]; arcs: Arc[] } {
  if (p.shape === 'sector') {
    const sides: Side[] = [];
    for (const e of [p.rot - p.p0, p.rot + p.p0]) sides.push({ ax: p.x + Math.cos(e) * p.sx * p.p1, ay: p.y + Math.sin(e) * p.sx * p.p1, bx: p.x + Math.cos(e) * p.sx, by: p.y + Math.sin(e) * p.sx });
    const arcs: Arc[] = [{ x: p.x, y: p.y, r: p.sx, from: p.rot - p.p0, to: p.rot + p.p0 }];
    if (p.p1 > 0) arcs.push({ x: p.x, y: p.y, r: p.sx * p.p1, from: p.rot - p.p0, to: p.rot + p.p0 });
    return { sides, arcs };
  }
  const at = corners(p);
  return { sides: at.map((q, i) => { const o = at[(i + 1) % at.length]!; return { ax: q.x, ay: q.y, bx: o.x, by: o.y }; }), arcs: [] };
}
const NEAR = 1e-7;
/** The part of two sides that lies on both, where they lie on one line and are not one side: its two ends, or null. */
function lapOf(s: Side, o: Side): Side | null {
  const vx = s.bx - s.ax;
  const vy = s.by - s.ay;
  const len = Math.hypot(vx, vy);
  if (!(len > NEAR)) return null;
  const off = (x: number, y: number): number => Math.abs((x - s.ax) * vy - (y - s.ay) * vx) / len;
  if (off(o.ax, o.ay) > NEAR || off(o.bx, o.by) > NEAR) return null;
  const k = (x: number, y: number): number => ((x - s.ax) * vx + (y - s.ay) * vy) / len;
  const lo = Math.max(0, Math.min(k(o.ax, o.ay), k(o.bx, o.by)));
  const hi = Math.min(len, Math.max(k(o.ax, o.ay), k(o.bx, o.by)));
  if (hi - lo <= 1e-6) return null;
  const same = Math.abs(Math.min(k(o.ax, o.ay), k(o.bx, o.by))) <= NEAR && Math.abs(Math.max(k(o.ax, o.ay), k(o.bx, o.by)) - len) <= NEAR;
  if (same) return null;
  return { ax: s.ax + (vx / len) * lo, ay: s.ay + (vy / len) * lo, bx: s.ax + (vx / len) * hi, by: s.ay + (vy / len) * hi };
}

describe("a swept cone's edge: the words", () => {
  it('the words are the painter\'s own and no two are one', () => {
    const words = [SWEEP.word, SWEEP.asAgainst, SWEEP.asBare, SWEEP.asFilled];
    expect(new Set(words).size).toBe(words.length);
    for (const word of words) expect(word).toMatch(/^[A-Za-z]+$/);
    expect(SWEEP.sliceRad).toBeGreaterThan(0);
    expect(SWEEP.hideOf).toBeGreaterThan(0);
    expect(SWEEP.hideOf).toBeLessThan(1);
  });

  it('a guard against a green for nothing: the plain cone with a hole lays the head of its fill from the hole outward, and the core behind it', () => {
    for (const c of Object.values(BANDS)) {
      const plain = laid(row(c, 0.5, undefined));
      expect(plain.filter(isPale).some((p) => p.shape !== 'box')).toBe(true);
      expect(plain.filter((p) => p.colour === n.palette.core).length).toBeGreaterThan(0);
    }
  });

  it('a guard against a green for nothing: the plain cone lays its crescent, and no core in its tell', () => {
    for (const c of Object.values(PIES)) {
      const plain = laid(row(c, 0.5, undefined));
      const r = ((0.25 + 0.46 * 0.5) / 0.71) * (c.r + n.outsetL - n.coneInsetL);
      // The crescent's middle, on the cone's own middle line.
      expect(on(plain.filter(isPale), c.x + Math.cos(c.dir) * r, c.y + Math.sin(c.dir) * r)).toBeGreaterThan(0);
      expect(plain.filter(isCore)).toHaveLength(0);
    }
  });
});

describe("a swept cone's edge: the line (cure a)", () => {
  for (const [name, c] of Object.entries(CONES)) {
    for (const [word, turn] of WAYS) {
      it(`${name}, "${word}": one pale line in its dark surround, from the PAINTED entering side at the tell's first frame to the PAINTED far side, out to under the rim; over the tell's last share at the strength the fade leaves it, and none at the end`, () => {
        for (const t of sharesOf(c)) {
          const parts = swept(c, t, word);
          // The edge fades into the rim (the lead's ruling of Dec 6, 2026, 7:53 AM MT; sweep-fade.test.ts
          // holds the strengths): the line is asked where it stands at the strength it has there.
          const strength = strengthAt(t);
          const pale = parts.filter((p) => p.colour === n.palette.bright && Math.abs(p.alpha - strength) < EPS);
          const dark = parts.filter((p) => p.colour === n.edge && Math.abs(p.alpha - strength) < EPS);
          if (!(strength > 0)) {
            expect(parts.filter((p) => !isCore(p)), `share ${t}: no edge at the tell's end`).toHaveLength(0);
            continue;
          }
          expect(pale.length, `share ${t}`).toBe(1);
          expect(dark.length, `share ${t}`).toBe(1);
          expect(pale[0]!.shape).toBe('box');
          expect(dark[0]!.shape).toBe('box');
          const l = lineAt(c, t, turn);
          const len = Math.hypot(l.bx - l.ax, l.by - l.ay);
          const ux = (l.bx - l.ax) / len;
          const uy = (l.by - l.ay) / len;
          for (const s of [0.02, 0.15, 0.5, 0.9, 0.995]) {
            expect(on(pale, l.ax + ux * len * s, l.ay + uy * len * s), `share ${t}, on the line at ${s}`).toBe(1);
            expect(on(dark, l.ax + ux * len * s, l.ay + uy * len * s), `share ${t}, its surround at ${s}`).toBe(1);
          }
          // No pale beyond either end, nor beside the line; the surround ends beside it.
          expect(on(pale, l.bx + ux * w.pale, l.by + uy * w.pale), `share ${t}, beyond the far end`).toBe(0);
          expect(on(pale, l.ax - ux * w.pale, l.ay - uy * w.pale), `share ${t}, before the near end`).toBe(0);
          for (const side of [-1, 1]) {
            expect(on(pale, l.ax + ux * len * 0.5 - uy * side * w.pale, l.ay + uy * len * 0.5 + ux * side * w.pale), `share ${t}, beside`).toBe(0);
            expect(on(dark, l.ax + ux * len * 0.5 - uy * side * bandHalf * 0.9, l.ay + uy * len * 0.5 + ux * side * bandHalf * 0.9)).toBe(1);
            expect(on(dark, l.ax + ux * len * 0.5 - uy * side * bandHalf * 1.2, l.ay + uy * len * 0.5 + ux * side * bandHalf * 1.2)).toBe(0);
          }
          // The line is the rim's pale line broad, its surround that much wider at each side.
          expect(pale[0]!.sy).toBeCloseTo(w.pale, 9);
          expect(dark[0]!.sy).toBeCloseTo(w.pale + w.surround * 2, 9);
        }
      });

      it(`${name}, "${word}": at the first frame it lies on the painted entering side, a breath before the end (faded all but out) on the painted far side, at half the tell on the cone's middle line`, () => {
        const sideAt = (side: 1 | -1, s: number): [number, number] => {
          const e = c.dir + side * c.half;
          return frame(c, e, e + side * (Math.PI / 2))(c.hole + s * (c.r - c.hole), under);
        };
        for (const s of [0.1, 0.5, 0.9]) {
          expect(on(swept(c, 0, word).filter(isPale), ...sideAt(-turn as 1 | -1, s)), `the entering side at ${s}`).toBe(1);
          expect(on(swept(c, 1 - LAST_BREATH, word).filter((p) => p.colour === n.palette.bright && p.alpha > 0 && p.alpha < 1), ...sideAt(turn, s)), `the far side at ${s}`).toBe(1);
          const d = (c.hole > 0 ? c.hole - under : 0) + s * (c.r + under - (c.hole > 0 ? c.hole - under : 0));
          expect(on(swept(c, 0.5, word).filter(isPale), c.x + Math.cos(c.dir) * d, c.y + Math.sin(c.dir) * d), `the middle line at ${s}`).toBe(1);
        }
      });
    }

    if (c.hole > 0) {
      it(`${name}: the head of the fill from the hole outward is gone where the edge is asked, and nothing of the sweep lies in the pocket`, () => {
        for (const t of sharesOf(c)) {
          const mine = swept(c, t, WITH);
          // The sweep's own pale is the one straight line.
          expect(mine.filter(isPale).every((p) => p.shape === 'box'), `share ${t}`).toBe(true);
          // The pocket: every place nearer the apex than the hole's painted edge, across the card's angle and beside it.
          for (const k of [-1.4, -0.9, -0.4, 0, 0.4, 0.9, 1.4]) {
            for (const d of [0.05, 0.3, 0.6, 0.9]) {
              const at = d * (c.hole - n.outsetL - AWAY * 3);
              if (!(at > 0)) continue;
              expect(on(mine, c.x + Math.cos(c.dir + k * c.half) * at, c.y + Math.sin(c.dir + k * c.half) * at), `share ${t}, the pocket at ${k}, ${d}`).toBe(0);
            }
          }
        }
      });
    } else it(`${name}: the crescent is gone where the edge is asked`, () => {
      const r = ((0.25 + 0.46 * 0.5) / 0.71) * (c.r + n.outsetL - n.coneInsetL);
      const mine = laid(row(c, 0.5, WITH)).filter(isPale);
      // A place on the crescent well aside of the edge (the edge stands on the middle line at half the tell).
      for (const side of [-1, 1]) expect(on(mine, c.x + Math.cos(c.dir + side * c.half * 0.6) * r, c.y + Math.sin(c.dir + side * c.half * 0.6) * r)).toBe(0);
    });
  }
});

describe("a swept cone's edge: its inner end is carried back to under the rim's pale line (MARKS 175)", () => {
  const TELL = 75;
  /** The two ends of a box on its middle line: the one nearer the cone's apex first. */
  const endsOf = (c: Cone, p: Part): [{ x: number; y: number }, { x: number; y: number }] => {
    const hx = (Math.cos(p.rot) * p.sx) / 2;
    const hy = (Math.sin(p.rot) * p.sx) / 2;
    const ends = [{ x: p.x - hx, y: p.y - hy }, { x: p.x + hx, y: p.y + hy }];
    ends.sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y));
    return [ends[0]!, ends[1]!];
  };
  /** The edge's pale line and its surround at a tick of a tell of 75, or null where the fade has left none. */
  const edgeAt = (c: Cone, i: number, word: string): { pale: Part; dark: Part } | null => {
    const strength = strengthAt(i / TELL);
    if (!(strength > 0)) return null;
    const parts = swept(c, i / TELL, word);
    const pale = parts.filter((p) => p.colour === n.palette.bright && Math.abs(p.alpha - strength) < EPS);
    const dark = parts.filter((p) => p.colour === n.edge && Math.abs(p.alpha - strength) < EPS);
    expect(pale.length, `tick ${i}`).toBe(1);
    expect(dark.length, `tick ${i}`).toBe(1);
    return { pale: pale[0]!, dark: dark[0]! };
  };

  it('a guard against a green for nothing: the search finds the round corner behind a narrow cone\'s apex and the far side\'s painted line behind a wide one\'s; the apex itself lies under no rim', () => {
    const thin = PIES.thin!;
    const v5 = PIES.v5!;
    // A narrow cone's middle line carried back: the round corner about the apex, as far behind it as the rim lies outside the card.
    expect(carriedBack(thin, thin.x, thin.y, thin.dir)).toBeCloseTo(under, 9);
    // V5 is wider than a quarter turn: its entering side's line carried back leaves the fan beside the far side, farther off.
    const back = carriedBack(v5, v5.x, v5.y, v5.dir - v5.half);
    expect(back).toBeCloseTo(under / Math.sin(2 * v5.half), 9);
    expect(back).toBeGreaterThan(under * 1.5);
    for (const c of Object.values(PIES)) {
      expect(outside(cardOf(c), c.x, c.y)).toBe(0);
      expect(under).toBeGreaterThan(w.pale * 4);
    }
  });

  for (const [name, c] of Object.entries(PIES)) {
    for (const [word, turn] of WAYS) {
      it(`${name}, "${word}": at every tick of a tell of 75 both ends of the pale line lie on the middle of the rim's pale line: no end of it stands in the open`, () => {
        const card = cardOf(c);
        let seen = 0;
        for (let i = 0; i <= TELL; i += 1) {
          const edge = edgeAt(c, i, word);
          if (edge === null) continue;
          seen += 1;
          const [near, far] = endsOf(c, edge.pale);
          expect(Math.abs(outside(card, near.x, near.y) - under), `tick ${i}: the inner end lies ${outside(card, near.x, near.y).toFixed(4)} L outside the card, the rim's pale line ${under.toFixed(4)} L`).toBeLessThanOrEqual(1e-6);
          expect(Math.abs(outside(card, far.x, far.y) - under), `tick ${i}: the far end`).toBeLessThanOrEqual(1e-6);
        }
        expect(seen).toBeGreaterThan(TELL * (1 - SWEEP.fadeOf) - 1);
      });

      it(`${name}, "${word}": its far end, its place and its direction are what they were: through the apex while it turns, beside the side at the stand's distance while it slides, out to under the rim`, () => {
        const from = c.dir - turn * c.half;
        const end = c.dir + turn * c.half;
        for (let i = 0; i <= TELL; i += 1) {
          const edge = edgeAt(c, i, word);
          if (edge === null) continue;
          const st = standAt(c, i / TELL);
          const [, far] = endsOf(c, edge.pale);
          // The place the line passes beside the apex (the apex itself while it turns), and its far end, by the stand alone.
          let through: [number, number];
          let reach: [number, number];
          if (st.lam > 0 || st.mu > 0) {
            const off = st.lam > 0 ? st.lam : st.mu;
            const at = st.lam > 0 ? frame(c, from, from - turn * (Math.PI / 2)) : frame(c, end, end + turn * (Math.PI / 2));
            through = at(0, off);
            reach = at(c.r + Math.sqrt(Math.max(0, under * under - off * off)), off);
          } else {
            const head = from + turn * st.span;
            through = [c.x, c.y];
            reach = [c.x + Math.cos(head) * (c.r + under), c.y + Math.sin(head) * (c.r + under)];
          }
          expect(Math.hypot(far.x - reach[0], far.y - reach[1]), `tick ${i}: the far end`).toBeLessThanOrEqual(1e-9);
          const len = Math.hypot(reach[0] - through[0], reach[1] - through[1]);
          const ux = (reach[0] - through[0]) / len;
          const uy = (reach[1] - through[1]) / len;
          // The box's own middle line lies on the line from that place to the far end.
          expect(Math.abs((edge.pale.x - through[0]) * uy - (edge.pale.y - through[1]) * ux), `tick ${i}: the line's place`).toBeLessThanOrEqual(1e-9);
          expect(Math.abs(Math.cos(edge.pale.rot) * uy - Math.sin(edge.pale.rot) * ux), `tick ${i}: the line's direction`).toBeLessThanOrEqual(1e-9);
          // That place lies on the line, between its two ends: no nearer its far end than its inner end is.
          const [near] = endsOf(c, edge.pale);
          expect((through[0] - near.x) * ux + (through[1] - near.y) * uy, `tick ${i}: the line passes the place beside the apex`).toBeGreaterThanOrEqual(-1e-9);
        }
      });

      it(`${name}, "${word}": the surround is the line's box the surround longer at each end and broader at each side, about the same middle, and no corner of it lies outside the painted outline`, () => {
        const card = cardOf(c);
        for (let i = 0; i <= TELL; i += 1) {
          const edge = edgeAt(c, i, word);
          if (edge === null) continue;
          expect(edge.dark.sx, `tick ${i}`).toBeCloseTo(edge.pale.sx + w.surround * 2, 9);
          expect(edge.dark.sy, `tick ${i}`).toBeCloseTo(edge.pale.sy + w.surround * 2, 9);
          expect(Math.hypot(edge.dark.x - edge.pale.x, edge.dark.y - edge.pale.y), `tick ${i}`).toBeLessThanOrEqual(1e-9);
          expect(edge.dark.rot, `tick ${i}`).toBe(edge.pale.rot);
          for (const q of corners(edge.dark)) expect(outside(card, q.x, q.y), `tick ${i}: a corner of the surround`).toBeLessThanOrEqual(n.outsetL + EPS);
          // The pale line's own corners lie under the rim's pale line or inside it.
          for (const q of corners(edge.pale)) expect(outside(card, q.x, q.y), `tick ${i}: a corner of the line`).toBeLessThanOrEqual(under + w.pale / 2 + EPS);
        }
      });
    }

    it(`${name}: carried back the inner end lies behind the apex at every tick of the turn, at the round corner where both sides lie no more than a quarter turn from the line, else beside a side and farther off`, () => {
      for (const [word, turn] of WAYS) {
        const from = c.dir - turn * c.half;
        let round = 0;
        let beside = 0;
        for (let i = 0; i <= TELL; i += 1) {
          const edge = edgeAt(c, i, word);
          const st = standAt(c, i / TELL);
          if (edge === null || st.lam > 0 || st.mu > 0) continue;
          const [near] = endsOf(c, edge.pale);
          const head = from + turn * st.span;
          const along = (near.x - c.x) * Math.cos(head) + (near.y - c.y) * Math.sin(head);
          expect(along, `tick ${i}`).toBeLessThan(0);
          if (Math.max(st.span, 2 * c.half - st.span) <= Math.PI / 2 + EPS) { round += 1; expect(-along, `tick ${i}: at the round corner`).toBeCloseTo(under, 9); }
          else { beside += 1; expect(-along, `tick ${i}: beside a side`).toBeGreaterThan(under); }
        }
        expect(round).toBeGreaterThan(0);
        // Castellan Vane's two fans are wider than a quarter turn: there the line leaves the fan beside a side too.
        if (2 * c.half > Math.PI / 2) expect(beside).toBeGreaterThan(0);
        else expect(beside).toBe(0);
      }
    });
  }

  // A fan near a half turn (no card of the game is so wide; the cone is the test's own): carried back, the line
  // runs beside the other side past that side's whole reach, and ends at the round corner of its far end.
  for (const [word, turn] of WAYS) {
    it(`a fan of 176 degrees, "${word}": at every tick both ends of the pale line lie on the middle of the rim's pale line, the inner end at some ticks at the round corner of the other side's far end`, () => {
      const c: Cone = { x: -0.3, y: 0.8, r: 1.2, half: 88 * DEG, dir: 1.1, hole: 0 };
      const card = cardOf(c);
      let seen = 0;
      let corner = 0;
      let apex = 0;
      for (let i = 0; i <= TELL; i += 1) {
        const edge = edgeAt(c, i, word);
        if (edge === null) continue;
        seen += 1;
        const [near, far] = endsOf(c, edge.pale);
        expect(Math.abs(outside(card, near.x, near.y) - under), `tick ${i}: the inner end lies ${outside(card, near.x, near.y).toFixed(4)} L outside the card, the rim's pale line ${under.toFixed(4)} L`).toBeLessThanOrEqual(1e-6);
        expect(Math.abs(outside(card, far.x, far.y) - under), `tick ${i}: the far end`).toBeLessThanOrEqual(1e-6);
        // The far ends of the two sides, and the apex: which round corner the inner end lies on.
        for (const side of [c.dir - turn * c.half, c.dir + turn * c.half]) {
          if (Math.abs(Math.hypot(near.x - c.x - Math.cos(side) * c.r, near.y - c.y - Math.sin(side) * c.r) - under) <= 1e-6) corner += 1;
        }
        if (Math.abs(Math.hypot(near.x - c.x, near.y - c.y) - under) <= 1e-6) apex += 1;
      }
      expect(seen).toBeGreaterThan(TELL * (1 - SWEEP.fadeOf) - 1);
      expect(corner).toBeGreaterThan(0);
      expect(apex).toBeGreaterThan(0);
    });
  }

  for (const [name, c] of Object.entries(BANDS)) {
    it(`${name}: a cone with a hole is not touched: while it turns the inner end lies under the hole's own pale line`, () => {
      for (const [word] of WAYS) {
        let seen = 0;
        for (let i = 0; i <= TELL; i += 1) {
          const edge = edgeAt(c, i, word);
          const st = standAt(c, i / TELL);
          if (edge === null || st.lam > 0 || st.mu > 0) continue;
          seen += 1;
          const [near, far] = endsOf(c, edge.pale);
          expect(Math.hypot(near.x - c.x, near.y - c.y), `tick ${i}`).toBeCloseTo(c.hole - under, 9);
          expect(Math.hypot(far.x - c.x, far.y - c.y), `tick ${i}`).toBeCloseTo(c.r + under, 9);
        }
        expect(seen).toBeGreaterThan(0);
      }
    });

    // THE SAME FAULT SOUGHT ON THE CONE WITH THE HOLE (MARKS 176, Dec 8, 2026; the painter's own row after the
    // lead's ruling of 4:11 PM MT on MARKS 175). The clause above holds the inner end by the painter's own
    // reckoning (the hole less `under`); this one MEASURES both ends by the distance outside the card
    // (raster.ts, outside: inside the pocket, how far from the hole's edge), while the edge turns AND while
    // it slides beside a side. No end may stand in the open: each lies under the middle of a pale line of the
    // painted outline, the inner end the hole's, the far end the rim's.
    for (const [word] of WAYS) {
      it(`${name}, "${word}": at every tick of a tell of 75 both ends of the pale line lie under the middle of a pale line of the outline, turning and sliding: no end of it stands in the open (MARKS 176)`, () => {
        const card = cardOf(c);
        // A guard against a green for nothing: the measure sees the pocket. The apex stands in the open, far
        // from any line; the hole's edge on the cone's middle lies on the card.
        expect(outside(card, c.x, c.y)).toBeGreaterThan(under * 2);
        expect(outside(card, c.x + Math.cos(c.dir) * c.hole, c.y + Math.sin(c.dir) * c.hole)).toBeLessThanOrEqual(EPS);
        let turning = 0;
        let sliding = 0;
        for (let i = 0; i <= TELL; i += 1) {
          const edge = edgeAt(c, i, word);
          if (edge === null) continue;
          const st = standAt(c, i / TELL);
          if (st.lam > 0 || st.mu > 0) sliding += 1; else turning += 1;
          const [near, far] = endsOf(c, edge.pale);
          expect(Math.abs(outside(card, near.x, near.y) - under), `tick ${i}: the inner end lies ${outside(card, near.x, near.y).toFixed(4)} L outside the card, the pale line ${under.toFixed(4)} L`).toBeLessThanOrEqual(1e-6);
          expect(Math.abs(outside(card, far.x, far.y) - under), `tick ${i}: the far end lies ${outside(card, far.x, far.y).toFixed(4)} L outside the card`).toBeLessThanOrEqual(1e-6);
          // The inner end lies at the hole, the far end at the rim: not both at one line.
          expect(Math.hypot(near.x - c.x, near.y - c.y), `tick ${i}`).toBeLessThan(c.hole + under + EPS);
          expect(Math.hypot(far.x - c.x, far.y - c.y), `tick ${i}`).toBeGreaterThan(c.r - EPS);
        }
        expect(turning).toBeGreaterThan(0);
        expect(sliding).toBeGreaterThan(0);
      });
    }
  }
});

describe("a swept cone's edge: the fill behind it (cure a)", () => {
  for (const [name, c] of Object.entries(CONES)) {
    const reach = c.r + n.outsetL + 0.05;
    for (const [word, turn] of WAYS) {
      it(`${name}, "${word}": at the first frame no fill at all`, () => {
        expect(filled(c, 0, word).filter((p) => p.colour === n.palette.core)).toHaveLength(0);
      });

      it(`${name}, "${word}": the core once on every place of the painted fan the edge has crossed, none ahead of it, none outside the painted fan`, () => {
        for (const t of sharesOf(c)) {
          const core = filled(c, t, word).filter(isCore);
          let asked = 0;
          for (let y = c.y - reach + 0.0137; y <= c.y + reach; y += 0.0531) {
            for (let x = c.x - reach + 0.0071; x <= c.x + reach; x += 0.0531) {
              const want = owed(c, t, turn, x, y);
              if (want === null) continue;
              asked += want;
              expect(on(core, x, y), `share ${t}, at ${(x - c.x).toFixed(3)}, ${(y - c.y).toFixed(3)} of the apex`).toBe(want);
            }
          }
          // The guard: the test asked filled places wherever the edge has left the entering side.
          if (t > 0) expect(asked, `share ${t}`).toBeGreaterThan(0);
        }
      });

      // THE FILL DOES NOT RUN AHEAD OF THE EDGE BESIDE THE ENTERING SIDE (numbers.ts, SWEEP: the painted fan is
      // filled "wherever the edge has crossed it"; `hideOf`: a side's strip is laid whole only "once the edge is
      // that near the card's side", and the number is "Under 1", so only under the edge itself). The shares
      // above stand at a slide's start, middle and end alone. Here the edge's middle line stands more than half
      // its own breadth with the surround outside the side: between the side and the edge's near rim no core.
      // Written Dec 13, 2026 (the sweep of sweep.ts, group 6: the copy n 479, sweepFront's `band` reckoned with
      // twice the pale line's breadth in the place of its half, laid the strip whole there and no test saw it).
      it(`${name}, "${word}": while the edge stands outside the entering side, no core lies between the side and the edge's near rim`, () => {
        const from = c.dir - turn * c.half;
        const at = frame(c, from, from - turn * (Math.PI / 2));
        let asked = 0;
        // The test's own: how many of its half breadths the edge's middle line stands outside the side.
        for (const k of [1.1, 1.25, 1.5, 2]) {
          const lam = k * bandHalf;
          if (!(lam < under)) continue;
          const t = slideOf(c) * (1 - lam / under);
          const core = filled(c, t, word).filter(isCore);
          // Midway between the side and the edge's near rim, at three places along the side.
          const off = (lam - bandHalf) / 2;
          for (const s of [0.1, 0.5, 0.9]) {
            asked += 1;
            expect(on(core, ...at(c.hole + s * (c.r - c.hole), off)), `the edge ${k} half breadths outside the side, at ${s} of the side`).toBe(0);
          }
        }
        expect(asked).toBeGreaterThan(0);
      });

      it(`${name}, "${word}": at the tell's end the whole painted fan is filled: both grown sides, both round corners, the round apex or the two corners on the hole`, () => {
        const core = filled(c, 1, word).filter(isCore);
        for (const side of [-1, 1] as const) {
          const e = c.dir + side * c.half;
          const at = frame(c, e, e + side * (Math.PI / 2));
          // The grown side, its round corner, its half of the round apex.
          for (const s of [0.05, 0.5, 0.95]) expect(on(core, ...at(c.hole + s * (c.r - c.hole), under * 0.8)), `side ${side}, the strip at ${s}`).toBe(1);
          expect(on(core, ...at(c.r + under * 0.55, under * 0.55)), `side ${side}, the corner`).toBe(1);
          // A cone with a hole: the round corner where the side ends on the hole. Without one: the round apex.
          if (c.hole > 0) expect(on(core, ...at(c.hole - under * 0.55, under * 0.55)), `side ${side}, the corner on the hole`).toBe(1);
          else expect(on(core, c.x - Math.cos(c.dir - side * 0.2) * under * 0.7, c.y - Math.sin(c.dir - side * 0.2) * under * 0.7), `side ${side}, the apex`).toBe(1);
        }
      });

      it(`${name}, "${word}": no place wears the core twice, at any tick of a tell of 75`, () => {
        for (let i = 0; i <= 75; i += 1) {
          const core = filled(c, i / 75, word).filter((p) => p.colour === n.palette.core);
          for (let y = c.y - reach + 0.0137; y <= c.y + reach; y += 0.0931) {
            for (let x = c.x - reach + 0.0071; x <= c.x + reach; x += 0.0931) expect(on(core, x, y), `tick ${i}`).toBeLessThanOrEqual(1);
          }
        }
      });
    }

    it(`${name}: the look asked bare lays the edge alone, and the plain word wears the look the lever names`, () => {
      for (const t of sharesOf(c)) {
        const bare = swept(c, t, named(WITH, SWEEP.asBare));
        const filled = swept(c, t, named(WITH, SWEEP.asFilled));
        expect(bare.filter(isCore)).toHaveLength(0);
        expect(bare.filter(isPale).map(key)).toEqual(filled.filter(isPale).map(key));
        expect(bare.filter(isDark).map(key)).toEqual(filled.filter(isDark).map(key));
        expect(swept(c, t, WITH).map(key)).toEqual((SWEEP.filled ? filled : bare).map(key));
      }
    });
  }
});

describe("a swept cone's edge: no piece of the fill ends on the middle of another's side (cure b)", () => {
  // THE FAULT (MEASURED on the stills of fd02c0e7, V1, the wide window: two bare pixels in every still of the
  // tell, one on the entering side's join and one at the card's corner): two pieces lay on one line and did
  // not share both ends of it, so the two were cut to pixels apart. THE LAW: two pieces of the fill that lie
  // on one line share the WHOLE side, end for end, but where the line lies under paint laid over it at full
  // strength: the rim's two lines, or the edge and its surround.
  for (const [name, c] of Object.entries(CONES)) {
    for (const [word, turn] of WAYS) {
      it(`${name}, "${word}": at every tick of a tell of 75`, () => {
        const card = cardOf(c);
        for (let i = 0; i <= 75; i += 1) {
          const t = i / 75;
          const core = filled(c, t, word).filter((p) => p.colour === n.palette.core);
          const edge = lineAt(c, t, turn);
          const hidden = (x: number, y: number): boolean => outside(card, x, y) >= under - w.pale / 2 - NEAR || toLine(edge, x, y) <= bandHalf + NEAR;
          const all = core.map(sidesOf);
          for (let a = 0; a < all.length; a++) {
            for (let b = 0; b < all.length; b++) {
              if (a === b) continue;
              for (const s of all[a]!.sides) {
                for (const o of all[b]!.sides) {
                  const lap = lapOf(s, o);
                  if (!lap) continue;
                  for (const k of [0.02, 0.25, 0.5, 0.75, 0.98]) {
                    const x = lap.ax + (lap.bx - lap.ax) * k;
                    const y = lap.ay + (lap.by - lap.ay) * k;
                    expect(hidden(x, y), `tick ${i}: a ${core[a]!.shape} and a ${core[b]!.shape} lie on one line and do not share the side, at ${(x - c.x).toFixed(3)}, ${(y - c.y).toFixed(3)} of the apex`).toBe(true);
                  }
                }
              }
              // Two arcs of one circle: one arc, end for end.
              for (const s of all[a]!.arcs) {
                for (const o of all[b]!.arcs) {
                  if (Math.hypot(s.x - o.x, s.y - o.y) > NEAR || Math.abs(s.r - o.r) > NEAR) continue;
                  if (Math.min(s.to, o.to) - Math.max(s.from, o.from) <= 1e-6) continue;
                  expect(Math.abs(s.from - o.from) + Math.abs(s.to - o.to), `tick ${i}: two arcs of one circle`).toBeLessThanOrEqual(NEAR * 2);
                }
              }
            }
          }
        }
      });
    }
  }
});

describe("a swept cone's edge: its strength (cure c)", () => {
  /** The wash a cone asks, part for part. */
  function washed(it: WorldItem): string[] {
    const rec = recorder(POINT_L, 0);
    const got: string[] = [];
    const sink = rec.sink as { -readonly [K in keyof WorldSink]: WorldSink[K] };
    sink.wash = (...args: unknown[]) => { got.push(args.map((v) => (typeof v === 'number' ? v.toFixed(9) : String(v))).join(' ')); };
    hazard(it, sink);
    return got;
  }

  it('the swept cone wears the wash of the cone without the word, part for part and strength for strength, at every tick', () => {
    for (const c of Object.values(CONES)) {
      for (const [word] of WAYS) {
        for (let i = 0; i <= 75; i += 5) {
          const plain = washed(row(c, i / 75, undefined));
          expect(plain.length).toBeGreaterThan(0);
          expect(washed(row(c, i / 75, named(word, SWEEP.asFilled))), `tick ${i}`).toEqual(plain);
        }
      }
    }
  });

  it('every piece of the fill is the core at the core\'s whole strength from its first frame: none fainter, none ramped', () => {
    for (const c of Object.values(CONES)) {
      for (const [word] of WAYS) {
        for (let i = 1; i <= 75; i += 1) {
          const core = filled(c, i / 75, word).filter((p) => p.colour === n.palette.core);
          expect(core.length, `tick ${i}`).toBeGreaterThan(0);
          for (const p of core) expect(p.alpha, `tick ${i}`).toBeCloseTo(n.coreStrength, 9);
        }
      }
    }
  });
});

describe("a swept cone's edge: where it may lie and what it is made of", () => {
  for (const [name, c] of Object.entries(CONES)) {
    it(`${name}: nothing of it lies outside the painted outline: the fill ends under the rim's pale line, a line under the rim`, () => {
      const card = cardOf(c);
      for (const [word] of WAYS) {
        for (let i = 0; i <= 75; i += 1) {
          for (const p of swept(c, i / 75, named(word, SWEEP.asFilled))) {
            // What is translucent ends under the rim's pale line, laid over it at full strength; a line ends
            // under the rim's two lines.
            const most = p.colour === n.palette.core ? under + w.pale / 2 : n.outsetL;
            for (const q of corners(p)) expect(outside(card, q.x, q.y), `tick ${i}, a ${p.shape}`).toBeLessThanOrEqual(most + EPS);
          }
        }
      }
    });

    it(`${name}: the made shapes of a whole tell are four at most, the same whatever the share`, () => {
      // A made shape is kept by its numbers (src/scenes/level/view.ts, dynamicShape): a fill that moves must
      // make no shape of its own for a frame.
      const MADE_MOST = 4;
      for (const [word] of WAYS) {
        const made = new Set<string>();
        for (let i = 0; i <= 75; i += 1) {
          for (const p of swept(c, i / 75, named(word, SWEEP.asFilled))) if (p.shape === 'sector' || p.shape === 'annulus') made.add(`${p.shape} ${p.p0} ${p.p1}`);
        }
        expect(made.size).toBeLessThanOrEqual(MADE_MOST);
      }
    });
  }
});

describe("a swept cone's strike (the lead's row of Dec 6, 2026, 3:15 AM MT)", () => {
  // THE FAULT: "at the strike's first step the whole fan is gone and a sliver stands in its place. A player in
  // the far half sees the mark vanish." THE LAW: "The strike of a swept cone keeps the painted fan's outline
  // to its end and fills the part crossed so far in the strike's look." The rules hand the WHOLE fan as the
  // item's shape through the strike and, beside it, the part the blade has crossed (`part`: the middle and
  // the half angle of the live fan; asked of the contract as R-SWEEP-2, handed here by hand).
  const OF = 21;
  /** The strike's row at its tick `i` of `OF`: the whole fan, the word, and the part crossed (cards.ts, fanCard). */
  function struck(c: Cone, word: string | undefined, turn: 1 | -1, i: number, more: Record<string, unknown> = {}): WorldItem {
    const crossed = (2 * c.half * (i + 1)) / OF;
    const part = { angle: c.dir + turn * (crossed / 2 - c.half), arc: crossed / 2 };
    return { ...row(c, 1, word, { form: 'live' }), part, ...more } as WorldItem;
  }
  const headOf = (c: Cone, turn: 1 | -1, i: number): Side => {
    const head = c.dir - turn * c.half + turn * ((2 * c.half * (i + 1)) / OF);
    const near = c.hole > 0 ? c.hole - under : 0;
    return { ax: c.x + Math.cos(head) * near, ay: c.y + Math.sin(head) * near, bx: c.x + Math.cos(head) * (c.r + under), by: c.y + Math.sin(head) * (c.r + under) };
  };

  for (const [name, c] of Object.entries(CONES)) {
    const reach = c.r + n.outsetL + 0.05;
    for (const [word, turn] of WAYS) {
      it(`${name}, "${word}": the painted fan's outline stands whole at every tick of the strike`, () => {
        for (let i = 0; i < OF; i++) {
          const parts = laid(struck(c, word, turn, i));
          const pale = parts.filter(isPale);
          const dark = parts.filter(isDark);
          const rim = (out: number): [number, number][] => {
            const at: [number, number][] = [];
            for (const side of [-1, 1] as const) {
              const e = c.dir + side * c.half;
              for (const k of [0.1, 0.5, 0.9]) at.push(frame(c, e, e + side * (Math.PI / 2))(c.hole + k * (c.r - c.hole), out));
            }
            for (const k of [-0.9, -0.5, 0, 0.5, 0.9]) at.push([c.x + Math.cos(c.dir + k * c.half) * (c.r + out), c.y + Math.sin(c.dir + k * c.half) * (c.r + out)]);
            // The hole's own edge.
            if (c.hole > 0) for (const k of [-0.9, -0.5, 0, 0.5, 0.9]) at.push([c.x + Math.cos(c.dir + k * c.half) * (c.hole - out), c.y + Math.sin(c.dir + k * c.half) * (c.hole - out)]);
            return at;
          };
          for (const [x, y] of rim(under)) expect(on(pale, x, y), `tick ${i}, the pale edge`).toBeGreaterThan(0);
          for (const [x, y] of rim(under + w.pale / 2 + w.dark / 2)) expect(on(dark, x, y), `tick ${i}, the dark edge`).toBeGreaterThan(0);
        }
      });

      // The two clauses of the look named `crossed` (numbers.ts, SWEEP.asCrossed): the look the word alone wore
      // until the lever was turned to the kept look (the lead's order of Dec 6, 2026, 4:46 PM MT). It stays by
      // name, to undo; the kept look's own clauses are tests/world/marks/sweep-strike-kept.test.ts.
      it(`${name}, "${word}", the look named crossed: the core once on every place of the painted fan the blade has crossed, none ahead of it; at the last tick the whole painted fan`, () => {
        for (let i = 0; i < OF; i++) {
          const core = laid(struck(c, `${word}.${SWEEP.asCrossed}`, turn, i)).filter(isCore);
          const st: Stand = { lam: 0, span: (2 * c.half * (i + 1)) / OF, mu: i === OF - 1 ? under : 0 };
          let asked = 0;
          for (let y = c.y - reach + 0.0137; y <= c.y + reach; y += 0.0531) {
            for (let x = c.x - reach + 0.0071; x <= c.x + reach; x += 0.0531) {
              const want = owedAt(c, st, headOf(c, turn, i), turn, x, y);
              if (want === null) continue;
              asked += want;
              expect(on(core, x, y), `tick ${i}, at ${(x - c.x).toFixed(3)}, ${(y - c.y).toFixed(3)} of the apex`).toBe(want);
            }
          }
          expect(asked, `tick ${i}`).toBeGreaterThan(0);
        }
      });

      it(`${name}, "${word}", the look named crossed: it wears the whole fan's wash and rim as the strike without the word, no crescent and no line of the tell`, () => {
        for (let i = 0; i < OF; i += 5) {
          const mine = laid(struck(c, `${word}.${SWEEP.asCrossed}`, turn, i));
          const plain = laid(row(c, 1, undefined, { form: 'live' }));
          // What it lays that the plain strike does not is the core alone, at the core's whole strength.
          const left = new Map<string, number>();
          for (const p of plain) left.set(key(p), (left.get(key(p)) ?? 0) + 1);
          for (const p of mine) {
            const have = left.get(key(p)) ?? 0;
            if (have > 0) { left.set(key(p), have - 1); continue; }
            expect(p.colour, `tick ${i}, a ${p.shape}`).toBe(n.palette.core);
            expect(p.alpha).toBeCloseTo(n.coreStrength, 9);
          }
          if (c.hole > 0) continue;
          // The crescent of the plain strike is not laid: a place on it, on the cone's middle line.
          const stop = c.r + n.outsetL - n.coneInsetL;
          expect(on(plain.filter(isPale), c.x + Math.cos(c.dir) * stop, c.y + Math.sin(c.dir) * stop)).toBeGreaterThan(0);
          expect(on(mine.filter(isPale), c.x + Math.cos(c.dir) * stop, c.y + Math.sin(c.dir) * stop), `tick ${i}`).toBe(0);
        }
      });

      it(`${name}, "${word}": no piece of the fill ends on the middle of another's side, and no made shape is the strike's own`, () => {
        const card = cardOf(c);
        const made = new Set<string>();
        for (let i = 0; i < OF; i++) {
          const core = laid(struck(c, word, turn, i)).filter(isCore);
          for (const p of core) if (p.shape === 'sector' || p.shape === 'annulus') made.add(`${p.shape} ${p.p0} ${p.p1}`);
          const all = core.map(sidesOf);
          for (let a = 0; a < all.length; a++) {
            for (let b = 0; b < all.length; b++) {
              if (a === b) continue;
              for (const s of all[a]!.sides) {
                for (const o of all[b]!.sides) {
                  const lap = lapOf(s, o);
                  if (!lap) continue;
                  for (const k of [0.02, 0.5, 0.98]) {
                    const x = lap.ax + (lap.bx - lap.ax) * k;
                    const y = lap.ay + (lap.by - lap.ay) * k;
                    expect(outside(card, x, y) >= under - w.pale / 2 - NEAR, `tick ${i}: a ${core[a]!.shape} and a ${core[b]!.shape} lie on one line and do not share the side`).toBe(true);
                  }
                }
              }
            }
          }
        }
        // The tell's own four and no other.
        const tell = new Set<string>();
        for (let i = 0; i <= 75; i++) for (const p of swept(c, i / 75, named(word, SWEEP.asFilled))) if (p.shape === 'sector' || p.shape === 'annulus') tell.add(`${p.shape} ${p.p0} ${p.p1}`);
        for (const m of made) expect(tell.has(m), m).toBe(true);
      });
    }

    it(`${name}: the wash is the whole fan's`, () => {
      const washOf = (it: WorldItem): string[] => {
        const rec = recorder(POINT_L, 0);
        const got: string[] = [];
        const sink = rec.sink as { -readonly [K in keyof WorldSink]: WorldSink[K] };
        sink.wash = (...args: unknown[]) => { got.push(args.map((v) => (typeof v === 'number' ? v.toFixed(9) : String(v))).join(' ')); };
        hazard(it, sink);
        return got;
      };
      const plain = washOf(row(c, 1, undefined, { form: 'live' }));
      expect(plain.length).toBeGreaterThan(0);
      for (let i = 0; i < OF; i += 4) expect(washOf(struck(c, WITH, 1, i)), `tick ${i}`).toEqual(plain);
    });

    it(`${name}: a part that is none, or that does not begin at the side the blade enters at, is laid as the strike without the word; a number that is none never throws`, () => {
      const plain = laid(row(c, 1, undefined, { form: 'live' })).map(key);
      const from = c.dir - c.half;
      // TURNED Dec 13, 2026 (rows O2686, O2699: the sweep of sweep.ts, group 7): the entry of an arc of -1,
      // from `from + 0.2` to `from - 1`. Why: 1.2 rad off the entering side it was turned away by the line
      // that asks where a part begins, so a copy that let an arc under nought by (n 606) passed every test.
      // PICK (the contract asks of a live part "a half angle over nought", src/sim/contract/README.md,
      // sweepStrays, and no line says where a part that has none lies; floor reader 2's read of Dec 13, 2026,
      // 11:16 AM MT on the sheet of group 7, E3: no line against): it is handed so that it begins AT the
      // entering side, so the line that reads the part must turn it away. To undo: `from - 1` back to
      // `from + 0.2`.
      for (const part of [undefined, null, 7, {}, { angle: Number.NaN, arc: 0.2 }, { angle: from + 0.2, arc: Number.NaN }, { angle: from - 1, arc: -1 }, { angle: c.dir + c.half - 0.2, arc: 0.2 }, { angle: 'a', arc: 'b' }]) {
        let got: string[] = [];
        expect(() => { got = laid(struck(c, WITH, 1, 3, { part })).map(key); }).not.toThrow();
        expect(got, JSON.stringify(part ?? null)).toEqual(plain);
      }
      // A part wider than the fan is the whole fan.
      const over = laid(struck(c, WITH, 1, OF - 1, { part: { angle: c.dir, arc: c.half * 3 } })).map(key);
      expect(over).toEqual(laid(struck(c, WITH, 1, OF - 1)).map(key));
    });
  }

  it('a part handed whole turns round from the fan is laid as the same part', () => {
    // The contract (src/sim/contract/README.md, sweepStrays): the live part lies "inside the whole fan (the
    // angles read round the circle)", so a maker may hand the part's angle whole turns from the fan's. Found
    // by the sweep of sweep.ts, group 7 (n 739 to n 746): the head's wedge held it
    // (sweep-head-strike.test.ts), the fill of the part crossed did not.
    const tick = 3;
    for (const c of Object.values(CONES)) {
      const arc = (2 * c.half * (tick + 1)) / OF / 2;
      for (const [word, turn] of WAYS) {
        const same = laid(struck(c, word, turn, tick)).map(key);
        for (const turns of [-3, -1, 1, 2]) {
          const part = { angle: c.dir + turn * (arc - c.half) + turns * Math.PI * 2, arc };
          expect(laid(struck(c, word, turn, tick, { part })).map(key), `"${word}", ${turns} turns`).toEqual(same);
        }
      }
    }
  });

  it('a strike that keeps the fill and is handed no layer for the part crossed lays the rest alone', () => {
    // The caller (paint.ts, front) makes no such layer where the rest stands at the part's strength already
    // (numbers.ts, sweepLiveOver: 0): the look `plan`, where the core's strength and the stroke's are one
    // number. Asked of sweepStrike itself. Found by the sweep of sweep.ts, group 7 (n 775).
    const ask = sweepAsk(named(WITH, SWEEP.asKept), false);
    if (ask === null) throw new Error('kept is no word of the sweep');
    const into = (list: string[]): Lay => (...a) => { list.push(a.join(' ')); };
    for (const c of Object.values(CONES)) {
      const card = { kind: 'wedge' as const, ...c };
      const arc = (c.half * 4) / OF;
      const part = { angle: c.dir + arc - c.half, arc };
      const rest: string[] = [];
      sweepStrike(card, part, into(rest), under, w, ask, undefined, into([]));
      const alone: string[] = [];
      let got: unknown;
      try { got = { ok: sweepStrike(card, part, into(alone), under, w, ask), laid: alone }; } catch (e) { got = String(e); }
      expect(got).toEqual({ ok: true, laid: rest });
    }
  });
});

describe("a swept cone's edge: Reduce Motion, the strike, and the marks that are no such cone", () => {
  it('with the bit it stands at the last of the data\'s steps the tell has reached', () => {
    for (const c of Object.values(CONES)) {
      for (const [word] of WAYS) {
        for (const t of [0, 0.2, 0.49, 0.5, 0.7, 0.89, 0.9, 0.99]) {
          // The front's parts alone (the fill, the edge and its surround): what the cone's strike of the same
          // row does not lay beside its own fill. The rim is the same at every share.
          const front = (it: WorldItem): string[] => own(it, row(c, 1, undefined, { form: 'live', flags: it.flags })).map(key);
          const stepped = front(row(c, t, word, { flags: REDUCE_MOTION_BIT }));
          const smooth = front(row(c, chevronStep(t), word));
          expect(stepped.length).toBeGreaterThan(0);
          expect(stepped).toEqual(smooth);
        }
      }
    }
  });

  it('the strike is laid as without the word where no part crossed is handed beside it', () => {
    for (const c of Object.values(CONES)) {
      for (const word of [WITH, AGAINST, named(WITH, SWEEP.asBare)]) {
        expect(laid(row(c, 1, word, { form: 'live' })).map(key)).toEqual(laid(row(c, 1, undefined, { form: 'live' })).map(key));
      }
    }
  });

  it('a round mark, a ring, and a cone wider than a half turn with a hole or without are laid as without the word', () => {
    // A cone with a hole no wider than a half turn wears the edge from Dec 6, 2026 (BANDS above; before that
    // round this test held it as laid without the word).
    const others: Partial<WorldItem>[] = [
      { look: 'sector.Heavy', size: 4, size2: 1.6, angle: 1, arc: 2.0 },
      { look: 'circle.Heavy', size: 2 },
      { look: 'ring.Hit', size: 2.5, size2: 1.2 },
      // A cone wider than a half turn is no pie (shapes.ts, wedgeBuild).
      { look: 'sector.Heavy', size: 3, size2: 0, angle: 0.2, arc: 2.2 },
    ];
    for (const more of others) {
      const plain = item('hazard', { form: 'tell', t: 0.4, x: 1, y: 2, ...more } as Partial<WorldItem>);
      expect(laid({ ...plain, mark: WITH } as WorldItem).map(key)).toEqual(laid(plain).map(key));
    }
  });

  it('it never throws, whatever the numbers', () => {
    const c = CONES.v1!;
    for (const more of [{ t: Number.NaN }, { t: -3 }, { t: 7 }, { arc: 0 }, { arc: Number.NaN }, { size: 0 }, { size: -1 }, { size: Number.NaN }, { angle: Number.NaN }, { mark: `${SWEEP.word}.` }, { mark: `${SWEEP.word}.nothing` }] as Partial<WorldItem>[]) {
      expect(() => laid(row(c, 0.5, WITH, more))).not.toThrow();
    }
  });
});
