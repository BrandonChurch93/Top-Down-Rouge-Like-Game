// A MEASURE, PRINTED AND HELD BY NO BAR (row O1904 of work/OWED.md; the lead's yes of Dec 7, 2026, 10:43 AM
// MT: "A MEASURE AND NO CODE ...: on real crowds, how far the Quivers next ball lands from the ball before it
// against the balls radius, printed with no bar in tests/sim/weapons; no hash and no stored ride moves. I
// rule on BALANCE-weapons.md l.346 after your figures"; the weapons builder's yes of 10:45 AM MT).
//
// THE RULE MEASURED (game-plan/BALANCE-weapons.md l.346, `w_fireball_quiver_rule`): "before evolving, each
// Quiver extra throws one more ball at the next densest spot at `quiver_extra_hit_share`". AS BUILT
// (src/sim/weapons/fireball.ts, `tick`; frame.ts, `densestSpot`): the next ball's search leaves out the very
// spots of the grid `aim_densest_grid_L` the balls before it took and no other, so on one crowd the next
// densest spot may be the spot beside the first. The data builder's finding (his mail of 11:23 PM MT, Dec 6):
// "the plan names no distance apart (the Mire's rule does)".
//
// THE CROWDS ARE REAL: a ride of the first level inside the real loop with every real module of the registry
// (as real_ride.ts), the Fireball owned from the start at its first rank and the Quiver carried at a rank, the
// bed's every-tick rider, the knight kept whole (real_ride.ts, WHOLE: the measure asks where the balls land
// and not the bed rider's life), to the first fight and one checkpoint's time into it.
//
// WHAT IS READ, on every cast the Fireball makes before it evolves: the spots of its balls in the order they
// were thrown (the slot's own `blasts`: the first at the whole hit, each extra at the Quiver's share), the
// ball's radius (the blast's own circle in state.shapes), the knight's place, and the foes a weapon may aim at
// as they stood when the weapons began to fire on that tick (frame.ts, `aimable`).
// PICK OF THE MEASURE (the search reads the foes in the middle of the weapons' step, after the slots before
// the Fireball's have struck; this test stands outside the step): the foes in a ball are counted on the list
// read BEFORE the step, by a foe's centre inside the ball's circle, a boss as one body. To undo: nothing of
// the game hangs on it; the counts of foes are the measure's alone, the distances are exact.
//
// WHAT IS HELD: the bed alone (the ride did not throw; the Fireball cast with an extra ball; the first ball of
// a cast is at the whole hit and every extra under it; a radius was read). Every figure is PRINTED.
// No number of the game is typed: every length is read from the data or from the state.
import { describe, expect, it, vi } from 'vitest';
import { hypot } from '../../../src/core/math';
import { settingNumber, settings } from '../../../src/data/index';
import { buildModules, createSim } from '../../../src/sim/index';
import type { Modules, State, Vec, WeaponsModule } from '../../../src/sim/index';
import { aimable } from '../../../src/sim/weapons/frame';
import type { Blast } from '../../../src/sim/weapons/fireball';
import { weapons } from '../../../src/sim/weapons/index';
import { BED_SEEDS, EveryTickRider, level, start } from '../integration/bed';
import { BED_VIEW } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37; none
// stands on vitest's own 5,000). A ride of the first level in the real loop. No number of the game.
const RIDE_MS = 600_000;
vi.setConfig({ testTimeout: RIDE_MS });

const ID = 'fireball';
const QUIVER = 'relic_quiver';
const S = settings as unknown as Record<string, { value: unknown } | undefined>;
/** The Quiver's ranks as the plan's row gives them: the first and the last are ridden. */
const QUIVER_RANKS = Object.keys(S[QUIVER]?.value as Record<string, number>);
const grid = settingNumber('aim_densest_grid_L');
const reach = settingNumber('aim_reach_densest_L');

/** One ball of a cast: its spot, and the ids of the foes whose centre its circle held before the weapons fired. */
interface Ball { x: number; y: number; share: number; holds: number[] }
/** One cast of the Fireball before it evolves. */
interface Cast { tick: number; radius: number; aimable: number; balls: Ball[]; at: Vec; foes: { id: number; x: number; y: number }[] }

interface Ridden { threw: string | null; endTick: number; route: string | null; fightAt: number; casts: Cast[]; evolvedCasts: number }

/** Ride the first level with the Fireball and the Quiver at `quiverRank` owned from the start; every cast is read. */
function ride(seed: number, quiverRank: number): Ridden {
  const out: Ridden = { threw: null, endTick: 0, route: null, fightAt: -1, casts: [], evolvedCasts: 0 };
  const seen = new Set<number>();
  const slotOf = (state: State) => state.build.weapons.find((w) => w.item === ID);
  const carrying: WeaponsModule = {
    ...weapons,
    init(state, ctx) {
      weapons.init(state, ctx);
      state.build.weapons.push({ item: ID, rank: 1, form: 'base', since: state.clock.tick, own: {} });
      state.build.relics.push({ item: QUIVER, rank: quiverRank, form: 'base', since: state.clock.tick, own: {} });
      weapons.rebuild(state, ctx);
    },
    fire(state, ctx) {
      state.rider.hp = state.rider.maxHp;
      const before = aimable(state).map((e) => ({ id: e.id, x: e.pos.x, y: e.pos.y }));
      weapons.fire(state, ctx);
      const slot = slotOf(state);
      const fresh = ((slot?.own['blasts'] ?? []) as unknown as Blast[]).filter((b) => !seen.has(b.n));
      if (fresh.length === 0) return;
      for (const b of fresh) seen.add(b.n);
      if (slot!.form !== 'base') {
        out.evolvedCasts += 1;
        return;
      }
      // The radius: the blast's own circle, as the weapon said it on this tick.
      const circle = state.shapes.find((s) => s.weapon === ID && s.shape.kind === 'circle' && s.shape.x === fresh[0]!.x && s.shape.y === fresh[0]!.y);
      const radius = circle !== undefined && circle.shape.kind === 'circle' ? circle.shape.r : 0;
      out.casts.push({
        tick: state.clock.tick, radius, aimable: before.length, at: { ...state.rider.pos }, foes: before,
        balls: fresh.map((b) => ({ x: b.x, y: b.y, share: b.share, holds: before.filter((e) => hypot(e.x - b.x, e.y - b.y) <= radius).map((e) => e.id) })),
      });
    },
  };
  const modules: Modules = { ...buildModules(), weapons: carrying };
  const sim = createSim({ ...start, fieldZoomStart: BED_VIEW }, seed, 'computer', modules);
  const rider = new EveryTickRider(seed);
  const state = sim.state;
  const into = sim.ctx.ticks(settingNumber('run_checkpoint_s'));
  // No ride is longer than the level's own length in steps, twice over (the hands hold the world still).
  const cap = sim.ctx.ticks(level.lengthS) + sim.ctx.ticks(level.lengthS);
  try {
    for (let steps = 0; steps < cap && state.run.end === null; steps++) {
      sim.step(rider.inputs(state));
      if (out.fightAt < 0 && state.boss?.stage === 'fight') out.fightAt = state.clock.tick;
      if (out.fightAt >= 0 && state.clock.tick >= out.fightAt + into) break;
    }
  } catch (error) {
    out.threw = (error as Error).stack ?? (error as Error).message;
  }
  out.endTick = state.clock.tick;
  out.route = state.run.end?.route ?? null;
  return out;
}

const sorted = (list: number[]): number[] => [...list].sort((a, b) => a - b);
/** The middle one of a sorted list (the upper of two middles). */
const middle = (list: number[]): number => sorted(list)[Math.floor(list.length / [list, list].length)] ?? NaN;
const mean = (list: number[]): number => (list.length === 0 ? NaN : list.reduce((a, b) => a + b, 0) / list.length);
const far = (a: Vec, b: Vec): number => hypot(a.x - b.x, a.y - b.y);
const PER_CENT = 100;
const share = (n: number, of: number): string => `${n} of ${of} (${of === 0 ? 'none' : `${((n / of) * PER_CENT).toFixed(1)}%`})`;

/** The figures of a list of casts, as lines. */
function figures(label: string, casts: Cast[]): string[] {
  const withExtra = casts.filter((c) => c.balls.length > 1);
  // Every extra ball: how far it lands from the ball before it and from the nearest of all the balls before
  // it, in L and in radii of the ball; the foes it holds, and those of them no ball before it holds.
  const extras = withExtra.flatMap((c) => c.balls.slice(1).map((b, i) => {
    const earlier = c.balls.slice(0, i + 1);
    const prev = earlier.at(-1)!;
    const nearest = Math.min(...earlier.map((e) => far(e, b)));
    const held = new Set(earlier.flatMap((e) => e.holds));
    return {
      prev: far(prev, b), nearest, r: c.radius, order: i + 1,
      beside: Math.round(Math.abs(b.x - prev.x) / grid) <= 1 && Math.round(Math.abs(b.y - prev.y) / grid) <= 1,
      holds: b.holds.length, fresh: b.holds.filter((id) => !held.has(id)).length, sameAsPrev: b.holds.filter((id) => prev.holds.includes(id)).length,
      // The foes left for it: those a ball thrown from the knight could hold (no further from him than the
      // search's reach and one radius) that no ball before it holds.
      left: c.foes.filter((e) => !held.has(e.id) && far(e, c.at) <= reach + c.radius).length,
    };
  }));
  const n = extras.length;
  const inRadii = extras.map((e) => e.prev / e.r);
  const nearRadii = extras.map((e) => e.nearest / e.r);
  const out = [
    `${label}: ${casts.length} casts before evolving, ${withExtra.length} with an extra ball, ${n} extra balls; the ball's radius ${[...new Set(casts.map((c) => c.radius))].join(', ')} L; the grid's step ${grid} L; foes a weapon may aim at on a cast: ${mean(casts.map((c) => c.aimable)).toFixed(1)} in the mean, ${Math.max(...casts.map((c) => c.aimable))} at most.`,
    `  FROM THE BALL BEFORE IT, in L: least ${Math.min(...extras.map((e) => e.prev))}, middle ${middle(extras.map((e) => e.prev))}, mean ${mean(extras.map((e) => e.prev)).toFixed(3)}, greatest ${Math.max(...extras.map((e) => e.prev)).toFixed(3)}; in radii of the ball: least ${Math.min(...inRadii).toFixed(3)}, middle ${middle(inRadii).toFixed(3)}, mean ${mean(inRadii).toFixed(3)}, greatest ${Math.max(...inRadii).toFixed(3)}.`,
    `  on a spot beside the ball before it (one step of the grid or none on each axis): ${share(extras.filter((e) => e.beside).length, n)}; its centre inside the ball before it (under one radius): ${share(extras.filter((e) => e.prev < e.r).length, n)}; the two circles overlap (one radius to under two): ${share(extras.filter((e) => e.prev >= e.r && e.prev < e.r + e.r).length, n)}; apart (two radii or more): ${share(extras.filter((e) => e.prev >= e.r + e.r).length, n)}.`,
    `  FROM THE NEAREST OF ALL THE BALLS BEFORE IT, in radii: least ${Math.min(...nearRadii).toFixed(3)}, middle ${middle(nearRadii).toFixed(3)}, mean ${mean(nearRadii).toFixed(3)}, greatest ${Math.max(...nearRadii).toFixed(3)}; under one radius ${share(extras.filter((e) => e.nearest < e.r).length, n)}; two radii or more ${share(extras.filter((e) => e.nearest >= e.r + e.r).length, n)}.`,
    `  THE FOES (bodies, counted before the weapons' step): the first ball holds ${mean(withExtra.map((c) => c.balls[0]!.holds.length)).toFixed(2)} in the mean; an extra ball holds ${mean(extras.map((e) => e.holds)).toFixed(2)}, of them ${mean(extras.map((e) => e.sameAsPrev)).toFixed(2)} the ball before it holds too and ${mean(extras.map((e) => e.fresh)).toFixed(2)} no ball before it holds; extra balls that hold NO foe but those a ball before it holds: ${share(extras.filter((e) => e.fresh === 0).length, n)}; extra balls that hold ONLY foes no ball before it holds: ${share(extras.filter((e) => e.holds > 0 && e.fresh === e.holds).length, n)}.`,
    `  THE FOES LEFT FOR IT (no further from the knight than aim_reach_densest_L ${reach} L and one radius, held by no ball before it): ${mean(extras.map((e) => e.left)).toFixed(2)} in the mean over every extra ball; over the ${extras.filter((e) => e.fresh === 0).length} extra balls that hold no foe but those a ball before it holds: ${mean(extras.filter((e) => e.fresh === 0).map((e) => e.left)).toFixed(2)} in the mean, at least one such foe on ${share(extras.filter((e) => e.fresh === 0 && e.left > 0).length, extras.filter((e) => e.fresh === 0).length)}.`,
  ];
  return out;
}

describe('the Fireball\'s Quiver ball on real crowds: how far it lands from the ball before it (a measure, printed)', () => {
  const ranks = [...new Set([QUIVER_RANKS[0]!, QUIVER_RANKS.at(-1)!])];
  const all: Cast[] = [];
  for (const label of ranks) {
    for (const seed of BED_SEEDS) {
      it(`the Quiver at ${label}, the first level, seed ${seed}: the ride is ridden, the Fireball casts with an extra ball, and the figures are printed`, () => {
        const rode = ride(seed, QUIVER_RANKS.indexOf(label) + 1);
        expect(rode.threw).toBeNull();
        const withExtra = rode.casts.filter((c) => c.balls.length > 1);
        expect(withExtra.length, 'casts with an extra ball').toBeGreaterThan(0);
        for (const c of rode.casts) {
          expect(c.radius, `the radius read at tick ${c.tick}`).toBeGreaterThan(0);
          expect(c.balls[0]!.share, `the first ball of the cast at tick ${c.tick}`).toBe(1);
          for (const b of c.balls.slice(1)) expect(b.share, `an extra ball of the cast at tick ${c.tick}`).toBeLessThan(1);
        }
        all.push(...rode.casts);
        // PRINTED, not held.
        console.log([
          `FIREBALL QUIVER, the Quiver at ${label}, seed ${seed}: rode to tick ${rode.endTick}${rode.route ? ` (${rode.route})` : ''}, the first fight at tick ${rode.fightAt}; casts after evolving, not read: ${rode.evolvedCasts}.`,
          ...figures('  this ride', rode.casts),
        ].join('\n'));
      });
    }
  }
  it('all the rides together: the figures are printed', () => {
    expect(all.length).toBeGreaterThan(0);
    console.log(figures('FIREBALL QUIVER, ALL THE RIDES', all).join('\n'));
  });
});
