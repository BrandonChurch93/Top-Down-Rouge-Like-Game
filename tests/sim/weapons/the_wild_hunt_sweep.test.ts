// THE SWEEP OF src/sim/weapons/the_wild_hunt.ts (the keeper's LOT SG of Dec 12, 2026, 1:22 AM MT, under the
// weapons' builder's LOT PV; main e6621f0f): WHAT THE SWEEP FOUND HELD BY NO TEST, HELD HERE. Tests alone: no
// line of src is changed. The file was changed by hand one line at a time (166 changes of l.58 to l.221) and
// each change ridden against the test files that run the file's own functions; a change every one of them let
// by is held here where an outcome moves by it. tests/sim/weapons/the_wild_hunt.test.ts, the_wild_hunt_mark,
// the_wild_hunt_facing, the_wild_hunt_wall and stops_shots hold the plan's clauses of the file and are not
// said again.
//
// WHAT IS HELD, each a reading or a PICK of the_wild_hunt.ts as built, none of them a number:
//   (1) A VOLLEY AIMS AT WHAT IS IN AIM ALONE (game-plan/BALANCE-weapons.md l.69 to l.75; frame.ts, aimable:
//       a body whose centre is inside the view plus `aim_view_margin_L`; the_wild_hunt.ts l.58, l.59). On every
//       bed the tests had, every body in reach stood inside the view, so the word `aimable` of both lines
//       moved nothing. Here the view is laid off the knight by the test's hand: a lone body in reach past the
//       view starts no volley, and a marked body past the view is not aimed at while another stands in aim.
//   (2) A SPARE ARROW GOES AT THE NEAREST AGAIN (the_wild_hunt.ts l.50 to l.54, its PICK; l.71). The tests
//       had a volley of as many arrows as bodies, or one body. Here the build carries the Quiver and two bodies
//       stand in reach: every arrow of the volley after one at each body is loosed at the nearer.
//   (3) AN ARROW HOMES ON A BODY THAT STANDS AND MAY BE AIMED AT (the_wild_hunt.ts l.90 to l.95, its PICK).
//       A body its own module has ended and not yet taken off the field (Enemy.gone), or taken out of aim
//       (Enemy.targetable), is turned after no more: the arrow flies straight on.
//   (4) THE TURN IS BOUNDED TO BOTH SIDES (BALANCE-weapons.md l.1122, "turning up to 360 deg a second";
//       the_wild_hunt.ts l.97). The tests held the size of the turn and not its side, and their body stepped to
//       the one side. Here it steps to each side in turn: the arrow turns to that side by the turn of a tick.
//   (5) A BARRIER THAT STOPS SHOTS ENDS THE ARROW AT ITS NEAR EDGE ON BOTH AXES (game-plan/
//       ENEMIES-behaviours.md l.564; the_wild_hunt.ts l.111 to l.116). The tests' barriers stood on the first
//       axis from the knight. Here the barrier and the body stand along the second.
//   (6) THE BODIES IN AN ARROW'S STRETCH ARE HIT THE NEAREST FIRST, AND AN ARROW WITH NO HIT LEFT IS SPENT
//       (game-plan/GAME-PLAN-systems.md l.99, the order of the ties; the_wild_hunt.ts l.132, l.133, l.146).
//       The tests' bodies stood in a line the arrow met one a tick, laid the nearest first. Here more bodies
//       than an arrow has hits stand in its first stretch, laid the farthest first: the farthest takes
//       nothing, and no arrow flies after that tick.
//   (7) QUIVER'S HITS ON ONE BODY ARE COUNTED A VOLLEY (game-plan/BALANCE-build.md l.24,
//       `quiver_extra_same_target_cap`; the_wild_hunt.ts l.135 to l.137). The tests' volleys were spent before
//       the next was loosed. Here a rate is laid by hand at which volleys fly together: each volley's own
//       Quiver arrows hit the body up to the cap on the tick they are loosed.
//   (8) QUIVER'S PAIRS OF VOLLEY AND BODY LIVE AS LONG AS THE VOLLEY FLIES (the_wild_hunt.ts l.191 to l.194).
//       The tests' body lay in an arrow's stretch for one tick, so a pair dropped early or never moved nothing
//       they read. Here the body lies on the arrows' way tick after tick: the cap holds over the whole flight,
//       and the slot's list is empty once the volley is spent.
//   (9) THE FLOCK'S WORDS ARE A BAG OF THE SLOT'S OWN (the_wild_hunt.ts l.153 to l.155, as built). No state the
//       game makes holds anything else there; a slot laid by hand with nothing or with a list in that word is
//       given a fresh bag, and the weapon goes on as on a fresh slot.
//   AND THE PREMISES that say why changes of the sweep at l.58, l.59, l.80, l.81 and l.144 move nothing: the
//   two reaches a volley reads are one length, the row's pierce and Chill are above nothing, and the build
//   always says Quiver's share.
//
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW); the tests of (1) lay the view's
// place by hand and say so. One bed lays a rate by hand past every build (the period at `cooldown_min_s`) and
// says so. Every loop is a count of ticks or stands under helper.ts's `bound`. No number of the game is typed:
// every time, length and count is read from the data or from the build the game made.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { solidCircle, stepSeconds } from '../../../src/sim/contract/index';
import type { Enemy, Json } from '../../../src/sim/contract/index';
import { DEG, PERCENT, wrap } from '../../../src/sim/weapons/frame';
import { weapons } from '../../../src/sim/weapons/index';
import { bound, forward, fusionRow, liftMarks, run, still, weaponFixture } from './helper';
import type { Landed, WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37). The
// tests run the weapons' own step on a bed, not the real loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const ID = 'the_wild_hunt';
const r = fusionRow(ID);
type Stat = 'falcon_damage' | 'dive_s' | 'arrows' | 'arrow_damage' | 'arrow_cooldown_s' | 'pierce' | 'arrow_speed_L_s' | 'chill_stacks' | 'turn_deg_s';
const own = (stat: Stat) => settingNumber(`f_wildhunt_${stat}`);
const dive = own('falcon_damage');
const arrows = own('arrows');
const arrow = own('arrow_damage');
const volleyS = own('arrow_cooldown_s');
const pierce = own('pierce');
const speed = own('arrow_speed_L_s');
const turn = own('turn_deg_s') * DEG * stepSeconds();
const reach = settingNumber('aim_reach_nearest_L');
const strongest = settingNumber('aim_reach_strongest_L');
const margin = settingNumber('aim_view_margin_L');
const orbit = settingNumber('w_falcons_orbit_L');
const strike = settingNumber('w_falcons_strike_radius_L');
const range = settingNumber('w_longbow_range_L');
const arrowRadius = settingNumber('w_longbow_arrow_radius_L');
const cap = settingNumber('quiver_extra_same_target_cap');
/** A size for a test's body (helper.ts, `still`, gives it none): the knight's own, a length of the data. */
const body = settingNumber('rider_body_radius_L');

/** A share of a length. The test's own. */
const HALF = 1 / 2;
/** A share of the margin a body is laid past the view's edge by. The test's own. */
const HAIR = 1 / 1000;
/** The decimal places two amounts are held equal to. The test's own. */
const DIGITS = 9;
/** The share of an amount two hits may differ by and be one amount. The test's own. */
const TINY = 1e-9;
/** The ticks a ride is watched past a thing's reckoned tick. The test's own. */
const SPARE = 2;
/** The volleys a test watches. The test's own count. */
const WATCH = 3;
/** The sides a body steps aside to: with the turn, and against it. Signs, no number of the game. */
const SIDES = [1, -1] as const;

interface FlyingArrow { heading: number; target: number; shot: number; extra: boolean }
const hunt = () => weaponFixture(ID, r.rank, r.form);
const flying = (fx: WeaponFixture) => (fx.slot.own['arrows'] ?? []) as unknown as FlyingArrow[];
const marks = (fx: WeaponFixture) => (fx.slot.own['marks'] ?? []) as [number, number][];
const volleys = (fx: WeaponFixture) => (fx.slot.own['attackNo'] as number | undefined) ?? 0;
/** The ticks from one volley's start to the next under the bed's build (BALANCE-build.md l.35). */
const periodS = (fx: WeaponFixture) => Math.max(settingNumber('cooldown_min_s'), volleyS / fx.state.build.derived.attackRateMult);
const period = (fx: WeaponFixture) => fx.ctx.ticks(periodS(fx));
/** The ticks from a volley's start to its arrows: the Longbow's wind-up, scaled when the period is under its attack (l.79). */
const looseAt = (fx: WeaponFixture) =>
  fx.ctx.ticks(settingNumber('w_longbow_windup_s') * Math.min(1, periodS(fx) / settingNumber('w_longbow_anim_s')));
/** The ticks an arrow flies its whole range under the bed's build. */
const flight = (fx: WeaponFixture) => Math.ceil(range / (speed * fx.state.build.derived.flightSpeedMult) / stepSeconds());
/** An offset from the knight: `far` L along his way forward (helper.ts, `forward`), `side` L across it. */
const off = (fx: WeaponFixture, far: number, side = 0): [number, number] => {
  const way = forward(fx);
  return [way.x * far - way.y * side, way.y * far + way.x * side];
};
/** A still body `far` L along the knight's way forward. */
const ahead = (fx: WeaponFixture, far: number, form: Enemy['form'] = 'regular') => still(fx, ...off(fx, far), form);
/** Two amounts that are one, to the share TINY. */
const same = (a: number, b: number) => Math.abs(a - b) <= b * TINY;
/** The hits of one amount. */
const near = (x: number) => (h: { amount: number }) => same(h.amount, x);
/**
 * A hit's amount with the Shock it spent taken off (BALANCE-weapons.md l.57; the contract's EnemyHit.shockSpent,
 * `status_shock_bonus`): a dive of the same tick may have laid it, after the test lifted the marks.
 */
const plain = (h: Landed): { amount: number } => ({ amount: h.shockSpent === true ? h.amount / (1 + settingNumber('status_shock_bonus')) : h.amount });
/** The hits a body took of `amount`, as the test's enemies noted them. */
const took = (fx: WeaponFixture, e: Enemy, amount: number) => fx.hits.filter((h) => h.enemyId === e.id).filter(near(amount));

/** The contract's question of aim (frame.ts, aimable), asked by the test of the bed's own view. */
function inAim(fx: WeaponFixture, e: Enemy): boolean {
  const v = fx.state.view;
  return Math.abs(e.pos.x - v.x) <= v.w / 2 + margin && Math.abs(e.pos.y - v.y) <= v.h / 2 + margin;
}
/**
 * The view laid off the knight BY THE TEST'S HAND along his way forward, so that the body stands a hair past
 * the view plus the margin, behind the view's back edge. The weapons' step alone is run on these beds (helper.ts,
 * run), so the view stays where it is laid.
 */
function viewPast(fx: WeaponFixture, e: Enemy): void {
  const v = fx.state.view;
  v.x = e.pos.x + forward(fx).x * (v.w / 2 + margin + margin * HAIR);
}

/** The bed's build with the Quiver at its last rank, made again by the game's own `rebuild` (most_build.ts's way). */
function quivered(fx: WeaponFixture): WeaponFixture {
  fx.state.build.relics = [...fx.state.build.relics, { item: 'relic_quiver', rank: settingNumber('rank_cap'), form: 'base', since: fx.state.clock.tick, own: {} }];
  weapons.rebuild(fx.state, fx.ctx);
  fx.state.build.derived.critChancePct = 0;
  fx.state.build.mutation = {};
  return fx;
}

/** Rides `ticks` ticks, the marks of Rot and Shock lifted; the foes each volley first seen in them was loosed at, by volley. */
function loosed(fx: WeaponFixture, ticks: number): Map<number, { tick: number; targets: number[] }> {
  const before = new Set(flying(fx).map((a) => a.shot));
  const seen = new Map<number, { tick: number; targets: number[] }>();
  for (let i = 0; i < ticks; i++) {
    run(fx, 1, liftMarks);
    for (const a of flying(fx)) {
      if (before.has(a.shot) || seen.has(a.shot)) continue;
      seen.set(a.shot, { tick: fx.state.clock.tick - 1, targets: flying(fx).filter((b) => b.shot === a.shot).map((b) => b.target) });
    }
  }
  return seen;
}

/** Rides to the tick after the first volley's arrows leave: the headings of its arrows, all of them in flight. */
function firstVolley(fx: WeaponFixture): number[] {
  run(fx, looseAt(fx) + 1, liftMarks);
  const headings = flying(fx).map((a) => a.heading);
  expect(headings).toHaveLength(arrows);
  return headings;
}

describe('the_wild_hunt.ts, the sweep: the premises, and why changes of the sweep at l.58, l.59, l.80, l.81 and l.144 move nothing', () => {
  it('l.58, l.59: the reach a volley reads for its marked foes and the reach it reads for the nearest are one length', () => {
    expect(strongest).toBe(reach);
  });

  it('l.80, l.144: the row\'s pierce and the row\'s Chill are above nothing', () => {
    expect(pierce).toBeGreaterThan(0);
    expect(own('chill_stacks')).toBeGreaterThan(0);
  });

  it('l.81: the build says Quiver\'s share with the Quiver and without it', () => {
    expect(typeof hunt().state.build.derived.more['quiverHitShare']).toBe('number');
    expect(typeof quivered(hunt()).state.build.derived.more['quiverHitShare']).toBe('number');
  });
});

describe('the_wild_hunt.ts, the sweep: a volley aims at what is in aim alone (BALANCE-weapons.md l.69 to l.75; the_wild_hunt.ts l.58, l.59), the view laid off the knight by hand', () => {
  it('l.59: a lone body in reach whose centre is past the view plus the margin starts no volley and no arrow leaves, over a period and a wind-up; the view laid back, the volley starts on that tick', () => {
    const fx = hunt();
    const home = fx.state.view.x;
    const lone = ahead(fx, -reach * HALF);
    viewPast(fx, lone);
    expect(inAim(fx, lone)).toBe(false);
    run(fx, period(fx) + looseAt(fx) + SPARE, liftMarks);
    expect(volleys(fx)).toBe(0);
    expect(flying(fx)).toEqual([]);
    expect(fx.hits).toEqual([]);
    fx.state.view.x = home;
    expect(inAim(fx, lone)).toBe(true);
    run(fx, 1, liftMarks);
    expect(volleys(fx)).toBe(1);
  });

  it('l.58: a marked body in reach that is then past the view plus the margin, and an unmarked body in aim: every arrow loosed after that is loosed at the body in aim', () => {
    const fx = hunt();
    const seen = ahead(fx, orbit);
    const elite = ahead(fx, -reach * HALF, 'elite');
    // The falcons dive at the elite (the stronger), and the dive marks it.
    const within = bound(fx);
    while (marks(fx).length === 0 && within()) run(fx, 1, liftMarks);
    expect(marks(fx).map((m) => m[0])).toEqual([elite.id]);
    viewPast(fx, elite);
    expect([inAim(fx, elite), inAim(fx, seen)]).toEqual([false, true]);
    const after = [...loosed(fx, period(fx) + looseAt(fx) + SPARE).values()];
    expect(after.length).toBeGreaterThan(0);
    for (const v of after) expect(v.targets).toEqual(Array.from({ length: arrows }, () => seen.id));
  });
});

describe('the_wild_hunt.ts, the sweep: a spare arrow goes at the nearest again (the_wild_hunt.ts l.50 to l.54, l.71)', () => {
  it('the Quiver at its last rank, two unmarked bodies in reach: the volley\'s first arrows go one at each, the nearer first, and every arrow after them at the nearer', () => {
    const fx = quivered(hunt());
    const extra = fx.state.build.derived.extraCount;
    const far = ahead(fx, -reach * HALF);
    const close = ahead(fx, orbit);
    const order = [close, far];
    // The premise: the volley holds more arrows than there are bodies.
    expect(extra).toBeGreaterThan(0);
    expect(arrows + extra).toBeGreaterThan(order.length);
    run(fx, looseAt(fx) + 1, liftMarks);
    expect(marks(fx)).toEqual([]);
    expect(flying(fx).map((a) => a.target)).toEqual(Array.from({ length: arrows + extra }, (_, i) => (order[i] ?? close).id));
  });
});

describe('the_wild_hunt.ts, the sweep: the homing (BALANCE-weapons.md l.1122; the_wild_hunt.ts l.90 to l.97)', () => {
  for (const side of SIDES) {
    it(`l.97: a body that leaps a quarter turn aside, to the side ${side} of the arrows' way: each arrow turns to that side by the turn of one tick, and by no more`, () => {
      const fx = hunt();
      const far = reach - strike;
      const foe = ahead(fx, far);
      const before = firstVolley(fx);
      const [dx, dy] = off(fx, 0, side * far);
      foe.pos.x = fx.state.rider.pos.x + dx;
      foe.pos.y = fx.state.rider.pos.y + dy;
      run(fx, 1, liftMarks);
      const after = flying(fx).map((a) => a.heading);
      expect(after).toHaveLength(arrows);
      // The body stands the way forward turned a quarter to that side (`off`): the turn's side is its side.
      after.forEach((h, i) => expect(wrap(h - before[i]!)).toBeCloseTo(side * turn, DIGITS));
    });
  }

  it('l.95: a body its own module has ended and not yet taken off the field (Enemy.gone) is turned after no more: it leaps aside and no arrow turns', () => {
    const fx = hunt();
    const far = reach - strike;
    const foe = ahead(fx, far);
    const before = firstVolley(fx);
    foe.gone = true;
    expect(fx.state.enemies).toContain(foe);
    const [dx, dy] = off(fx, 0, far);
    foe.pos.x = fx.state.rider.pos.x + dx;
    foe.pos.y = fx.state.rider.pos.y + dy;
    run(fx, 1, liftMarks);
    expect(flying(fx).map((a) => a.heading)).toEqual(before);
  });

  it('l.95: a body taken out of aim (Enemy.targetable) is turned after no more: it leaps aside and no arrow turns', () => {
    const fx = hunt();
    const far = reach - strike;
    const foe = ahead(fx, far);
    const before = firstVolley(fx);
    foe.targetable = false;
    const [dx, dy] = off(fx, 0, far);
    foe.pos.x = fx.state.rider.pos.x + dx;
    foe.pos.y = fx.state.rider.pos.y + dy;
    run(fx, 1, liftMarks);
    expect(flying(fx).map((a) => a.heading)).toEqual(before);
  });
});

describe('the_wild_hunt.ts, the sweep: a barrier that stops shots, across the arrows\' way on the second axis (ENEMIES-behaviours.md l.564; the_wild_hunt.ts l.111 to l.116)', () => {
  it('l.114: a body in reach along the second axis, a round barrier of the knight\'s own width between: every arrow ends at the barrier\'s near edge, on the line it was loosed on, and the body takes no arrow', () => {
    const fx = hunt();
    const at = fx.state.rider.pos;
    const out = reach * HALF;
    const foe = still(fx, 0, out + out * HALF);
    const watch = period(fx) + looseAt(fx) + flight(fx) + SPARE;
    fx.modules.field.raise!(fx.state, fx.ctx, { shape: solidCircle(at.x, at.y + out, body), until: fx.state.clock.tick + watch, owner: 'enemies', stopsShots: true });
    const edge = out - body - arrowRadius;
    const ends: { x: number; y: number }[] = [];
    for (let i = 0; i < watch; i++) {
      run(fx, 1, liftMarks);
      for (const s of fx.state.shapes) if (s.weapon === ID && s.flight === true && s.shape.kind === 'capsule' && s.shape.r === arrowRadius) ends.push({ x: s.shape.x1 - at.x, y: s.shape.y1 - at.y });
    }
    expect(volleys(fx)).toBeGreaterThan(0);
    expect(ends.length).toBeGreaterThan(0);
    expect(Math.max(...ends.map((e) => e.y))).toBeCloseTo(edge, DIGITS);
    for (const e of ends) expect(e.x).toBeCloseTo(0, DIGITS);
    expect(took(fx, foe, arrow)).toEqual([]);
  });
});

describe('the_wild_hunt.ts, the sweep: the bodies in one stretch of an arrow (GAME-PLAN-systems.md l.99; the_wild_hunt.ts l.132, l.133, l.146)', () => {
  it('one body more than an arrow has hits, each over the knight\'s place, laid the farthest first: on the tick the volley leaves each arrow hits the nearest of them, the nearest first, the farthest takes nothing, and no arrow flies on', () => {
    const fx = hunt();
    const hits = 1 + pierce;
    const pile: Enemy[] = [];
    // The farthest is laid first, so it is the first of the field's list and the oldest by a tick of nothing.
    for (let i = hits + 1; i >= 1; i--) {
      const e = ahead(fx, (body * i) / (hits + 1 + 1));
      e.hurtRadius = body;
      pile.push(e);
    }
    const nearestFirst = [...pile].reverse();
    run(fx, looseAt(fx) + 1, liftMarks);
    const struck = fx.hits.filter(near(arrow));
    expect(struck.every((h) => h.tick === looseAt(fx))).toBe(true);
    const want = nearestFirst.slice(0, hits).map((e) => e.id);
    expect(struck.map((h) => h.enemyId)).toEqual(Array.from({ length: arrows }, () => want).flat());
    expect(took(fx, pile[0]!, arrow)).toEqual([]);
    // Each arrow has spent its hits with its range before it: none is left in flight.
    expect(flight(fx)).toBeGreaterThan(1);
    expect(flying(fx)).toEqual([]);
  });
});

describe('the_wild_hunt.ts, the sweep: Quiver\'s hits on one body are counted a volley (BALANCE-build.md l.24; the_wild_hunt.ts l.135 to l.137), with a rate laid on the bed by hand past every build, so that the period is `cooldown_min_s`', () => {
  it(`over ${WATCH} volleys that fly together, a lone body over the knight's place: on the tick each volley leaves the body takes its own arrows whole and \`quiver_extra_same_target_cap\` of Quiver's at Quiver's share`, () => {
    const fx = quivered(hunt());
    fx.state.build.derived.attackRateMult = volleyS / settingNumber('cooldown_min_s');
    const d = fx.state.build.derived;
    const share = settingNumbers('quiver_extra_hit_share')[settingNumber('rank_cap') - 1]! / PERCENT;
    expect(d.more['quiverHitShare']).toBe(share);
    expect(d.extraCount).toBeGreaterThan(cap);
    // The premise: the amounts tell an arrow from a dive, and a volley is still in flight when the next leaves.
    expect([dive, dive * share].some((x) => same(x, arrow))).toBe(false);
    expect([dive, dive * share].some((x) => same(x, arrow * share))).toBe(false);
    expect(period(fx)).toBeLessThan(flight(fx));
    const foe = ahead(fx, body * HALF);
    foe.hurtRadius = body;
    const left: number[] = [];
    for (let i = 0; i < WATCH * period(fx); i++) {
      const before = new Set(flying(fx).map((a) => a.shot));
      run(fx, 1, liftMarks);
      const tick = fx.state.clock.tick - 1;
      const fresh = new Set(flying(fx).map((a) => a.shot).filter((s) => !before.has(s)));
      if (fresh.size === 0) continue;
      expect(fresh.size).toBe(1);
      left.push(tick);
      // The volley before it still flies beside it, from the second on.
      if (left.length > 1) expect(new Set(flying(fx).map((a) => a.shot)).size).toBeGreaterThan(1);
      // A dive that lands on the tick lays Shock before the arrows hit (the flock's step is the first of the tick).
      const now = fx.hits.filter((h) => h.enemyId === foe.id && h.tick === tick).map(plain);
      expect(now.filter(near(arrow * d.damageMult)), `tick ${tick}`).toHaveLength(arrows);
      expect(now.filter(near(arrow * share * d.damageMult)), `tick ${tick}`).toHaveLength(cap);
    }
    expect(left).toHaveLength(WATCH);
  });
});

describe('the_wild_hunt.ts, the sweep: the flock\'s own words in the slot (the_wild_hunt.ts l.153 to l.155)', () => {
  const odds: [string, Json][] = [['nothing', null], ['a list', []]];
  for (const [name, odd] of odds) {
    it(`l.154: a slot whose word \`flock\` holds ${name}, laid by the test's hand: on the first tick the falcons are given a bag of words of their own, and they dive and the volleys leave as on a fresh slot`, () => {
      const fx = hunt();
      const fresh = hunt();
      for (const bed of [fx, fresh]) ahead(bed, orbit * HALF);
      fx.slot.own['flock'] = odd;
      const ticks = fx.ctx.ticks(own('dive_s'));
      run(fx, ticks, liftMarks);
      run(fresh, ticks, liftMarks);
      const held = fx.slot.own['flock'];
      expect([typeof held, held === null, Array.isArray(held)]).toEqual(['object', false, false]);
      expect(fresh.hits.filter(near(dive)).length).toBeGreaterThan(0);
      expect(fx.hits).toEqual(fresh.hits);
    });
  }
});

describe('the_wild_hunt.ts, the sweep: Quiver\'s pairs of volley and body in the slot (the_wild_hunt.ts l.135 to l.137, l.191 to l.194)', () => {
  it('the Quiver at its last rank, a lone body over the knight\'s place, the first volley watched to the end of its flight: Quiver\'s arrows hit the body `quiver_extra_same_target_cap` times in all though they lie on it tick after tick, the slot holds that volley\'s pairs while one of its arrows flies, and none after', () => {
    const fx = quivered(hunt());
    const d = fx.state.build.derived;
    const share = d.more['quiverHitShare']!;
    expect(d.extraCount).toBeGreaterThan(cap);
    expect([dive, dive * share].some((x) => same(x, arrow * share))).toBe(false);
    // The premise: the volley is spent before the next one starts, and a body out of every reach is laid first, so
    // that the body's number is not the volley's.
    const spent = looseAt(fx) + flight(fx) + SPARE;
    expect(spent).toBeLessThan(period(fx));
    const decoy = ahead(fx, -(range + reach));
    const foe = ahead(fx, body * HALF);
    foe.hurtRadius = body;
    const pairs = () => (fx.slot.own['quiver'] ?? []) as [number, number][];
    run(fx, looseAt(fx) + 1, liftMarks);
    const shot = volleys(fx);
    expect(foe.id).not.toBe(shot);
    expect(flying(fx).filter((a) => a.extra && a.shot === shot)).toHaveLength(d.extraCount);
    expect(pairs()).toEqual(Array.from({ length: cap }, () => [shot, foe.id]));
    for (let i = looseAt(fx) + 1; i < spent; i++) {
      run(fx, 1, liftMarks);
      if (flying(fx).length > 0) expect(pairs(), `tick ${fx.state.clock.tick - 1}`).toEqual(Array.from({ length: cap }, () => [shot, foe.id]));
    }
    expect(volleys(fx)).toBe(shot);
    expect(flying(fx)).toEqual([]);
    expect(pairs()).toEqual([]);
    expect(took(fx, foe, arrow * share * d.damageMult)).toHaveLength(cap);
    expect(took(fx, foe, arrow * d.damageMult)).toHaveLength(arrows);
    expect(fx.hits.filter((h) => h.enemyId === decoy.id)).toEqual([]);
  });
});
