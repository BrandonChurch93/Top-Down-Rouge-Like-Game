// Committed Landing, the signature of the Toadback Smuggler (game-plan/boss-cards/LA3-blighted-mire.md l.167 to
// l.172): one describe a line of its card, Sees, Happens, Can do, Never, and the stronger form's line. Every
// expected number is read from the data by its name, never from the signature's file.
//
// Two ways: the signature's seams asked as the role asks them, to prove each answer; and the Smuggler's loop
// run through the role (the last describe), which asks `landing` at R3's lock and lays the ring, to prove
// the ring and the catch are played.
import { describe, expect, it, vi } from 'vitest';
import type { Vec } from '../../../src/sim/contract/index';
import { runner, runnerOwn } from '../../../src/sim/boss/runner';
import type { GoreLane, LandingMark, RunnerKit } from '../../../src/sim/boss/runner';
import { COMMITTED_LANDING, COMMITTED_LANDING_KEY, committedLanding, landingOwn } from '../../../src/sim/boss/runner-la3';
import { NEAR, at, rideTo, roleFixture, standing, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { momentOf, moments } from './helpers';
import type { BossFixture } from './helpers';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule 1 of Dec 4, 2026, 1:22 AM MT, and his word of 3:17 AM MT, by J2's mail of 4:35 AM MT: no test
 * file stands on vitest's own 5,000). These tests ride the role's fixture, not the real loop, and read no
 * carried file; a loaded whole run has made such files many times slower. No number of the game.
 */
const ROLE_FIXTURE_MS = 60_000;
vi.setConfig({ testTimeout: ROLE_FIXTURE_MS });

type F = RoleFixture<RunnerKit>;
type Circle = { kind: 'circle'; x: number; y: number; r: number };
const n = (f: F, name: Parameters<F['data']['number']>[0]) => f.data.number(name);
const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
/** The Mire. */
const LAND = committedLanding().land;

/** The Smuggler: the Runner's role with the Mire's signature. */
function smuggler(strong = false, land = LAND) {
  const sign = committedLanding();
  const f: F = roleFixture((frame) => runner(frame, [sign]), 'Runner', strong, land);
  f.answer = () => true;
  const seams = sign.seams;
  return {
    f,
    sign,
    landing: (lane: GoreLane) => seams.landing!(f.state, f.ctx, f.fight, f.body, lane),
    laid: (ring: boolean) => seams.laid!(f.state, f.ctx, f.fight, f.body, ring),
    tick: () => seams.tick!(f.state, f.ctx, f.fight, f.body),
    shies: () => seams.shies!(f.state, f.ctx, f.fight, f.body),
  };
}
type Smuggler = ReturnType<typeof smuggler>;

/** A lane of the kit's length from a place, at an angle. */
function laneFrom(s: Smuggler, from: Vec, angle: number): GoreLane {
  const end = at(from, angle, s.f.kit.gore.longL);
  return { x0: from.x, y0: from.y, x1: end.x, y1: end.y };
}
/** A lane that ends half the ring's radius out from the ring's middle, running along the wall there. */
function laneAside(s: Smuggler): GoreLane {
  const ring = s.f.fight.ring!;
  const end = at(ring, 0, ring.r / 2);
  const from = at(end, Math.PI / 2, s.f.kit.gore.longL);
  return { x0: from.x, y0: from.y, x1: end.x, y1: end.y };
}
function marked(s: Smuggler, lane = laneAside(s)): LandingMark {
  const mark = s.landing(lane);
  if (mark === null) throw new Error('no end ring at the lock');
  return mark;
}
const zoneOf = (mark: LandingMark) => mark.neutral[0] as Circle;
/** The role's bag put in the opening that follows the charge, as the role's open() lays it, from this tick. */
function land(s: Smuggler): void {
  const bag = runnerOwn(s.f.fight);
  bag.phase = 'opening';
  bag.attack = '';
  bag.from = s.f.state.clock.tick;
  bag.until = bag.from + s.f.ctx.ticks(s.f.kit.openingS);
}
/** One tick of the clock, and the signature's tick as the role asks it first. */
function step(s: Smuggler, count = 1): void {
  for (let i = 0; i < count; i++) {
    s.f.state.clock.tick += 1;
    s.tick();
  }
}
const impactTicks = (s: Smuggler) => s.f.ctx.ticks(n(s.f, 'smuggler.hop.impact_s'));
const openingTicks = (s: Smuggler) => s.f.ctx.ticks(s.f.kit.openingS);

describe('Committed Landing: its place', () => {
  it('is the Runner\'s signature of land 3, under its own key, and lays its state there at the fight\'s start', () => {
    const s = smuggler();
    expect(s.sign).toMatchObject({ land: LAND, role: 'Runner', name: COMMITTED_LANDING, key: COMMITTED_LANDING_KEY });
    expect(landingOwn(s.f.fight)).toMatchObject({ marked: false, caught: false });
    expect(landingOwn(s.f.fight).impact).toBeLessThan(0);
    expect(JSON.parse(JSON.stringify(s.f.fight.own[COMMITTED_LANDING_KEY]))).toEqual(s.f.fight.own[COMMITTED_LANDING_KEY]);
  });
});

describe('Committed Landing: Sees (l.168) and Happens (l.169)', () => {
  it('at R3\'s lock: a ring of smuggler.hop.radius_L at the lane\'s end, a Hit of its own name for smuggler.hop.impact_s', () => {
    const s = smuggler();
    const lane = laneAside(s);
    const mark = marked(s, lane);
    const ring = mark.ring as Circle;
    expect(mark.name).toBe(COMMITTED_LANDING);
    expect(mark.class).toBe('Hit');
    expect(ring.kind).toBe('circle');
    expect(ring.r).toBe(n(s.f, 'smuggler.hop.radius_L'));
    expect({ x: ring.x, y: ring.y }).toEqual({ x: lane.x1, y: lane.y1 });
    expect(mark.lifeS).toBe(n(s.f, 'smuggler.hop.impact_s'));
    expect(landingOwn(s.f.fight).marked).toBe(true);
  });

  it('the neutral tick of the inside approach is on the end ring\'s rim toward the ring\'s middle; the catch zone is smuggler.hop.catch_range_L about it', () => {
    const s = smuggler();
    const lane = laneAside(s);
    const mark = marked(s, lane);
    const ring = mark.ring as Circle;
    const zone = zoneOf(mark);
    const middle = s.f.fight.ring!;
    expect(mark.neutral).toHaveLength(1);
    expect(zone.r).toBe(n(s.f, 'smuggler.hop.catch_range_L'));
    expect(far(zone, ring)).toBeCloseTo(ring.r, 12);
    expect(far(zone, middle)).toBeCloseTo(far(ring, middle) - ring.r, 12);
    expect({ x: landingOwn(s.f.fight).x, y: landingOwn(s.f.fight).y }).toEqual({ x: zone.x, y: zone.y });
  });

  it('with the lane\'s end at the ring\'s very middle the tick is back along the lane', () => {
    const s = smuggler();
    const middle = s.f.fight.ring!;
    const from = at(middle, Math.PI, s.f.kit.gore.longL);
    const mark = marked(s, { x0: from.x, y0: from.y, x1: middle.x, y1: middle.y });
    const zone = zoneOf(mark);
    expect(far(zone, at(middle, Math.PI, (mark.ring as Circle).r))).toBeCloseTo(0, 12);
  });
});

describe('Committed Landing: Can do (l.170)', () => {
  it('the rider in the catch zone after the ring stops hurting, in the standard opening: when it has run out it stands open for the rest of smuggler.hop.open_s from the impact, with no coin, once', () => {
    const s = smuggler();
    const zone = zoneOf(marked(s));
    land(s);
    const impact = s.f.state.clock.tick;
    step(s, impactTicks(s));
    rideTo(s.f, at(zone, 0, zone.r * (1 - NEAR)));
    step(s);
    expect(landingOwn(s.f.fight)).toMatchObject({ caught: true, impact });
    step(s, openingTicks(s) - impactTicks(s) - 1);
    runnerOwn(s.f.fight).phase = 'run';
    const run = s.f.state.clock.tick - impact;
    const shy = s.shies();
    expect(shy).not.toBeNull();
    expect(shy!.openS).toBeCloseTo(n(s.f, 'smuggler.hop.open_s') - run / s.f.data.stepHz, 12);
    expect(s.f.ctx.ticks(shy!.openS) + run).toBe(s.f.ctx.ticks(n(s.f, 'smuggler.hop.open_s')));
    expect(shy!.coins).toBeFalsy();
    expect(s.shies()).toBeNull();
    expect(landingOwn(s.f.fight)).toMatchObject({ marked: false, caught: false });
  });

  it('in the zone only while the ring still hurts, and gone after: no catch', () => {
    const s = smuggler();
    const zone = zoneOf(marked(s));
    land(s);
    rideTo(s.f, { x: zone.x, y: zone.y });
    step(s, impactTicks(s) - 1);
    expect(landingOwn(s.f.fight).caught).toBe(false);
    rideTo(s.f, at(zone, 0, zone.r * (1 + NEAR)));
    step(s, openingTicks(s) - impactTicks(s) + 1);
    runnerOwn(s.f.fight).phase = 'run';
    expect(s.shies()).toBeNull();
  });

  it('just outside the zone through the whole opening: no catch; the zone\'s own line is inside', () => {
    for (const [share, caught] of [[1 + NEAR, false], [1, true]] as const) {
      const s = smuggler();
      const zone = zoneOf(marked(s));
      land(s);
      rideTo(s.f, at(zone, Math.PI / 2, zone.r * share));
      step(s, openingTicks(s));
      expect(landingOwn(s.f.fight).caught, `at ${share} of the range`).toBe(caught);
    }
  });

  it('arriving after the standard opening is too late: an opening the signature itself made is not the standard one', () => {
    const s = smuggler();
    const zone = zoneOf(marked(s));
    land(s);
    step(s, openingTicks(s));
    runnerOwn(s.f.fight).phase = 'run';
    rideTo(s.f, { x: zone.x, y: zone.y });
    step(s);
    expect(landingOwn(s.f.fight).caught).toBe(false);
    expect(s.shies()).toBeNull();
    // A shied opening later, with the rider still there, is not watched.
    marked(s);
    land(s);
    runnerOwn(s.f.fight).shied = true;
    step(s, impactTicks(s) + 1);
    expect(landingOwn(s.f.fight).caught).toBe(false);
    expect(landingOwn(s.f.fight).impact).toBeLessThan(0);
  });
});

describe('Committed Landing: Never (l.171)', () => {
  it('no ring and no special opening once escape has begun: at the lock, and after it', () => {
    const s = smuggler();
    runnerOwn(s.f.fight).leaving = true;
    expect(s.landing(laneAside(s))).toBeNull();
    expect(landingOwn(s.f.fight).marked).toBe(false);

    const late = smuggler();
    const zone = zoneOf(marked(late));
    land(late);
    step(late, impactTicks(late));
    rideTo(late.f, { x: zone.x, y: zone.y });
    runnerOwn(late.f.fight).leaving = true;
    step(late);
    expect(landingOwn(late.f.fight)).toMatchObject({ marked: false, caught: false });
    runnerOwn(late.f.fight).phase = 'run';
    expect(late.shies()).toBeNull();
  });

  it('with no ring marked nothing is watched and nothing is held: an opening of the plain kit stays plain', () => {
    const s = smuggler();
    land(s);
    rideTo(s.f, { ...s.f.body.pos });
    step(s, openingTicks(s));
    expect(landingOwn(s.f.fight)).toMatchObject({ marked: false, caught: false });
    runnerOwn(s.f.fight).phase = 'run';
    expect(s.shies()).toBeNull();
  });

  it('a new lock forgets the last: a catch not yet played is dropped', () => {
    const s = smuggler();
    const zone = zoneOf(marked(s));
    land(s);
    rideTo(s.f, { x: zone.x, y: zone.y });
    step(s, impactTicks(s) + 1);
    expect(landingOwn(s.f.fight).caught).toBe(true);
    marked(s, laneFrom(s, s.f.fight.ring!, 0));
    expect(landingOwn(s.f.fight)).toMatchObject({ marked: true, caught: false });
    expect(landingOwn(s.f.fight).impact).toBeLessThan(0);
  });

  it('"Omit the end ring and special opening if the path around it fails LR29": told that the ring was left out, nothing is marked and nothing is held; told it was laid, the mark stands', () => {
    const s = smuggler();
    const zone = zoneOf(marked(s));
    s.laid(true);
    expect(landingOwn(s.f.fight).marked).toBe(true);
    s.laid(false);
    expect(landingOwn(s.f.fight)).toMatchObject({ marked: false, caught: false });
    land(s);
    rideTo(s.f, { x: zone.x, y: zone.y });
    step(s, openingTicks(s));
    expect(landingOwn(s.f.fight).caught).toBe(false);
    runnerOwn(s.f.fight).phase = 'run';
    expect(s.shies()).toBeNull();
  });
});

describe('Committed Landing, through the role', () => {
  const bag = (s: Smuggler) => runnerOwn(s.f.fight);
  /** The rider kept on its heels, inside R3's range, so that the loop's attacks play. */
  const chase = (s: Smuggler) => rideTo(s.f, at(s.f.body.pos, bag(s).head + Math.PI, s.f.kit.gore.withinL / 2));
  const rings = (s: Smuggler) => s.f.state.hazards.filter((h) => h.attack === COMMITTED_LANDING);
  /**
   * The loop run to R3's lock, the rider chasing: the role asks `landing` there. `wayOut` answers the role's
   * way-out checks: left out, every one passes.
   */
  function atLock(strong = false, wayOut: F['answer'] = () => true): { s: Smuggler; zone: Circle | null } {
    const s = smuggler(strong);
    s.f.answer = wayOut;
    until(s.f, () => {
      chase(s);
      return bag(s).phase === 'tell' && bag(s).attack === 'gore';
    }, 'R3\'s tell');
    const laid = bag(s).landing;
    return { s, zone: laid ? (laid.neutral[0] as Circle) : null };
  }
  /** Run to the first tick of the opening after the charge; gives that tick. */
  function toImpact(s: Smuggler): number {
    until(s.f, () => bag(s).phase === 'opening', 'the opening after R3');
    expect(s.f.fight.open).toBe(true);
    return bag(s).from;
  }
  /** How many ticks it stands open from the impact, unbroken. */
  function openTicks(s: Smuggler, impact: number): number {
    until(s.f, () => !s.f.fight.open, 'the opening ends');
    return s.f.state.clock.tick - impact;
  }

  it('the role lays the end ring at R3\'s lock: told through the lane\'s tell and travel, a Hit live from the charge\'s arrival for smuggler.hop.impact_s, then spent', () => {
    for (const strong of [false, true]) {
      const { s, zone } = atLock(strong);
      expect(zone).not.toBeNull();
      expect(landingOwn(s.f.fight).marked).toBe(true);
      expect(rings(s)).toHaveLength(1);
      const ring = rings(s)[0]!;
      const lane = bag(s).lane;
      expect(ring.shape).toEqual({ kind: 'circle', x: lane.x1, y: lane.y1, r: n(s.f, 'smuggler.hop.radius_L') });
      expect(ring).toMatchObject({ class: 'Hit', once: true, ownerId: s.f.body.id, phase: 'tell' });
      expect(zone).toMatchObject({ x: landingOwn(s.f.fight).x, y: landingOwn(s.f.fight).y, r: n(s.f, 'smuggler.hop.catch_range_L') });
      // The rider rides off the lane: the charge runs its whole length.
      rideTo(s.f, at(s.f.fight.ring!, bag(s).aim + Math.PI / 2, s.f.fight.ring!.r / 2));
      until(s.f, () => {
        if (bag(s).phase === 'opening') return true;
        expect(ring.phase).toBe('tell');
        return false;
      }, 'the opening after R3');
      const impact = bag(s).from;
      expect(impact).toBe(s.f.state.clock.tick);
      expect(ring.phase).toBe('live');
      let live = 0;
      until(s.f, () => {
        if (ring.phase !== 'live') return true;
        live += 1;
        return false;
      }, 'the ring stops hurting');
      expect(live).toBe(impactTicks(s));
      expect(ring.phase).toBe('spent');
      expect(landingOwn(s.f.fight).impact).toBe(impact);
    }
  });

  it('"cannot catch the rider a second time after a lane hit" (l.169): the lane spent by its hit before the arrival, the ring never hurts', () => {
    const { s } = atLock();
    const ring = rings(s)[0]!;
    until(s.f, () => bag(s).phase === 'strike', 'the charge');
    for (const h of standing(s.f)) if (h.id === bag(s).hazards[0]) h.phase = 'spent';
    until(s.f, () => {
      expect(ring.phase).not.toBe('live');
      return bag(s).phase === 'opening';
    }, 'the opening after R3');
    expect(ring.phase).toBe('spent');
  });

  it('the rider comes to the inside tick after the ring stops hurting: it stands open, unbroken, for smuggler.hop.open_s in all from the impact, and spills nothing more', () => {
    const { s, zone } = atLock();
    const impact = toImpact(s);
    const spilt = bag(s).spilt;
    for (let i = 0; i < impactTicks(s); i++) tick(s.f);
    rideTo(s.f, { x: zone!.x, y: zone!.y });
    expect(openTicks(s, impact)).toBe(s.f.ctx.ticks(n(s.f, 'smuggler.hop.open_s')));
    expect(bag(s).spilt).toBe(spilt);
    expect(landingOwn(s.f.fight).marked).toBe(false);
    // Then the chase resumes: the next loop's first attack is told.
    until(s.f, () => {
      chase(s);
      return bag(s).phase === 'tell';
    }, 'the next tell');
  });

  it('the rider stays away from the tick: the opening is the kit\'s own and no longer', () => {
    const { s, zone } = atLock();
    const impact = toImpact(s);
    rideTo(s.f, at(zone!, 0, zone!.r * (1 + NEAR) + far(zone!, s.f.body.pos)));
    expect(far(s.f.state.rider.pos, zone!)).toBeGreaterThan(zone!.r);
    expect(openTicks(s, impact)).toBe(openingTicks(s));
  });

  it('no way out of lane and ring together (LR29, l.171): the lane is laid alone, no ring, and the rider at the very place gets the kit\'s opening', () => {
    const { s, zone } = atLock(false, (marks) => marks.length < 2);
    expect(zone).toBeNull();
    expect(bag(s).attack).toBe('gore');
    expect(rings(s)).toHaveLength(0);
    expect(landingOwn(s.f.fight).marked).toBe(false);
    const impact = toImpact(s);
    rideTo(s.f, { ...s.f.body.pos });
    expect(openTicks(s, impact)).toBe(openingTicks(s));
    expect(rings(s)).toHaveLength(0);
  });

  it('escape begun before the charge arrives (l.171): the ring is spent with no hurt and no special opening is held', () => {
    const { s } = atLock();
    const ring = rings(s)[0]!;
    bag(s).leaving = true;
    const limit = s.f.ctx.ticks(s.f.kit.gore.tellS + s.f.kit.gore.travelS + s.f.kit.openingS) * 2;
    for (let k = 0; k < limit && bag(s).phase !== 'gone'; k++) {
      tick(s.f);
      expect(ring.phase).not.toBe('live');
    }
    expect(ring.phase).toBe('spent');
    expect(landingOwn(s.f.fight)).toMatchObject({ marked: false, caught: false });
  });

  it('in another land the same Runner lays no ring at R3\'s lock', () => {
    const s = smuggler(false, LAND - 1);
    until(s.f, () => {
      chase(s);
      return bag(s).phase === 'tell' && bag(s).attack === 'gore';
    }, 'R3\'s tell');
    expect(bag(s).landing).toBeNull();
    expect(rings(s)).toHaveLength(0);
  });

  it('the stronger form holds the same catch after its R3 (l.172)', () => {
    const { s, zone } = atLock(true);
    const impact = toImpact(s);
    for (let i = 0; i < impactTicks(s); i++) tick(s.f);
    rideTo(s.f, { x: zone!.x, y: zone!.y });
    expect(openTicks(s, impact)).toBe(s.f.ctx.ticks(n(s.f, 'smuggler.hop.open_s')));
  });
});

describe('Committed Landing, its moment said (src/sim/boss/beats.ts, rule 3 of the seam)', () => {
  const bag = (s: Smuggler) => runnerOwn(s.f.fight);
  const chase = (s: Smuggler) => rideTo(s.f, at(s.f.body.pos, bag(s).head + Math.PI, s.f.kit.gore.withinL / 2));
  const rings = (s: Smuggler) => s.f.state.hazards.filter((h) => h.attack === COMMITTED_LANDING);
  /** The moment the data keys to the Smuggler whose cue the plan words so (game-plan/sound/cues.tsv), and the ticks it was said on. */
  const cue = (s: Smuggler, words: RegExp) => momentOf(s.f as unknown as BossFixture, words);
  const saidAt = (s: Smuggler, moment: string) => moments(s.f as unknown as BossFixture, moment).map((m) => m.tick);
  const SLAP = /landing or hit of Committed Landing/;
  /** The loop run to R3's lock, the rider chasing. */
  function atLock(wayOut: F['answer'] = () => true): Smuggler {
    const s = smuggler();
    s.f.answer = wayOut;
    until(s.f, () => {
      chase(s);
      return bag(s).phase === 'tell' && bag(s).attack === 'gore';
    }, 'R3\'s tell');
    return s;
  }

  it('the belly slap: said once, on the tick the end ring comes down (the opening\'s first tick), not through the tell and the charge and not after', () => {
    const s = atLock();
    const slap = cue(s, SLAP);
    const ring = rings(s)[0]!;
    rideTo(s.f, at(s.f.fight.ring!, bag(s).aim + Math.PI / 2, s.f.fight.ring!.r / 2));
    until(s.f, () => {
      if (bag(s).phase === 'opening') return true;
      expect(saidAt(s, slap)).toEqual([]);
      return false;
    }, 'the opening after R3');
    const impact = s.f.state.clock.tick;
    expect(ring.phase).toBe('live');
    expect(impact).toBe(ring.liveAt);
    expect(saidAt(s, slap)).toEqual([impact]);
    until(s.f, () => {
      chase(s);
      return bag(s).phase === 'tell';
    }, 'the next tell');
    expect(saidAt(s, slap)).toEqual([impact]);
  });

  it('it lands all the same after a lane hit (l.169): said on the tick it comes down, the ring never hurting', () => {
    const s = atLock();
    const slap = cue(s, SLAP);
    const ring = rings(s)[0]!;
    until(s.f, () => bag(s).phase === 'strike', 'the charge');
    for (const h of standing(s.f)) if (h.id === bag(s).hazards[0]) h.phase = 'spent';
    until(s.f, () => bag(s).phase === 'opening', 'the opening after R3');
    expect(ring.phase).toBe('spent');
    expect(saidAt(s, slap)).toEqual([ring.liveAt]);
    expect(s.f.state.clock.tick).toBe(ring.liveAt);
  });

  it('no Committed Landing, no slap: the ring left out for want of a way out (l.171), and the escape begun before it lands', () => {
    const bare = atLock((marks) => marks.length < 2);
    const slap = cue(bare, SLAP);
    expect(rings(bare)).toHaveLength(0);
    until(bare.f, () => bag(bare).phase === 'opening', 'the opening after R3');
    until(bare.f, () => !bare.f.fight.open, 'the opening ends');
    expect(saidAt(bare, slap)).toEqual([]);

    const gone = atLock();
    bag(gone).leaving = true;
    const limit = gone.f.ctx.ticks(gone.f.kit.gore.tellS + gone.f.kit.gore.travelS + gone.f.kit.openingS) * 2;
    for (let k = 0; k < limit && bag(gone).phase !== 'gone'; k++) tick(gone.f);
    expect(saidAt(gone, slap)).toEqual([]);
  });
});
