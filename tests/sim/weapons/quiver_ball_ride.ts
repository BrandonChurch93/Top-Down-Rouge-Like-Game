// THE QUIVER'S EXTRA BALL OF A WEAPON THAT THROWS THE FIREBALL'S BALL, ON REAL CROWDS: the rides and what is read
// on them, shared by the Fireball (fireball_quiver_spots.test.ts, where the measure and its rulings are told)
// and the Comet Flail's fireball (comet_flail_quiver_spots.test.ts).
//
// THE CROWDS ARE REAL: a ride of the first level inside the real loop with every real module of the registry
// (as real_ride.ts), the weapon owned from the start and the Quiver carried at a rank, the bed's every-tick
// rider, the knight kept whole (real_ride.ts, WHOLE: the measure asks where the balls land and not the bed
// rider's life), to the first fight and one checkpoint's time into it.
//
// WHAT IS READ, on every cast the weapon makes in the form it was laid in: the spots of its balls in the order
// they were thrown (the slot's own `blasts`: the first at the whole hit, each extra at the Quiver's share), the
// ball's radius (the blast's own circle in state.shapes), the knight's place, and the foes a weapon may aim at
// (frame.ts, `aimable`), twice: as they stood before the weapons' step (the printed counts, as the measure
// first made them) and exactly as the weapon's own tick found them (the bars).
// PICK OF THE MEASURE (the printed counts stand outside the weapons' step, so that they are the figures the
// ruling was made on): the foes in a ball are counted on the list read BEFORE the step, by a foe's centre
// inside the ball's circle, a boss as one body. To undo: nothing of the game hangs on it; the counts of foes
// are the measure's alone, the distances are exact.
//
// WHAT IS HELD: the bed (the ride did not throw; the weapon cast with an extra ball; the first ball of a cast
// is at the whole hit and every extra under it; a radius was read) and THE BARS of the ruling
// (fireball_spots.ts, judge), on the foes as the weapon's own tick found them. Every other figure is PRINTED,
// among them how often a foe took more of the Quiver's hits of one cast than `quiver_extra_same_target_cap`
// (the lead's order of Dec 7, 2026, 11:58 AM MT, (4): printed, no bar).
// No number of the game is typed: every length is read from the data or from the state.
import { expect, it, vi } from 'vitest';
import { hypot } from '../../../src/core/math';
import { settingNumber, settings } from '../../../src/data/index';
import { buildModules, createSim } from '../../../src/sim/index';
import type { Modules, State, Vec, WeaponsModule } from '../../../src/sim/index';
import { aimable } from '../../../src/sim/weapons/frame';
import type { WeaponDef } from '../../../src/sim/weapons/frame';
import type { Blast } from '../../../src/sim/weapons/fireball';
import { weapons } from '../../../src/sim/weapons/index';
import { BED_SEEDS, EveryTickRider, level, start } from '../integration/bed';
import { gapRadii, judge, seenBy } from './fireball_spots';
import type { Seen } from './fireball_spots';
import { BED_VIEW } from './helper';
import type { Form } from './helper';

/** THE TIME LIMIT of a ride's test, in ms: a named number of its own (the lead's rule 1 of T37). A ride of the first level in the real loop. No number of the game. */
export const RIDE_MS = 600_000;

/** How many faults of a ride a red names in full (the count is said whole). No number of the game. */
const FAULTS_SAID = 5;

const QUIVER = 'relic_quiver';
const S = settings as unknown as Record<string, { value: unknown } | undefined>;
/** The Quiver's ranks as the plan's row gives them: the first and the last are ridden. */
const QUIVER_RANKS = Object.keys(S[QUIVER]?.value as Record<string, number>);
const grid = settingNumber('aim_densest_grid_L');
const reach = settingNumber('aim_reach_densest_L');
/** The Quiver's hits one foe takes of one cast (BALANCE-build.md l.24). */
const cap = settingNumber('quiver_extra_same_target_cap');

/**
 * The weapon ridden: its id and its def (the tick is watched), the rank and the form it is owned in from the
 * start, and how the print names it and its casts.
 * `strikesFirst`: the weapon's own tick strikes with another part of it BEFORE it searches (the Comet Flail: its
 * comet swings, then the circle's fireball is aimed; comet_flail.ts), so a foe the comet fells on the tick of a
 * cast is no foe of that cast's search. For such a weapon the foes of the bars are read AFTER its tick, which
 * is exactly what the search found on every tick no blast of the weapon was live (a ball in the air strikes
 * nothing; `burst`); a cast on a tick with a live blast is left out of the bars and counted in the print.
 */
export interface RideOf { id: string; def: WeaponDef; rank: number; form: Form; said: string; castsSaid: string; strikesFirst: boolean }

/** One ball of a cast: its spot, and the ids of the foes whose centre its circle held before the weapons fired. */
interface Ball { x: number; y: number; share: number; holds: number[] }
/**
 * One cast of the weapon in the form read. `seen`: the foes as the weapon's own tick found them (the bars read
 * these); `exact`: false where they could not be read exactly (RideOf, strikesFirst), and the bars leave the cast out.
 */
interface Cast { tick: number; radius: number; aimable: number; balls: Ball[]; at: Vec; foes: { id: number; x: number; y: number }[]; seen: Seen[]; exact: boolean; ns: number[] }

interface Ridden { threw: string | null; endTick: number; route: string | null; fightAt: number; casts: Cast[]; evolvedCasts: number; blasts: Map<number, Blast> }

/** Ride the first level with the weapon and the Quiver at `quiverRank` owned from the start; every cast is read. */
function ride(of: RideOf, seed: number, quiverRank: number): Ridden {
  const out: Ridden = { threw: null, endTick: 0, route: null, fightAt: -1, casts: [], evolvedCasts: 0, blasts: new Map() };
  const seen = new Set<number>();
  // THE WEAPON'S OWN TICK IS WATCHED (the weapon's exported def, its `tick` called through): the foes as its
  // search finds them, after the slots before it have struck, and every blast it holds, by the blast itself
  // (the weapon writes a blast's `taken` in place, so the list a blast ends with is read after the ride).
  let found: Seen[] = [];
  let exact = true;
  const real = of.def.tick;
  const watch = vi.spyOn(of.def, 'tick').mockImplementation((f) => {
    const mine = () => (f.own['blasts'] ?? []) as unknown as Blast[];
    const before = seenBy(f.state);
    const live = mine().some((b) => b.from <= f.now && f.now < b.to);
    const keep = () => {
      for (const b of mine()) out.blasts.set(b.n, b);
    };
    keep();
    real(f);
    keep();
    // RideOf, strikesFirst: the foes after the tick are the search's own where no blast was live on it.
    found = of.strikesFirst ? seenBy(f.state) : before;
    exact = !of.strikesFirst || !live;
  });
  const slotOf = (state: State) => state.build.weapons.find((w) => w.item === of.id);
  const carrying: WeaponsModule = {
    ...weapons,
    init(state, ctx) {
      weapons.init(state, ctx);
      state.build.weapons.push({ item: of.id, rank: of.rank, form: of.form, since: state.clock.tick, own: {} });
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
      if (slot!.form !== of.form) {
        out.evolvedCasts += 1;
        return;
      }
      // The radius: the blast's own circle, as the weapon said it on this tick.
      const circle = state.shapes.find((s) => s.weapon === of.id && s.shape.kind === 'circle' && s.shape.x === fresh[0]!.x && s.shape.y === fresh[0]!.y);
      const radius = circle !== undefined && circle.shape.kind === 'circle' ? circle.shape.r : 0;
      out.casts.push({
        tick: state.clock.tick, radius, aimable: before.length, at: { ...state.rider.pos }, foes: before, seen: found, exact, ns: fresh.map((b) => b.n),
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
  } finally {
    watch.mockRestore();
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

/**
 * PRINTED, NO BAR (the lead's order of 11:58 AM MT, (4)): how often a foe took more hits at the Quiver's share
 * of one cast than quiver_extra_same_target_cap, by the blasts' own lists of the foes they took.
 */
function capFigures(label: string, rides: { casts: Cast[]; blasts: Map<number, Blast> }[]): string {
  let pairs = 0;
  let over = 0;
  let hits = 0;
  let spare = 0;
  let castsOver = 0;
  let withExtra = 0;
  // A blast's number is its ride's own: each ride's casts are read against that ride's blasts.
  for (const { casts, blasts } of rides) for (const c of casts) {
    if (c.balls.length > 1) withExtra += 1;
    const took = new Map<number, number>();
    for (const n of c.ns) {
      const b = blasts.get(n);
      if (b === undefined || !(b.share < 1)) continue;
      for (const id of b.taken) took.set(id, (took.get(id) ?? 0) + 1);
    }
    let any = false;
    for (const k of took.values()) {
      pairs += 1;
      hits += k;
      if (k > cap) {
        over += 1;
        spare += k - cap;
        any = true;
      }
    }
    if (any) castsOver += 1;
  }
  return `${label}, THE CAP (quiver_extra_same_target_cap ${cap}, by the blasts' own lists): a foe took a hit at the share of a cast ${pairs} times, more than ${cap} of one cast ${share(over, pairs)}; hits at the share ${hits}, of them over the cap ${share(spare, hits)}; casts with a foe over the cap ${share(castsOver, withExtra)}.`;
}

/** The figures of a list of casts, as lines. */
function figures(of: RideOf, label: string, casts: Cast[]): string[] {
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
    `${label}: ${casts.length} ${of.castsSaid}, ${withExtra.length} with an extra ball, ${n} extra balls; the ball's radius ${[...new Set(casts.map((c) => c.radius))].join(', ')} L; the grid's step ${grid} L; foes a weapon may aim at on a cast: ${mean(casts.map((c) => c.aimable)).toFixed(1)} in the mean, ${Math.max(...casts.map((c) => c.aimable))} at most.`,
    `  FROM THE BALL BEFORE IT, in L: least ${Math.min(...extras.map((e) => e.prev))}, middle ${middle(extras.map((e) => e.prev))}, mean ${mean(extras.map((e) => e.prev)).toFixed(3)}, greatest ${Math.max(...extras.map((e) => e.prev)).toFixed(3)}; in radii of the ball: least ${Math.min(...inRadii).toFixed(3)}, middle ${middle(inRadii).toFixed(3)}, mean ${mean(inRadii).toFixed(3)}, greatest ${Math.max(...inRadii).toFixed(3)}.`,
    `  on a spot beside the ball before it (one step of the grid or none on each axis): ${share(extras.filter((e) => e.beside).length, n)}; its centre inside the ball before it (under one radius): ${share(extras.filter((e) => e.prev < e.r).length, n)}; the two circles overlap (one radius to under two): ${share(extras.filter((e) => e.prev >= e.r && e.prev < e.r + e.r).length, n)}; apart (two radii or more): ${share(extras.filter((e) => e.prev >= e.r + e.r).length, n)}.`,
    `  FROM THE NEAREST OF ALL THE BALLS BEFORE IT, in radii: least ${Math.min(...nearRadii).toFixed(3)}, middle ${middle(nearRadii).toFixed(3)}, mean ${mean(nearRadii).toFixed(3)}, greatest ${Math.max(...nearRadii).toFixed(3)}; under one radius ${share(extras.filter((e) => e.nearest < e.r).length, n)}; two radii or more ${share(extras.filter((e) => e.nearest >= e.r + e.r).length, n)}.`,
    `  THE FOES (bodies, counted before the weapons' step): the first ball holds ${mean(withExtra.map((c) => c.balls[0]!.holds.length)).toFixed(2)} in the mean; an extra ball holds ${mean(extras.map((e) => e.holds)).toFixed(2)}, of them ${mean(extras.map((e) => e.sameAsPrev)).toFixed(2)} the ball before it holds too and ${mean(extras.map((e) => e.fresh)).toFixed(2)} no ball before it holds; extra balls that hold NO foe but those a ball before it holds: ${share(extras.filter((e) => e.fresh === 0).length, n)}; extra balls that hold ONLY foes no ball before it holds: ${share(extras.filter((e) => e.holds > 0 && e.fresh === e.holds).length, n)}.`,
    `  THE FOES LEFT FOR IT (no further from the knight than aim_reach_densest_L ${reach} L and one radius, held by no ball before it): ${mean(extras.map((e) => e.left)).toFixed(2)} in the mean over every extra ball; over the ${extras.filter((e) => e.fresh === 0).length} extra balls that hold no foe but those a ball before it holds: ${mean(extras.filter((e) => e.fresh === 0).map((e) => e.left)).toFixed(2)} in the mean, at least one such foe on ${share(extras.filter((e) => e.fresh === 0 && e.left > 0).length, extras.filter((e) => e.fresh === 0).length)}.`,
  ];
  return out;
}

/** The four rides of one weapon: the Quiver at its first rank and at its last, the bed's two seeds; the bars held, the figures printed. */
export function quiverBallRides(of: RideOf): void {
  const ranks = [...new Set([QUIVER_RANKS[0]!, QUIVER_RANKS.at(-1)!])];
  const all: Cast[] = [];
  const rides: { casts: Cast[]; blasts: Map<number, Blast> }[] = [];
  for (const label of ranks) {
    for (const seed of BED_SEEDS) {
      it(`the Quiver at ${label}, the first level, seed ${seed}: the ride is ridden, every extra ball lands by the ruling, and the figures are printed`, () => {
        const rode = ride(of, seed, QUIVER_RANKS.indexOf(label) + 1);
        expect(rode.threw).toBeNull();
        const withExtra = rode.casts.filter((c) => c.balls.length > 1);
        expect(withExtra.length, 'casts with an extra ball').toBeGreaterThan(0);
        for (const c of rode.casts) {
          expect(c.radius, `the radius read at tick ${c.tick}`).toBeGreaterThan(0);
          expect(c.balls[0]!.share, `the first ball of the cast at tick ${c.tick}`).toBe(1);
          for (const b of c.balls.slice(1)) expect(b.share, `an extra ball of the cast at tick ${c.tick}`).toBeLessThan(1);
        }
        all.push(...rode.casts);
        rides.push(rode);
        const judged = judge(rode.casts.filter((c) => c.exact));
        // PRINTED, not held.
        console.log([
          `${of.said}, the Quiver at ${label}, seed ${seed}: rode to tick ${rode.endTick}${rode.route ? ` (${rode.route})` : ''}, the first fight at tick ${rode.fightAt}; casts in another form, not read: ${rode.evolvedCasts}; casts left out of the bars (a blast live on their tick): ${rode.casts.filter((c) => !c.exact).length}.`,
          ...figures(of, '  this ride', rode.casts),
          capFigures('  this ride', [rode]),
          `  THE BARS: extra balls with a spot at least ${gapRadii} radii from every ball before them that held a foe ${judged.apart}, with none (the search as built) ${judged.fellBack}; the fullest spot read on ${judged.densestRead} (casts of plain bodies alone); faults ${judged.faults.length}.`,
        ].join('\n'));
        // HELD: the next ball's spot, by the ruling.
        expect(judged.apart, 'extra balls that had a spot far enough').toBeGreaterThan(0);
        expect(judged.densestRead, 'extra balls whose spot was read against the fullest').toBeGreaterThan(0);
        expect(judged.faults.slice(0, FAULTS_SAID), `${judged.faults.length} faults`).toEqual([]);
      });
    }
  }
  it('all the rides together: the figures are printed', () => {
    expect(all.length).toBeGreaterThan(0);
    console.log([...figures(of, `${of.said}, ALL THE RIDES`, all), capFigures(`${of.said}, ALL THE RIDES`, rides)].join('\n'));
  });
}
