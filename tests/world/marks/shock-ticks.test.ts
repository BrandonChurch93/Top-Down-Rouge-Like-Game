// MARKS 194, RESTATED AT MARKS 197. THE TICKS OF A SHOCKWAVE RING, WAY A (numbers.ts, SHOCK_TICKS, PICK 78 and PICK 82; shock.ts).
// THE PLAN: game-plan/ENEMIES-bosses.md l.280, card B3 Quake Stomp of the Siege-Breaker Ogre, the boss of the
// look sample's level ("Shockwave ring (FX6-8, way A, LR217) drawn as its full path: the band from 1 L out to
// the ring wall ... with one gap 70 degrees wide ... Short ticks run outward along the band");
// game-plan/ENEMIES-behaviours.md l.46 ("Way A moves small indicators ... Both keep the full danger footprint
// visible and fixed from the start"), l.52 ("tick ... FX6-8 ... The preview shows which way the damaging band
// will travel and when it will start. The fixed footprint includes the entire path and leaves any safe wedge
// unfilled"); game-plan/GAME-PLAN-settings.md l.136 ("a shockwave's ticks ... A glyph's own size ... and
// every line weight are not scaled"), l.137 ("Every pale line is `Bright interior motion` at full strength,
// with the dark surround ... All of it lies inside the two edge lines. The order of painting is wash, fill,
// surround, pale lines, dark edge, pale edge"), l.103 (Reduce Motion: "a steady positional step at 0%, 50%
// and 90% of the authored tell ... with the endpoint reached at the same release event"); the fixture
// (research/round6/tools/mark_paint.py l.303 to l.305: a tick every 24 degrees of the band, on one circle;
// PICK 82 leaves both: 15 degrees, three circles).
//
// THE LAW:
//   - the word asks, in the TELL of a ring (a round mark, whole or with a hole; a ring with a gap; an arc of
//     a ring), the ticks IN PLACE of the shockwave's growing fill, its head's arc and its glow; the wash and
//     the two edge lines stay what they are without the word (the whole path, fixed);
//   - a tick is the game's own: the pale arrowhead of the Flier's Dive (DIVE: so long, so broad), at full
//     strength, pointing OUTWARD from the mark's middle, the way it runs; each in its dark surround, whole
//     about it, laid before it;
//   - the ticks stand IN THREES (RESTATED at MARKS 197, PICK 82, Dec 9, 2026, 3:23 PM MT; before: on ONE
//     circle, 24 degrees apart, twelve on the Quake. The lead's look of mp31 (2), 2:55 PM MT: "at the
//     computers size the twelve arrowheads read small and few against the whole band between tell 25 and 75
//     ... a cure is yours to try"; my own eye at true size agreed): on THREE circles about the mark's middle,
//     one behind another `rowGapL` apart, the same ways from the middle on each (a tick of the second and
//     the third stands straight behind one of the first), a step of 15 degrees apart on a circle: on a ring
//     with a gap as many as the band holds, the row centred in the band and NONE IN THE GAP; on a whole ring
//     evenly round, one at 12 o'clock;
//   - the run: the three circles grow as ONE, evenly with the tell: at its first step the LAST stands where
//     its ticks first stand whole (clear of the hole's two lines and of one another); at release each point
//     of the FIRST touches, with its surround, the card's own edge (the last ground the band hurts; the
//     painted rim lies the outset beyond it, on the Quake under the ring's wall); all of every tick, its
//     surround too, lies inside the two edge lines at every share;
//   - a ring too short for three wears two, or one: as many as leave the first a run of its own length;
//   - Reduce Motion: the circles stand at the data's three steps of the run, and at its end at release;
//   - nothing but the dark and the pale is laid over the wash: no core, no glow;
//   - a hole cut out of the mark (the strip behind a stone) cuts the ticks as it cuts the rest;
//   - the strike, a lane, a cone, and a ring too small for the run: as without the word.
//
// Written BEFORE the painter (red first). The items carry the word by hand: NO BUILDER WRITES IT and it is
// no word of the contract's list. No picture is read. The marks' places are the test's own.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { DIVE, REDUCE_MOTION_BIT, SHOCK_TICKS, chevronStep, paintNumbers } from '../../../src/world/marks/numbers';
import { cardOf, hazard, widths } from '../../../src/world/marks/paint';
import type { Card } from '../../../src/world/marks/shapes';
import { inPart, item, outline, outside, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The test's own: the length of a point in L, how near two numbers are one. */
const POINT_L = 1 / 96;
const EPS = 1e-6;
const TURN = Math.PI * 2;
const RAD = Math.PI / 180;
const AT = { x: 10.3, y: 8.1 } as const;

const n = paintNumbers();
const w = widths(n, POINT_L);
const BRIGHT = n.palette.bright;
const DARK = n.edge;
const STEP = SHOCK_TICKS.stepDeg * RAD;
const LONG = SHOCK_TICKS.headLongL;
const ACROSS = SHOCK_TICKS.headAcrossL;
const ROWS = SHOCK_TICKS.rows;
const GAP = SHOCK_TICKS.rowGapL;

/** The marks: the Ogre's Quake by its card (1 to 6 L, a gap of 70 degrees), and the rest of the family. */
const QUAKE = { size: 6, size2: 1, angle: 2.2, arc: Math.PI - 35 * RAD } as const;
const MARKS: Record<string, Partial<WorldItem>> = {
  'the Quake: a ring with its gap': { look: 'sector.Hit', ...QUAKE },
  'a whole ring': { look: 'ring.Hit', size: 4, size2: 1 },
  'a ring from the middle out': { look: 'circle.Hit', size: 2.5 },
  'an arc of a ring': { look: 'sector.Hit', size: 6, size2: 1, angle: -0.4, arc: 25 * RAD },
};

function mark(name: string, t: number, word: string | undefined, more: Partial<WorldItem> = {}): WorldItem {
  return item('hazard', { form: 'tell', t, ...AT, ...MARKS[name]!, ...(word === undefined ? {} : { mark: word }), ...more } as Partial<WorldItem>);
}

/** What the game's painter lays of an item: its wash apart from the rest. */
function laid(it: WorldItem): { parts: Part[]; wash: Part[] } {
  const rec = recorder(POINT_L, 0);
  const sink = rec.sink as { -readonly [K in keyof WorldSink]: WorldSink[K] };
  const wash: Part[] = [];
  sink.wash = (shape, x, y, sx, sy, rot, colour, alpha, p0 = 0, p1 = 0) => { wash.push({ shape, x, y, sx, sy, rot, colour, alpha, p0, p1 }); };
  hazard(it, sink);
  return { parts: rec.parts, wash };
}

const key = (p: Part): string => [p.shape, p.x, p.y, p.sx, p.sy, p.rot, p.colour, p.alpha, p.p0, p.p1].map((v) => (typeof v === 'number' ? v.toFixed(9) : v)).join(' ');
const keys = (parts: readonly Part[]): string[] => parts.map(key);
/** An angle held to (-pi, pi]. */
const near = (a: number): number => { const v = ((a + Math.PI) % TURN + TURN) % TURN - Math.PI; return v === -Math.PI ? Math.PI : v; };

/** The two edge lines of a mark: the parts both a mark with the word and the same without it end in. */
function tail(a: readonly Part[], b: readonly Part[]): number {
  let k = 0;
  while (k < a.length && k < b.length && key(a[a.length - 1 - k]!) === key(b[b.length - 1 - k]!)) k++;
  return k;
}

/** The ticks of an item: its pale triangles, each with its place about the mark's middle. */
function ticksOf(parts: readonly Part[]): { p: Part; r: number; a: number }[] {
  return parts
    .filter((p) => p.shape === 'tri' && p.colour === BRIGHT && p.alpha === 1)
    .map((p) => ({ p, r: Math.hypot(p.x - AT.x, p.y - AT.y), a: Math.atan2(p.y - AT.y, p.x - AT.x) }));
}

/**
 * The run on a card, by the law above: `rows`, how many circles it wears; `from` and `to`, the FIRST circle's
 * radius (its ticks' middles) at the tell's first step and at release; `base`, the last circle's at the first step.
 */
function run(card: Card, count: number, lean: number): { from: number; to: number; rows: number; base: number } {
  const hole = card.kind === 'lane' ? 0 : card.hole;
  const open = hole - n.outsetL;
  const lines = open > 0 ? open + w.dark + w.pale : 0;
  const apart = count > 1 || lean < Math.PI / 2 ? LONG / 2 + (ACROSS / 2 + w.surround) / Math.sin(lean) : 0;
  const base = Math.max(lines + w.surround + LONG / 2, apart);
  const to = card.r - w.surround - LONG / 2;
  let rows = ROWS;
  while (rows > 1 && to - (base + (rows - 1) * GAP) < LONG * SHOCK_TICKS.leastRunHeads) rows--;
  return { from: base + (rows - 1) * GAP, to, rows, base };
}

/** The circles of an item's ticks, the first (the farthest out) first: each its radius and its ticks. */
function circlesOf(ticks: readonly { p: Part; r: number; a: number }[]): { r: number; ticks: { p: Part; r: number; a: number }[] }[] {
  const out: { r: number; ticks: { p: Part; r: number; a: number }[] }[] = [];
  for (const k of [...ticks].sort((a, b) => b.r - a.r)) {
    const last = out[out.length - 1];
    if (last && Math.abs(last.r - k.r) < 1e-7) last.ticks.push(k);
    else out.push({ r: k.r, ticks: [k] });
  }
  return out;
}

describe('MARKS 194, restated at MARKS 197: the ticks of a Shockwave ring, way A, in threes (numbers.ts, SHOCK_TICKS; shock.ts)', () => {
  it('the numbers are the fixture\'s and the game\'s own tick', () => {
    expect(SHOCK_TICKS.word).toBe('ticks');
    expect(SHOCK_TICKS.stepDeg).toBe(15);
    expect(SHOCK_TICKS.rows).toBe(3);
    expect(SHOCK_TICKS.rowGapL).toBe(0.45);
    // A tick of one circle and the one straight behind it: clear of one another by more than both surrounds.
    expect(SHOCK_TICKS.rowGapL - SHOCK_TICKS.headLongL).toBeGreaterThan(w.surround * 2 + EPS);
    expect(SHOCK_TICKS.headLongL).toBe(DIVE.headLongL);
    expect(SHOCK_TICKS.headAcrossL).toBe(DIVE.headAcrossL);
    expect(SHOCK_TICKS.word).not.toBe(DIVE.word);
  });

  it('the word takes the growing fill, its arc and its glow out of the tell and leaves the wash and the two edge lines as they are', () => {
    for (const name of Object.keys(MARKS)) {
      for (const t of [0, 0.3, 0.8]) {
        const plain = laid(mark(name, t, undefined));
        const said = laid(mark(name, t, SHOCK_TICKS.word));
        expect(keys(said.wash), `${name} at ${t}: the wash`).toEqual(keys(plain.wash));
        // Without the word a fill of the core's colour grows; with it none is laid, and nothing but the dark and the pale.
        if (t > 0) expect(plain.parts.some((p) => p.colour === n.palette.core), `${name} at ${t}: a fill without the word`).toBe(true);
        for (const p of said.parts) {
          expect([DARK, BRIGHT], `${name} at ${t}: a colour that is neither the dark nor the pale`).toContain(p.colour);
          expect(p.alpha, `${name} at ${t}: a part under full strength`).toBe(1);
        }
        // The two edge lines: the same parts, laid last, in both.
        const edges = tail(said.parts, plain.parts);
        expect(edges, `${name} at ${t}: the two edge lines`).toBeGreaterThanOrEqual(2);
        // Before them the ticks: every surround, then every arrowhead.
        const front = said.parts.slice(0, said.parts.length - edges);
        const firstPale = front.findIndex((p) => p.colour === BRIGHT);
        expect(firstPale, `${name} at ${t}: a pale tick`).toBeGreaterThan(0);
        expect(front.slice(0, firstPale).every((p) => p.colour === DARK), `${name} at ${t}: the surrounds first`).toBe(true);
        expect(front.slice(firstPale).every((p) => p.colour === BRIGHT && p.shape === 'tri'), `${name} at ${t}: then the arrowheads alone`).toBe(true);
      }
    }
  });

  it('the Quake: three circles of nineteen pale arrowheads of the said size, one behind another, a step apart on a circle, the row centred in the band, none in the gap, each pointing outward', () => {
    for (const t of [0, 0.5, 1]) {
      const ticks = ticksOf(laid(mark('the Quake: a ring with its gap', t, SHOCK_TICKS.word)).parts);
      expect(ticks.length).toBe(57);
      const half = QUAKE.arc;
      const circles = circlesOf(ticks);
      expect(circles.length).toBe(3);
      for (let c = 1; c < circles.length; c++) expect(circles[c - 1]!.r - circles[c]!.r, `at ${t}: from one circle to the next`).toBeCloseTo(GAP, 9);
      for (const k of ticks) {
        expect(k.p.sx).toBeCloseTo(LONG, 9);
        expect(k.p.sy).toBeCloseTo(ACROSS, 9);
        // Outward: the way it points is the way from the mark's middle to it.
        expect(near(k.p.rot - k.a)).toBeCloseTo(0, 9);
        // In the band, never in the gap.
        expect(Math.abs(near(k.a - QUAKE.angle))).toBeLessThan(half);
      }
      const first = circles[0]!.ticks.map((k) => near(k.a - QUAKE.angle)).sort((a, b) => a - b);
      for (const circle of circles) {
        expect(circle.ticks.length).toBe(19);
        const offs = circle.ticks.map((k) => near(k.a - QUAKE.angle)).sort((a, b) => a - b);
        for (let i = 1; i < offs.length; i++) expect(offs[i]! - offs[i - 1]!).toBeCloseTo(STEP, 9);
        // Centred: as far from the one side of the gap as from the other, and no farther than a step.
        expect(offs[0]! + half).toBeCloseTo(half - offs[offs.length - 1]!, 9);
        expect(offs[0]! + half).toBeGreaterThanOrEqual(STEP / 2 - EPS);
        expect(offs[0]! + half).toBeLessThan(STEP);
        // One behind another: the same ways from the middle on every circle.
        offs.forEach((a, i) => expect(a, `at ${t}: a tick not straight behind the first circle's`).toBeCloseTo(first[i]!, 9));
      }
    }
  });

  it('a whole ring wears them evenly round, one at 12 o\'clock; an arc of a ring as many as it holds, centred; a ring too short for three circles wears two', () => {
    for (const [name, rows] of [['a whole ring', 3], ['a ring from the middle out', 2]] as const) {
      const circles = circlesOf(ticksOf(laid(mark(name, 0.5, SHOCK_TICKS.word)).parts));
      expect(circles.length, name).toBe(rows);
      for (const circle of circles) {
        expect(circle.ticks.length, name).toBe(24);
        const angles = circle.ticks.map((k) => k.a).sort((a, b) => a - b);
        for (let i = 1; i < angles.length; i++) expect(angles[i]! - angles[i - 1]!).toBeCloseTo(TURN / 24, 9);
        expect(circle.ticks.some((k) => Math.abs(near(k.a + Math.PI / 2)) < EPS), `${name}: one at 12 o'clock`).toBe(true);
        for (const k of circle.ticks) expect(near(k.p.rot - k.a)).toBeCloseTo(0, 9);
      }
    }
    // 50 degrees hold three on a circle, 10 degrees from each side.
    const arc = MARKS['an arc of a ring']!;
    const circles = circlesOf(ticksOf(laid(mark('an arc of a ring', 0.5, SHOCK_TICKS.word)).parts));
    expect(circles.length).toBe(3);
    for (const circle of circles) {
      expect(circle.ticks.length).toBe(3);
      const offs = circle.ticks.map((k) => near(k.a - arc.angle!)).sort((a, b) => a - b);
      expect(offs[1]! - offs[0]!).toBeCloseTo(STEP, 9);
      expect(offs[2]! - offs[1]!).toBeCloseTo(STEP, 9);
      expect(offs[0]! + arc.arc!).toBeCloseTo(10 * RAD, 9);
      expect(arc.arc! - offs[2]!).toBeCloseTo(10 * RAD, 9);
    }
  });

  it('the run: the circles as one, evenly outward with the tell, the last from where its ticks first stand whole, the first to the card\'s edge at release', () => {
    const cases: [string, number, number, number][] = [
      ['the Quake: a ring with its gap', 19, STEP / 2, 3],
      ['a whole ring', 24, TURN / 24 / 2, 3],
      ['a ring from the middle out', 24, TURN / 24 / 2, 2],
      ['an arc of a ring', 3, STEP / 2, 3],
    ];
    for (const [name, count, lean, rows] of cases) {
      const card = cardOf(mark(name, 0, SHOCK_TICKS.word));
      const r = run(card, count, lean);
      expect(r.rows, `${name}: its circles`).toBe(rows);
      expect(r.to - r.from, `${name}: a run`).toBeGreaterThanOrEqual(LONG);
      for (const t of [0, 0.25, 0.5, 0.75, 1]) {
        const circles = circlesOf(ticksOf(laid(mark(name, t, SHOCK_TICKS.word)).parts));
        expect(circles.length, `${name} at ${t}`).toBe(rows);
        circles.forEach((circle, c) => {
          expect(circle.ticks.length, `${name} at ${t}`).toBe(count);
          expect(circle.r, `${name} at ${t}, circle ${c}`).toBeCloseTo(r.from + (r.to - r.from) * t - c * GAP, 9);
        });
      }
      // At the tell's first step the last circle stands where its ticks first stand whole.
      const begun = circlesOf(ticksOf(laid(mark(name, 0, SHOCK_TICKS.word)).parts));
      expect(begun[begun.length - 1]!.r, `${name}: the last circle at the first step`).toBeCloseTo(r.base, 9);
      // At release each point's surround of the first circle touches the CARD's own edge, the last ground the
      // band hurts: the painted rim lies the outset beyond it, and on the Quake under the ring's wall (the
      // sheet's stills of MARKS 194: a tick run to the painted rim is hidden by the palisade before the tell ends).
      expect(r.to + LONG / 2 + w.surround).toBeCloseTo(card.r, 9);
      const last = ticksOf(laid(mark(name, 1, SHOCK_TICKS.word)).parts);
      for (const k of last) expect(k.r + LONG / 2 + w.surround, `${name}: past the card's edge at release`).toBeLessThanOrEqual(card.r + EPS);
      expect(Math.max(...last.map((k) => k.r)) + LONG / 2 + w.surround, `${name}: short of the card's edge at release`).toBeCloseTo(card.r, 9);
    }
    // The Quake's last circle first stands just outside its card's own inner edge (1 L), not in the Ogre's middle.
    const quake = run(cardOf(mark('the Quake: a ring with its gap', 0, SHOCK_TICKS.word)), 19, STEP / 2);
    expect(quake.base).toBeGreaterThan(1);
    expect(quake.base).toBeLessThan(1.4);
  });

  it('each tick stands in its dark surround, and all of it lies inside the two edge lines at every share', () => {
    const most = n.outsetL - w.dark - w.pale;
    for (const name of Object.keys(MARKS)) {
      const card = cardOf(mark(name, 0, SHOCK_TICKS.word));
      for (const t of [0, 0.5, 1]) {
        const said = laid(mark(name, t, SHOCK_TICKS.word)).parts;
        const plain = laid(mark(name, t, undefined)).parts;
        const front = said.slice(0, said.length - tail(said, plain));
        const dark = front.filter((p) => p.colour === DARK);
        const ticks = ticksOf(front);
        expect(dark.length, `${name} at ${t}: the surrounds`).toBeGreaterThan(0);
        // Every dark part: inside the two edge lines (no farther outside the card than the outline less both lines).
        for (const p of dark) for (const q of outline(p, 48)) expect(outside(card, q.x, q.y), `${name} at ${t}: a surround over an edge line`).toBeLessThanOrEqual(most + EPS);
        for (const k of ticks) {
          // The arrowhead's three corners: the surround reaches its own breadth beyond each, and a hair short of that the dark shows.
          const ux = Math.cos(k.p.rot);
          const uy = Math.sin(k.p.rot);
          // Each with the way out of the arrowhead there (the point: ahead; a corner of the base: to its side) and
          // a way on which no neighbour stands (the point: ahead; a corner of the base: behind).
          const corners: [number, number, number, number, number, number][] = [
            [k.p.x + (ux * LONG) / 2, k.p.y + (uy * LONG) / 2, ux, uy, ux, uy],
            [k.p.x - (ux * LONG) / 2 - (uy * ACROSS) / 2, k.p.y - (uy * LONG) / 2 + (ux * ACROSS) / 2, -uy, ux, -ux, -uy],
            [k.p.x - (ux * LONG) / 2 + (uy * ACROSS) / 2, k.p.y - (uy * LONG) / 2 - (ux * ACROSS) / 2, uy, -ux, -ux, -uy],
          ];
          for (const [x, y, ox, oy, bx, by] of corners) {
            expect(outside(card, x, y) + w.surround, `${name} at ${t}: a corner's surround over an edge line`).toBeLessThanOrEqual(most + EPS);
            const d = w.surround * 0.98;
            expect(dark.some((p) => inPart(p, x + ox * d, y + oy * d)), `${name} at ${t}: no surround beyond a corner`).toBe(true);
            expect(front.some((p) => inPart(p, x + bx * w.surround * 1.05, y + by * w.surround * 1.05)), `${name} at ${t}: a surround broader than its breadth`).toBe(false);
          }
        }
        // No two ticks' surrounds lie on one another: the base corners of neighbours stand apart.
        for (let i = 0; i < ticks.length; i++) for (let j = i + 1; j < ticks.length; j++) expect(Math.hypot(ticks[i]!.p.x - ticks[j]!.p.x, ticks[i]!.p.y - ticks[j]!.p.y), `${name} at ${t}: two ticks on one another`).toBeGreaterThanOrEqual(ACROSS + w.surround * 2 - EPS);
      }
    }
  });

  it('Reduce Motion: the ticks stand at the data\'s steps of the run, and at its end at release', () => {
    const name = 'the Quake: a ring with its gap';
    const { from, to } = run(cardOf(mark(name, 0, SHOCK_TICKS.word)), 19, STEP / 2);
    /** The first circle's radius. */
    const lead = (it: WorldItem): number => circlesOf(ticksOf(laid(it).parts))[0]!.r;
    const seen = new Set<string>();
    for (const t of [0, 0.2, 0.49, 0.5, 0.7, 0.89, 0.9, 0.99]) {
      const circles = circlesOf(ticksOf(laid(mark(name, t, SHOCK_TICKS.word, { flags: REDUCE_MOTION_BIT })).parts));
      expect(circles.length).toBe(3);
      expect(circles[0]!.r, `at ${t}`).toBeCloseTo(from + (to - from) * chevronStep(t), 9);
      for (let c = 1; c < circles.length; c++) expect(circles[c - 1]!.r - circles[c]!.r, `at ${t}`).toBeCloseTo(GAP, 9);
      seen.add(circles[0]!.r.toFixed(6));
    }
    expect(seen.size, 'the places the circles stand at').toBe(3);
    expect(lead(mark(name, 1, SHOCK_TICKS.word, { flags: REDUCE_MOTION_BIT }))).toBeCloseTo(to, 9);
    // And without the bit a share between two steps is its own place.
    expect(lead(mark(name, 0.7, SHOCK_TICKS.word))).toBeCloseTo(from + (to - from) * 0.7, 9);
  });

  it('a hole cut out of the mark cuts the ticks as it cuts the rest', () => {
    const name = 'the Quake: a ring with its gap';
    // The strip behind a stone: a box from 2.6 to 9.5 L from the mark's middle, 1.05 L to each side, along the
    // way the row's third tick runs (so that tick, and the two behind it, run down the strip's own middle).
    const way = QUAKE.angle - QUAKE.arc + 10 * RAD + 2 * STEP;
    const from = 2.6;
    const to = 9.5;
    const wide = 1.05;
    const mid = (from + to) / 2;
    const half = (to - from) / 2;
    const cx = AT.x + Math.cos(way) * mid;
    const cy = AT.y + Math.sin(way) * mid;
    // The contract's box (src/contracts/world.ts, WorldItem.hole): its two ends, `size` half its width, `size2` half its length.
    const ends = half - wide;
    const hole = { x: cx - Math.cos(way) * ends, y: cy - Math.sin(way) * ends, x2: cx + Math.cos(way) * ends, y2: cy + Math.sin(way) * ends, size: wide, size2: half, angle: way };
    // Well inside it: a tick's own length from each of its sides.
    const inHole = (x: number, y: number): boolean => {
      const u = (x - cx) * Math.cos(way) + (y - cy) * Math.sin(way);
      const v = -(x - cx) * Math.sin(way) + (y - cy) * Math.cos(way);
      return Math.abs(u) < half - 0.6 && Math.abs(v) < wide - 0.6;
    };
    let met = 0;
    for (const t of [0.3, 0.5, 0.8]) {
      const whole = laid(mark(name, t, SHOCK_TICKS.word)).parts;
      const cut = laid(mark(name, t, SHOCK_TICKS.word, { hole } as Partial<WorldItem>)).parts;
      // A tick of the whole mark whose middle lies in the hole: nothing is laid there on the holed mark.
      for (const k of ticksOf(whole)) {
        if (!inHole(k.p.x, k.p.y)) continue;
        met++;
        expect(cut.some((p) => inPart(p, k.p.x, k.p.y)), `at ${t}: paint in the hole`).toBe(false);
      }
      // And the ticks away from the hole stand as on the whole mark.
      const far = ticksOf(whole).filter((k) => Math.abs(near(k.a - way)) > 1);
      expect(far.length).toBeGreaterThan(0);
      for (const k of far) expect(keys(cut), `at ${t}: a tick away from the hole`).toContain(key(k.p));
    }
    expect(met, 'a tick in the hole at one share at least').toBeGreaterThan(0);
  });

  it('the strike, a lane, a cone and a ring too small for the run: as without the word', () => {
    const same = (a: WorldItem, b: WorldItem, what: string): void => {
      const x = laid(a);
      const y = laid(b);
      expect(keys(x.parts), what).toEqual(keys(y.parts));
      expect(keys(x.wash), `${what}: the wash`).toEqual(keys(y.wash));
    };
    for (const name of Object.keys(MARKS)) same(mark(name, 1, SHOCK_TICKS.word, { form: 'live' }), mark(name, 1, undefined, { form: 'live' }), `${name}, the strike`);
    const lane: Partial<WorldItem> = { look: 'capsule.Hit', x2: AT.x + 5.2, y2: AT.y + 1.9, size: 0.8, form: 'tell', t: 0.4 };
    same(item('hazard', { ...AT, ...lane, mark: SHOCK_TICKS.word } as Partial<WorldItem>), item('hazard', { ...AT, ...lane } as Partial<WorldItem>), 'a lane');
    const cone: Partial<WorldItem> = { look: 'sector.Hit', size: 1.9, angle: 0.5, arc: 27.5 * RAD, form: 'tell', t: 0.4 };
    same(item('hazard', { ...AT, ...cone, mark: SHOCK_TICKS.word } as Partial<WorldItem>), item('hazard', { ...AT, ...cone } as Partial<WorldItem>), 'a cone');
    // A ring too small for the run: where the ticks first stand clear of one another they have less than their own length to the rim.
    const small: Partial<WorldItem> = { look: 'circle.Hit', size: 0.9, form: 'tell', t: 0.4 };
    same(item('hazard', { ...AT, ...small, mark: SHOCK_TICKS.word } as Partial<WorldItem>), item('hazard', { ...AT, ...small } as Partial<WorldItem>), 'a small ring');
    // And another word asks no ticks: the Dive's on a ring with a hole is the ring without a word.
    same(mark('a whole ring', 0.4, DIVE.word), mark('a whole ring', 0.4, undefined), 'another word');
    expect(ticksOf(laid(mark('a whole ring', 0.4, undefined)).parts).length).toBe(0);
  });
});
