// THE LINES OF src/sim/weapons/comet_flail.ts THAT A ONE-LINE CHANGE LEFT GREEN, EACH HELD HERE BY A TEST OF ITS
// OWN (the keeper's lot PV, his mail of Dec 11, 2026, 11:56 PM MT: "every one-line change of a rule ... for the
// live ones write the tests that hold them, tests alone"). Tests alone: no line of src is changed.
// Found by 66 one-line changes of comet_flail.ts l.19 to l.61, each ridden against the 22 test files of this
// folder that run the weapon's step: 60 were caught, 6 were not. Four of the six change an outcome and are held
// here; two change none and are named in the builder's record (l.32, `Math.abs` over a step that the contract's
// CLOCKWISE keeps above none; l.51, `?? 1`, a share that stats.ts l.75 always gives).
// The plan by file and line (the words stand in the plan):
//   game-plan/BALANCE-build.md l.36 (Area: each length; the hold is of a radius round the knight, and no
//     on-screen targeting search is held by it), l.37 (Travel speed: a ball of a fixed end arrives earlier).
//   game-plan/BALANCE-weapons.md l.1137 (the comet's radius; the fireball at the densest group), l.346 and
//     l.953 (the Quiver's next ball, the gap of the blast radius; the lead's ruling of Dec 7, 2026, 1:43 PM MT,
//     "the spot rule as the same working pick with its own blast radius").
//
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW; most_build.ts, builtMost). One
// test lays the window by hand and says so. Every loop is a count of ticks. No number of the game is typed:
// every time, length and count is read from the data or from the build the game made.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { Enemy, Slot, Vec } from '../../../src/sim/contract/index';
import { weapons } from '../../../src/sim/weapons/index';
import { planWord } from '../../../src/sim/weapons/plan_words';
import { fusionRow, run, still } from './helper';
import type { Landed, WeaponFixture } from './helper';
import { builtMost } from './most_build';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37). The
// tests run the weapons' own step on a bed, not the real loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const ID = 'comet_flail';
const r = fusionRow(ID);

/** The test's own nudge either side of a limit, a share of a length. No number of the game. */
const HAIR = 1 / 16;
const HALF = 1 / 2;
/** The decimal places two lengths are held equal to. The test's own. */
const DIGITS = 9;
/** One tick of the weapons' step, and a few ticks past a thing's reckoned tick. The test's own counts. */
const A_TICK = 1;
const SPARE = 2;

const far = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);
const reach = settingNumber('aim_reach_densest_L');
const grid = settingNumber('aim_densest_grid_L');

/** The bed of the most Area a build holds, with the relics named laid at their last rank beside it, the build made again by the game. */
function bedOf(most: 'area'[], ...relics: string[]): WeaponFixture {
  const fx = builtMost(ID, r, ...most);
  for (const item of relics) {
    const slot: Slot = { item, rank: settingNumber('rank_cap'), form: 'base', since: fx.state.clock.tick, own: {} };
    fx.state.build.relics.push(slot);
  }
  weapons.rebuild(fx.state, fx.ctx);
  // As builtMost leaves a bed: no crit, no line of the mount.
  fx.state.build.derived.critChancePct = 0;
  fx.state.build.mutation = {};
  return fx;
}

/** The ticks of one circle under the build (BALANCE-weapons.md l.1136; BALANCE-build.md l.34). */
function circleTicks(fx: WeaponFixture): number {
  return fx.ctx.ticks(Math.max(settingNumber('cooldown_min_s'), settingNumber('f_comet_period_s') / fx.state.build.derived.attackRateMult));
}

interface Circle { x: number; y: number; r: number; from: number; phase: string }
const circles = (fx: WeaponFixture): Circle[] => fx.state.shapes.flatMap((s) => (s.weapon === ID && s.shape.kind === 'circle' ? [{ x: s.shape.x, y: s.shape.y, r: s.shape.r, from: s.from, phase: s.phase }] : []));

/** Rides to the tick the first fireball is cast on: the tick, and the circles the weapon tells on it, in the order it shows them. */
function firstCast(fx: WeaponFixture): { cast: number; tells: Circle[] } {
  const most = circleTicks(fx) + SPARE;
  for (let i = 0; i < most; i++) {
    const cast = fx.state.clock.tick;
    run(fx, A_TICK);
    const tells = circles(fx).filter((c) => c.phase === 'tell');
    if (tells.length > 0) return { cast, tells };
  }
  throw new Error(`the first fireball's tell: not within ${most} ticks`);
}

const area = (fx: WeaponFixture, e: Enemy): Landed[] => fx.hits.filter((h) => h.enemyId === e.id && h.kind === 'area');

describe('comet_flail.ts: the lines a one-line change left green (BALANCE-build.md l.36, l.37; BALANCE-weapons.md l.1137, l.346)', () => {
  it('BALANCE-build.md l.36 and comet_flail.ts l.27, as built, the most Area a build holds, with the window laid by hand so that `area_local_short_side_share` of its short side lies between the row\'s comet radius and that radius under the build: the comet\'s own radius is no radius round the knight and takes the Area whole on every tick of a circle', () => {
    const fx = bedOf(['area']);
    const authored = settingNumber('f_comet_comet_radius_L');
    const sized = authored * fx.state.build.derived.areaMult;
    // By the test's hand: the window made smaller, both sides by one share, so that the hold is midway.
    const window = fx.state.view.base;
    const share = ((authored + sized) * HALF) / (settingNumber('area_local_short_side_share') * Math.min(window.w, window.h));
    window.w *= share;
    window.h *= share;
    const hold = settingNumber('area_local_short_side_share') * Math.min(window.w, window.h);
    expect(hold).toBeGreaterThan(authored * (1 + HAIR));
    expect(hold * (1 + HAIR)).toBeLessThan(sized);
    const ticks = circleTicks(fx);
    for (let i = 0; i < ticks; i++) {
      run(fx, A_TICK);
      const shown = circles(fx);
      expect(shown.length, `tick ${i}`).toBe(1);
      expect(shown[0]!.r, `tick ${i}`).toBeCloseTo(sized, DIGITS);
    }
  });

  it('BALANCE-weapons.md l.1137 ("at the densest group"), BALANCE-build.md l.36 and comet_flail.ts l.39, the most Area a build holds: two bodies laid further apart than one blast of the row\'s radius holds and nearer than one blast under the build holds: the fireball is hurled at a spot whose blast holds both, and both take it on the tick it lands', () => {
    const fx = bedOf(['area']);
    const d = fx.state.build.derived;
    const row = settingNumber('f_comet_blast_radius_L');
    const blast = row * d.areaMult;
    // Half the way between the two bodies: midway between the two radii.
    const half = (row + blast) * HALF;
    expect(half).toBeGreaterThan(row * (1 + HAIR));
    expect(half * (1 + HAIR)).toBeLessThan(blast);
    // Both as far from the knight as the lone body of comet_flail_clauses.test.ts: the reach less one step of the grid.
    const out = reach - grid;
    const up = Math.sqrt(out * out - half * half);
    const at = { ...fx.state.rider.pos };
    const one = still(fx, half, up);
    const two = still(fx, -half, up);
    // The premise: a spot of the search's grid, within its reach, holds both under the build; none holds both at the row's radius.
    const spot = { x: at.x, y: at.y + grid * Math.floor(up / grid) };
    expect(far(spot, at)).toBeLessThanOrEqual(reach);
    expect(far(spot, one.pos)).toBeLessThan(blast * (1 - HAIR));
    expect(far(spot, two.pos)).toBeLessThan(blast * (1 - HAIR));
    expect(far(one.pos, two.pos) * HALF).toBeGreaterThan(row);
    const { cast, tells } = firstCast(fx);
    expect(tells.length).toBe(1);
    expect(tells[0]!.r).toBeCloseTo(blast, DIGITS);
    expect(far(tells[0]!, one.pos)).toBeLessThanOrEqual(blast);
    expect(far(tells[0]!, two.pos)).toBeLessThanOrEqual(blast);
    const lands = cast + fx.ctx.ticks(settingNumber('w_fireball_windup_s')) + fx.ctx.ticks(settingNumber('w_fireball_lob_s') / d.flightSpeedMult);
    run(fx, lands + fx.ctx.ticks(settingNumber('w_fireball_hit_s')) + SPARE - fx.state.clock.tick);
    expect(area(fx, one).map((h) => h.tick)).toEqual([lands]);
    expect(area(fx, two).map((h) => h.tick)).toEqual([lands]);
  });

  it('BALANCE-build.md l.37 ("Fixed-endpoint projectiles reach the same range earlier") and comet_flail.ts l.43, the Fletching at its last rank: the fireball lands the wind-up and the lob\'s time divided by the build\'s flight speed after its cast, sooner than with no Fletching', () => {
    const fx = bedOf([], 'relic_fletching');
    const d = fx.state.build.derived;
    expect(d.flightSpeedMult).toBeGreaterThan(1);
    const windup = fx.ctx.ticks(settingNumber('w_fireball_windup_s'));
    const lob = fx.ctx.ticks(settingNumber('w_fireball_lob_s') / d.flightSpeedMult);
    // The premise: in whole ticks the faster lob is shorter than the row's, and a blast is over before the next circle.
    expect(lob).toBeLessThan(fx.ctx.ticks(settingNumber('w_fireball_lob_s')));
    expect(windup + fx.ctx.ticks(settingNumber('w_fireball_lob_s')) + fx.ctx.ticks(settingNumber('w_fireball_hit_s')) + SPARE).toBeLessThan(circleTicks(fx));
    const foe = still(fx, 0, reach - grid);
    const { cast, tells } = firstCast(fx);
    expect(tells.length).toBe(1);
    run(fx, cast + windup + fx.ctx.ticks(settingNumber('w_fireball_lob_s')) + fx.ctx.ticks(settingNumber('w_fireball_hit_s')) + SPARE - fx.state.clock.tick);
    expect(area(fx, foe).map((h) => h.tick)).toEqual([cast + windup + lob]);
  });

  it('BALANCE-weapons.md l.346 (the Quiver\'s next ball), the lead\'s ruling of Dec 7, 2026, 1:43 PM MT ("with its own blast radius"), BALANCE-build.md l.36 and comet_flail.ts l.52, the most Area a build holds and the Quiver at its last rank, one body, and a spot of the grid that holds it the plan\'s gap of the blast radius under the build from the first ball: the first extra ball is hurled at least that gap from the first ball', () => {
    const fx = bedOf(['area'], 'relic_quiver');
    const d = fx.state.build.derived;
    expect(d.extraCount).toBeGreaterThan(0);
    const blast = settingNumber('f_comet_blast_radius_L') * d.areaMult;
    const gap = planWord('w_mire_place_gap_radii') * blast;
    // The premise: the gap under the build is more than the gap of the row's radius, by more than a step of the grid.
    expect(gap - planWord('w_mire_place_gap_radii') * settingNumber('f_comet_blast_radius_L')).toBeGreaterThan(grid);
    const at = { ...fx.state.rider.pos };
    // One body straight out, on the grid, so near that a spot past it from the first ball is within the reach.
    const foe = still(fx, 0, grid * Math.floor((reach - blast) / grid));
    const { tells } = firstCast(fx);
    expect(tells.length).toBe(1 + d.extraCount);
    const [first, next] = tells as [Circle, Circle];
    expect(far(first, foe.pos)).toBeLessThanOrEqual(blast);
    // The premise: a spot of the grid straight past the first ball holds the body, within the reach, the gap from the first ball.
    const past = { x: first.x, y: first.y + grid * Math.ceil(gap / grid) };
    expect(first.x).toBe(at.x);
    expect(far(past, at)).toBeLessThanOrEqual(reach);
    expect(far(past, foe.pos)).toBeLessThanOrEqual(blast);
    expect(far(past, first)).toBeGreaterThanOrEqual(gap);
    expect(next.r).toBeCloseTo(blast, DIGITS);
    expect(far(next, foe.pos)).toBeLessThanOrEqual(blast);
    expect(far(next, first)).toBeGreaterThanOrEqual(gap);
  });
});
