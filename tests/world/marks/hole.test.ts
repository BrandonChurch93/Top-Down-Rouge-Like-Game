// A holed mark (R81; the lead's ruling of Dec 4, 2026, 3:17 AM MT; the contract's word of 3:37 AM MT, rev
// 4f8615a4: src/contracts/world.ts, WorldItem.hole). The plan lays one hole, the strip behind the Boggart's
// standing stone (game-plan/boss-cards/LA7-gloaming-glade.md l.49: "clipped by the planted stone so the strip
// behind it stays unfilled"; l.53: "The strip's edges are drawn with a thin ivory line, never the danger
// colour"). The item says the whole shape as before and, in `hole`, the rules' box cut out of it.
// Held here, of every shape a mark has, in its tell and in its strike:
//   - nothing of the mark is painted inside the hole's rectangle;
//   - outside it the mark is painted as the whole mark is, place by place and paint by paint;
//   - the hole's two long sides carry a thin ivory line where the mark is painted beside them, and no other;
//   - with no hole, with one that has no length, and with one that does not reach the mark, the parts laid
//     are the whole mark's own, number for number.
// The sizes and places here are the test's own and reach no picture of the game.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { settingWord } from '../../../src/data/index';
import { cardOf, paintNumbers, widths, type Card } from '../../../src/world/marks/index';
import { laneFrame } from '../../../src/world/marks/shapes';
import { hazard, warning } from '../../../src/world/marks/paint';
import { STRIP } from '../../../src/world/marks/numbers';
import { inPart, item, outside, reader, recorder, type Part } from './raster';
import { lapped } from '../../../src/world/marks/hole';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

const n = paintNumbers();
const o = n.outsetL;
const w = widths(n, 0, true, 0);
/** The plan's ivory (game-plan/BALANCE-feel.md l.222, "the ivory companion, `#E7E6E1`"), by its name of the data. */
const IVORY = parseInt(settingWord('edge_ivory_rgb').slice(1), 16);
/** How wide the strip's line is: the mark's own thin pale edge. */
const LINE = w.pale;

// The test's own lengths, in L: how far from a side a place must lie to be asked, how close the places are.
const EPS = 0.004;
const STEP = 0.067;
const PAST = 0.3;
// How far the paint of a piece cut beside the hole may part from a circle of the whole mark: a round rim
// there is laid in straight pieces under the mark's own lines (src/world/marks/hole.ts).
const ARC = w.pale / 2;

type Hole = NonNullable<WorldItem['hole']>;

/** A hole by its middle, half its length, half its width and the way of its length, as the contract says a box. */
function holeBox(mx: number, my: number, half: number, wide: number, way: number): Hole {
  const run = Math.max(half - wide, 0);
  const ux = Math.cos(way);
  const uy = Math.sin(way);
  return { x: mx - ux * run, y: my - uy * run, x2: mx + ux * run, y2: my + uy * run, size: wide, size2: half, angle: way };
}

/** A place in the hole's own frame: along its length and across it, from its middle. */
function frame(h: Hole, x: number, y: number): [number, number] {
  const dx = x - (h.x + h.x2) / 2;
  const dy = y - (h.y + h.y2) / 2;
  const ux = Math.cos(h.angle);
  const uy = Math.sin(h.angle);
  return [dx * ux + dy * uy, -dx * uy + dy * ux];
}

/** The strip behind a stone: from `from` to `to` away from a place along the way `way`, `wide` to each side. */
function strip(x: number, y: number, way: number, from: number, to: number, wide: number): Hole {
  const mid = (from + to) / 2;
  return holeBox(x + Math.cos(way) * mid, y + Math.sin(way) * mid, (to - from) / 2, wide, way);
}

// EDITED Dec 6, 2026 (MARKS 87, tests/world/marks/hole-hurt.test.ts): a mark that hurts is painted grown, and
// its hole is SEEN drawn in by the paint's growth on every side (hole.ts, seenHole; GAME-PLAN-settings.md
// l.132). Every law of this file stands as it was, of the hole AS IT IS SEEN: the item of a mark that hurts
// carries the rules' box, larger than the hole the laws ask by the growth to every side (`ruled`: every mark of
// MARKS hurts, the event's ring too); a mark that hurts nobody is cut by the rules' box as it came (the clause
// "a mark that hurts nobody is cut by its hole and carries no line" hands the hole as it is).
function ruled(h: Hole): Hole {
  return { ...h, size: h.size + o, size2: h.size2 + o };
}

const AT = { x: 10.3, y: 8.1 } as const;
const MARKS: Record<string, WorldItem> = {
  'a ring': item('hazard', { look: 'ring.Heavy', ...AT, size: 6.2, size2: 1.1 }),
  'a ring with its gap': item('hazard', { look: 'sector.Heavy', ...AT, size: 6.2, size2: 1.1, angle: 2.2, arc: 2.75 }),
  'a disk': item('hazard', { look: 'circle.Hit', ...AT, size: 3.4 }),
  'a cone': item('hazard', { look: 'sector.Hit', ...AT, size: 5.1, angle: 0.5, arc: 0.6 }),
  'a lane with square ends': item('hazard', { look: 'capsule.Heavy', ...AT, x2: AT.x + 5.2, y2: AT.y + 1.9, size: 0.8 }),
  'a lane with round ends': { ...item('hazard', { look: 'capsule.Hit', ...AT, x2: AT.x + 5.2, y2: AT.y + 1.9, size: 0.8 }), mark: 'boltLine' } as WorldItem,
  "an event's ring with its gap": item('warning', { look: 'ring', ...AT, size: 5.4, size2: 4.6, angle: 1, arc: 0.4 }),
};

const HOLES: Record<string, Hole> = {
  'the strip behind a stone': strip(AT.x, AT.y, 0.37, 2.6, 9.5, 1.05),
  'a strip that passes the middle by': holeBox(AT.x + 1.4, AT.y - 2.1, 5.5, 0.8, -1.9),
  'a box over the middle': holeBox(AT.x + 0.3, AT.y + 0.2, 1.9, 1.3, 2.4),
  'a box inside the paint': holeBox(AT.x + 2.9, AT.y + 1.2, 0.9, 0.5, 1.1),
  'a box not longer than wide': holeBox(AT.x - 1.2, AT.y + 2.3, 0.7, 0.7, 0.2),
};

const FORMS = [
  { name: 'early in its tell', form: 'tell', t: 0.15 },
  { name: 'late in its tell', form: 'tell', t: 0.8 },
  { name: 'in its strike', form: 'live', t: 1 },
] as const;

function paint(it: WorldItem, extra: Partial<WorldSink> = {}): Part[] {
  const r = recorder(0, 0);
  const sink = { ...r.sink, ...extra } as WorldSink;
  if (it.kind === 'warning') warning(it, sink);
  else hazard(it, sink);
  return r.parts;
}

/** The parts of one paint: one colour at one strength. */
function byPaint(parts: readonly Part[]): Map<string, Part[]> {
  const out = new Map<string, Part[]>();
  for (const p of parts) {
    const key = `${p.colour.toString(16)} at ${p.alpha}`;
    const list = out.get(key);
    if (list) list.push(p);
    else out.set(key, [p]);
  }
  return out;
}

/** True where a place lies no farther than `ARC` from a circle of a round part of the whole mark. */
function byACircle(parts: readonly Part[], x: number, y: number): boolean {
  for (const p of parts) {
    if (p.shape === 'box' || p.shape === 'tri') continue;
    const d = Math.hypot(x - p.x, y - p.y);
    if (Math.abs(d - p.sx) <= ARC) return true;
    const inner = p.shape === 'annulus' ? p.p0 : p.shape === 'sector' ? p.p1 : 0;
    if (inner > 0 && Math.abs(d - p.sx * inner) <= ARC) return true;
  }
  return false;
}

/** How far a place lies outside a card as the paint grows it: a lane with square ends is its rectangle. */
function away(card: Card, x: number, y: number): number {
  if (card.kind !== 'lane' || !card.square) return outside(card, x, y);
  const { len, turn, reach } = laneFrame(card);
  const dx = x - (card.x + card.x2) / 2;
  const dy = y - (card.y + card.y2) / 2;
  const along = Math.abs(dx * Math.cos(turn) + dy * Math.sin(turn)) - (len / 2 + reach);
  const across = Math.abs(-dx * Math.sin(turn) + dy * Math.cos(turn)) - card.r;
  return Math.hypot(Math.max(along, 0), Math.max(across, 0));
}

// The places asked begin a little off the card's own lines: a place that lies on a seam between two pieces
// (a row of places at one way from a ring's middle lies on the seam of two of its slices) is in one piece or
// the other by the rounding of a sum alone, and says nothing of the paint.
const OFF_X = 0.0131;
const OFF_Y = 0.0277;

function bounds(card: Card): [number, number, number, number] {
  const r = card.r + o + PAST;
  const x2 = card.kind === 'lane' ? card.x2 : card.x;
  const y2 = card.kind === 'lane' ? card.y2 : card.y;
  return [Math.min(card.x, x2) - r + OFF_X, Math.min(card.y, y2) - r + OFF_Y, Math.max(card.x, x2) + r, Math.max(card.y, y2) + r];
}

describe('a holed mark (R81)', () => {
  for (const [markName, mark] of Object.entries(MARKS)) {
    for (const [holeName, hole] of Object.entries(HOLES)) {
      for (const f of FORMS) {
        const whole = { ...mark, form: f.form, t: f.t } as WorldItem;
        const holed = { ...whole, hole: ruled(hole) } as WorldItem;
        const card = cardOf(whole);

        it(`${markName}, ${holeName}, ${f.name}: nothing of the mark is painted inside the hole`, () => {
          const parts = paint(holed);
          const marks = reader(parts.filter((p) => p.colour !== IVORY));
          const ivory = reader(parts.filter((p) => p.colour === IVORY));
          const faults: string[] = [];
          for (let u = -hole.size2 + EPS; u <= hole.size2 - EPS; u += STEP / 2) {
            for (let v = -hole.size + EPS; v <= hole.size - EPS; v += STEP / 2) {
              const x = (hole.x + hole.x2) / 2 + Math.cos(hole.angle) * u - Math.sin(hole.angle) * v;
              const y = (hole.y + hole.y2) / 2 + Math.sin(hole.angle) * u + Math.cos(hole.angle) * v;
              if (marks(x, y) > 0) faults.push(`the mark's paint at ${u.toFixed(3)} along, ${v.toFixed(3)} across`);
              // The line lies along a long side, as thin as the mark's pale edge, and nowhere else in the hole.
              if (ivory(x, y) > 0 && hole.size - Math.abs(v) > LINE + EPS) faults.push(`the line's paint at ${u.toFixed(3)} along, ${v.toFixed(3)} across`);
            }
          }
          expect(faults.slice(0, 5)).toEqual([]);
        });

        it(`${markName}, ${holeName}, ${f.name}: outside the hole it is painted as the whole mark`, () => {
          const was = paint(whole);
          const now = paint(holed);
          const before = byPaint(was);
          const after = byPaint(now.filter((p) => p.colour !== IVORY));
          const keys = new Set([...before.keys(), ...after.keys()]);
          const [x0, y0, x1, y1] = bounds(card);
          const faults: string[] = [];
          let asked = 0;
          let byCircle = 0;
          for (const key of keys) {
            const a = reader(before.get(key) ?? []);
            const b = reader(after.get(key) ?? []);
            // A paint at full strength may lie on itself; a thinner one is laid once on every place.
            const full = (before.get(key) ?? after.get(key))![0]!.alpha >= 1;
            for (let y = y0; y <= y1; y += STEP) {
              for (let x = x0; x <= x1; x += STEP) {
                const [u, v] = frame(hole, x, y);
                // Not inside the hole, and not on its side.
                if (Math.abs(u) <= hole.size2 + EPS && Math.abs(v) <= hole.size + EPS) continue;
                asked++;
                const ca = a(x, y);
                const cb = b(x, y);
                if (full ? ca > 0 === cb > 0 : ca === cb) continue;
                if (byACircle(was, x, y)) byCircle++;
                else faults.push(`${key} at ${x.toFixed(3)}, ${y.toFixed(3)}: ${ca} of the whole mark, ${cb} of the holed one`);
              }
            }
          }
          expect(faults.slice(0, 5)).toEqual([]);
          // What parts from the whole mark beside a circle is next to nothing of the places asked.
          expect(byCircle / asked).toBeLessThan(0.002);
        });

        it(`${markName}, ${holeName}, ${f.name}: each long side carries the ivory line where the mark is painted beside it`, () => {
          const ivory = reader(paint(holed).filter((p) => p.colour === IVORY));
          const ux = Math.cos(hole.angle);
          const uy = Math.sin(hole.angle);
          const mx = (hole.x + hole.x2) / 2;
          const my = (hole.y + hole.y2) / 2;
          const faults: string[] = [];
          let on = 0;
          for (const side of [-1, 1]) {
            for (let u = -hole.size2 + EPS; u <= hole.size2 - EPS; u += STEP / 4) {
              // In the middle of the line, which lies inside the hole along the side.
              // EDITED Dec 6, 2026 (the side line of the T-join; tests/world/marks/side-line.test.ts): the paint
              // is asked at the line's own middle, no longer on the side itself. The line ends as the paint
              // ends across its whole width, so where the mark's edge crosses the side aslant the line's middle
              // ends where the edge crosses IT, a little along from where it crosses the side. Six clauses of
              // this law were red by that alone (a ring with its gap and a lane with square ends, 0.010 and
              // 0.011 L). The law's words, its margins and its places stand as they were.
              const lx = mx + ux * u - uy * (hole.size - LINE / 2) * side;
              const ly = my + uy * u + ux * (hole.size - LINE / 2) * side;
              const d = away(card, lx, ly);
              const laid = ivory(lx, ly) > 0;
              if (d <= o - EPS * 2) {
                on++;
                if (!laid) faults.push(`no line at ${u.toFixed(3)} along the side ${side}, ${(o - d).toFixed(3)} inside the paint`);
              } else if (d > o + EPS * 2 && laid) faults.push(`a line at ${u.toFixed(3)} along the side ${side}, ${(d - o).toFixed(3)} outside the paint`);
            }
          }
          expect(faults.slice(0, 5)).toEqual([]);
          // The plan's own case, the strip through a ring, does have paint beside its sides: the line is asked for.
          if (markName === 'a ring' && holeName === 'the strip behind a stone') expect(on).toBeGreaterThan(0);
        });
      }
    }
  }

  const ring = { ...MARKS['a ring']!, form: 'tell', t: 0.5 } as WorldItem;
  const SAME: Record<string, Hole | undefined> = {
    'no hole': undefined,
    'a hole with no length (its middle alone)': { x: AT.x + 2, y: AT.y, x2: AT.x + 2, y2: AT.y, size: 0, size2: 0, angle: 0 },
    'a hole that does not reach the mark': holeBox(AT.x + 30, AT.y + 4, 3, 1, 0.3),
    'a hole whose numbers are no numbers': { x: Number.NaN, y: AT.y, x2: AT.x, y2: AT.y, size: 1, size2: 2, angle: 0 },
  };
  for (const [name, hole] of Object.entries(SAME)) {
    it(`${name}: the parts laid are the whole mark's own`, () => {
      for (const mark of Object.values(MARKS)) {
        const whole = { ...mark, form: 'tell', t: 0.5 } as WorldItem;
        expect(paint({ ...whole, hole } as WorldItem)).toEqual(paint(whole));
      }
    });
  }

  it('the line is the plan\'s ivory and no colour of a danger mark', () => {
    const p = n.palette;
    expect([p.fill, p.core, p.bright, n.edge]).not.toContain(IVORY);
    const parts = paint({ ...ring, hole: ruled(HOLES['the strip behind a stone']!) } as WorldItem);
    expect(parts.some((q) => q.colour === IVORY)).toBe(true);
    for (const q of parts) if (q.colour === IVORY) expect(q.alpha).toBe(1);
  });

  it('a mark that hurts nobody is cut by its hole and carries no line', () => {
    const hole = HOLES['the strip behind a stone']!;
    for (const look of ['neutral', 'solid']) {
      const whole = item('warning', { look, shape: 'ring', ...AT, size: 6.2, size2: 1.1, form: 'tell', t: 0.5 });
      const was = paint(whole);
      const now = paint({ ...whole, hole } as WorldItem);
      expect(now.some((p) => p.colour === IVORY)).toBe(false);
      const read = reader(now);
      const before = reader(was);
      let cut = 0;
      for (let u = -hole.size2 + EPS; u <= hole.size2 - EPS; u += STEP / 2) {
        for (let v = -hole.size + EPS; v <= hole.size - EPS; v += STEP / 2) {
          const x = (hole.x + hole.x2) / 2 + Math.cos(hole.angle) * u - Math.sin(hole.angle) * v;
          const y = (hole.y + hole.y2) / 2 + Math.sin(hole.angle) * u + Math.cos(hole.angle) * v;
          expect(read(x, y)).toBe(0);
          if (before(x, y) > 0) cut++;
        }
      }
      // The whole mark does have paint there: the hole cut something.
      expect(cut).toBeGreaterThan(0);
    }
  });

  it('the wash of a holed mark goes through the sink\'s wash, cut as the rest', () => {
    const hole = HOLES['the strip behind a stone']!;
    const washes: Part[] = [];
    const wash: WorldSink['wash'] = (shape, x, y, sx, sy, rot, colour, alpha, p0 = 0, p1 = 0) => { washes.push({ shape, x, y, sx, sy, rot, colour, alpha, p0, p1 }); };
    const parts = paint({ ...ring, hole: ruled(hole) } as WorldItem, { wash });
    expect(washes.length).toBeGreaterThan(0);
    expect(parts.every((p) => p.colour !== n.palette.fill || p.alpha >= 1)).toBe(true);
    const read = reader(washes);
    for (let u = -hole.size2 + EPS; u <= hole.size2 - EPS; u += STEP / 2) {
      for (let v = -hole.size + EPS; v <= hole.size - EPS; v += STEP / 2) {
        const x = (hole.x + hole.x2) / 2 + Math.cos(hole.angle) * u - Math.sin(hole.angle) * v;
        const y = (hole.y + hole.y2) / 2 + Math.sin(hole.angle) * u + Math.cos(hole.angle) * v;
        expect(read(x, y)).toBe(0);
      }
    }
  });

  it('a holed mark is laid in no more parts than a picture can carry', () => {
    // The test's own ceiling, to be told when a change of the cutting lays many times more.
    const MOST = 2500;
    for (const [markName, mark] of Object.entries(MARKS)) {
      for (const [holeName, hole] of Object.entries(HOLES)) {
        const count = paint({ ...mark, form: 'tell', t: 0.8, hole: ruled(hole) } as WorldItem).length;
        expect(count, `${markName}, ${holeName}`).toBeLessThan(MOST);
      }
    }
  });
});

// Where the pieces of a cut meet (found on the sheet of Dec 4, 2026: on the upright phone, at 300%, single
// pixels of a line and of the wash were left unpainted where three of its triangles meet in one place). The
// scene draws every part with hard edges; a piece whose corner lies on a neighbour's side is closed against
// it only by lying over it. A piece at full strength may, and so may a wash, which the scene lays once where
// the parts of one mark's wash lie over each other (src/contracts/world.ts, `wash`); a translucent paint
// through `add` may not: twice there is darker.
describe('the pieces of a cut where they meet, on a sink that says its device pixel', () => {
  /** The test's own: a device pixel in L, about the upright phone's. */
  const PIXEL = 1 / 160;
  const LAP = PIXEL * STRIP.lap;
  const corners = (p: Part): [number, number][] => {
    const c = Math.cos(p.rot);
    const s = Math.sin(p.rot);
    const at = (u: number, v: number): [number, number] => [p.x + u * p.sx * c - v * p.sy * s, p.y + u * p.sx * s + v * p.sy * c];
    return p.shape === 'tri' ? [at(0.5, 0), at(-0.5, 0.5), at(-0.5, -0.5)] : [at(-0.5, -0.5), at(0.5, -0.5), at(0.5, 0.5), at(-0.5, 0.5)];
  };
  const CASES: [string, string][] = [
    ['a ring with its gap', 'the strip behind a stone'],
    ['a ring with its gap', 'a strip that passes the middle by'],
    ['a disk', 'a box inside the paint'],
    ['a lane with square ends', 'a strip that passes the middle by'],
  ];
  for (const [markName, holeName] of CASES) {
    const whole = { ...MARKS[markName]!, form: 'tell', t: 0.8 } as WorldItem;
    const hole = HOLES[holeName]!;
    const lay = (): { groups: [string, boolean, Part[]][]; all: Part[] } => {
      const washes: Part[] = [];
      const wash: WorldSink['wash'] = (shape, x, y, sx, sy, rot, colour, alpha, p0 = 0, p1 = 0) => { washes.push({ shape, x, y, sx, sy, rot, colour, alpha, p0, p1 }); };
      const parts = paint({ ...whole, hole: ruled(hole) } as WorldItem, { wash, pixelL: PIXEL });
      const groups: [string, boolean, Part[]][] = [['the wash', true, washes]];
      for (const [key, list] of byPaint(parts.filter((p) => p.colour !== IVORY))) groups.push([key, list[0]!.alpha >= 1, list]);
      return { groups, all: [...parts, ...washes] };
    };
    /** The parts of the same mark with no hole: a part the hole does not meet is laid as it came, and is no piece of a cut. */
    const asItCame = (): Set<string> => {
      const washes: Part[] = [];
      const wash: WorldSink['wash'] = (shape, x, y, sx, sy, rot, colour, alpha, p0 = 0, p1 = 0) => { washes.push({ shape, x, y, sx, sy, rot, colour, alpha, p0, p1 }); };
      return new Set([...paint(whole, { wash, pixelL: PIXEL }), ...washes].map(said));
    };
    const said = (p: Part): string => [p.shape, p.x, p.y, p.sx, p.sy, p.rot, p.colour, p.alpha].join(' ');

    it(`${markName}, ${holeName}: a piece at full strength and a piece of the wash lie over the neighbour at each side; a translucent piece lies beside it`, () => {
      const { groups } = lay();
      const came = asItCame();
      expect(LAP).toBeGreaterThan(0);
      const faults: string[] = [];
      let over = 0;
      let beside = 0;
      for (const [key, full, list] of groups) {
        const read = reader(list);
        for (const p of list) {
          if (p.shape !== 'tri' || came.has(said(p))) continue;
          const cs = corners(p);
          const mx = (cs[0]![0] + cs[1]![0] + cs[2]![0]) / 3;
          const my = (cs[0]![1] + cs[1]![1] + cs[2]![1]) / 3;
          for (let i = 0; i < 3; i++) {
            const [ax, ay] = cs[i]!;
            const [bx, by] = cs[(i + 1) % 3]!;
            const len = Math.hypot(bx - ax, by - ay);
            if (!(len > LAP * 8)) continue;
            // Into the piece from the middle of its side, and out of it.
            let nx = -(by - ay) / len;
            let ny = (bx - ax) / len;
            const ex = (ax + bx) / 2;
            const ey = (ay + by) / 2;
            if ((mx - ex) * nx + (my - ey) * ny < 0) { nx = -nx; ny = -ny; }
            // A neighbour of the same paint lies at this side: asked three laps out.
            if (read(ex - nx * LAP * 3, ey - ny * LAP * 3) < 1) continue;
            const here = read(ex + nx * LAP / 2, ey + ny * LAP / 2);
            if (full) {
              over++;
              if (here < 2) faults.push(`${key}: ${here} part at ${ex.toFixed(4)}, ${ey.toFixed(4)}, half a lap inside a piece's side`);
            } else {
              beside++;
              if (here !== 1) faults.push(`${key}: ${here} parts at ${ex.toFixed(4)}, ${ey.toFixed(4)}, half a lap inside a translucent piece's side`);
            }
          }
        }
      }
      expect(faults.slice(0, 5)).toEqual([]);
      expect(over).toBeGreaterThan(0);
      expect(beside).toBeGreaterThan(0);
    });

    it(`${markName}, ${holeName}: no piece reaches half a device pixel into the hole`, () => {
      const { all } = lay();
      const marks = reader(all.filter((p) => p.colour !== IVORY));
      const faults: string[] = [];
      for (let u = -hole.size2 + PIXEL / 2; u <= hole.size2 - PIXEL / 2; u += STEP / 3) {
        for (let v = -hole.size + PIXEL / 2; v <= hole.size - PIXEL / 2; v += STEP / 3) {
          const x = (hole.x + hole.x2) / 2 + Math.cos(hole.angle) * u - Math.sin(hole.angle) * v;
          const y = (hole.y + hole.y2) / 2 + Math.sin(hole.angle) * u + Math.cos(hole.angle) * v;
          if (marks(x, y) > 0) faults.push(`the mark's paint at ${u.toFixed(4)} along, ${v.toFixed(4)} across`);
        }
      }
      for (const p of all) {
        if (p.shape !== 'tri' && p.shape !== 'box') continue;
        for (const [x, y] of corners(p)) {
          const [u, v] = frame(hole, x, y);
          const into = Math.min(hole.size2 - Math.abs(u), hole.size - Math.abs(v));
          if (into > PIXEL / 2 && p.colour !== IVORY) faults.push(`a corner ${into.toFixed(5)} L inside the hole`);
        }
      }
      expect(faults.slice(0, 5)).toEqual([]);
    });
  }

  it('a piece laid over its neighbours: the piece as it was lies inside it, every side out by the lap or, at a sharp corner, by less; no corner further than the most', () => {
    // Height, base and turn of a triangle; the last four are thin, and the most holds their corners.
    const TRIS: [number, number, number][] = [[1, 1, 0], [0.3, 0.8, 1.1], [0.05, 0.02, -2.3], [2, 0.004, 0.4], [0.003, 1.5, 3], [-3.3, 0.17, 0.9], [0.2, -4, 0.2]];
    const MOST = LAP * STRIP.lapMost;
    expect(MOST).toBeLessThanOrEqual(PIXEL / 2 + 1e-12);
    const off = (p: [number, number], q: [number, number], r: [number, number]): number => Math.abs((r[0] - q[0]) * (p[1] - q[1]) - (r[1] - q[1]) * (p[0] - q[0])) / Math.hypot(r[0] - q[0], r[1] - q[1]);
    let proper = 0;
    let held = 0;
    for (const [high, base, rot] of TRIS) {
      const was: Part = { shape: 'tri', x: 3.1, y: -2.2, sx: high, sy: base, rot, colour: 0, alpha: 1, p0: 0, p1: 0 };
      const [x, y, sx, sy] = lapped('tri', was.x, was.y, was.sx, was.sy, was.rot, LAP, MOST);
      const now: Part = { ...was, x, y, sx, sy };
      // corners(): the point, then the two ends of the base.
      const a = corners(was);
      const b = corners(now);
      let far = 0;
      for (let i = 0; i < 3; i++) far = Math.max(far, Math.hypot(b[i]![0] - a[i]![0], b[i]![1] - a[i]![1]));
      expect(far, `${high} x ${base}`).toBeLessThanOrEqual(MOST + 1e-12);
      for (const [cx, cy] of a) expect(inPart(now, cx, cy), `${high} x ${base}`).toBe(true);
      if (far < MOST - 1e-9) proper++; else held++;
      // Each side of the piece as laid, from each end of the same side of the piece as it was.
      for (const [i, j] of [[0, 1], [1, 2], [2, 0]] as const) {
        for (const end of [i, j]) {
          const out = off(a[end]!, b[i]!, b[j]!);
          expect(out, `${high} x ${base}`).toBeGreaterThan(0);
          expect(out, `${high} x ${base}`).toBeLessThanOrEqual(LAP + 1e-12);
          if (far < MOST - 1e-9) expect(out, `${high} x ${base}`).toBeCloseTo(LAP, 9);
        }
      }
    }
    expect(proper).toBeGreaterThan(0);
    expect(held).toBeGreaterThan(0);
    const [bx, by, bsx, bsy] = lapped('box', 1, 2, 0.5, -0.2, 0.7, LAP, MOST);
    expect([bx, by]).toEqual([1, 2]);
    expect(bsx).toBeCloseTo(0.5 + 2 * LAP, 12);
    expect(bsy).toBeCloseTo(-0.2 - 2 * LAP, 12);
  });

  it('on a sink that says no device pixel the pieces lie side by side, as they were', () => {
    const it0 = { ...MARKS['a ring with its gap']!, form: 'tell', t: 0.8, hole: ruled(HOLES['the strip behind a stone']!) } as WorldItem;
    const a = paint(it0);
    const b = paint(it0, { pixelL: 0 });
    expect(b).toEqual(a);
  });
});
