// The crest of an Obsidian Scarab-Guard's Sand Ridge is raised WHOLE, and says what it is and when it rose
// (game-plan/ENEMIES-elites.md l.243, l.254; ENEMIES-behaviours.md l.562: "0.70 s neutral broken tan bracket
// bounds a 1.50 L ridge"; l.563: "S1 packs into a continuous low crest").
//
// WHY THIS FILE (the lead's row of Dec 5, 2026, 8:13 PM MT: "the ridge of the Obsidian Scarab-Guards (land 4)
// is a barrier: a test in your folder that fails if it can be raised with a side of zero or under 1/1024
// length (the scenes loop under a barrier was cured tonight for such slivers, 834eeabf; whether any rule
// raises one is UNKNOWN)"). READ in the hand (src/sim/enemies/elites/play.ts, seedRidge and packRidges): the
// footprint is made of the card's own length and depth alone, about a middle; nothing clips it (a site that
// is not whole on open floor is not seeded at all, l.562), `packRidges` asks the field for that same shape
// and the field copies the shape it is asked for (src/sim/field/barriers.ts, raiseBarrier). So no rule of
// the hand raises a sliver, and this file HOLDS it: it was not red before it was written (its control is the
// scratch change named in work/reports/elites_builder.md). What is held is the stronger thing, with no
// number typed: on every bearing each side of the crest is the card's own, so none is under the card's
// depth, which is over zero. The scene's own name for a sliver (MARK_SLIVER_L of src/scenes/level/
// mark-under.ts, 834eeabf) is not on main and is no rule's number: it is not read here.
//
// AND THE WORD AND THE TICK (the lead's yes of Dec 5, 2026, 3:43 PM MT: "the test that holds Barrier.what
// ridge and from on the real field is written red first as a child AFTER this round lands"; contract T49,
// src/sim/contract/types.ts Barrier.what, Barrier.from): the barrier the field's own raise makes of the hand's
// ask reads `what` 'ridge' and `from` the tick it was raised, which is the mark's `liveAt`.
//
// The field here is the field's own raise and lower (src/sim/field/barriers.ts) under a bed of the hand; no
// ride of the real loop. No number of the game is typed: each is the card's own, read by its key.
import { describe, expect, it } from 'vitest';
import type { Barrier, BarrierAsk, Ctx, Hazard, State } from '../../../../src/sim/contract/index';
import { eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { barriersStep, lowerBarrier, raiseBarrier } from '../../../../src/sim/field/barriers';
import { half, loopBound, makeEliteBed, NEVER, polar, start } from './bed';
import type { EliteBed } from './bed';

/** The clock's limit of each test (beds, not the real loop). No rule reads it. */
const LIMIT_MS = 60_000;

const ELITE = 'Obsidian Scarab-Guard';
const CARDS = ['Obsidian Lance-Charge, Obsidian Scarab-Guard', 'Horn-Toss Fissure, Obsidian Scarab-Guard'] as const;
/** A full turn in degrees, and the bearings it is cut into: counts of the test, not of the game. */
const TURN = 360;
const BEARINGS = 16;
const QUARTER = TURN / 4;

const marksOf = (bed: EliteBed): Hazard[] => bed.state.hazards.filter((h) => h.own['elite'] === true && h.own['form'] === 'ridge');
const crestsOf = (bed: EliteBed): Barrier[] => (bed.state.field.barriers ?? []).filter((b) => b.owner === 'enemies');

type Field = { raise?: unknown; lower?: unknown };

/** What one cast showed: every ask of a barrier the hand made, the crest as the field made it, and the ticks. */
interface Raised { asks: BarrierAsk[]; crest: Barrier | null; at: number; mark: Hazard | null; bed: EliteBed }

/**
 * The card played once with the rider on the bearing `deg` from the body, on the field's own barriers. He
 * rides off the line once the card is locked, far to the side of where the ridge will lie. The fixture's
 * modules are shared by every bed of the file, so what is set on the field is put back.
 */
function raised(heading: string, deg: number): Raised {
  const n = (key: string): number => eliteNumber(heading, key);
  const bed = makeEliteBed(ELITE);
  const spot = polar(half(n('rangeFrom_L') + n('range_L')), deg);
  bed.rider(spot.x, spot.y);
  const out: Raised = { asks: [], crest: null, at: -1, mark: null, bed };
  const field = bed.ctx.modules.field as Field;
  const was: Field = { raise: field.raise, lower: field.lower };
  field.raise = (state: State, ctx: Ctx, ask: BarrierAsk): number => {
    out.asks.push({ ...ask, shape: { ...ask.shape } });
    return raiseBarrier(state, ctx, ask);
  };
  field.lower = (_s: unknown, _c: unknown, id: number): boolean => lowerBarrier(bed.state, id);
  try {
    start(bed, heading);
    const off = polar(n('reach_L') + n('reach_L') + n('reach_L'), deg - QUARTER);
    bed.rider(off.x, off.y);
    bed.bag().cds = bed.bag().cds.map(() => NEVER);
    const turn = loopBound(bed, 'the crest raised, or the card and its ridge over');
    while (out.crest === null && (bed.bag().card >= 0 || marksOf(bed).some((h) => h.phase !== 'spent'))) {
      turn();
      bed.step();
      out.mark ??= marksOf(bed)[0] ?? null;
      const crest = crestsOf(bed)[0];
      if (crest) {
        out.crest = { ...crest, shape: { ...crest.shape } };
        out.at = bed.state.clock.tick;
      }
      barriersStep(bed.state, bed.ctx);
    }
  } finally {
    for (const key of ['raise', 'lower'] as const) {
      if (was[key]) Object.assign(field, { [key]: was[key] });
      else delete field[key];
    }
  }
  return out;
}

for (const heading of CARDS) {
  const name = heading.slice(0, heading.indexOf(','));
  const n = (key: string): number => eliteNumber(heading, key);

  describe(`${name}: the crest of the elite's Sand Ridge is the card's whole ridge, a ridge by its word, raised on its mark's tick`, () => {
    it('the card names a ridge with a length and a depth over zero, no shorter than it is deep', () => {
      expect(n('ridgeDeep_L')).toBeGreaterThan(0);
      expect(n('ridgeLong_L')).toBeGreaterThanOrEqual(n('ridgeDeep_L'));
    }, LIMIT_MS);

    it.each(Array.from({ length: BEARINGS }, (_v, i) => (TURN / BEARINGS) * i))('the rider on the bearing %s: one crest, as long and as deep as the card says, no side of it under the card\'s depth', (deg) => {
      const out = raised(heading, deg);
      expect(out.asks.length, 'one ask of the field').toBe(1);
      expect(out.crest, 'the crest stands').not.toBeNull();
      const crest = out.crest!;
      // The field made the barrier of the very shape it was asked for.
      expect(crest.shape).toEqual(out.asks[0]!.shape);
      if (crest.shape.kind !== 'capsule') throw new Error('a ridge is a capsule');
      const spine = Math.hypot(crest.shape.hx, crest.shape.hy);
      // Its two sides as it lies: along its spine with its round ends, and across.
      const long = (spine + crest.shape.r) + (spine + crest.shape.r);
      const deep = crest.shape.r + crest.shape.r;
      expect(deep).toBe(n('ridgeDeep_L'));
      expect(long).toBeCloseTo(n('ridgeLong_L'));
      // And the box about it on the ground, whatever the bearing: neither side is under the card's depth.
      const w = (Math.abs(crest.shape.hx) + crest.shape.r) + (Math.abs(crest.shape.hx) + crest.shape.r);
      const h = (Math.abs(crest.shape.hy) + crest.shape.r) + (Math.abs(crest.shape.hy) + crest.shape.r);
      for (const side of [long, deep, w, h]) {
        expect(Number.isFinite(side)).toBe(true);
        expect(side).toBeGreaterThanOrEqual(n('ridgeDeep_L'));
      }
    }, LIMIT_MS);

    it.each(Array.from({ length: BEARINGS }, (_v, i) => (TURN / BEARINGS) * i))('the rider on the bearing %s: the barrier reads what \'ridge\' and from the tick it was raised, its mark\'s liveAt', (deg) => {
      const out = raised(heading, deg);
      expect(out.crest, 'the crest stands').not.toBeNull();
      expect(out.mark, 'its mark was seen').not.toBeNull();
      expect(out.crest!.what).toBe('ridge');
      expect(out.crest!.from).toBe(out.at);
      expect(out.at).toBe(out.mark!.liveAt);
      expect(out.crest!.until).toBe(out.mark!.endAt);
      expect(out.crest!.ownerId).toBe(out.bed.e.id);
    }, LIMIT_MS);
  });
}
