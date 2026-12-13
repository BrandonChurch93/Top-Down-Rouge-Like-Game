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
// THE FAN AND THE BEAM AS THE RULES LAY THEM (the THIRD reading, Dec 6, 2026: the lead's order of 11:59 AM MT
// and the contract builder's mails of 11:58 AM and 12:03 PM MT; src/sim/boss/lords/sovereign.ts on
// agent/lords-f1-beam, borealSweep, READ): the item's fan is the plan's own cone from the point the beam
// starts at; the beam turns about that POINT, a capsule whose middle line runs from half its breadth to the
// radius less half its breadth along its line, from one side of the fan to the other, the sides included.
// Half of it hurts outside the cone at each side: the mark's wash and edges are the PRINT's, the cone
// widened by half the breadth a side and round about its point (sweep-beam-print.test.ts holds where they
// lie). Before this reading the fan was the wider cone "drawn from a point behind the foot" and the beam
// turned about a foot up its middle: this file asked that until MARKS 66.
//
// THE LAW ASKED (src/world/marks/numbers.ts, SWEEP.asBeam; sweep.ts; paint.ts):
//   A cone with no hole whose item carries the word of the sweep with the word of the beam, and beside it
//   the beam's breadth in L (`part.wide`), lays in its TELL, in the crescent's place:
//   - ONE stripe and nothing else: `Bright interior motion` at full strength, laid once, in the shape the
//     rules' beam hurts in (src/sim/boss/lords/geometry.ts, lane, READ: "the capsule's round ends lie inside
//     the stated length"; GAME-PLAN-settings.md l.154, the Bolt's track: "two ends are round, a half circle
//     of the track's width, and the surround follows round them"): as broad as the beam, from the foot the
//     beam turns about to the beam's length, round at both ends; under it the dark surround, that shape
//     grown by the front's surround;
//   - at the tell's first frame its MIDDLE line lies on the card's entering side, at its end on the card's
//     far side; between them it turns about the fan's point at a steady pace: with the state's growing
//     angle for the plain word, against it for the word `against`;
//   - NO fill behind it: no part of the core's colour at any share of the tell;
//   - the wash and the two edges of the print, the same at every share but for the wash's strength;
//     nothing outside the two edge lines;
//   - with the row's bit of Reduce Motion, what it lays without the bit at the last of the data's three
//     steps the tell has reached.
//   In its STRIKE, with the beam's middle line handed beside the breadth (`part.angle`), the print's wash
//   and rim stand as at the tell's end (no crescent, no stripe), and the core at its whole strength lies
//   ONCE on the beam alone: only the beam hurts.
//   Where no breadth is handed, where the fan can hold no such beam, on a cone with a hole and on every
//   other mark: as without the word. It never throws.
//
// THE SECOND RED (Dec 6, 2026; the stamp is in the report): the first asked a stripe with square ends; the
// rules' beam is a capsule, so the stripe and the strike's core are asked round ended, red again first.
//
// Written BEFORE the painter (red first). The items carry the word and the breadth by hand: no builder
// writes them. No picture is read. The cones' places and sizes are the test's own (F1's angle, reach and
// breadth as the card says them, l.387 and l.389) and reach no picture of the game.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { TAU, atan2 } from '../../../src/core/math';
import { REDUCE_MOTION_BIT, SWEEP, chevronStep, paintNumbers } from '../../../src/world/marks/numbers';
import { hazard, widths } from '../../../src/world/marks/paint';
import { count, item, recorder, type Part } from './raster';
import { outsidePrint } from './beam-print';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The test's own: the length of a point in L, how near two numbers are one. */
const POINT_L = 1 / 96;
const EPS = 1e-6;
const DEG = Math.PI / 180;

/** A beam's fan: its point, which the beam turns about; its middle; its half angle; its radius, the beam's length; the beam's breadth. */
interface Beam { fx: number; fy: number; dir: number; half: number; reach: number; wide: number }
const BEAMS: Record<string, Beam> = {
  // F1 Boreal Sweep (l.387: "80-degree Cone to 6.5 L"; l.389: "A 0.75 L wide fixed-length beam").
  f1: { fx: 0.6, fy: -1.1, dir: 0.5, half: 40 * DEG, reach: 6.5, wide: 0.75 },
  // A short broad one, up the screen.
  short: { fx: -2.4, fy: 3.3, dir: -Math.PI / 2 - 0.2, half: 25 * DEG, reach: 2.2, wide: 0.5 },
};
/** The item's fan: the plan's cone from the point the beam turns about. */
const cardOf = (b: Beam) => ({ kind: 'wedge' as const, x: b.fx, y: b.fy, r: b.reach, hole: 0, dir: b.dir, half: b.half });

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
/**
 * What stands still through a beam's tell, the wash apart: the print's two edges, in the order laid. (The
 * print is not the cone's without the word, so the stripe is no more "what the plain cone does not lay".)
 */
function stillOf(b: Beam, word: string): string[] {
  const late = new Set(laid(row(b, 0.9, word)).map(key));
  return laid(row(b, 0.1, word)).map(key).filter((k) => late.has(k));
}
/** What an item of a beam lays beside the print's two edges, the wash apart: its stripe in the tell; its core and its own line in the strike. */
function beside(it: WorldItem, b: Beam, word: string): Part[] {
  const still = new Set(stillOf(b, word));
  return laid(it).filter((p) => !still.has(key(p)));
}

const n = paintNumbers();
const w = widths(n, POINT_L, true);
const isPale = (p: Part): boolean => p.colour === n.palette.bright && Math.abs(p.alpha - 1) < EPS;
const isCore = (p: Part): boolean => p.colour === n.palette.core;
/**
 * The share of its strength a beam's tell lays its stripe and the stripe's surround at IN THE GAME (the
 * lead's ruling of Dec 6, 2026, 2:14 PM MT: "SOFTER, 0.3: YES ... BUILD IT as the look of the game for the
 * tell of every beam (no word of a builder needed)"; numbers.ts, SWEEP.stripeInGame names the look and
 * SWEEP.stripeOf its share). NaN where the painter does not say it yet.
 */
const TELL_STRIPE: number = ((s) => (s.stripeOf && s.stripeInGame !== undefined ? s.stripeOf[s.stripeInGame] : undefined) ?? Number.NaN)(SWEEP as unknown as { stripeOf?: Record<string, number>; stripeInGame?: string });
/** The tell's stripe and its surround: at the game's share of their strength. */
const isStripe = (p: Part): boolean => p.colour === n.palette.bright && Math.abs(p.alpha - TELL_STRIPE) < EPS;
const isSurround = (p: Part): boolean => p.colour === n.edge && Math.abs(p.alpha - TELL_STRIPE) < EPS;

/** The beam's middle line at a share of its sweep. */
const lineAt = (b: Beam, turn: 1 | -1, p: number): number => b.dir - turn * b.half + turn * 2 * b.half * p;
/** The test's own: how near a line of the paint a place is not asked (L). */
const AWAY = 0.004;
/**
 * Places about a beam at a middle line, each with how far it lies from the beam's own middle stretch (the
 * capsule the rules' beam is: from half its breadth up the line from the foot to half its breadth short of
 * its length): a grid in the beam's own frame, a little past it every way.
 */
function* about(b: Beam, line: number): Generator<{ x: number; y: number; d: number }> {
  const r = b.wide / 2;
  const ux = Math.cos(line);
  const uy = Math.sin(line);
  const nA = 47;
  const nB = 19;
  for (let i = 0; i <= nA; i++) {
    const a = -0.3 + ((b.reach + 0.6) * i) / nA;
    for (let j = 0; j <= nB; j++) {
      const c = -(r + 0.3) + ((2 * r + 0.6) * j) / nB;
      const along = Math.min(b.reach - r, Math.max(r, a));
      yield { x: b.fx + ux * a - uy * c, y: b.fy + uy * a + ux * c, d: Math.hypot(a - along, c) };
    }
  }
}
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
      it(`${name}, "${word}": one stripe in the shape of the rules' beam, round at both ends, bright at the game's share of its strength (numbers.ts, SWEEP.stripeInGame) and laid once, over its dark surround at that share, turning about the foot at a steady pace`, () => {
        const c = cardOf(b);
        const r = b.wide / 2;
        for (let k = 0; k <= 10; k++) {
          const t = k / 10;
          const parts = beside(row(b, t, word), b, word);
          const pale = parts.filter(isStripe);
          const dark = parts.filter(isSurround);
          expect(pale.length).toBeGreaterThan(0);
          expect(dark.length).toBeGreaterThan(0);
          expect(pale.length + dark.length).toBe(parts.length);
          // The surround is laid before the stripe.
          const all = laid(row(b, t, word)).map(key);
          expect(Math.max(...dark.map((p) => all.indexOf(key(p))))).toBeLessThan(Math.min(...pale.map((p) => all.indexOf(key(p)))));
          for (const q of about(b, lineAt(b, turn, t))) {
            if (Math.abs(q.d - r) > AWAY) expect(count(pale, q.x, q.y), `t ${t}, the stripe at ${q.x.toFixed(3)}, ${q.y.toFixed(3)}`).toBe(q.d < r ? 1 : 0);
            if (Math.abs(q.d - r - w.surround) > AWAY) expect(count(dark, q.x, q.y) > 0, `t ${t}, the surround at ${q.x.toFixed(3)}, ${q.y.toFixed(3)}`).toBe(q.d < r + w.surround);
            // Nothing of it outside the two edge lines.
            if (q.d < r + w.surround - AWAY) expect(outsidePrint(c, b.wide, q.x, q.y)).toBeLessThan(under);
          }
        }
      });
      it(`${name}, "${word}": at the first frame its middle line lies on the card's entering side, at the end on the card's far side, half its breadth outside the plan's cone`, () => {
        const c = cardOf(b);
        for (const [t, side] of [[0, -turn], [1, turn]] as [number, number][]) {
          const pale = beside(row(b, t, word), b, word).filter(isStripe);
          // A place at the middle of the card's straight side, and across it: `off` out of the fan.
          const line = c.dir + side * c.half;
          const at = (off: number): [number, number] => [c.x + (Math.cos(line) * c.r) / 2 + Math.cos(line + (side * Math.PI) / 2) * off, c.y + (Math.sin(line) * c.r) / 2 + Math.sin(line + (side * Math.PI) / 2) * off];
          expect(count(pale, ...at(b.wide / 2 + AWAY))).toBe(0);
          expect(count(pale, ...at(b.wide / 2 - AWAY))).toBe(1);
          expect(count(pale, ...at(-b.wide / 2 + AWAY))).toBe(1);
          expect(count(pale, ...at(-b.wide / 2 - AWAY))).toBe(0);
        }
      });
      it(`${name}, "${word}": NO fill behind it: no part of the core's colour at any tick of a tell of 87`, () => {
        for (let k = 0; k <= 87; k++) expect(laid(row(b, k / 87, word)).filter(isCore)).toHaveLength(0);
      });
      it(`${name}, "${word}": the two edges are the print's, the same at every share, laid after the stripe, and the crescent is gone`, () => {
        const still = stillOf(b, word);
        expect(still.length).toBeGreaterThan(0);
        // The cone without the word wears a crescent that moves: a part of it at one share is none at another.
        expect(own(row(b, 0.3, undefined), row(b, 0.77, undefined)).length).toBeGreaterThan(0);
        for (const t of [0, 0.3, 0.77, 1]) {
          const beam = laid(row(b, t, word)).map(key);
          const stripe = beside(row(b, t, word), b, word).map(key);
          // What is laid is the stripe and then the two edges, and nothing else: no crescent.
          expect(beam).toEqual([...stripe, ...still]);
          expect(washOf(row(b, t, word)).length).toBeGreaterThan(0);
        }
      });
    }
  }
});

describe("a swept cone's beam: its strike (only the beam hurts)", () => {
  for (const [name, b] of Object.entries(BEAMS)) {
    for (const [word, turn] of WAYS) {
      const live = (line: number | undefined, more: Record<string, unknown> = {}): WorldItem => row(b, 1, word, { form: 'live', part: line === undefined ? { wide: b.wide } : { wide: b.wide, angle: line }, ...more });
      it(`${name}, "${word}": the core at its whole strength once on the beam alone, in the shape of the rules' beam, at ticks of a strike of 45`, () => {
        const r = b.wide / 2;
        for (let k = 0; k < 45; k += 4) {
          const line = lineAt(b, turn, k / 44);
          const core = laid(live(line)).filter(isCore);
          expect(core.length).toBeGreaterThan(0);
          for (const p of core) expect(p.alpha).toBeCloseTo(n.coreStrength, 9);
          for (const q of about(b, line)) if (Math.abs(q.d - r) > AWAY) expect(count(core, q.x, q.y), `tick ${k}, at ${q.x.toFixed(3)}, ${q.y.toFixed(3)}`).toBe(q.d < r ? 1 : 0);
        }
      });
      it(`${name}, "${word}": the print's wash and its two edges stand as at the tell's end: no crescent and no stripe of the tell`, () => {
        const still = stillOf(b, word);
        const end = row(b, 1, word);
        const stripe = new Set(beside(end, b, word).map(key));
        expect(stripe.size).toBeGreaterThan(0);
        for (const s of [0, 0.4, 1]) {
          const it0 = live(lineAt(b, turn, s));
          expect(washOf(it0)).toEqual(washOf(end));
          const all = laid(it0);
          // the two edges, whole and in their order, after the beam's own parts (the clauses above and below)
          expect(all.map(key).filter((k) => still.includes(k))).toEqual(still);
          const mine = beside(it0, b, word);
          expect(all.map(key)).toEqual([...mine.map(key), ...still]);
          // no part of the tell's stripe, and none that is not the core or the beam's own pale line
          for (const p of mine) {
            expect(isCore(p) || isPale(p), key(p)).toBe(true);
            if (s !== 1) expect(stripe.has(key(p)), key(p)).toBe(false);
          }
        }
      });
      // THE BOUND (the lead's ruling of Dec 6, 2026, 10:16 AM MT: "THE PART THAT HURTS NOW is the strongest
      // thing in the mark ... in the strike the live part wears the live look a lane has when it strikes (its
      // fill and its pale line)"). A live lane's pale line lies inward along its painted outline
      // (paint.ts, paintDanger); the beam's lies inward from the beam's own outline, the shape the rules'
      // beam hurts in (GAME-PLAN-settings.md l.146, "Do not widen the hitbox").
      it(`${name}, "${word}": the live beam wears a live lane's pale line: the rim's pale breadth inward from the beam's own outline, at full strength, over the core, and nothing else of its own`, () => {
        const r = b.wide / 2;
        for (let k = 0; k < 45; k += 11) {
          const line = lineAt(b, turn, k / 44);
          const all = laid(live(line));
          const mine = beside(live(line), b, word).filter((p) => !isCore(p));
          expect(mine.length, `tick ${k}: the beam's own line`).toBeGreaterThan(0);
          for (const p of mine) expect(isPale(p), `tick ${k}: ${key(p)}`).toBe(true);
          // over the core
          const names = new Set(mine.map(key));
          expect(all.findIndex((p) => names.has(key(p))), `tick ${k}`).toBeGreaterThan(all.map(isCore).lastIndexOf(true));
          const asked = (d: number): boolean => d < r && d > r - w.pale;
          const clear = (d: number): boolean => Math.abs(d - r) > AWAY / 4 && Math.abs(d - (r - w.pale)) > AWAY / 4;
          for (const q of about(b, line)) if (clear(q.d)) expect(count(mine, q.x, q.y) > 0, `tick ${k}, at ${q.x.toFixed(3)}, ${q.y.toFixed(3)}`).toBe(asked(q.d));
          // across the beam's middle, finely, and along its middle line past each round end
          let on = 0;
          const ux = Math.cos(line);
          const uy = Math.sin(line);
          for (let j = 0; j <= 400; j++) {
            const off = -(r + 0.05) + ((2 * r + 0.1) * j) / 400;
            const d = Math.abs(off);
            if (!clear(d)) continue;
            const is = count(mine, b.fx + ux * (b.reach / 2) - uy * off, b.fy + uy * (b.reach / 2) + ux * off) > 0;
            expect(is, `tick ${k}, ${off.toFixed(4)} across`).toBe(asked(d));
            if (is) on++;
            // past each round end's middle, on the middle line (the half of the walk that lies outward)
            if (off >= 0) for (const a of [r - off, b.reach - r + off]) expect(count(mine, b.fx + ux * a, b.fy + uy * a) > 0, `tick ${k}, ${a.toFixed(4)} along`).toBe(asked(d));
          }
          expect(on, `tick ${k}: places on the line`).toBeGreaterThan(0);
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
  // Rows O2686, O2699 (the sweep of sweep.ts, the beam's six: the copies n 839 to 846 of l.485 stood): the
  // beam's middle line is read round the circle. A CALLER: the scene hands the live line as the atan2 of the
  // capsule's two ends (src/scenes/level/model.ts, frontPart), a number from -PI to PI, while the fan's own
  // angle is its maker's sum (src/sim/boss/lords/sovereign.ts, borealSweep: the locked aim and half of what
  // the two sides differ), so a fan that faces the half turn has ticks whose line stands a whole turn off
  // its angle. A WRITTEN LINE: "the angles read round the circle" (src/sim/contract/marks.ts, pastSide);
  // the turns of -2 and 2 stand by that line alone, no caller hands them.
  it('a strike whose middle line is handed whole turns round from the fan is laid as the same strike', () => {
    const west: Beam = { ...BEAMS['f1']!, dir: Math.PI - 0.3 };
    for (const [word, turn] of WAYS) {
      const live = (line: number): string[] => laid(row(west, 1, word, { form: 'live', part: { wide: west.wide, angle: line } })).map(key);
      for (const s of [1, 0.75, 0.5, 0.25, 0]) {
        const line = lineAt(west, turn, s);
        // As the scene hands it: the way from the fan's point to the line's far end.
        const scene = atan2(Math.sin(line) * west.reach, Math.cos(line) * west.reach);
        const same = live(line);
        for (const [how, handed] of [['as the scene hands it', scene], ['-2 turns', line - 2 * TAU], ['-1 turn', line - TAU], ['1 turn', line + TAU], ['2 turns', line + 2 * TAU]] as const) {
          expect(live(handed), `"${word}", share ${s}, ${how}`).toEqual(same);
        }
      }
    }
  });
});

describe("a swept cone's beam: Reduce Motion, and what is no such cone", () => {
  it("with the bit the stripe stands at the last of the data's steps the tell has reached", () => {
    for (const b of Object.values(BEAMS)) {
      for (const [word] of WAYS) {
        for (let k = 0; k <= 30; k++) {
          const t = k / 30;
          // The stripe alone: what is laid beside the print's two edges.
          const still = beside(row(b, chevronStep(t), word), b, word).map(key);
          const stepped = beside(row(b, t, word, { flags: REDUCE_MOTION_BIT }), b, word).map(key);
          expect(still.length).toBeGreaterThan(0);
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
          for (const part of [undefined, {}, { wide: 0 }, { wide: -1 }, { wide: Number.NaN }, { wide: Infinity }, { wide: 'broad' }, { wide: 2 * b.reach }]) {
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
