// A SWEPT CONE'S BEAM (the Winter Sovereign's F1 Boreal Sweep; the lead's ruling of Dec 6, 2026, 4:36 AM MT:
// "F1 Boreal Sweep: SWEPT, a stripe 0.75 L broad in the thin edge's place and NO fill behind it: only the
// beam hurts (l.389)"; "a sheet first for each and nothing wired before my look at it").
//
// THE PLAN (game-plan/ENEMIES-lords.md l.386, F1: "Face the locked rider; lay the beam's start 40 degrees
// left of that direction and end 40 degrees right"; l.387: "Tell: 80-degree Cone to 6.5 L, 1.45 s. A 0.75 L
// bright preview stripe turns from the start edge to the stop edge inside the fan"; l.389: "Strike: 0.75 s,
// Heavy. A 0.75 L wide fixed-length beam sweeps the marked angle at steady pace; only the beam hurts";
// game-plan/GAME-PLAN-settings.md l.137: "Every pale line is `Bright interior motion` at full strength, with
// the dark surround ... All of it lies inside the two edge lines"; l.146: "The card's narrow beam ... stays
// inside the band ... Do not widen the hitbox ...; the warning is grown by `mark_paint_outset_L` and by
// nothing else"; l.154: "the card's narrow beam is painted ... in the palette's `Bright interior motion`
// colour ... at full strength"; l.103, Reduce Motion: "a steady positional step at 0%, 50% and 90% of the
// authored tell").
//
// THE FAN AS THE RULES LAY IT (src/sim/boss/lords/sovereign.ts, borealSweep, READ): the mark is "the cone of
// the beam's whole sweep, its two straight edges half a beam's width outside the beam's first and last middle
// lines. That is the same cone drawn from a point behind the foot": its apex lies half the beam's breadth
// over the sine of the fan's half angle behind the foot the beam turns about, and its reach is the beam's
// length and that way more. So a painter that knows the fan and the beam's breadth knows the beam.
//
// THE LAW ASKED (src/world/marks/numbers.ts, SWEEP.asBeam; sweep.ts; paint.ts):
//   A cone with no hole whose item carries the word of the sweep with the word of the beam, and beside it
//   the beam's breadth in L (`part.wide`), lays in its TELL, in the crescent's place:
//   - ONE stripe and nothing else: a box of `Bright interior motion` at full strength, as broad as the beam
//     and as long as the beam, in a box of the dark surround; from the foot the beam turns about;
//   - at the tell's first frame its outer side lies on the card's entering side, at its end on the card's
//     far side; between them its middle line turns about the foot at a steady pace: with the state's
//     growing angle for the plain word, against it for the word `against`;
//   - NO fill behind it: no part of the core's colour at any share of the tell;
//   - the wash and the two edges of the cone without the word; nothing outside the two edge lines;
//   - with the row's bit of Reduce Motion, what it lays without the bit at the last of the data's three
//     steps the tell has reached.
//   In its STRIKE, with the beam's middle line handed beside the breadth (`part.angle`), the whole fan's wash
//   and rim stand as the swept cone's strike wears them (no crescent), and the core at its whole strength
//   lies ONCE on the beam alone: only the beam hurts.
//   Where no breadth is handed, where the fan can hold no such beam, on a cone with a hole and on every
//   other mark: as without the word. It never throws.
//
// Written BEFORE the painter (red first). The items carry the word and the breadth by hand: no builder
// writes them. No picture is read. The cones' places and sizes are the test's own (F1's angle, reach and
// breadth as the card says them, l.387 and l.389) and reach no picture of the game.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { REDUCE_MOTION_BIT, SWEEP, chevronStep, paintNumbers } from '../../../src/world/marks/numbers';
import { hazard, widths } from '../../../src/world/marks/paint';
import { item, outside, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The test's own: the length of a point in L, how near two numbers are one. */
const POINT_L = 1 / 96;
const EPS = 1e-6;
const DEG = Math.PI / 180;

/** A beam's fan: the foot the beam turns about, its middle, the fan's half angle, the beam's length and breadth. */
interface Beam { fx: number; fy: number; dir: number; half: number; reach: number; wide: number }
const BEAMS: Record<string, Beam> = {
  // F1 Boreal Sweep (l.387: "80-degree Cone to 6.5 L"; l.389: "A 0.75 L wide fixed-length beam").
  f1: { fx: 0.6, fy: -1.1, dir: 0.5, half: 40 * DEG, reach: 6.5, wide: 0.75 },
  // A short broad one, up the screen.
  short: { fx: -2.4, fy: 3.3, dir: -Math.PI / 2 - 0.2, half: 25 * DEG, reach: 2.2, wide: 0.5 },
};
/** borealSweep: how far behind the foot the fan's apex lies. */
const backOf = (b: Beam): number => b.wide / 2 / Math.sin(b.half);
const cardOf = (b: Beam) => {
  const back = backOf(b);
  return { kind: 'wedge' as const, x: b.fx - Math.cos(b.dir) * back, y: b.fy - Math.sin(b.dir) * back, r: b.reach + back, hole: 0, dir: b.dir, half: b.half };
};

const BEAM = `${SWEEP.word}.${SWEEP.asBeam}`;
const BEAM_AGAINST = `${SWEEP.word}.${SWEEP.asAgainst}.${SWEEP.asBeam}`;
const WAYS: [string, 1 | -1][] = [[BEAM, 1], [BEAM_AGAINST, -1]];

function row(b: Beam, t: number, word: string | undefined, more: Record<string, unknown> = {}): WorldItem {
  const c = cardOf(b);
  return item('hazard', { look: 'sector.Heavy', form: 'tell', t, x: c.x, y: c.y, size: c.r, size2: 0, angle: c.dir, arc: c.half, ...(word === undefined ? {} : { mark: word, part: { wide: b.wide } }), ...more } as Partial<WorldItem>);
}

/** What the game's painter lays of an item, its wash apart. */
function laid(it: WorldItem): Part[] {
  const rec = recorder(POINT_L, 0);
  const sink = rec.sink as { -readonly [K in keyof WorldSink]: WorldSink[K] };
  sink.wash = () => {};
  hazard(it, sink);
  return rec.parts;
}
/** The wash alone. */
function washOf(it: WorldItem): string[] {
  const all = recorder(POINT_L, 0);
  hazard(it, all.sink);
  const rest = laid(it).map(key);
  return all.parts.map(key).filter((k) => { const i = rest.indexOf(k); if (i < 0) return true; rest.splice(i, 1); return false; });
}

const key = (p: Part): string => [p.shape, p.x, p.y, p.sx, p.sy, p.rot, p.colour, p.alpha, p.p0, p.p1].map((v) => (typeof v === 'number' ? v.toFixed(9) : v)).join(' ');

/** The parts of `it` that `other` does not lay. */
function own(it: WorldItem, other: WorldItem): Part[] {
  const left = new Map<string, number>();
  for (const p of laid(other)) left.set(key(p), (left.get(key(p)) ?? 0) + 1);
  return laid(it).filter((p) => {
    const n = left.get(key(p)) ?? 0;
    if (n > 0) { left.set(key(p), n - 1); return false; }
    return true;
  });
}

const n = paintNumbers();
const w = widths(n, POINT_L, true);
const isPale = (p: Part): boolean => p.colour === n.palette.bright && Math.abs(p.alpha - 1) < EPS;
const isDark = (p: Part): boolean => p.colour === n.edge && Math.abs(p.alpha - 1) < EPS;
const isCore = (p: Part): boolean => p.colour === n.palette.core;

/** A box's four corners. */
function corners(p: Part): { x: number; y: number }[] {
  const c = Math.cos(p.rot);
  const s = Math.sin(p.rot);
  return [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]].map(([u, v]) => ({ x: p.x + u! * p.sx * c - v! * p.sy * s, y: p.y + u! * p.sx * s + v! * p.sy * c }));
}
/** An angle brought to within a half turn of nothing. */
const near = (a: number): number => a - Math.round(a / (Math.PI * 2)) * Math.PI * 2;
/** The beam's middle line at a share of its sweep. */
const lineAt = (b: Beam, turn: 1 | -1, p: number): number => b.dir - turn * b.half + turn * 2 * b.half * p;
/** The beam's box at a middle line: its middle, its length, its breadth. */
const boxAt = (b: Beam, line: number) => ({ x: b.fx + (Math.cos(line) * b.reach) / 2, y: b.fy + (Math.sin(line) * b.reach) / 2, sx: b.reach, sy: b.wide });
/** What is translucent ends here outside the card (paint.ts, paintDanger). */
const under = n.outsetL - w.dark - w.pale / 2;

describe("a swept cone's beam: the words", () => {
  it("the word of the beam is the painter's own and none of the sweep's others", () => {
    expect(typeof SWEEP.asBeam).toBe('string');
    expect(String(SWEEP.asBeam).length).toBeGreaterThan(0);
    expect(new Set([SWEEP.word, SWEEP.asAgainst, SWEEP.asBare, SWEEP.asFilled, SWEEP.asBeam]).size).toBe(5);
    expect(String(SWEEP.asBeam)).not.toContain('.');
  });
  it('a guard against a green for nothing: the cone without the word lays its crescent and no core, in its tell and in its strike', () => {
    for (const b of Object.values(BEAMS)) {
      const tell = laid(row(b, 0.5, undefined));
      expect(tell.filter(isCore)).toHaveLength(0);
      // (A crescent of a long radius is laid in short pale boxes: none is as broad as a beam.)
      expect(tell.filter((p) => isPale(p) && p.shape === 'box' && p.sy > b.wide / 2)).toHaveLength(0);
      const strike = laid(row(b, 1, undefined, { form: 'live' }));
      expect(strike.filter(isCore)).toHaveLength(0);
      expect(strike.filter((p) => isPale(p) && p.shape === 'box' && p.sy > b.wide / 2)).toHaveLength(0);
    }
  });
});

describe("a swept cone's beam: the stripe of the tell", () => {
  for (const [name, b] of Object.entries(BEAMS)) {
    for (const [word, turn] of WAYS) {
      it(`${name}, "${word}": one stripe of the beam's own breadth and length, bright at full strength in its dark surround, turning about the foot at a steady pace`, () => {
        for (let k = 0; k <= 20; k++) {
          const t = k / 20;
          const parts = own(row(b, t, word), row(b, t, undefined));
          const pale = parts.filter(isPale);
          const dark = parts.filter(isDark);
          expect(parts).toHaveLength(2);
          expect(pale).toHaveLength(1);
          expect(dark).toHaveLength(1);
          const want = boxAt(b, lineAt(b, turn, t));
          const [p] = pale as [Part];
          const [d] = dark as [Part];
          expect(p.shape).toBe('box');
          expect(d.shape).toBe('box');
          expect(Math.abs(near(p.rot - lineAt(b, turn, t)))).toBeLessThan(EPS);
          expect(p.x).toBeCloseTo(want.x, 6);
          expect(p.y).toBeCloseTo(want.y, 6);
          expect(p.sx).toBeCloseTo(want.sx, 6);
          expect(p.sy).toBeCloseTo(want.sy, 6);
          // The surround: the same box grown by the front's surround on every side, laid before the stripe.
          expect(d.x).toBeCloseTo(p.x, 6);
          expect(d.y).toBeCloseTo(p.y, 6);
          expect(Math.abs(near(d.rot - p.rot))).toBeLessThan(EPS);
          expect(d.sx).toBeCloseTo(p.sx + w.surround * 2, 6);
          expect(d.sy).toBeCloseTo(p.sy + w.surround * 2, 6);
          const all = laid(row(b, t, word)).map(key);
          expect(all.indexOf(key(d))).toBeGreaterThanOrEqual(0);
          expect(all.indexOf(key(d))).toBeLessThan(all.indexOf(key(p)));
        }
      });
      it(`${name}, "${word}": at the first frame its outer side lies on the card's entering side, at the end on the card's far side`, () => {
        const c = cardOf(b);
        for (const [t, side] of [[0, -turn], [1, turn]] as [number, number][]) {
          const [p] = own(row(b, t, word), row(b, t, undefined)).filter(isPale) as [Part];
          // The two corners of the stripe's side that looks out of the fan there: on the card's straight side.
          const line = c.dir + side * c.half;
          const off = corners(p).map((q) => (q.x - c.x) * -Math.sin(line) + (q.y - c.y) * Math.cos(line)).map((v) => v * side);
          off.sort((u, v) => v - u);
          expect(off[0]).toBeCloseTo(0, 6);
          expect(off[1]).toBeCloseTo(0, 6);
          expect(off[2]).toBeCloseTo(-b.wide, 6);
        }
      });
      it(`${name}, "${word}": NO fill behind it: no part of the core's colour at any tick of a tell of 87`, () => {
        for (let k = 0; k <= 87; k++) expect(laid(row(b, k / 87, word)).filter(isCore)).toHaveLength(0);
      });
      it(`${name}, "${word}": the wash and the two edges are the cone's without the word, and the crescent is gone`, () => {
        for (const t of [0, 0.3, 0.77, 1]) {
          expect(washOf(row(b, t, word))).toEqual(washOf(row(b, t, undefined)));
          const plain = laid(row(b, t, undefined));
          const beam = laid(row(b, t, word));
          const stripe = own(row(b, t, word), row(b, t, undefined)).map(key);
          const crescent = own(row(b, t, undefined), row(b, t, word)).map(key);
          expect(crescent.length).toBeGreaterThan(0);
          expect(beam.map(key).filter((k) => !stripe.includes(k))).toEqual(plain.map(key).filter((k) => !crescent.includes(k)));
        }
      });
      it(`${name}, "${word}": nothing of it lies outside the two edge lines`, () => {
        const c = cardOf(b);
        for (let k = 0; k <= 40; k++) {
          for (const p of own(row(b, k / 40, word), row(b, k / 40, undefined))) for (const q of corners(p)) expect(outside(c, q.x, q.y)).toBeLessThan(under);
        }
      });
    }
  }
});

describe("a swept cone's beam: its strike (only the beam hurts)", () => {
  for (const [name, b] of Object.entries(BEAMS)) {
    for (const [word, turn] of WAYS) {
      const live = (line: number | undefined, more: Record<string, unknown> = {}): WorldItem => row(b, 1, word, { form: 'live', part: line === undefined ? { wide: b.wide } : { wide: b.wide, angle: line }, ...more });
      it(`${name}, "${word}": the core at its whole strength once on the beam alone, at every tick of a strike of 45`, () => {
        for (let k = 0; k < 45; k++) {
          const line = lineAt(b, turn, k / 44);
          const core = laid(live(line)).filter(isCore);
          expect(core).toHaveLength(1);
          const [p] = core as [Part];
          const want = boxAt(b, line);
          expect(p.shape).toBe('box');
          expect(p.alpha).toBeCloseTo(n.coreStrength, 9);
          expect(Math.abs(near(p.rot - line))).toBeLessThan(EPS);
          expect(p.x).toBeCloseTo(want.x, 6);
          expect(p.y).toBeCloseTo(want.y, 6);
          expect(p.sx).toBeCloseTo(want.sx, 6);
          expect(p.sy).toBeCloseTo(want.sy, 6);
        }
      });
      it(`${name}, "${word}": the whole fan's wash and rim stand as the swept cone's strike wears them: no crescent and no line of the tell`, () => {
        // The strike of the thin edge on the same fan (sweep.test.ts holds its rim to be the strike's without
        // the word, the crescent gone): the whole fan crossed.
        const c = cardOf(b);
        const thin = row(b, 1, SWEEP.word, { form: 'live', part: { angle: c.dir, arc: c.half } });
        const plain = row(b, 1, undefined, { form: 'live' });
        expect(own(plain, thin).length).toBeGreaterThan(0);
        for (const s of [0, 0.4, 1]) {
          const it0 = live(lineAt(b, turn, s));
          expect(washOf(it0)).toEqual(washOf(plain));
          expect(laid(it0).filter((p) => !isCore(p)).map(key)).toEqual(laid(thin).filter((p) => !isCore(p)).map(key));
        }
      });
      it(`${name}, "${word}": a strike with no middle line handed, or one outside the fan, is laid as the strike without the word`, () => {
        const plain = laid(row(b, 1, undefined, { form: 'live' })).map(key);
        expect(laid(live(undefined)).map(key)).toEqual(plain);
        expect(laid(live(b.dir + b.half + 0.2)).map(key)).toEqual(plain);
        expect(laid(live(Number.NaN)).map(key)).toEqual(plain);
      });
    }
  }
});

describe("a swept cone's beam: Reduce Motion, and what is no such cone", () => {
  it("with the bit the stripe stands at the last of the data's steps the tell has reached", () => {
    for (const b of Object.values(BEAMS)) {
      for (const [word] of WAYS) {
        for (let k = 0; k <= 30; k++) {
          const t = k / 30;
          // The stripe alone: what the cone without the word does not lay (its rim's straight lines are boxes too).
          const still = own(row(b, chevronStep(t), word), row(b, chevronStep(t), undefined)).map(key);
          const stepped = own(row(b, t, word, { flags: REDUCE_MOTION_BIT }), row(b, t, undefined, { flags: REDUCE_MOTION_BIT })).map(key);
          expect(still).toHaveLength(2);
          expect(stepped).toEqual(still);
        }
      }
    }
  });
  it('no breadth handed, a breadth that is none, or a beam the fan cannot hold: as without the word', () => {
    for (const b of Object.values(BEAMS)) {
      for (const [word] of WAYS) {
        for (const t of [0, 0.5, 1]) {
          const plain = laid(row(b, t, undefined)).map(key);
          for (const part of [undefined, {}, { wide: 0 }, { wide: -1 }, { wide: Number.NaN }, { wide: Infinity }, { wide: 'broad' }, { wide: 2 * (b.reach + backOf(b)) }]) {
            expect(laid(row(b, t, word, { part })).map(key)).toEqual(plain);
          }
        }
      }
    }
  });
  it('a cone with a hole, a cone of a half turn or wider, a round mark and a lane are laid as without the word', () => {
    const b = BEAMS['f1']!;
    const c = cardOf(b);
    const pairs: Partial<WorldItem>[] = [
      { look: 'sector.Heavy', x: c.x, y: c.y, size: c.r, size2: 1.2, angle: c.dir, arc: c.half },
      { look: 'sector.Heavy', x: c.x, y: c.y, size: c.r, size2: 0, angle: c.dir, arc: Math.PI / 2 },
      { look: 'sector.Heavy', x: c.x, y: c.y, size: c.r, size2: 0, angle: c.dir, arc: 100 * DEG },
      { look: 'circle.Heavy', x: c.x, y: c.y, size: 1.4 },
      { look: 'capsule.Heavy', x: c.x, y: c.y, x2: c.x + 3, y2: c.y + 1, size: 0.4 },
    ];
    for (const more of pairs) {
      for (const form of ['tell', 'live']) {
        for (const [word] of WAYS) {
          const plain = laid(item('hazard', { form, t: form === 'live' ? 1 : 0.5, ...more } as Partial<WorldItem>)).map(key);
          const said = laid(item('hazard', { form, t: form === 'live' ? 1 : 0.5, ...more, mark: word, part: { wide: b.wide, angle: c.dir } } as unknown as Partial<WorldItem>)).map(key);
          expect(said).toEqual(plain);
        }
      }
    }
  });
  it('the plain word of the sweep on the same fan is the thin edge with its fill, as before: the beam is asked by its own word alone', () => {
    const b = BEAMS['f1']!;
    const thin = laid(row(b, 0.5, undefined, { mark: SWEEP.word, part: { wide: b.wide } }));
    expect(thin.filter(isCore).length).toBeGreaterThan(0);
    expect(thin.filter((p) => isPale(p) && p.shape === 'box' && Math.abs(p.sy - b.wide) < EPS)).toHaveLength(0);
  });
  it('it never throws, whatever the numbers', () => {
    const b = BEAMS['f1']!;
    for (const bad of [Number.NaN, Infinity, -Infinity, -1, 0]) {
      for (const form of ['tell', 'live']) {
        for (const [word] of WAYS) {
          expect(() => laid(row(b, bad, word, { form }))).not.toThrow();
          // (A reach without end is not asked here: the cone WITHOUT the word lays parts without end on it,
          // found by this test's first run and said in the report; it is no part of the beam.)
          if (Number.isFinite(bad)) expect(() => laid(row(b, 0.5, word, { form, size: bad }))).not.toThrow();
          expect(() => laid(row(b, 0.5, word, { form, arc: bad }))).not.toThrow();
          expect(() => laid(row(b, 0.5, word, { form, angle: bad }))).not.toThrow();
          expect(() => laid(row(b, 0.5, word, { form, part: { wide: bad, angle: bad } }))).not.toThrow();
          expect(() => laid(row(b, 0.5, word, { form, part: null }))).not.toThrow();
        }
      }
    }
  });
});
