// Cracked Step Plates, the signature of the Breaker of Ashen Citadel (land 6):
// game-plan/boss-cards/LA6-ashen-citadel.md l.27 to l.31. The crack a Charge leaves, its hot time and its
// cooling, the plates a told Smash lies over, the shatter and the open stagger in the recovery's place.
// Every expected number is read from the settings or off the kit's cards.
import { describe, expect, it, vi } from 'vitest';
import { landMult, levels } from '../../../src/data/index';
import type { SettingName } from '../../../src/data/index';
import { boss } from '../../../src/sim/boss/index';
import { CRACKED_STEP_PLATES_KEY, crackedStepPlates, platesOwn } from '../../../src/sim/boss/breaker-la6';
import type { Crack } from '../../../src/sim/boss/breaker-la6';
import { addHazard } from '../../../src/sim/contract/index';
import type { Hazard, LevelId, Vec } from '../../../src/sim/contract/index';
import { rider } from '../../../src/sim/rider/index';
import { bossBody, bossFixture, enter, hazard, hit, inside, laneOf, momentOf, moments, own, phaseLog, planNumber, rideTo, tick, until, untilPhase } from './helpers';
import type { BossFixture } from './helpers';
import { landings } from './role-helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). The tests play the boss's fixture,
 * not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

const SIGN = crackedStepPlates();
const LAND = SIGN.land;

/** The Breaker of the land in its ring, plain or stronger: the first such fight of the land. `realRider`: with the real rider module (helpers.ts, `rider: true`). */
function behemoth(strong = false, realRider = false): BossFixture {
  for (const lv of levels.find((l) => l.number === LAND)!.levels) {
    const fight = lv.fights.findIndex((x) => x.role === 'Breaker' && (x.strongerForm === true) === strong);
    if (fight < 0) continue;
    const level: LevelId = `LA${LAND}.${lv.level}`;
    const f = bossFixture(realRider ? { level, rider: true } : { level });
    enter(f, fight);
    expect(own(f).kind).toBe('breaker');
    return f;
  }
  throw new Error(`land ${LAND} has no ${strong ? 'stronger' : 'plain'} Breaker`);
}

function T(f: BossFixture, name: SettingName): number {
  return f.ctx.ticks(f.data.number(name));
}

function cracks(f: BossFixture): Crack[] {
  return platesOwn(f.state.boss!).cracks;
}

function hazardOf(f: BossFixture, crack: Crack): Hazard | undefined {
  return f.state.hazards.find((h) => h.id === crack.hazard);
}

/** The marks of the signature that can hurt now. */
function burning(f: BossFixture): Hazard[] {
  return f.state.hazards.filter((h) => h.attack === SIGN.name && h.phase === 'live');
}

/** The rectangle a crack's mark prints, by its two ends and its half width, as the helpers' laneOf reads a lane's. */
function printedLane(h: Hazard): { x0: number; y0: number; x1: number; y1: number; r: number } {
  const s = h.mark?.kind === 'patch' ? h.mark.shape : undefined;
  if (s === undefined || s.kind !== 'box') throw new Error('the hazard carries no patch as a box');
  return { x0: s.x - s.hx, y0: s.y - s.hy, x1: s.x + s.hx, y1: s.y + s.hy, r: s.w };
}

/** From the Behemoth's middle to the middle of the Smash's ring (card B2). */
function reach(f: BossFixture): number {
  return f.data.number('enemy_boss_hurt_radius_L') + planNumber('breaker.smash.offset_L');
}

/** To the tick a Charge's run is over: its recovery, or the Wall Stun in its place. Gives the lane as it was told. */
function runCharge(f: BossFixture): { x0: number; y0: number; x1: number; y1: number; r: number } {
  untilPhase(f, 'tell', 'charge');
  // The lane is the card's rectangle, which the Charge's hazard carries as its mark (the ruling BUILD-36).
  const lane = laneOf(hazard(f));
  until(f, () => own(f).attack === 'charge' && (own(f).phase === 'recovery' || own(f).phase === 'wallStun'), 'the end of the Charge\'s run');
  return lane;
}

/** The tick the rest before the Smash ends, with the ring's middle where the test wants it: the Behemoth a reach west of it and the rider on it. */
function lockSmash(f: BossFixture, ringAt: Vec): void {
  until(f, () => own(f).phase === 'rest' && own(f).attack === 'charge' && own(f).until - f.state.clock.tick <= 1, 'the last tick of the rest before the Smash');
  const b = bossBody(f);
  b.pos = { x: ringAt.x - reach(f), y: ringAt.y };
  b.prev = { ...b.pos };
  rideTo(f, ringAt);
  tick(f);
  expect(own(f).phase).toBe('tell');
  expect(own(f).attack).toBe('smash');
}

function middle(c: { x0: number; y0: number; x1: number; y1: number }): Vec {
  return { x: (c.x0 + c.x1) / 2, y: (c.y0 + c.y1) / 2 };
}

/** The distance from a place to a lane's middle line. */
function away(c: { x0: number; y0: number; x1: number; y1: number }, p: Vec): number {
  const dx = c.x1 - c.x0;
  const dy = c.y1 - c.y0;
  const t = Math.max(0, Math.min(1, ((p.x - c.x0) * dx + (p.y - c.y0) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(c.x0 + dx * t - p.x, c.y0 + dy * t - p.y);
}

/** A place for the Smash's ring that lies over no crack, with the Behemoth inside the wall. */
function clearOfAll(f: BossFixture): Vec {
  const ring = f.state.boss!.ring!;
  const r = planNumber('breaker.smash.radius_L');
  const STEPS = 16;
  for (let far = STEPS; far > 0; far--) {
    for (let k = 0; k < STEPS; k++) {
      const a = (k / STEPS) * Math.PI * 2;
      const p = { x: ring.x + Math.cos(a) * ((ring.r * far) / STEPS), y: ring.y + Math.sin(a) * ((ring.r * far) / STEPS) };
      if (Math.hypot(p.x - reach(f) - ring.x, p.y - ring.y) > ring.r - bossBody(f).radius) continue;
      if (Math.hypot(p.x - ring.x, p.y - ring.y) > ring.r - f.data.number('rider_body_radius_L')) continue;
      if (cracks(f).every((c) => away(c, p) > r + c.r)) return p;
    }
  }
  throw new Error('no place of the ring is clear of every crack');
}

/** The second loop's Smash, with the first loop's crack long cooled: locked with its ring where `at` says. */
function secondSmash(f: BossFixture, at: (first: Crack) => Vec): Crack {
  untilPhase(f, 'tell', 'charge');
  // The second loop's Charge is told from where the first was, at the rider where he was: the same lane.
  const from = { ...bossBody(f).pos };
  const rider = { ...f.state.rider.pos };
  runCharge(f);
  const first = cracks(f)[0]!;
  until(f, () => own(f).phase === 'opening' && own(f).until - f.state.clock.tick <= 1, 'the last tick of the first loop\'s opening');
  const b = bossBody(f);
  b.pos = { ...from };
  b.prev = { ...from };
  rideTo(f, rider);
  tick(f);
  expect(own(f).loop).toBe(1);
  runCharge(f);
  expect(own(f).phase).toBe('recovery');
  expect(f.state.clock.tick).toBeGreaterThanOrEqual(first.cooledAt);
  lockSmash(f, at(first));
  return first;
}

describe('Cracked Step Plates: the crack (LA6-ashen-citadel.md l.28)', () => {
  it('a Charge leaves its lane as a crack as its run ends: a Graze that stays, live at once for behemoth.crack_hot_s', () => {
    const f = behemoth();
    expect(cracks(f)).toEqual([]);
    const lane = runCharge(f);
    expect(cracks(f).length).toBe(1);
    const c = cracks(f)[0]!;
    expect({ x0: c.x0, y0: c.y0, x1: c.x1, y1: c.y1, r: c.r }).toEqual(lane);
    expect(c.hotUntil - f.state.clock.tick).toBe(T(f, 'behemoth.crack_hot_s'));
    expect(c.cooledAt - c.hotUntil).toBe(T(f, 'behemoth.plate_cool_s'));
    const h = hazardOf(f, c)!;
    expect(h.owner).toBe('boss');
    expect(h.ownerId).toBe(bossBody(f).id);
    expect(h.attack).toBe(SIGN.name);
    expect(h.class).toBe('Graze');
    expect(h.phase).toBe('live');
    expect(h.once).toBe(false);
    // The crack is lingering ground that hurts (l.28): its mark says patch, the maker's word of the contract's
    // DANGER_MARK_KINDS (the lead's ruling of Dec 5, 2026, 9:09 AM MT), and prints the Charge's rectangle, a
    // box as before, beyond which it hurts nowhere (lanes.test.ts). It is its cast alone: it has no group.
    // The Charge's own mark, which told the lane, says lane (runCharge reads the lane off it, helpers' laneOf).
    expect(h.mark?.kind).toBe('patch');
    expect(printedLane(h)).toEqual(lane);
    expect(h.group).toBeUndefined();
    expect(h.mark?.from).toBe(f.state.clock.tick);
    // The crack hurts on the rectangle itself, the contract's box (lane.ts, laneTold; the row O779).
    expect(h.shape).toEqual(h.mark?.shape);
    expect(h.shape.kind).toBe('box');
    expect(inside(h.shape, { x: (lane.x0 + lane.x1) / 2, y: (lane.y0 + lane.y1) / 2 })).toBe(true);
    expect(h.liveAt).toBe(f.state.clock.tick);
    expect(h.endAt).toBe(c.hotUntil);
    // The Graze of this level before armour, as the Charge's own mark carried its class's: the class times
    // the two steps times the land's factor on a boss's strikes (BALANCE.md l.260, l.263; raw.test.ts).
    const n = f.data.number;
    const { land, level } = f.state.meta.level;
    const lordLevel = f.data.level(f.state.meta.start.level).fights.some((x) => x.row.lord === true);
    const strikes = landMult(lordLevel ? 'lord_hit_land_mult' : 'boss_hit_land_mult', land);
    expect(h.raw).toBeCloseTo(n('graze') * (1 + n('level_dmg_step') * (level - 1)) * (1 + n('land_dmg_step') * (land - 1)) * strikes);
    expect(inside(h.shape, middle(lane))).toBe(true);
  });

  it('"Graze once per second inside" (l.28): the crack carries the clock of lingering ground, the data\'s lingering_ground_every_s', () => {
    const f = behemoth();
    runCharge(f);
    const h = hazardOf(f, cracks(f)[0]!)!;
    expect(h.again).toEqual({ every: T(f, 'lingering_ground_every_s') });
  });

  it('the crack is one mark and no piece of a cast: it carries no group, so its clock is its own (the contract\'s H3; M9\'s floor reads a group as a mark in pieces)', () => {
    const f = behemoth();
    runCharge(f);
    expect(hazardOf(f, cracks(f)[0]!)!.group).toBeUndefined();
  });

  it('a rider held in the crack through its hot time takes the Grazes that clock allows and no more: one as it is laid, then one a clock\'s length', () => {
    const f = behemoth();
    runCharge(f);
    const h = hazardOf(f, cracks(f)[0]!)!;
    const every = T(f, 'lingering_ground_every_s');
    // A clock of one tick could not be told from none.
    expect(every).toBeGreaterThan(1);
    const allowed: number[] = [];
    for (let t = h.liveAt; t < h.endAt; t += every) allowed.push(t);
    expect(allowed).toHaveLength(Math.ceil(T(f, 'behemoth.crack_hot_s') / every));
    // The rider's own reading of a hazard that stays (role-helpers.ts, landings): he touches it on every tick.
    expect(landings([h], h.liveAt, h.endAt, () => [h])).toEqual(allowed);
  });

  it('the next Charge\'s crack has a clock of its own: another mark, the same clock\'s length, no group', () => {
    const f = behemoth();
    runCharge(f);
    const first = hazardOf(f, cracks(f)[0]!)!.id;
    until(f, () => cracks(f).length === 2, 'the next Charge\'s crack');
    const next = hazardOf(f, cracks(f)[1]!)!;
    expect(next.id).not.toBe(first);
    expect(next.again).toEqual({ every: T(f, 'lingering_ground_every_s') });
    expect(next.group).toBeUndefined();
  });

  it('it burns to the end of its hot time and never after: the mark is spent on that tick, and the plate is cooled behemoth.plate_cool_s later', () => {
    const f = behemoth();
    runCharge(f);
    const c = cracks(f)[0]!;
    const h = hazardOf(f, c)!;
    until(f, () => f.state.clock.tick === c.hotUntil - 1, 'the last tick of the hot time');
    expect(h.phase).toBe('live');
    tick(f);
    expect(h.phase).toBe('spent');
    expect(c.hazard).toBe(-1);
    until(f, () => f.state.clock.tick === c.cooledAt, 'the plate cooled');
    expect(burning(f)).toEqual([]);
    expect(cracks(f)).toContain(c);
  });

  it('a Charge that ends in the ring wall leaves its crack too', () => {
    const f = behemoth();
    const ring = f.state.boss!.ring!;
    untilPhase(f, 'recovery', 'charge');
    // The second loop's Charge, told from near the east wall at a rider beyond it on the same line.
    until(f, () => own(f).phase === 'opening' && own(f).until - f.state.clock.tick <= 1, 'the last tick of the opening');
    const b = bossBody(f);
    b.pos = { x: ring.x, y: ring.y };
    b.prev = { ...b.pos };
    rideTo(f, { x: ring.x + ring.r - f.data.number('rider_body_radius_L'), y: ring.y });
    const before = cracks(f).length;
    until(f, () => own(f).phase === 'wallStun', 'the Wall Stun');
    expect(own(f).attack).toBe('charge');
    expect(cracks(f).length).toBe(before + 1);
    expect(hazardOf(f, cracks(f)[before]!)!.phase).toBe('live');
  });

  it('the Smash and the Quake Stomp leave none', () => {
    const f = behemoth();
    runCharge(f);
    untilPhase(f, 'opening');
    expect(cracks(f).length).toBe(1);
  });

  it('the runs of a Twin Charge are card B4\'s and leave none', () => {
    const f = behemoth(true);
    runCharge(f);
    until(f, () => own(f).attack === 'twin' && own(f).phase === 'tell', 'the Twin Charge');
    const before = cracks(f).length;
    untilPhase(f, 'opening');
    expect(cracks(f).length).toBe(before);
  });
});

describe('Cracked Step Plates: the shatter (l.29)', () => {
  it('a Smash locked with its ring over a cooled plate marks it; as the strike ends the plate is gone and the recovery is the open stagger, behemoth.armour_break_open_s long', () => {
    const f = behemoth();
    const first = secondSmash(f, (c) => middle(c));
    expect(first.flash).toBe(true);
    // The second loop's own crack is not cooled: it is no plate yet.
    const second = cracks(f)[1]!;
    expect(f.state.clock.tick).toBeLessThan(second.cooledAt);
    expect(second.flash).toBe(false);
    untilPhase(f, 'strike', 'smash');
    expect(cracks(f)).toContain(first);
    untilPhase(f, 'recovery', 'smash');
    const from = f.state.clock.tick;
    expect(cracks(f)).toEqual([second]);
    expect(platesOwn(f.state.boss!).calm).toBe(true);
    const long = T(f, 'behemoth.armour_break_open_s');
    expect(long).toBeGreaterThan(f.ctx.ticks(planNumber('breaker.smash.recovery_s')));
    expect(own(f).until).toBe(from + long);
    expect(f.state.boss!.open).toBe(true);
    expect(f.state.boss!.openUntil).toBe(from + long);
    until(f, () => f.state.clock.tick === from + long - 1, 'the last tick of the stagger');
    expect(own(f).phase).toBe('recovery');
    const amount = bossBody(f).hp / 4;
    expect(hit(f, amount).dealt).toBeCloseTo(amount * (1 + f.data.number('open_bonus_boss')));
    tick(f);
    expect(own(f).phase).toBe('rest');
    expect(f.state.boss!.open).toBe(false);
    // Nothing of the shatter hurts (l.31).
    expect(burning(f)).toEqual([]);
  });

  it('a plate that is not yet cooled at the lock is not marked: the Smash is the plain one and the crack stays', () => {
    const f = behemoth();
    runCharge(f);
    const c = cracks(f)[0]!;
    lockSmash(f, middle(c));
    expect(f.state.clock.tick).toBeLessThan(c.cooledAt);
    expect(c.flash).toBe(false);
    untilPhase(f, 'recovery', 'smash');
    expect(own(f).until - f.state.clock.tick).toBe(f.ctx.ticks(planNumber('breaker.smash.recovery_s')));
    expect(cracks(f)).toEqual([c]);
    expect(platesOwn(f.state.boss!).calm).toBe(false);
  });

  it('a Smash whose ring lies over no plate is the plain one', () => {
    const f = behemoth();
    const first = secondSmash(f, () => clearOfAll(f));
    expect(first.flash).toBe(false);
    untilPhase(f, 'recovery', 'smash');
    expect(own(f).until - f.state.clock.tick).toBe(f.ctx.ticks(planNumber('breaker.smash.recovery_s')));
    expect(cracks(f)).toContain(first);
  });

  it('the ring\'s edge over the plate\'s edge is enough, and a hair clear of it is not', () => {
    const r = planNumber('breaker.smash.radius_L');
    for (const [gap, flash] of [[-1, true], [1, false]] as const) {
      const f = behemoth();
      // The ring's middle square off the plate's middle, the two edges apart by a hundredth of the ring's radius, or lapped by it.
      const first = secondSmash(f, (c) => {
        const m = middle(c);
        const long = Math.hypot(c.x1 - c.x0, c.y1 - c.y0);
        const off = r + c.r + (gap * r) / 100;
        return { x: m.x - ((c.y1 - c.y0) / long) * off, y: m.y + ((c.x1 - c.x0) / long) * off };
      });
      // Only the first loop's plate is asked about: the second's crack is not cooled.
      expect(first.flash, flash ? 'lapped' : 'clear').toBe(flash);
    }
  });

  it('a crack still burning at the shatter stops hurting on that tick and cools from it; the next loop\'s crack burns again', () => {
    const f = behemoth();
    secondSmash(f, (c) => middle(c));
    const second = cracks(f)[1]!;
    // The kit's own times let no crack burn as long as to the end of the next Smash (its hot time is over
    // before that strike is): the test holds this one hot past it.
    const again = hazardOf(f, second)!;
    expect(again.phase).toBe('live');
    const strikeEnd = own(f).until + f.ctx.ticks(planNumber('breaker.smash.strike_s'));
    expect(second.hotUntil).toBeLessThan(strikeEnd);
    const late = strikeEnd + T(f, 'behemoth.crack_hot_s');
    second.hotUntil = late;
    second.cooledAt = late + T(f, 'behemoth.plate_cool_s');
    again.endAt = late;
    untilPhase(f, 'recovery', 'smash');
    const now = f.state.clock.tick;
    expect(again.phase).toBe('spent');
    expect(second.hazard).toBe(-1);
    expect(second.hotUntil).toBe(now);
    expect(second.cooledAt).toBe(now + T(f, 'behemoth.plate_cool_s'));
    until(f, () => own(f).loop === 2, 'the third loop');
    expect(platesOwn(f.state.boss!).calm).toBe(false);
    runCharge(f);
    const third = cracks(f)[cracks(f).length - 1]!;
    expect(hazardOf(f, third)!.phase).toBe('live');
  });
});

describe('Cracked Step Plates: what it says (beats.ts, sayMoment; the cues by the plan\'s own names)', () => {
  const HISS = /hissing magma crack/;
  const BREAK = /loud stone armour crack/;

  it('the hiss on the tick a Charge leaves its crack, once a crack, and none for the Smash or the Quake Stomp', () => {
    const f = behemoth();
    const hiss = momentOf(f, HISS);
    runCharge(f);
    const first = f.state.clock.tick;
    expect(cracks(f)).toHaveLength(1);
    expect(moments(f, hiss)).toEqual([{ moment: hiss, tick: first }]);
    until(f, () => own(f).loop === 1, 'the second loop');
    expect(moments(f, hiss)).toEqual([{ moment: hiss, tick: first }]);
    expect(moments(f, momentOf(f, BREAK))).toEqual([]);
  });

  it('the armour\'s crack on the tick the plate shatters, once; a Smash over no plate says none', () => {
    const f = behemoth();
    const crack = momentOf(f, BREAK);
    secondSmash(f, (c) => middle(c));
    untilPhase(f, 'strike', 'smash');
    expect(moments(f, crack)).toEqual([]);
    untilPhase(f, 'recovery', 'smash');
    const at = f.state.clock.tick;
    expect(platesOwn(f.state.boss!).broke).toBe(true);
    expect(moments(f, crack)).toEqual([{ moment: crack, tick: at }]);
    until(f, () => own(f).loop === 2, 'the third loop');
    expect(moments(f, crack)).toEqual([{ moment: crack, tick: at }]);
    const g = behemoth();
    lockSmash(g, clearOfAll(g));
    until(g, () => own(g).loop === 1, 'the second loop');
    expect(moments(g, momentOf(g, BREAK))).toEqual([]);
  });

  it('a crack laid cooling, in the loop of a shatter, hisses nothing (the PICK of breaker-la6.ts)', () => {
    const f = behemoth();
    const hiss = momentOf(f, HISS);
    // The kit's loop runs its Charge before its Smash: no Charge follows a shatter in its own loop. The test
    // lays the loop's calm itself, as a shatter leaves it.
    platesOwn(f.state.boss!).calm = true;
    runCharge(f);
    expect(cracks(f)).toHaveLength(1);
    expect(cracks(f)[0]!.hazard).toBe(-1);
    expect(moments(f, hiss)).toEqual([]);
  });
});

describe('Cracked Step Plates: what ends it', () => {
  // The lead's ruling of Dec 11, 2026, 2:14 PM MT (bb80 (3); the keeper's row O3173): "the burning cracks of
  // the Breaker of Land 6 STAY at a Rise again. A floor that burns on the clock of lingering ground is
  // lingering ground; the plan keeps it and takes only its hurt, for the safety window; attacks in flight and
  // marks alone are cleared" (ENEMIES-bosses.md l.196, "Lingering pools, clouds and caltrop patches stay but
  // cannot hurt during the safety window"; LR34, LEAD-RULINGS.md l.60).
  it('a Rise again leaves the burning crack lying: it keeps its hot time and its cooling, and burns to the end it had; a cooled plate stays', () => {
    const f = behemoth();
    runCharge(f);
    const c = cracks(f)[0]!;
    const h = hazardOf(f, c)!;
    const { hotUntil, cooledAt } = c;
    // Hot time is left beyond the rise, or the test would hold nothing.
    expect(f.state.clock.tick).toBeLessThan(hotUntil - 1);
    boss.rest!(f.state, f.ctx, f.data.number('revive_boss_rest_s'));
    expect(h.phase).toBe('live');
    expect(c.hazard).toBe(h.id);
    expect(h.endAt).toBe(hotUntil);
    expect(c.hotUntil).toBe(hotUntil);
    expect(c.cooledAt).toBe(cooledAt);
    expect(cracks(f)).toEqual([c]);
    // From there it ends as a crack no rise met ends (the test of l.221 above).
    until(f, () => f.state.clock.tick === hotUntil - 1, 'the last tick of the hot time');
    expect(h.phase).toBe('live');
    tick(f);
    expect(h.phase).toBe('spent');
    expect(c.hazard).toBe(-1);
    until(f, () => f.state.clock.tick === cooledAt, 'the plate cooled');
    expect(cracks(f)).toContain(c);
  });

  it('at a Rise again the marks of the boss and its attacks in flight are spent all the same: the floor on the clock of lingering ground alone stays', () => {
    const f = behemoth();
    runCharge(f);
    const h = hazardOf(f, cracks(f)[0]!)!;
    // The test's own marks, each the crack's but for what is named: one in its tell, one in flight that lands
    // once, and one that stays without the clock of lingering ground (a lane that is run, a band that travels).
    const like = (): Omit<Hazard, 'id'> => ({ ...h, shape: { ...h.shape }, own: {} });
    const told = addHazard(f.state, { ...like(), phase: 'tell' });
    const once = addHazard(f.state, { ...like(), once: true });
    const { again: _clock, ...bare } = like();
    const stays = addHazard(f.state, bare);
    expect(h.again).toBeDefined();
    expect(stays.again).toBeUndefined();
    boss.rest!(f.state, f.ctx, f.data.number('revive_boss_rest_s'));
    expect([told.phase, once.phase, stays.phase]).toEqual(['spent', 'spent', 'spent']);
    expect(h.phase).toBe('live');
  });

  it('a crack that stays after the real rider\'s rise lands no Graze in the safety window: each handed to rider.hurt is turned away (l.196 "cannot hurt during the safety window")', () => {
    const f = behemoth(false, true);
    runCharge(f);
    const c = cracks(f)[0]!;
    const h = hazardOf(f, c)!;
    // The test's hand: the knight is felled and holds the Revive's charges; the rise is the real rider's,
    // which calls the boss's rest itself.
    f.state.rider.hp = 0;
    f.state.rider.reviveLeft = f.data.number('revive_charges');
    rider.rise(f.state, f.ctx, 'revive');
    expect(h.phase).toBe('live');
    expect(f.state.rider.safetyUntil).toBeGreaterThanOrEqual(c.hotUntil);
    const hp = f.state.rider.hp;
    let handed = 0;
    while (f.state.clock.tick < c.hotUntil) {
      expect(h.phase).toBe('live');
      // As the rider's step 10 hands a mark's hit on: the crack's class and damage, from the Behemoth.
      const out = rider.hurt(f.state, f.ctx, { class: h.class, raw: h.raw!, attack: h.attack, from: h.ownerId, contact: false });
      expect(out.landed).toBe(false);
      handed += 1;
      tick(f);
    }
    expect(handed).toBeGreaterThan(0);
    expect(f.state.rider.hp).toBe(hp);
    expect(h.phase).toBe('spent');
  });

  // The keeper's row O3200 (the cards and chests builder's reading of Dec 11, 2026, 4:31 PM MT): a shatter
  // cools the active cracks "for the rest of that loop" (LA6-ashen-citadel.md l.29), and at a Rise again the
  // boss "starts its loop again from the first attack" (ENEMIES-bosses.md l.196): the loop begun at the rise
  // is a new loop, and the calm of the shatter ends with the loop the rise cut short.
  it('a Rise again in the loop of a shatter ends its calm: the Charge of the loop begun anew leaves a crack that burns its whole hot time', () => {
    const f = behemoth();
    secondSmash(f, (c) => middle(c));
    untilPhase(f, 'recovery', 'smash');
    expect(platesOwn(f.state.boss!).calm).toBe(true);
    const loop = own(f).loop;
    boss.rest!(f.state, f.ctx, f.data.number('revive_boss_rest_s'));
    expect(platesOwn(f.state.boss!).calm).toBe(false);
    const before = cracks(f).length;
    runCharge(f);
    // The Charge is the first of the loop the rise began: no opening lay between the shatter and it.
    expect(own(f).loop).toBe(loop);
    expect(cracks(f)).toHaveLength(before + 1);
    const c = cracks(f)[before]!;
    const h = hazardOf(f, c);
    expect(h?.phase).toBe('live');
    expect(c.hotUntil - f.state.clock.tick).toBe(T(f, 'behemoth.crack_hot_s'));
    expect(c.cooledAt - c.hotUntil).toBe(T(f, 'behemoth.plate_cool_s'));
    expect(burning(f)).toEqual([h]);
  });

  it('the cracks and the plates leave the field with the Behemoth', () => {
    const f = behemoth();
    runCharge(f);
    const h = hazardOf(f, cracks(f)[0]!)!;
    expect(hit(f, bossBody(f).hp * 2).killed).toBe(true);
    expect(h.phase).toBe('spent');
    expect(cracks(f)).toEqual([]);
  });

  it('the Breaker of another land leaves no crack', () => {
    const f = bossFixture();
    enter(f, 1);
    expect(f.state.boss!.own[CRACKED_STEP_PLATES_KEY]).toBeUndefined();
    const log = phaseLog(f, () => own(f).loop === 1);
    expect(log.length).toBeGreaterThan(0);
    expect(f.state.hazards.some((h) => h.attack === SIGN.name)).toBe(false);
  });
});
