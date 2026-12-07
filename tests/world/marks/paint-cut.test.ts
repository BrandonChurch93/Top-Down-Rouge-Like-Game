// The paint of a mark stops at a wall (MARKS 22; kit/REQUESTS.md R95, the marks' painter's ask; the lead's
// ruling of Dec 4, 2026, 8:53 AM MT: "no edge line where the paint ends at a wall; the marks then do not read
// the item's `cut`"; game-plan/BALANCE-feel.md l.189: a mark is painted as "the card's shape grown outward by
// `mark_paint_outset_L` on every side, as a true offset (round corners) ... Clipping at walls is done after
// growing"). The word is src/contracts/world.ts, WorldItem.paintCut, and its rule is the contract's own:
// "a place is painted if it lies in the grown mark, inside `ring` where one is given, in a wedge (no farther
// from `x`, `y` than that wedge's `r`) where wedges are given, in no box's body (its capsule), and not in
// `hole` (its flat rectangle). Each part takes away; none adds ground."
// Held here, of every shape a mark has, in its tell and in its strike:
//   - nothing of the mark is painted where the rule says no;
//   - where the rule says yes it is painted as the whole mark is, place by place and paint by paint, so no
//     line is laid along a wall that the whole mark does not carry there;
//   - a wedge that ends at a wall carries no line at its end and none along its sides; the lines of the
//     grown rim that lie before the wall in it stand, as the whole mark carries them (PICK, below);
//   - a word that cuts nothing (none, an empty one, a ring about the whole mark, a box clear of it, wedges
//     once round at their whole length, numbers that are no numbers) leaves the parts the whole mark's own.
// The sizes and places here are the test's own and reach no picture of the game.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { settingWord } from '../../../src/data/index';
import { cardOf, paintNumbers, widths, type Card } from '../../../src/world/marks/index';
import { hazard, warning } from '../../../src/world/marks/paint';
import { STRIP } from '../../../src/world/marks/numbers';
import { item, reader, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

const n = paintNumbers();
const o = n.outsetL;
const w = widths(n, 0, true, 0);
/** The plan's ivory, the line of a hole's sides (hole.test.ts), by its name of the data. */
const IVORY = parseInt(settingWord('edge_ivory_rgb').slice(1), 16);
const TURN = Math.PI * 2;

// The test's own lengths, in L: how close the places asked are, how far past the paint they reach.
const STEP = 0.067;
const PAST = 0.3;
// How far a round thing that cuts may be laid off its circle (the painter's own word for the holed mark:
// a share of the pale edge's width, numbers.ts, STRIP.rimOff), and how near a cut a place is not asked.
const OFF = w.pale * STRIP.rimOff;
const SEAM = OFF + 0.004;
// How far the paint of a piece cut beside a wall may part from a circle of the whole mark (hole.test.ts, ARC).
const ARC = w.pale / 2;
// The places begin a little off the card's own lines (hole.test.ts: a place on a seam of two pieces says nothing).
const OFF_X = 0.0131;
const OFF_Y = 0.0277;

type PaintCut = NonNullable<WorldItem['paintCut']>;
type Box = NonNullable<PaintCut['boxes']>[number];
type Wedge = NonNullable<PaintCut['wedges']>[number];

/** A wall as the contract says a box: the capsule's two ends, `size` its radius, `size2` half the box that holds it, `angle` its way. */
function wall(x: number, y: number, x2: number, y2: number, size: number): Box {
  const along = Math.hypot(x2 - x, y2 - y);
  return { x, y, x2, y2, size, size2: along / 2 + size, angle: along > 0 ? Math.atan2(y2 - y, x2 - x) : 0 };
}

function fromStretch(x: number, y: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax;
  const dy = by - ay;
  const long = dx * dx + dy * dy;
  const t = long > 0 ? Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / long)) : 0;
  return Math.hypot(x - ax - dx * t, y - ay - dy * t);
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
/** The marks whose shape has a centre to be shadowed from (the contract: a circle, a ring, a sector; a lane carries boxes alone). */
const CENTRED = ['a ring', 'a ring with its gap', 'a disk', 'a cone', "an event's ring with its gap"];
const centred = (mark: WorldItem): boolean => !mark.look.startsWith('capsule');

/** The whole length of a wedge of a mark: its size and the outset (the contract: "0 <= r <= size + mark_paint_outset_L"). */
const whole = (mark: WorldItem): number => mark.size + o;

/** The walls' shadow once round: two ways that end at a wall, the rest cut by none. */
function shadow(mark: WorldItem): Wedge[] {
  const full = whole(mark);
  return [
    { from: 0.3, to: 1.1, r: full * 0.55 },
    { from: 1.1, to: 1.45, r: full * 0.3 },
    { from: 1.45, to: 3.9, r: full },
    { from: 3.9, to: 4.4, r: full * 0.8 },
    { from: 4.4, to: 5.2, r: full },
    { from: 5.2, to: 0.3 + TURN, r: full },
  ];
}

const CUTS: Record<string, (mark: WorldItem) => PaintCut | null> = {
  'a ring wall the mark crosses': () => ({ ring: { x: AT.x - 4.2, y: AT.y + 1.6, r: 6.9 } }),
  'a wall across it': () => ({ boxes: [wall(AT.x + 2.4, AT.y - 4.5, AT.x + 3.6, AT.y + 5.5, 0.55)] }),
  'two walls, one of them round': () => ({ boxes: [wall(AT.x - 6, AT.y - 2.2, AT.x + 1.3, AT.y - 1.1, 0.4), wall(AT.x + 3.1, AT.y + 1.4, AT.x + 3.1, AT.y + 1.4, 0.9)] }),
  'the walls\' shadow': (mark) => (centred(mark) ? { wedges: shadow(mark) } : null),
  'a ring wall, a wall and the shadow': (mark) => ({
    ring: { x: AT.x - 2.2, y: AT.y - 0.8, r: 6.1 },
    boxes: [wall(AT.x - 3.2, AT.y + 0.6, AT.x - 2.1, AT.y + 6.3, 0.45)],
    ...(centred(mark) ? { wedges: shadow(mark) } : {}),
  }),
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

/** The wedge a way lies in, by the contract's order (once round from the first `from`). */
function wedgeAt(wedges: readonly Wedge[], way: number): Wedge | null {
  if (wedges.length === 0) return null;
  const first = wedges[0]!.from;
  let a = way - first;
  a -= Math.floor(a / TURN) * TURN;
  for (const g of wedges) if (a >= g.from - first && a < g.to - first) return g;
  return wedges[wedges.length - 1]!;
}

/**
 * The contract's sentence of one place, read by the test: `yes` where the cut leaves the place to the grown
 * mark, `no` where it takes it, `seam` where the place lies too near a cut to be asked.
 */
function ruled(cut: PaintCut, mark: WorldItem, x: number, y: number): 'yes' | 'no' | 'seam' {
  let taken = false;
  if (cut.ring) {
    const d = Math.hypot(x - cut.ring.x, y - cut.ring.y) - cut.ring.r;
    if (Math.abs(d) <= SEAM) return 'seam';
    if (d > 0) taken = true;
  }
  for (const b of cut.boxes ?? []) {
    const d = fromStretch(x, y, b.x, b.y, b.x2, b.y2) - b.size;
    if (Math.abs(d) <= SEAM) return 'seam';
    if (d < 0) taken = true;
  }
  if (cut.wedges) {
    const d = Math.hypot(x - mark.x, y - mark.y);
    if (d <= SEAM) return 'seam';
    const way = Math.atan2(y - mark.y, x - mark.x);
    for (const g of cut.wedges) {
      for (const side of [g.from, g.to]) {
        const along = Math.cos(way - side) * d;
        if (along > 0 && Math.abs(Math.sin(way - side) * d) <= SEAM) return 'seam';
      }
    }
    const g = wedgeAt(cut.wedges, way);
    if (!g) taken = true;
    else {
      if (Math.abs(d - g.r) <= SEAM) return 'seam';
      if (d > g.r) taken = true;
    }
  }
  return taken ? 'no' : 'yes';
}

function bounds(card: Card): [number, number, number, number] {
  const r = card.r + o + PAST;
  const x2 = card.kind === 'lane' ? card.x2 : card.x;
  const y2 = card.kind === 'lane' ? card.y2 : card.y;
  return [Math.min(card.x, x2) - r + OFF_X, Math.min(card.y, y2) - r + OFF_Y, Math.max(card.x, x2) + r, Math.max(card.y, y2) + r];
}

describe('the paint of a mark stops at a wall (R95, MARKS 22)', () => {
  for (const [markName, mark] of Object.entries(MARKS)) {
    for (const [cutName, make] of Object.entries(CUTS)) {
      const paintCut = make(mark);
      if (!paintCut) continue;
      for (const f of FORMS) {
        const uncut = { ...mark, form: f.form, t: f.t } as WorldItem;
        const cut = { ...uncut, paintCut } as WorldItem;
        const card = cardOf(uncut);

        it(`${markName}, ${cutName}, ${f.name}: nothing is painted where the rule takes the place, and elsewhere the mark is the whole mark's`, () => {
          const was = paint(uncut);
          const now = paint(cut);
          const before = byPaint(was);
          const after = byPaint(now);
          const keys = new Set([...before.keys(), ...after.keys()]);
          const [x0, y0, x1, y1] = bounds(card);
          const faults: string[] = [];
          let asked = 0;
          let taken = 0;
          let byCircle = 0;
          for (const key of keys) {
            const a = reader(before.get(key) ?? []);
            const b = reader(after.get(key) ?? []);
            // A paint at full strength may lie on itself; a thinner one is laid once on every place.
            const full = (before.get(key) ?? after.get(key))![0]!.alpha >= 1;
            for (let y = y0; y <= y1; y += STEP) {
              for (let x = x0; x <= x1; x += STEP) {
                const rule = ruled(paintCut, mark, x, y);
                if (rule === 'seam') continue;
                asked++;
                const ca = a(x, y);
                const cb = b(x, y);
                if (rule === 'no') {
                  if (ca > 0) taken++;
                  if (cb > 0) faults.push(`${key} at ${x.toFixed(3)}, ${y.toFixed(3)}: painted where the rule takes the place`);
                  continue;
                }
                if (full ? ca > 0 === cb > 0 : ca === cb) continue;
                if (byACircle(was, x, y)) byCircle++;
                else faults.push(`${key} at ${x.toFixed(3)}, ${y.toFixed(3)}: ${ca} of the whole mark, ${cb} of the cut one`);
              }
            }
          }
          expect(faults.slice(0, 5)).toEqual([]);
          // The cut does take paint of the whole mark: the case asks something.
          expect(taken).toBeGreaterThan(0);
          expect(byCircle / asked).toBeLessThan(0.002);
        });
      }
    }
  }

  const ring = { ...MARKS['a ring']!, form: 'tell', t: 0.5 } as WorldItem;

  const SAME: Record<string, (mark: WorldItem) => PaintCut | undefined> = {
    'no word': () => undefined,
    'a word with no part': () => ({}),
    'a ring wall about the whole mark': () => ({ ring: { x: AT.x + 0.4, y: AT.y - 0.3, r: 40 } }),
    'a wall clear of the mark': () => ({ boxes: [wall(AT.x + 30, AT.y + 4, AT.x + 33, AT.y + 9, 1)] }),
    'a wall with no body': () => ({ boxes: [wall(AT.x + 1, AT.y, AT.x + 2, AT.y, 0)] }),
    'a ring wall and a wall whose numbers are no numbers': () => ({ ring: { x: Number.NaN, y: AT.y, r: 3 }, boxes: [{ x: AT.x, y: Number.NaN, x2: AT.x + 1, y2: AT.y, size: 1, size2: 1.5, angle: 0 }] }),
    'wedges once round, each at its whole length': (mark) => ({ wedges: [{ from: 0.2, to: 2.9, r: whole(mark) }, { from: 2.9, to: 4.1, r: whole(mark) }, { from: 4.1, to: 0.2 + TURN, r: whole(mark) }] }),
    'wedges whose numbers are no numbers': (mark) => ({ wedges: [{ from: 0.2, to: Number.NaN, r: whole(mark) * 0.2 }, { from: 2.9, to: 0.2 + TURN, r: whole(mark) }] }),
  };
  for (const [name, make] of Object.entries(SAME)) {
    it(`${name}: the parts laid are the whole mark's own, number for number`, () => {
      for (const [markName, mark] of Object.entries(MARKS)) {
        const uncut = { ...mark, form: 'tell', t: 0.5 } as WorldItem;
        expect(paint({ ...uncut, paintCut: make(mark) } as WorldItem), markName).toEqual(paint(uncut));
      }
    });
  }

  it('an empty list of wedges: nothing of the mark is painted (its middle stands in a wall)', () => {
    for (const name of CENTRED) {
      for (const f of FORMS) expect(paint({ ...MARKS[name]!, form: f.form, t: f.t, paintCut: { wedges: [] } } as WorldItem), `${name}, ${f.name}`).toEqual([]);
    }
  });

  it('a wall cuts by its true body: the corners of its box beyond its round ends are painted', () => {
    // A wall across the disk's middle, its far end inside the paint: beside the round end, inside the flat box.
    const b = wall(AT.x - 1.6, AT.y + 0.2, AT.x + 0.9, AT.y + 0.2, 0.7);
    const disk = { ...MARKS['a disk']!, form: 'live', t: 1, paintCut: { boxes: [b] } } as WorldItem;
    const wash = reader(paint(disk).filter((p) => p.colour === n.palette.fill));
    // The corner: at the box's flat end and its flat side, less a hair; outside the capsule by its round end.
    const cx = b.x2 + b.size - 0.03;
    const cy = b.y2 + b.size - 0.03;
    expect(fromStretch(cx, cy, b.x, b.y, b.x2, b.y2)).toBeGreaterThan(b.size + SEAM);
    expect(wash(cx, cy)).toBe(1);
    // The body itself: on the spine and on the round end's own middle, nothing.
    expect(wash((b.x + b.x2) / 2, b.y)).toBe(0);
    expect(wash(b.x2 + b.size / 2, b.y2)).toBe(0);
  });

  it('no line is laid along a wall: the lines of a cut mark are lines of the whole mark, each in its place', () => {
    const p = n.palette;
    const lines = (parts: Part[]): Part[] => parts.filter((q) => q.alpha >= 1 && (q.colour === n.edge || q.colour === p.bright));
    for (const mark of [ring, { ...MARKS['a cone']!, form: 'tell', t: 0.5 } as WorldItem]) {
      const whole_ = paint(mark);
      const was = reader(lines(whole_));
      const colours = new Set(whole_.map((q) => q.colour));
      const [x0, y0, x1, y1] = bounds(cardOf(mark));
      for (const [cutName, make] of Object.entries(CUTS)) {
        const paintCut = make(mark)!;
        const now = paint({ ...mark, paintCut } as WorldItem);
        const read = reader(lines(now));
        let more = 0;
        let stand = 0;
        for (let y = y0; y <= y1; y += STEP / 2) {
          for (let x = x0; x <= x1; x += STEP / 2) {
            if (ruled(paintCut, mark, x, y) === 'seam') continue;
            if (read(x, y) > 0 && was(x, y) > 0) stand++;
            if (read(x, y) > 0 && was(x, y) === 0 && !byACircle(whole_, x, y)) more++;
          }
        }
        expect(more, cutName).toBe(0);
        expect(stand, cutName).toBeGreaterThan(0);
        // And no colour that is not the whole mark's (the hole's ivory line is the hole's alone).
        for (const q of now) expect(colours.has(q.colour), cutName).toBe(true);
      }
    }
  });

  // PICK (src/contracts/world.ts, WorldItem.paintCut: "one with less ends at a wall and carries no rim line;
  // no side of a wedge carries a line"; the lead's ruling of Dec 4, 2026, 8:53 AM MT: "no edge line where the
  // paint ends at a wall"): the words are read of the wedge's own END and SIDES, where the paint ends at a
  // wall. The lines of the grown rim that lie before the wall inside such a wedge (the two sides of a cone
  // that points at a wall, the round behind a cone's origin, the inner rim of a ring) are the mark's own
  // paint and stand up to the wall: without them a cone that points at a wall would wear no edge at all.
  it('a cone that points at a wall keeps its two side lines up to the wall and wears no line where it ends there', () => {
    const cone = { ...MARKS['a cone']!, form: 'tell', t: 0.5 } as WorldItem;
    const full = whole(cone);
    // A wall across the cone at half its length: every way of the cone and the ways beside it end there.
    const r = full / 2;
    const wedges: Wedge[] = [{ from: cone.angle - 1.2, to: cone.angle + 1.2, r }, { from: cone.angle + 1.2, to: cone.angle - 1.2 + TURN, r: full }];
    const rim = (parts: Part[]): ((x: number, y: number) => number) => reader(parts.filter((q) => q.alpha >= 1 && (q.colour === n.edge || q.colour === n.palette.bright)));
    const wholeParts = paint(cone);
    const was = rim(wholeParts);
    const cutParts = paint({ ...cone, paintCut: { wedges } } as WorldItem);
    const now = rim(cutParts);
    const any = reader(cutParts);
    // Along each grown side, in the middle of the dark outer line: the line stands before the wall and nothing lies beyond it.
    let before = 0;
    let beyond = 0;
    for (const s of [-1, 1]) {
      const e = cone.angle + s * cone.arc;
      for (let along = 0.3; along <= cone.size - 0.2; along += 0.1) {
        const x = cone.x + Math.cos(e) * along - Math.sin(e) * s * (o - w.dark / 2);
        const y = cone.y + Math.sin(e) * along + Math.cos(e) * s * (o - w.dark / 2);
        const d = Math.hypot(x - cone.x, y - cone.y);
        if (Math.abs(d - r) <= SEAM) continue;
        expect(was(x, y), 'the whole mark carries its side line there').toBeGreaterThan(0);
        if (d < r) {
          before++;
          expect(now(x, y), `the side line before the wall, ${along.toFixed(1)} along`).toBeGreaterThan(0);
        } else {
          beyond++;
          expect(any(x, y), `nothing beyond the wall, ${along.toFixed(1)} along`).toBe(0);
        }
      }
    }
    expect(before).toBeGreaterThan(10);
    expect(beyond).toBeGreaterThan(10);
    // The round behind the origin lies in a wedge cut by no wall here and in one that ends at a wall beside it: its line stands in both.
    const back = cone.angle + Math.PI;
    for (let a = back - 1.5; a <= back + 1.5; a += 0.1) {
      const x = cone.x + Math.cos(a) * (o - w.dark / 2);
      const y = cone.y + Math.sin(a) * (o - w.dark / 2);
      if (was(x, y) > 0) expect(now(x, y)).toBeGreaterThan(0);
    }
    // Where the paint ends at the wall, just inside the wedge's end across the cone: no line that the whole mark has not there.
    let asked = 0;
    for (let a = cone.angle - cone.arc + 0.1; a <= cone.angle + cone.arc - 0.1; a += 0.02) {
      for (const inside of [w.dark / 2, w.dark + w.pale / 2]) {
        const x = cone.x + Math.cos(a) * (r - SEAM - inside);
        const y = cone.y + Math.sin(a) * (r - SEAM - inside);
        if (was(x, y) === 0) {
          asked++;
          expect(now(x, y), 'a line along the wedge\'s end').toBe(0);
        }
      }
    }
    expect(asked).toBeGreaterThan(20);
  });

  it('a holed mark is cut by both: by its hole with the hole\'s line, by the wall with none, and the line stops at the wall', () => {
    const hole = { x: AT.x + 2.6, y: AT.y + 1, x2: AT.x + 8.6, y2: AT.y + 3.4, size: 1.05, size2: 4.3, angle: Math.atan2(2.4, 6) };
    const b = wall(AT.x + 5.2, AT.y - 3, AT.x + 5.2, AT.y + 7, 0.5);
    const parts = paint({ ...ring, hole, paintCut: { boxes: [b] } } as WorldItem);
    const marks = reader(parts.filter((q) => q.colour !== IVORY));
    const ivory = reader(parts.filter((q) => q.colour === IVORY));
    expect(parts.some((q) => q.colour === IVORY)).toBe(true);
    const ux = Math.cos(hole.angle);
    const uy = Math.sin(hole.angle);
    const mx = (hole.x + hole.x2) / 2;
    const my = (hole.y + hole.y2) / 2;
    let inWall = 0;
    // EDITED Dec 6, 2026 (MARKS 87, hole-hurt.test.ts): the hole asked is the floor SEEN bare, the rules' box
    // drawn in by the paint's growth on every side (hole.ts, seenHole).
    for (let u = -hole.size2 + o + 0.01; u <= hole.size2 - o - 0.01; u += STEP / 2) {
      for (let v = -hole.size + o + 0.01; v <= hole.size - o - 0.01; v += STEP / 2) {
        const x = mx + ux * u - uy * v;
        const y = my + uy * u + ux * v;
        expect(marks(x, y)).toBe(0);
        const d = fromStretch(x, y, b.x, b.y, b.x2, b.y2) - b.size;
        if (d < -SEAM) {
          inWall++;
          expect(ivory(x, y), 'the hole\'s line inside the wall').toBe(0);
        }
      }
    }
    expect(inWall).toBeGreaterThan(0);
    // The wall's own body, outside the hole: nothing.
    for (let t = 0.05; t <= 0.95; t += 0.05) {
      const x = b.x + (b.x2 - b.x) * t;
      const y = b.y + (b.y2 - b.y) * t;
      expect(marks(x, y)).toBe(0);
      expect(ivory(x, y)).toBe(0);
    }
  });

  it('a mark that hurts nobody is cut as every mark is', () => {
    const b = wall(AT.x + 4.5, AT.y - 7, AT.x + 4.5, AT.y + 7, 0.8);
    const ringWall = { x: AT.x - 3, y: AT.y, r: 6 };
    for (const look of ['neutral', 'solid']) {
      const uncut = item('warning', { look, shape: 'ring', ...AT, size: 6.2, size2: 1.1, form: 'tell', t: 0.5 });
      const before = reader(paint(uncut));
      const read = reader(paint({ ...uncut, paintCut: { ring: ringWall, boxes: [b] } } as WorldItem));
      let cut = 0;
      let kept = 0;
      for (let y = AT.y - 7; y <= AT.y + 7; y += STEP / 2) {
        for (let x = AT.x - 7; x <= AT.x + 7; x += STEP / 2) {
          const rule = ruled({ ring: ringWall, boxes: [b] }, uncut, x, y);
          if (rule === 'seam') continue;
          if (rule === 'no') {
            expect(read(x, y)).toBe(0);
            if (before(x, y) > 0) cut++;
          } else {
            expect(read(x, y) > 0).toBe(before(x, y) > 0);
            if (before(x, y) > 0) kept++;
          }
        }
      }
      expect(cut).toBeGreaterThan(0);
      expect(kept).toBeGreaterThan(0);
    }
  });

  it('the wash of a cut mark goes through the sink\'s wash, cut as the rest', () => {
    const paintCut = CUTS['a ring wall, a wall and the shadow']!(ring)!;
    const washes: Part[] = [];
    const wash: WorldSink['wash'] = (shape, x, y, sx, sy, rot, colour, alpha, p0 = 0, p1 = 0) => { washes.push({ shape, x, y, sx, sy, rot, colour, alpha, p0, p1 }); };
    const parts = paint({ ...ring, paintCut } as WorldItem, { wash });
    expect(washes.length).toBeGreaterThan(0);
    expect(parts.every((q) => q.colour !== n.palette.fill || q.alpha >= 1)).toBe(true);
    const read = reader(washes);
    const [x0, y0, x1, y1] = bounds(cardOf(ring));
    let taken = 0;
    for (let y = y0; y <= y1; y += STEP) {
      for (let x = x0; x <= x1; x += STEP) {
        if (ruled(paintCut, ring, x, y) !== 'no') continue;
        taken++;
        expect(read(x, y)).toBe(0);
      }
    }
    expect(taken).toBeGreaterThan(0);
  });

  it('a cut mark is laid in no more parts than a picture can carry', () => {
    // The test's own ceiling, to be told when a change of the cutting lays half as many more (MEASURED Dec 4,
    // 2026: the most of these is 1,737, a ring across two walls of which one is round; the whole ring is 142).
    const MOST = 2500;
    for (const [markName, mark] of Object.entries(MARKS)) {
      for (const [cutName, make] of Object.entries(CUTS)) {
        const paintCut = make(mark);
        if (!paintCut) continue;
        const count = paint({ ...mark, form: 'tell', t: 0.8, paintCut } as WorldItem).length;
        expect(count, `${markName}, ${cutName}`).toBeLessThan(MOST);
      }
    }
  });

  it('a shadow of many wedges about the mark\'s own middle costs few parts: a short wedge is laid as a piece of its own', () => {
    // The shadow as a scene may hand it: ninety wedges round, twenty-nine of them short, each a little longer
    // than the last. MEASURED Dec 4, 2026: 803 parts (a ring), 296 (a disk); cut slice by slice it was 2,700.
    const MOST = 1200;
    const COUNT = 90;
    for (const [markName, mark] of Object.entries(MARKS)) {
      if (mark.look?.startsWith('capsule')) continue;
      const whole = mark.size + o;
      const wedges = Array.from({ length: COUNT }, (_, i) => ({ from: (TURN * i) / COUNT, to: (TURN * (i + 1)) / COUNT, r: i > 10 && i < 40 ? whole * (0.5 + 0.004 * i) : whole }));
      const count = paint({ ...mark, form: 'tell', t: 0.8, paintCut: { wedges } } as WorldItem).length;
      expect(count, markName).toBeLessThan(MOST);
    }
  });

  it('the painter reads the item\'s `cut` no more: with it and without it the parts are the same', () => {
    const pieces = [{ from: 0.2, to: 1.4, r: 2 }];
    for (const [markName, mark] of Object.entries(MARKS)) {
      const uncut = { ...mark, form: 'tell', t: 0.5 } as WorldItem;
      expect(paint({ ...uncut, cut: pieces } as unknown as WorldItem), markName).toEqual(paint(uncut));
    }
  });
});
