// THE PRINT OF A BEAM'S FAN (the Winter Sovereign's F1 Boreal Sweep). The lead's order of Dec 6, 2026, 11:59
// AM MT: "under the word sweep.beam the printed fan is the plan s cone widened by half of part.wide a side
// and round about its point, the rim not moved out (the contract builder s inBeamPrint says which places;
// part.wide stands on the item from the tell s first tick). Red first: a test of your own that your paint
// covers inBeamPrint on every tick of the tell". His word of 11:54 AM, as the contract builder mailed it:
// "what the tell prints covers every place the live beam hurts".
//
// THE FACT (the contract builder's mails of 11:58 AM and 12:03 PM MT; src/sim/boss/lords/sovereign.ts on
// agent/lords-f1-beam, borealSweep, READ: `printed` is "the plan's own cone from the point the beam starts
// at", and the strike's shape `lane(at, dir, reach, wide)` from that point): the item's fan is the plan's
// cone; the beam turns about the fan's POINT, a capsule whose middle line runs from half its breadth to the
// radius less half its breadth along `part.angle`, from one side of the fan to the other, the sides
// included. So half of it hurts outside the cone at each side, and round about the point.
//
// THE LAW ASKED (src/world/marks/sweep.ts, shapes.ts, paint.ts): of a cone with no hole, narrower than a
// half turn, whose item carries the word of the beam and its breadth (`part.wide`):
//   - THE PRINT is every place no farther than half the breadth from the fan and no farther from its point
//     than its radius (beam-print.ts, inPrint: the tests' words of the contract's inBeamPrint). The mark's
//     wash lies ONCE on every place of it and of its growth by the outset (GAME-PLAN-settings.md l.132: "as a
//     true offset with round corners"), and nowhere beyond; its two edge lines run round that outline; the
//     second listing's pale line (addendum 029) is that pale edge;
//   - at EVERY tick of the tell the wash is that of the first tick, its strength alone climbing;
//   - the tell's stripe and the strike's core are the rules' beam about the fan's point, and lie inside the
//     print whole at every tick: the sides themselves included;
//   - a ring wall's face (WorldItem.paintCut) ends the print as it ends every mark.
//   What is no such cone is held by sweep-beam.test.ts: as without the word.
//
// "ON THE PALEST AND THE DARKEST FLOOR" (the order): a floor is a picture's; this file reads no picture and
// holds the places. The two floors are the sheet's (dev/apart-sheet.py's lands, LA5 and LA2). PICK, said in
// the report.
//
// Written BEFORE the painter (red first). The items carry the word and the breadth by hand. The fans'
// places and sizes are the test's own (F1's angle, reach and breadth as the card says them, game-plan/
// ENEMIES-lords.md l.387 and l.389; its tell of 1.45 s and strike of 0.75 s at 60 ticks a second) and reach
// no picture of the game.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { inBeamPrint } from '../../../src/sim/contract/marks';
import type { HazardMark } from '../../../src/sim/contract/types';
import { SWEEP, paintNumbers } from '../../../src/world/marks/numbers';
import { hazard, widths } from '../../../src/world/marks/paint';
import { count, item, outside, recorder, type Part } from './raster';
import { fromBeam, inPrint, outsidePrint, type Fan } from './beam-print';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The test's own: the length of a point in L; how near a line of the paint a place is not asked (L); how near two numbers are one. */
const POINT_L = 1 / 96;
const AWAY = 0.004;
const EPS = 1e-6;
const DEG = Math.PI / 180;
/** The test's own: the ticks of F1's tell and of its strike (the head of this file). */
const TELL_TICKS = 87;
const STRIKE_TICKS = 45;
/** The test's own: the places asked round a corner of the print; how near the wash's own outline a place is not asked of a CUT wash (L: the cut lays a slice it meets straight from circle to circle, hole.ts, bands). */
const CORNER_STEPS = 6;
const CUT_NEAR = 0.02;

interface Beam extends Fan { readonly wide: number }
const BEAMS: Record<string, Beam> = {
  // F1 Boreal Sweep (l.387: "80-degree Cone to 6.5 L"; l.389: "A 0.75 L wide fixed-length beam").
  f1: { x: 0.6, y: -1.1, dir: 0.5, half: 40 * DEG, r: 6.5, wide: 0.75 },
  // A short broad one, up the screen.
  short: { x: -2.4, y: 3.3, dir: -Math.PI / 2 - 0.2, half: 25 * DEG, r: 2.2, wide: 0.5 },
};
const BEAM = `${SWEEP.word}.${SWEEP.asBeam}`;
const BEAM_AGAINST = `${SWEEP.word}.${SWEEP.asAgainst}.${SWEEP.asBeam}`;
const WAYS: [string, 1 | -1][] = [[BEAM, 1], [BEAM_AGAINST, -1]];

function row(b: Beam, t: number, word: string | undefined, more: Record<string, unknown> = {}): WorldItem {
  return item('hazard', { look: 'sector.Heavy', form: 'tell', t, x: b.x, y: b.y, size: b.r, size2: 0, angle: b.dir, arc: b.half, ...(word === undefined ? {} : { mark: word, part: { wide: b.wide } }), ...more } as Partial<WorldItem>);
}
const live = (b: Beam, word: string, line: number, more: Record<string, unknown> = {}): WorldItem => row(b, 1, word, { form: 'live', part: { wide: b.wide, angle: line }, ...more });

function laid(it: WorldItem): Part[] {
  const rec = recorder(POINT_L, 0);
  hazard(it, rec.sink);
  return rec.parts;
}

const n = paintNumbers();
const w = widths(n, POINT_L, true);
/** What is translucent ends here outside the print (paint.ts, paintDanger). */
const under = n.outsetL - w.dark - w.pale / 2;
const isWash = (p: Part): boolean => p.colour === n.palette.fill && p.alpha < 1 - EPS;
const isPale = (p: Part): boolean => p.colour === n.palette.bright && Math.abs(p.alpha - 1) < EPS;
const isDark = (p: Part): boolean => p.colour === n.edge && Math.abs(p.alpha - 1) < EPS;
/**
 * The share of its strength a beam's tell lays its stripe and the stripe's surround at IN THE GAME (the
 * lead's ruling of Dec 6, 2026, 2:14 PM MT: "SOFTER, 0.3: YES ... BUILD IT as the look of the game for the
 * tell of every beam (no word of a builder needed)"; numbers.ts, SWEEP.stripeInGame names the look and
 * SWEEP.stripeOf its share). NaN where the painter does not say it yet.
 */
const TELL_STRIPE: number = ((s) => (s.stripeOf && s.stripeInGame !== undefined ? s.stripeOf[s.stripeInGame] : undefined) ?? Number.NaN)(SWEEP as unknown as { stripeOf?: Record<string, number>; stripeInGame?: string });
/** The tell's stripe: at the game's share of its strength. */
const isStripe = (p: Part): boolean => p.colour === n.palette.bright && Math.abs(p.alpha - TELL_STRIPE) < EPS;
const isCore = (p: Part): boolean => p.colour === n.palette.core;
/** A part but for its strength. */
const form = (p: Part): string => [p.shape, p.x, p.y, p.sx, p.sy, p.rot, p.colour, p.p0, p.p1].map((v) => (typeof v === 'number' ? v.toFixed(9) : v)).join(' ');
const key = (p: Part): string => `${form(p)} ${p.alpha.toFixed(9)}`;

/** The beam's middle line at a share of its sweep: from the fan's one side to the other. */
/** The rules' mark of such a fan, as its maker writes it (src/sim/contract/types.ts, HazardMark: the plan's cone and the beam's breadth). */
const markOf = (b: Beam): HazardMark => ({ kind: 'sweep.beam', shape: { kind: 'sector', x: b.x, y: b.y, rInner: 0, rOuter: b.r, dir: b.dir, halfAngle: b.half }, from: 0, wide: b.wide });

const lineAt = (b: Beam, turn: 1 | -1, p: number): number => b.dir - turn * b.half + turn * 2 * b.half * p;

/** Places about a fan: a grid a little past its print every way, off every line of the test's own. */
function* places(b: Beam, step: number): Generator<[number, number]> {
  const reach = b.r + b.wide / 2 + n.outsetL + 0.3;
  for (let y = b.y - reach + 0.0137; y <= b.y + reach; y += step) for (let x = b.x - reach + 0.0071; x <= b.x + reach; x += step) yield [x, y];
}

/**
 * Places `off` outside the print's outline, all the way round it: beyond the rim, round the corner where a
 * side moved out meets the rim, beside each side, and round the back of the point. Each stretch is walked
 * at the middles of its steps: no place lies where two stretches meet (a line two pieces of a stroke share,
 * which the reader may give to neither).
 */
function* round(b: Beam, off: number, each: number): Generator<[number, number]> {
  const h = b.wide / 2;
  const more = Math.asin(h / b.r);
  const along = Math.sqrt(b.r * b.r - h * h);
  const steps = (len: number): number => Math.max(2, Math.ceil(len / each));
  const rim = steps(2 * (b.half + more) * b.r);
  for (let i = 0; i < rim; i++) {
    const a = b.dir - (b.half + more) + (2 * (b.half + more) * (i + 0.5)) / rim;
    yield [b.x + Math.cos(a) * (b.r + off), b.y + Math.sin(a) * (b.r + off)];
  }
  const back = steps((Math.PI - 2 * b.half) * h);
  for (let i = 0; i < back; i++) {
    const a = b.dir + Math.PI - (Math.PI / 2 - b.half) + ((Math.PI - 2 * b.half) * (i + 0.5)) / back;
    yield [b.x + Math.cos(a) * (h + off), b.y + Math.sin(a) * (h + off)];
  }
  for (const side of [-1, 1]) {
    const e = b.dir + side * b.half;
    const ux = Math.cos(e);
    const uy = Math.sin(e);
    const nx = Math.cos(e + (side * Math.PI) / 2);
    const ny = Math.sin(e + (side * Math.PI) / 2);
    const run = steps(along);
    for (let i = 0; i < run; i++) yield [b.x + (ux * along * (i + 0.5)) / run + nx * (h + off), b.y + (uy * along * (i + 0.5)) / run + ny * (h + off)];
    // The corner: about the place the side moved out meets the rim, from the rim's way out to the side's.
    const cx = b.x + ux * along + nx * h;
    const cy = b.y + uy * along + ny * h;
    for (let i = 0; i < CORNER_STEPS; i++) {
      const a = e + side * (more + ((Math.PI / 2 - more) * (i + 0.5)) / CORNER_STEPS);
      yield [cx + Math.cos(a) * off, cy + Math.sin(a) * off];
    }
  }
}

describe("the print of a beam's fan: the test's own geometry", () => {
  it('the places the walk gives lie as far outside the print as asked, all the way round', () => {
    for (const b of Object.values(BEAMS)) {
      for (const off of [0.01, 0.07, 0.2]) {
        let seen = 0;
        for (const [x, y] of round(b, off, 0.05)) {
          expect(outsidePrint(b, b.wide, x, y), `${x.toFixed(3)}, ${y.toFixed(3)}`).toBeCloseTo(off, 6);
          seen++;
        }
        expect(seen).toBeGreaterThan(100);
      }
    }
  });
  it("the test's print is the contract's: inPrint says of every place what inBeamPrint (src/sim/contract/marks.ts) says, off the print's own outline", () => {
    for (const b of Object.values(BEAMS)) {
      const mark = markOf(b);
      let inside = 0;
      let beside = 0;
      for (const [x, y] of places(b, 0.05)) {
        // On the outline itself the contract lets a hair and the test none (the contract builder's mail of 12:20 PM MT).
        const rim = Math.abs(Math.hypot(x - b.x, y - b.y) - b.r);
        const side = Math.abs(outside({ kind: 'wedge', x: b.x, y: b.y, r: b.r, hole: 0, dir: b.dir, half: b.half }, x, y) - b.wide / 2);
        if (rim <= EPS || side <= EPS) continue;
        const mine = inPrint(b, b.wide, x, y);
        expect(inBeamPrint(mark, x, y), `${x.toFixed(4)}, ${y.toFixed(4)}`).toBe(mine);
        if (mine) inside++;
        else beside++;
      }
      expect(inside).toBeGreaterThan(1000);
      expect(beside).toBeGreaterThan(1000);
    }
  });
  it("a guard against a green for nothing: the print's paint holds places the paint of the plan's cone does not, beside each side and behind the point: the cone without the word lays nothing there", () => {
    // (The plan's cone grown by the outset does hold every place of the print itself where the outset is no
    // less than half the breadth, as F1's is today: what the widened print moves is where the paint ENDS.)
    for (const b of Object.values(BEAMS)) {
      const cone = { kind: 'wedge' as const, x: b.x, y: b.y, r: b.r, hole: 0, dir: b.dir, half: b.half };
      const plain = laid(row(b, 0.5, undefined));
      expect(plain.filter(isWash).length).toBeGreaterThan(0);
      let beside = 0;
      for (const [x, y] of places(b, 0.09)) {
        if (outsidePrint(b, b.wide, x, y) > under - AWAY || outside(cone, x, y) < n.outsetL + AWAY) continue;
        beside++;
        expect(count(plain, x, y), `${x.toFixed(3)}, ${y.toFixed(3)}`).toBe(0);
      }
      expect(beside).toBeGreaterThan(30);
    }
  });
});

describe("the print of a beam's fan: the tell covers every place the live beam hurts", () => {
  for (const [name, b] of Object.entries(BEAMS)) {
    for (const [word, turn] of WAYS) {
      it(`${name}, "${word}": the wash lies ONCE on every place of the print and of its growth, and nowhere beyond, at the tell's first tick, its middle and its end`, () => {
        for (const t of [0, 0.5, 1]) {
          const wash = laid(row(b, t, word)).filter(isWash);
          expect(wash.length).toBeGreaterThan(0);
          let inside = 0;
          for (const [x, y] of places(b, 0.06)) {
            const off = outsidePrint(b, b.wide, x, y);
            if (Math.abs(off - under) <= AWAY) continue;
            const c = count(wash, x, y);
            if (off < under) {
              // A place on a line two pieces share may count twice in the reader: none lies on one (the grid's own offset), so twice is a fault.
              expect(c, `t ${t}, ${x.toFixed(4)}, ${y.toFixed(4)}: ${off === 0 ? 'in the print' : 'in its growth'}`).toBe(1);
              if (off === 0) inside++;
            } else expect(c, `t ${t}, ${x.toFixed(4)}, ${y.toFixed(4)}: ${off.toFixed(4)} outside the print`).toBe(0);
          }
          expect(inside).toBeGreaterThan(500);
        }
      });
      it(`${name}, "${word}": at EVERY tick of a tell of ${TELL_TICKS} the paint covers the contract's inBeamPrint: the wash lies once on every place it says, and in the strike too`, () => {
        const mark = markOf(b);
        const held = [...places(b, 0.13)].filter(([x, y]) => inBeamPrint(mark, x, y));
        expect(held.length).toBeGreaterThan(100);
        const rows = [...Array.from({ length: TELL_TICKS + 1 }, (_, k) => row(b, k / TELL_TICKS, word)), live(b, word, lineAt(b, turn, 0)), live(b, word, lineAt(b, turn, 0.5)), live(b, word, lineAt(b, turn, 1))];
        rows.forEach((r, k) => {
          const wash = laid(r).filter(isWash);
          for (const [x, y] of held) expect(count(wash, x, y), `row ${k} (${r.form}), ${x.toFixed(3)}, ${y.toFixed(3)}`).toBe(1);
        });
      });
      it(`${name}, "${word}": at EVERY tick of a tell of ${TELL_TICKS} the wash is the first tick's, piece for piece, its strength alone climbing`, () => {
        const first = laid(row(b, 0, word)).filter(isWash);
        let before = first[0]!.alpha;
        for (let k = 1; k <= TELL_TICKS; k++) {
          const wash = laid(row(b, k / TELL_TICKS, word)).filter(isWash);
          expect(wash.map(form), `tick ${k}`).toEqual(first.map(form));
          for (const p of wash) expect(p.alpha, `tick ${k}`).toBeCloseTo(wash[0]!.alpha, 9);
          expect(wash[0]!.alpha, `tick ${k}`).toBeGreaterThanOrEqual(before);
          before = wash[0]!.alpha;
        }
        expect(before).toBeGreaterThan(first[0]!.alpha);
      });
      it(`${name}, "${word}": the two edge lines run round the print's grown outline, the dark outermost and the pale inside it, and nothing of the mark lies beyond the outset`, () => {
        for (const t of [0, 0.5, 1]) {
          const parts = laid(row(b, t, word));
          const dark = parts.filter(isDark);
          const pale = parts.filter(isPale);
          // The pale edge is the mark's last stroke: over the dark one.
          expect(parts.findIndex(isDark)).toBeGreaterThanOrEqual(0);
          expect(parts.map(isPale).lastIndexOf(true)).toBeGreaterThan(parts.map(isDark).lastIndexOf(true));
          for (const [x, y] of round(b, n.outsetL - w.dark / 2, 0.03)) expect(count(dark, x, y) > 0, `t ${t}, the dark edge at ${x.toFixed(4)}, ${y.toFixed(4)}`).toBe(true);
          for (const [x, y] of round(b, n.outsetL - w.dark - w.pale / 2, 0.03)) expect(count(pale, x, y) > 0, `t ${t}, the pale edge at ${x.toFixed(4)}, ${y.toFixed(4)}`).toBe(true);
          for (const [x, y] of round(b, n.outsetL + AWAY, 0.03)) expect(count(parts, x, y), `t ${t}, beyond the outset at ${x.toFixed(4)}, ${y.toFixed(4)}`).toBe(0);
          for (const [x, y] of places(b, 0.11)) if (outsidePrint(b, b.wide, x, y) > n.outsetL + AWAY) expect(count(parts, x, y), `t ${t}, ${x.toFixed(4)}, ${y.toFixed(4)}`).toBe(0);
        }
      });
      it(`${name}, "${word}": the second listing's pale line is that pale edge, round the print`, () => {
        const parts = laid(row(b, 0.5, word, { line: true }));
        expect(parts.length).toBeGreaterThan(0);
        for (const p of parts) expect(isPale(p), key(p)).toBe(true);
        for (const [x, y] of round(b, n.outsetL - w.dark - w.pale / 2, 0.03)) expect(count(parts, x, y) > 0, `the line at ${x.toFixed(4)}, ${y.toFixed(4)}`).toBe(true);
        for (const [x, y] of round(b, n.outsetL - w.dark + AWAY, 0.03)) expect(count(parts, x, y), `outside the line at ${x.toFixed(4)}, ${y.toFixed(4)}`).toBe(0);
        for (const [x, y] of round(b, n.outsetL - w.dark - w.pale - AWAY, 0.03)) expect(count(parts, x, y), `inside the line at ${x.toFixed(4)}, ${y.toFixed(4)}`).toBe(0);
      });
      it(`${name}, "${word}": at every tick of the tell the stripe is the rules' beam about the fan's POINT, from one side of the fan to the other, and lies inside the print whole`, () => {
        const r = b.wide / 2;
        // What stands still through the tell is the print's two edges; the stripe is the pale that moves, at the game's share of its strength.
        const late = new Set(laid(row(b, 0.9, word)).map(key));
        const still = new Set(laid(row(b, 0.1, word)).map(key).filter((k) => late.has(k)));
        for (let k = 0; k <= TELL_TICKS; k += 3) {
          const t = k / TELL_TICKS;
          const line = lineAt(b, turn, t);
          const stripe = laid(row(b, t, word)).filter((p) => isStripe(p) && !still.has(key(p)));
          expect(stripe.length, `tick ${k}`).toBeGreaterThan(0);
          let on = 0;
          for (const [x, y] of places(b, 0.09)) {
            const d = fromBeam(b, b.wide, line, x, y);
            if (Math.abs(d - r) <= AWAY) continue;
            const c = count(stripe, x, y);
            expect(c, `tick ${k}, the stripe at ${x.toFixed(3)}, ${y.toFixed(3)}`).toBe(d < r ? 1 : 0);
            if (c > 0) {
              on++;
              expect(inPrint(b, b.wide, x, y), `tick ${k}, ${x.toFixed(3)}, ${y.toFixed(3)}: the stripe outside the print`).toBe(true);
            }
          }
          expect(on, `tick ${k}`).toBeGreaterThan(20);
        }
      });
      it(`${name}, "${word}": at every tick of a strike of ${STRIKE_TICKS} the core lies once on the rules' beam about the fan's point, the sides included, every place of it on the print's wash; the wash and the two edges stand as at the tell's end`, () => {
        const r = b.wide / 2;
        const end = laid(row(b, 1, word));
        for (let k = 0; k < STRIKE_TICKS; k++) {
          const line = lineAt(b, turn, k / (STRIKE_TICKS - 1));
          const parts = laid(live(b, word, line));
          const core = parts.filter(isCore);
          const wash = parts.filter(isWash);
          expect(core.length, `tick ${k}`).toBeGreaterThan(0);
          expect(wash.map(key), `tick ${k}`).toEqual(end.filter(isWash).map(key));
          let on = 0;
          for (const [x, y] of places(b, 0.09)) {
            const d = fromBeam(b, b.wide, line, x, y);
            if (Math.abs(d - r) <= AWAY) continue;
            const c = count(core, x, y);
            expect(c, `tick ${k}, the core at ${x.toFixed(3)}, ${y.toFixed(3)}`).toBe(d < r ? 1 : 0);
            if (c > 0) {
              on++;
              expect(count(wash, x, y), `tick ${k}, ${x.toFixed(3)}, ${y.toFixed(3)}: a place that hurts off the print`).toBe(1);
            }
          }
          expect(on, `tick ${k}`).toBeGreaterThan(20);
          for (const [x, y] of round(b, n.outsetL - w.dark - w.pale / 2, 0.05)) expect(count(parts.filter(isPale), x, y) > 0, `tick ${k}, the pale edge at ${x.toFixed(4)}, ${y.toFixed(4)}`).toBe(true);
          for (const [x, y] of round(b, n.outsetL + AWAY, 0.05)) expect(count(parts, x, y), `tick ${k}, beyond the outset at ${x.toFixed(4)}, ${y.toFixed(4)}`).toBe(0);
        }
      });
    }
  }
});

describe("the print of a beam's fan: a ring wall's face ends it", () => {
  it('f1: with the ring wall handed, no paint lies past its face and the wash inside it is the uncut print\'s, in the tell and in the strike', () => {
    const b = BEAMS['f1']!;
    // A ring whose face crosses the fan, a side moved out and the round about the point.
    const ring = { x: b.x + Math.cos(b.dir - b.half) * 3.1 + 2.4, y: b.y + Math.sin(b.dir - b.half) * 3.1 + 2.9, r: 4.6 };
    for (const it of [row(b, 0.5, BEAM), live(b, BEAM, lineAt(b, 1, 0.5))]) {
      const whole = laid(it);
      const cut = laid({ ...it, paintCut: { ring } } as WorldItem);
      let past = 0;
      let kept = 0;
      for (const [x, y] of places(b, 0.07)) {
        const d = Math.hypot(x - ring.x, y - ring.y) - ring.r;
        if (Math.abs(d) <= 0.02) continue;
        if (d > 0) {
          if (count(whole, x, y) > 0) past++;
          expect(count(cut, x, y), `${it.form}, ${x.toFixed(3)}, ${y.toFixed(3)}: painted past the face`).toBe(0);
        } else {
          if (Math.abs(outsidePrint(b, b.wide, x, y) - under) <= CUT_NEAR) continue;
          const c = count(cut.filter(isWash), x, y);
          expect(c, `${it.form}, ${x.toFixed(3)}, ${y.toFixed(3)}: the wash inside the face`).toBe(count(whole.filter(isWash), x, y));
          if (c > 0) kept++;
        }
      }
      expect(past, it.form).toBeGreaterThan(100);
      expect(kept, it.form).toBeGreaterThan(100);
    }
  });
});
