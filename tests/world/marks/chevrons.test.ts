// THE LANE'S WAY A: TWO TRAVELLING CHEVRONS (the mapper's row O1630, by the lead's mail to it of Dec 5, 2026,
// 11:40 AM MT: "a danger lane has no sign of its way ... the approved FX6-4 shows a pale chevron inside the
// lane"; my pick to the lead of 11:46 AM MT: "build the lane's way A chevrons red first on a dev lay, a sheet
// to you first ... no arrowhead"). The plan's lines:
//   game-plan/ENEMIES-behaviours.md l.48: "A: travelling chevrons, FX6-2/4 | Chevrons point along the attack
//     path and reach the far rim at release";
//   l.131 (Cut-in, an elite's): "Charge lane FX6-2, 0.72 s; two chevrons slide down the line and stop at the
//     far rim"; l.115 (Crow Sweep): "moving chevrons cover the crossing";
//   game-plan/GAME-PLAN-settings.md l.103: "Fixed footprint with moving Way A chevrons/ticks or Way B
//     advancing fill"; l.136: "The fixtures are those of research/round6/tools/mark_paint.py (function
//     fixture): a lane's chevrons ... A glyph's own size (a chevron's arms, a tick's length) and every line
//     weight are not scaled"; l.137: "Every pale line is Bright interior motion at full strength, with the
//     dark surround ... All of it lies inside the two edge lines. The order of painting is wash, fill,
//     surround, pale lines, dark edge, pale edge".
// Written BEFORE the painter (red first): `CHEVRON` and the chevrons did not stand when it was first run.
//
// The word that says a lane's tell wears the chevrons reaches the painter as the item's `mark` (numbers.ts,
// CHEVRON.word): no builder of the scene writes it, so every item here carries it by hand. No picture is
// read. The lanes' places and sizes are the test's own and reach no picture of the game.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { paintNumbers, widths, type Lay } from '../../../src/world/marks/index';
import { laneChevrons } from '../../../src/world/marks/chevrons';
import { hazard } from '../../../src/world/marks/paint';
import { CHEVRON } from '../../../src/world/marks/numbers';
import { item, outline, reader, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// RESTATED with the second child (the two looks behind one lever, chevron-look.test.ts; Dec 5, 2026, 2:36 PM
// MT): this file's law is the OPEN look's, the fixture's thin two, so its items ask the open look by its
// name, whatever the lever (numbers.ts, CHEVRON.filled) says. Before, they carried the plain word, which
// wears the open look while the lever stands at open: the same paint, part for part (held there).
const OPEN_TWO = `${CHEVRON.word}.${CHEVRON.asOpen}`;

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

// The test's own: the length of a point in L, and how near two lengths are one.
const POINT_L = 1 / 80;
const EPS = 1e-6;
const SHARES = [0, 0.1, 0.25, 0.5, 0.75, 0.9, 1];

const n = paintNumbers();
const w = widths(n, POINT_L, true, 0);
const o = n.outsetL;
const h = w.pale / 2;
/** How far inside the painted outline the middle of a chevron's line may come: clear of the two edges, with its dark surround. */
const CLEAR = w.dark + w.pale + w.surround + h;

/** A lane of the test, as a rectangle: its middle, half its length from flat end to flat end, half its width, the way of its length. */
interface Rect { x: number; y: number; half: number; w: number; way: number }
const LANES: Record<string, Rect> = {
  // An elite's Cut-in (ENEMIES-behaviours.md l.132: "1.50 L long by 0.52 L wide"): the sizes are the test's.
  cutIn: { x: 2.1, y: -1.3, half: 0.75, w: 0.26, way: 0.4 },
  // A crossing (l.117: "1.40 L wide"), as long as a wide window.
  crossing: { x: -3, y: 4, half: 12, w: 0.7, way: Math.PI },
  // Turned the other way about and up the screen.
  upward: { x: 0.5, y: 0.5, half: 1.6, w: 0.375, way: -Math.PI / 2 + 0.2 },
  // As thin as a line: the outset alone holds the fixture's arms.
  thin: { x: 5, y: 5, half: 2, w: 0.02, way: 2.6 },
};

/** The row the scene lists of a box (tests/world/marks/lane-whole.test.ts, rowOf): the capsule that lies in it, its half length, its way. */
function rowOf(r: Rect, more: Partial<WorldItem> = {}): WorldItem {
  const inner = Math.max(0, r.half - r.w);
  const ux = Math.cos(r.way);
  const uy = Math.sin(r.way);
  return {
    ...item('hazard', { look: 'capsule.Hit', form: 'tell', t: 0.5, x: r.x - ux * inner, y: r.y - uy * inner, x2: r.x + ux * inner, y2: r.y + uy * inner, size: r.w, size2: r.half, angle: r.way }),
    mark: OPEN_TWO, ...more,
  } as WorldItem;
}

const laid = (it: WorldItem): Part[] => {
  const rec = recorder(POINT_L, 0);
  hazard(it, rec.sink);
  return rec.parts;
};
const same = (a: Part, b: Part): boolean => a.shape === b.shape && a.colour === b.colour && a.alpha === b.alpha
  && Math.abs(a.x - b.x) < EPS && Math.abs(a.y - b.y) < EPS && Math.abs(a.sx - b.sx) < EPS && Math.abs(a.sy - b.sy) < EPS && Math.abs(a.rot - b.rot) < EPS;

/**
 * The front of a lane's tell, apart from what every lane wears: the parts between the wash (the first parts,
 * the same with the word and without it) and the two edges (the last parts, the same too).
 */
function frontOf(r: Rect, t: number, word: string): Part[] {
  const mine = laid(rowOf(r, { t, mark: word }));
  // The same lane with the word and without it at another share of the tell: what the two have alike at
  // their two ends is neither's front.
  const other = laid(rowOf(r, { t, mark: word === 'lane' ? OPEN_TWO : 'lane' }));
  let head = 0;
  while (head < mine.length && head < other.length && same(mine[head]!, other[head]!)) head++;
  let tail = 0;
  while (tail < mine.length - head && tail < other.length - head && same(mine[mine.length - 1 - tail]!, other[other.length - 1 - tail]!)) tail++;
  return mine.slice(head, mine.length - tail);
}

/** A place in a lane's own frame: `a` along its way from its middle, `b` across it. */
const at = (r: Rect, a: number, b: number): [number, number] => [r.x + Math.cos(r.way) * a - Math.sin(r.way) * b, r.y + Math.sin(r.way) * a + Math.cos(r.way) * b];
/** A place of the picture in a lane's own frame. */
const into = (r: Rect, x: number, y: number): { a: number; b: number } => ({
  a: (x - r.x) * Math.cos(r.way) + (y - r.y) * Math.sin(r.way),
  b: -(x - r.x) * Math.sin(r.way) + (y - r.y) * Math.cos(r.way),
});
/**
 * The farthest place of a list of parts along a lane's way, from its middle: a disc's by its middle and its
 * radius, a box's by its corners (EDITED AFTER THE RED, before the painter was first run: the first writing read a disc's
 * rim at 64 places, which is a ten-thousandth short of its farthest).
 */
function farOf(r: Rect, parts: readonly Part[]): number {
  let far = -Infinity;
  for (const p of parts) {
    if (p.shape === 'disc') far = Math.max(far, into(r, p.x, p.y).a + p.sx);
    else for (const q of outline(p, 64)) far = Math.max(far, into(r, q.x, q.y).a);
  }
  return far;
}

/** How far a place lies inside the rectangle grown by `g` as a true offset (below 0: outside it). */
function inside(r: Rect, g: number, x: number, y: number): number {
  const p = into(r, x, y);
  const along = Math.abs(p.a) - r.half;
  const across = Math.abs(p.b) - r.w;
  const out = along > 0 || across > 0 ? Math.hypot(Math.max(along, 0), Math.max(across, 0)) : Math.max(along, across);
  return g - out;
}

// THE LAW, by the painter's named numbers (numbers.ts, CHEVRON) and the fixture's (mark_paint.py l.253 to
// l.255, l.284, l.285). An arm reaches `arm` to each side of the lane's middle line: the fixture's, and no
// nearer the painted outline than the fixture keeps it from the card's edge nor than keeps its surround
// clear of the pale edge. A chevron's point lies `arm * (back + tip)` ahead of its two arm ends. The lead
// chevron's point runs evenly with the tell from where the whole of them first stands inside the two edge
// lines at the attacker's end to where it touches the far rim's edge lines.
const armOf = (r: Rect): number => Math.min(CHEVRON.armL, r.w + o - Math.max(CHEVRON.clearL, CLEAR));
const longOf = (r: Rect): number => armOf(r) * (CHEVRON.back + CHEVRON.tip);
/** The least place along the lane, from its middle, of an arm's end `s` aside of the middle line. */
function backOf(r: Rect, s: number): number {
  const g = o - CLEAR;
  return s <= r.w ? -r.half - g : -r.half - Math.sqrt(Math.max(0, g * g - (s - r.w) * (s - r.w)));
}
const pointAt = (r: Rect, t: number): number => {
  const from = backOf(r, armOf(r)) + longOf(r) + CHEVRON.gapL * (CHEVRON.count - 1);
  const to = r.half + o - CLEAR;
  return from + (to - from) * t;
};

describe('the lane\'s way A: two travelling chevrons on the tell of a lane that carries the word', () => {
  it('the numbers are the fixture\'s: two chevrons, a quarter of a line apart, their arms and their clear of the edge', () => {
    expect(CHEVRON.word).toBe('chevrons');
    expect(CHEVRON.count).toBe(2);
    expect([CHEVRON.armL, CHEVRON.gapL, CHEVRON.clearL, CHEVRON.back, CHEVRON.tip]).toEqual([0.24, 0.24, 0.12, 0.65, 0.55]);
  });

  for (const [name, r] of Object.entries(LANES)) {
    it(`${name}: the tell wears the chevrons and no advancing fill; without the word it wears the band as before`, () => {
      for (const t of SHARES) {
        const a = frontOf(r, t, OPEN_TWO);
        const b = frontOf(r, t, 'lane');
        expect(a.length).toBeGreaterThan(0);
        // Way B's band is the core colour at the core's strength; of way A nothing is.
        expect(a.filter((p) => p.colour === n.palette.core)).toEqual([]);
        if (t > 0) expect(b.filter((p) => p.colour === n.palette.core).length).toBeGreaterThan(0);
        // Every part is the surround's dark or the pale of the interior motion, at full strength.
        for (const p of a) {
          expect([n.edge, n.palette.bright]).toContain(p.colour);
          expect(p.alpha).toBe(1);
        }
        // The surround is laid whole before the first pale part (l.137: "surround, pale lines").
        const firstPale = a.findIndex((p) => p.colour === n.palette.bright);
        expect(firstPale).toBeGreaterThan(0);
        expect(a.slice(firstPale).every((p) => p.colour === n.palette.bright)).toBe(true);
      }
    });

    it(`${name}: each chevron's point leads along the lane's way, its two arms end the fixture's length behind it and aside`, () => {
      const s = armOf(r);
      const long = longOf(r);
      for (const t of SHARES) {
        const pale = reader(frontOf(r, t, OPEN_TWO).filter((p) => p.colour === n.palette.bright));
        const tip = pointAt(r, t);
        for (let k = 0; k < CHEVRON.count; k++) {
          const point = tip - CHEVRON.gapL * k;
          // The point, the two arm ends and the middle of each arm are pale.
          for (const [a, b] of [[point, 0], [point - long, s], [point - long, -s], [point - long / 2, s / 2], [point - long / 2, -s / 2]] as const) {
            expect(pale(...at(r, a, b)), `${name} t ${t} chevron ${k} at ${a.toFixed(3)}, ${b.toFixed(3)}`).toBeGreaterThan(0);
          }
          // Ahead of the point and between the arms behind it nothing is pale: an open chevron, no arrowhead.
          expect(pale(...at(r, point + h + POINT_L, 0))).toBe(0);
          expect(pale(...at(r, point - long, 0))).toBe(0);
        }
        // Behind the last chevron and ahead of the first, nothing.
        expect(pale(...at(r, tip - CHEVRON.gapL * (CHEVRON.count - 1) - long - h - POINT_L * 2, s))).toBe(0);
      }
    });

    it(`${name}: every part lies inside the two edge lines at every share of the tell, and at release the point touches the far rim's`, () => {
      const edges = o - w.dark - w.pale;
      for (const t of SHARES) {
        const parts = frontOf(r, t, OPEN_TWO);
        for (const p of parts) {
          for (const q of outline(p, 64)) expect(inside(r, edges, q.x, q.y), `${name} t ${t} a ${p.shape}`).toBeGreaterThan(-EPS);
        }
        const far = farOf(r, parts);
        // The farthest of it along the lane is the lead point's surround; at release that is the edge lines' inside.
        expect(far).toBeCloseTo(pointAt(r, t) + h + w.surround, 5);
        if (t === 1) expect(far).toBeCloseTo(r.half + edges, 5);
      }
    });

    it(`${name}: the strike is the whole footprint filled, the same with the word and without it`, () => {
      const a = laid(rowOf(r, { form: 'live', t: 1 }));
      const b = laid(rowOf(r, { form: 'live', t: 1, mark: 'lane' }));
      expect(a.length).toBe(b.length);
      expect(a.every((p, i) => same(p, b[i]!))).toBe(true);
    });
  }

  it('the chevrons travel evenly and never back: the point\'s place is straight with the tell\'s share', () => {
    const r = LANES.crossing!;
    let before = -Infinity;
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      const far = farOf(r, frontOf(r, t, OPEN_TWO));
      expect(far).toBeGreaterThan(before);
      expect(far).toBeCloseTo(pointAt(r, t) + h + w.surround, 5);
      before = far;
    }
  });

  it('a glyph is not scaled: the same arms and the same step between the two on a short lane, a long one and a thin one', () => {
    // EDITED AFTER THE RED, before the painter was first run: the first writing asked shorter arms of the thin lane, which
    // the outset alone keeps whole (the test's own fault: the painted half of a lane is never less than the
    // outset, which is broader than the fixture's arm and its clear of the edge together).
    for (const r of Object.values(LANES)) expect(armOf(r)).toBe(CHEVRON.armL);
  });

  it('a lane that cannot hold the two whole inside its edge lines wears way B\'s band: never a tell without a front', () => {
    // EDITED AFTER THE RED, before the painter was first run: the first writing laid a lane a tenth of a line long, which
    // holds the two all the same (the outset at each end is room enough); so the picture here is one whose
    // lines are broader than the outset (a point of the screen a quarter of a line: the test's own).
    // EDITED A SECOND TIME, AFTER THE PAINTER'S FIRST RUN: the picture was first an eighth of a line a point,
    // where the lines are a hair narrower than the outset and the lane holds the two all the same (the
    // test's own fault again, not the painter's); a quarter it is.
    const coarse = (it: WorldItem): Part[] => {
      const rec = recorder(1 / 4, 0);
      hazard(it, rec.sink);
      return rec.parts;
    };
    for (const r of Object.values(LANES)) {
      for (const t of [0, 0.25, 0.5, 1]) {
        const a = coarse(rowOf(r, { t }));
        const b = coarse(rowOf(r, { t, mark: 'lane' }));
        expect(a.length).toBeGreaterThan(0);
        expect(a.length).toBe(b.length);
        expect(a.every((p, i) => same(p, b[i]!))).toBe(true);
      }
    }
  });

  it('a round-ended lane (a capsule), asked of the child itself: every part inside its two edge lines, the point at the far cap\'s at release', () => {
    // EDITED AFTER THE RED, before the painter was first run: the first writing asked it through the row, where a lane that
    // carries the word is square-ended always (paint.ts, squareEnded: a word the data has no term of), so it
    // held nothing of a capsule. The child's own word is asked here with a capsule's card.
    const c = { kind: 'lane', x: 1, y: -2, x2: 3.5, y2: -0.5, r: 0.3 } as const;
    const len = Math.hypot(c.x2 - c.x, c.y2 - c.y);
    const way = Math.atan2(c.y2 - c.y, c.x2 - c.x);
    const edges = o - w.dark - w.pale;
    for (const t of SHARES) {
      const rec = recorder(POINT_L, 0);
      const lay = (colour: number): Lay => (shape, x, y, sx, sy, rot) => rec.sink.add(shape, x, y, sx, sy, rot, colour, 1);
      // RESTATED Dec 5, 2026, 4:10 PM MT (before: no ask handed, so the child read the lever; red when the
      // lever went to filled, which lays no disc): this test is the OPEN two's, and asks them by hand.
      expect(laneChevrons(c, t, lay(n.edge), lay(n.palette.bright), o, w, { train: false, filled: false })).toBe(true);
      let far = -Infinity;
      for (const p of rec.parts) {
        for (const q of outline(p, 64)) {
          // How far the place lies from the capsule's middle line, against the capsule grown to the edge lines' inside.
          const a = Math.min(len, Math.max(0, (q.x - c.x) * Math.cos(way) + (q.y - c.y) * Math.sin(way)));
          expect(Math.hypot(q.x - c.x - Math.cos(way) * a, q.y - c.y - Math.sin(way) * a)).toBeLessThan(c.r + edges + EPS);
        }
        if (p.shape === 'disc') far = Math.max(far, (p.x - c.x) * Math.cos(way) + (p.y - c.y) * Math.sin(way) + p.sx);
      }
      if (t === 1) expect(far).toBeCloseTo(len + c.r + edges, 5);
    }
  });

  it('the word on a mark that is no lane changes nothing and is never thrown for', () => {
    const ring = (mark: string | undefined): Part[] => laid({ ...item('hazard', { look: 'circle.Heavy', form: 'tell', x: 1, y: 2, size: 1.4, t: 0.5 }), mark } as WorldItem);
    const a = ring(OPEN_TWO);
    const b = ring(undefined);
    expect(a.length).toBe(b.length);
    expect(a.every((p, i) => same(p, b[i]!))).toBe(true);
  });
});
