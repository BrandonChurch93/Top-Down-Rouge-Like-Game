// The Giant Boar Raider at 5:00 (ENEMIES-bosses.md section 3, card G1; the card "Giant Hook" of
// ENEMIES-behaviours.md): its loop in ticks, the Hook's cone, the Warcry's band and helpers, its opening.
// Every expected number is read from the data (the settings, the card's measures) or the plan's line.
import { describe, expect, it, vi } from 'vitest';
import { NEAR, at, bodyOfBehaviour, bossBody, bossFixture, enter, events, hazard, hit, hookMeasure, inside, own, phaseLog, planNumber, radians, rideRound, rideTo, tick, untilPhase } from './helpers';
import type { BossFixture } from './helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). The tests play the boss's fixture,
 * not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** A hit a test builds: any amount under the boss's health; no number of the game. */
const HIT = 10;

/** The giant in the ring with the rider standing inside the Hook's range. */
function giantInRange(): BossFixture {
  const f = bossFixture();
  enter(f, 0);
  rideRound(f, hookMeasure('When', 'L') / 2, Math.PI);
  return f;
}

describe('the loop of the Giant Boar Raider', () => {
  it('plays Hook, rest, Hook, rest, Warcry Rally, opening, each for the ticks of its card; the first loop tells longer', () => {
    const f = giantInRange();
    const T = (s: number) => f.ctx.ticks(s);
    const n = f.data.number;
    const extra = n('boss_first_loop_extra_tell_s');
    const rest = T(f.data.numbers('boss_rest_by_land_s')[f.state.meta.level.land - 1]!);
    const hook = (more: number): [string, string, number][] => [
      ['tell', 'hook', T(hookMeasure('Tell', 's') + more)],
      ['strike', 'hook', T(hookMeasure('Strike', 's'))],
      ['recovery', 'hook', T(hookMeasure('Recovery', 's'))],
    ];
    const loop = (more: number): [string, string, number][] => [
      ...hook(more),
      ['rest', 'hook', rest],
      ...hook(more),
      ['rest', 'hook', rest],
      ['tell', 'warcry', T(planNumber('giant.warcry.tell_s') + more)],
      ['strike', 'warcry', T(planNumber('giant.warcry.strike_s'))],
      ['recovery', 'warcry', T(planNumber('giant.warcry.recovery_s'))],
      ['opening', 'warcry', T(n('boss_opening_s'))],
    ];
    const expected: [string, string, number][] = [['entry', '', T(planNumber('giant.entry_s'))], ...loop(extra), ...loop(0)];
    const log = phaseLog(f, () => own(f).loop === 2);
    expect(log.map((p) => [p.phase, p.attack, p.ticks])).toEqual(expected);
    expect(extra).toBeGreaterThan(0);
  });

  it('walks up at Walk until the rider is in the Hook\'s range, and lays no mark before', () => {
    const f = bossFixture();
    const b = enter(f, 0);
    const range = hookMeasure('When', 'L');
    untilPhase(f, 'approach');
    expect(Math.hypot(b.pos.x - f.state.rider.pos.x, b.pos.y - f.state.rider.pos.y)).toBeGreaterThan(range);
    const before = { ...b.pos };
    tick(f);
    const stride = (f.data.number('speed_walk') * f.data.number('knight_ride_speed_L_s')) / f.data.stepHz;
    expect(Math.hypot(b.pos.x - before.x, b.pos.y - before.y)).toBeCloseTo(stride);
    // Straight at the rider.
    expect(Math.hypot(b.pos.x - f.state.rider.pos.x, b.pos.y - f.state.rider.pos.y)).toBeCloseTo(Math.hypot(before.x - f.state.rider.pos.x, before.y - f.state.rider.pos.y) - stride);
    expect(f.state.hazards).toEqual([]);
    untilPhase(f, 'tell', 'hook');
    expect(Math.hypot(b.pos.x - f.state.rider.pos.x, b.pos.y - f.state.rider.pos.y)).toBeLessThanOrEqual(range);
    expect(f.state.hazards.length).toBe(1);
  });

  it('a weapon\'s slow slows its walk and a stun stops it', () => {
    const f = bossFixture();
    const b = enter(f, 0);
    untilPhase(f, 'approach');
    const stride = (f.data.number('speed_walk') * f.data.number('knight_ride_speed_L_s')) / f.data.stepHz;
    b.slowMult = 1 / 2;
    let before = { ...b.pos };
    tick(f);
    expect(Math.hypot(b.pos.x - before.x, b.pos.y - before.y)).toBeCloseTo(stride / 2);
    b.stunUntil = f.state.clock.tick + 2;
    before = { ...b.pos };
    tick(f);
    expect(b.pos).toEqual(before);
  });
});

describe('the Giant Hook', () => {
  it('is a cone from the front edge of the body, of the reach and the angle of its card, locked at the tell; Hit', () => {
    const f = giantInRange();
    const b = bossBody(f);
    untilPhase(f, 'tell', 'hook');
    const h = hazard(f);
    const aim = Math.atan2(f.state.rider.pos.y - b.pos.y, f.state.rider.pos.x - b.pos.x);
    const reach = hookMeasure('Strike', 'L');
    const half = radians(hookMeasure('Strike', 'degree')) / 2;
    const origin = at(b.pos, aim, f.data.number('enemy_giant_hurt_radius_L'));
    expect(h.owner).toBe('boss');
    expect(h.ownerId).toBe(b.id);
    expect(h.class).toBe('Hit');
    expect(h.phase).toBe('tell');
    expect(h.once).toBe(false);
    expect(h.shape.kind).toBe('sector');
    expect(inside(h.shape, at(origin, aim, reach - NEAR))).toBe(true);
    expect(inside(h.shape, at(origin, aim, reach + NEAR))).toBe(false);
    expect(inside(h.shape, at(origin, aim + half - NEAR, reach / 2))).toBe(true);
    expect(inside(h.shape, at(origin, aim + half + NEAR, reach / 2))).toBe(false);
    expect(inside(h.shape, at(origin, aim - half - NEAR, reach / 2))).toBe(false);
    // The mark never follows the rider after it appears.
    const locked = structuredClone(h.shape);
    rideRound(f, hookMeasure('When', 'L') / 2, 0);
    untilPhase(f, 'strike', 'hook');
    expect(h.shape).toEqual(locked);
  });

  it('cannot hurt through its tell, is live for the ticks of its strike, and is spent after', () => {
    const f = giantInRange();
    untilPhase(f, 'tell', 'hook');
    const h = hazard(f);
    const strike = f.ctx.ticks(hookMeasure('Strike', 's'));
    expect(h.endAt - h.liveAt).toBe(strike);
    while (f.state.clock.tick < h.liveAt - 1) {
      tick(f);
      expect(h.phase).toBe('tell');
    }
    for (let i = 0; i < strike; i++) {
      tick(f);
      expect(h.phase).toBe('live');
    }
    tick(f);
    expect(h.phase).toBe('spent');
    expect(f.state.clock.tick).toBe(h.endAt);
  });
});

describe('Warcry Rally (card G1)', () => {
  it('its band grows from the giant to the radius of its card over the strike; Hit', () => {
    const f = giantInRange();
    const b = bossBody(f);
    untilPhase(f, 'tell', 'warcry');
    const h = hazard(f);
    const radius = planNumber('giant.warcry.radius_L');
    expect(h.class).toBe('Hit');
    expect(h.shape).toEqual({ kind: 'ring', x: b.pos.x, y: b.pos.y, rInner: 0, rOuter: radius });
    untilPhase(f, 'strike', 'warcry');
    const n = h.endAt - h.liveAt;
    let last = 0;
    for (let i = 1; i <= n; i++) {
      expect(h.phase).toBe('live');
      const s = h.shape as { kind: 'ring'; rInner: number; rOuter: number };
      expect(s.rOuter).toBeCloseTo((radius * i) / n);
      expect(s.rOuter).toBeGreaterThan(last);
      expect(s.rOuter - s.rInner).toBeLessThanOrEqual(planNumber('shared.band_L') + NEAR);
      last = s.rOuter;
      tick(f);
    }
    expect(last).toBeCloseTo(radius);
    expect(h.phase).toBe('spent');
  });

  it('calls its own regular kind up to the cap of card G1, through enemies.spawn, at marks on the ring wall clear of the rider', () => {
    const f = giantInRange();
    untilPhase(f, 'tell', 'warcry');
    expect(f.calls.spawned).toEqual([]);
    untilPhase(f, 'strike', 'warcry');
    const cap = planNumber('giant.warcry.helper_cap');
    const ring = f.state.boss!.ring!;
    expect(f.calls.spawned.length).toBe(cap);
    const swarmer = bodyOfBehaviour(f.state.meta.level.land, 'Swarmer');
    const places = new Set<string>();
    for (const s of f.calls.spawned) {
      expect(s.body).toBe(swarmer);
      expect(s.form).toBe('helper');
      expect(s.hp).toBeNull();
      expect(s.slot).toBe(-1);
      expect(Math.hypot(s.pos.x - ring.x, s.pos.y - ring.y)).toBeCloseTo(ring.r);
      expect(Math.hypot(s.pos.x - f.state.rider.pos.x, s.pos.y - f.state.rider.pos.y)).toBeGreaterThanOrEqual(f.data.number('boss_helper_clearance_L'));
      places.add(`${s.pos.x.toFixed(3)}/${s.pos.y.toFixed(3)}`);
    }
    expect(places.size).toBe(cap);
    expect(f.state.enemies.filter((e) => e.form === 'helper').length).toBe(cap);
  });

  it('a helper is as strong as a regular arriving at that moment: the growth of the clock, the level and the land', () => {
    const f = giantInRange();
    const level = f.data.level(f.state.meta.start.level);
    f.state.clock.wave = f.ctx.ticks(level.fights[0]!.atS);
    untilPhase(f, 'strike', 'warcry');
    const n = f.data.number;
    const expected = (1 + n('hp_clock_growth') * (level.fights[0]!.atS / level.lengthS)) * (1 + n('level_hp_step') * (level.level - 1)) * (1 + n('land_hp_step') * (level.land - 1));
    for (const s of f.calls.spawned) expect(s.hpMult).toBeCloseTo(expected);
    expect(expected).toBeGreaterThan(1);
  });

  it('the next cry only fills the places of the helpers that are gone', () => {
    const f = giantInRange();
    untilPhase(f, 'strike', 'warcry');
    const cap = planNumber('giant.warcry.helper_cap');
    const helpers = f.state.enemies.filter((e) => e.form === 'helper');
    // The rider kills two of them (the stub of the enemies marks a body gone).
    helpers[0]!.gone = true;
    helpers[1]!.gone = true;
    untilPhase(f, 'opening');
    untilPhase(f, 'strike', 'warcry');
    expect(f.calls.spawned.length).toBe(cap + 2);
    expect(f.state.enemies.filter((e) => e.form === 'helper' && !e.gone).length).toBe(cap);
  });

  it('only the Warcry calls helpers: with places free under the cap and the cry\'s marks still kept, the Hook that strikes after it bears none', () => {
    // Lot 6 of the sweep (the lead's bb57): a strike of any card that called helpers stood green.
    const f = giantInRange();
    untilPhase(f, 'strike', 'warcry');
    const cap = planNumber('giant.warcry.helper_cap');
    expect(f.calls.spawned.length).toBe(cap);
    // The rider kills two of them (the stub of the enemies marks a body gone): two places are free.
    const helpers = f.state.enemies.filter((e) => e.form === 'helper');
    helpers[0]!.gone = true;
    helpers[1]!.gone = true;
    untilPhase(f, 'opening');
    untilPhase(f, 'strike', 'hook');
    // The clause is no empty one: the marks the cry was told by are still in the giant's own.
    expect(own(f).marks.length).toBe(cap);
    expect(f.calls.spawned.length).toBe(cap);
    untilPhase(f, 'recovery', 'hook');
    expect(f.calls.spawned.length).toBe(cap);
    expect(f.state.enemies.filter((e) => e.form === 'helper' && !e.gone).length).toBe(cap - 2);
  });

  it('the rider beside a mark at the strike: six enter, each on the ring wall, each at least boss_helper_clearance_L from him; the helper of that mark enters at the nearest such point of the wall', () => {
    const f = giantInRange();
    untilPhase(f, 'tell', 'warcry');
    const ring = f.state.boss!.ring!;
    const clear = f.data.number('boss_helper_clearance_L');
    const cap = planNumber('giant.warcry.helper_cap');
    const marks = own(f).marks.map((m) => ({ ...m }));
    const mark = marks[0]!;
    // He stands inside the wall, a little round from the mark toward the next one: well inside the clearance.
    const round = Math.atan2(mark.y - ring.y, mark.x - ring.x) + clear / 4 / ring.r;
    const rider = at(ring, round, ring.r - f.data.number('rider_body_radius_L'));
    rideTo(f, rider);
    expect(Math.hypot(mark.x - rider.x, mark.y - rider.y)).toBeLessThan(clear);
    untilPhase(f, 'strike', 'warcry');
    expect(f.calls.spawned.length).toBe(cap);
    const away = (p: { x: number; y: number }, q: { x: number; y: number }) => Math.hypot(p.x - q.x, p.y - q.y);
    for (const s of f.calls.spawned) {
      expect(away(s.pos, ring)).toBeCloseTo(ring.r);
      expect(away(s.pos, rider)).toBeGreaterThanOrEqual(clear);
    }
    // The other five stand on their marks; the first has slid.
    for (let k = 1; k < marks.length; k++) expect(f.calls.spawned[k]!.pos).toEqual(marks[k]);
    const slid = f.calls.spawned[0]!.pos;
    expect(slid).not.toEqual(mark);
    // It stands just the clearance from him, and on the mark's side of him: the nearer of the two such points.
    expect(away(slid, rider)).toBeCloseTo(clear);
    const turn = (p: { x: number; y: number }) => Math.atan2(p.y - ring.y, p.x - ring.x);
    expect(Math.sign(turn(slid) - round)).toBe(Math.sign(turn(mark) - round));
    const other = at(ring, round + (round - turn(slid)), ring.r);
    expect(away(other, rider)).toBeCloseTo(clear);
    expect(away(slid, mark)).toBeLessThan(away(other, mark));
    // No two enter at one place.
    expect(new Set(f.calls.spawned.map((s) => `${s.pos.x.toFixed(3)}/${s.pos.y.toFixed(3)}`)).size).toBe(cap);
  });

  it('the rider on a mark at the strike: six still enter, each at least the clearance from him', () => {
    const f = giantInRange();
    untilPhase(f, 'tell', 'warcry');
    const ring = f.state.boss!.ring!;
    const mark = { ...own(f).marks[0]! };
    rideTo(f, mark);
    untilPhase(f, 'strike', 'warcry');
    expect(f.calls.spawned.length).toBe(planNumber('giant.warcry.helper_cap'));
    for (const s of f.calls.spawned) {
      expect(Math.hypot(s.pos.x - ring.x, s.pos.y - ring.y)).toBeCloseTo(ring.r);
      expect(Math.hypot(s.pos.x - mark.x, s.pos.y - mark.y)).toBeGreaterThanOrEqual(f.data.number('boss_helper_clearance_L'));
    }
  });

  it('on this ring a point of the wall the clearance from the rider always exists: the ring is wider than the clearance, so no helper goes uncalled for want of a place', () => {
    const f = giantInRange();
    // The point of the wall farthest from a rider inside the ring is at least the ring's radius from him.
    expect(f.data.number('boss_arena_radius_L')).toBeGreaterThan(f.data.number('boss_helper_clearance_L'));
    // And no two marks can be inside the clearance of one rider: neighbours stand farther apart than twice it.
    untilPhase(f, 'tell', 'warcry');
    const marks = own(f).marks;
    for (let k = 0; k < marks.length; k++) {
      const a = marks[k]!;
      const b = marks[(k + 1) % marks.length]!;
      expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(f.data.number('boss_helper_clearance_L') * 2);
    }
  });
});

describe('the opening of the giant', () => {
  it('an open giant takes open_bonus_giant more, and none outside its opening', () => {
    const f = giantInRange();
    untilPhase(f, 'tell', 'hook');
    expect(f.state.boss!.open).toBe(false);
    expect(hit(f, HIT)).toEqual({ dealt: HIT, killed: false });
    untilPhase(f, 'opening');
    expect(f.state.boss!.open).toBe(true);
    expect(f.state.boss!.openUntil).toBe(f.state.clock.tick + f.ctx.ticks(f.data.number('boss_opening_s')));
    const before = bossBody(f).hp;
    const result = hit(f, HIT);
    expect(result.dealt).toBeCloseTo(HIT * (1 + f.data.number('open_bonus_giant')));
    // The event of the hit tells what the boss lost, the opening's bonus in it.
    const told = events(f, 'enemyHit').at(-1)!;
    expect(told.type === 'enemyHit' && told.amount).toBe(result.dealt);
    expect(bossBody(f).hp).toBeCloseTo(before - result.dealt);
    untilPhase(f, 'tell', 'hook');
    expect(f.state.boss!.open).toBe(false);
    expect(hit(f, HIT).dealt).toBe(HIT);
    expect(events(f, 'bossOpen').map((e) => (e.type === 'bossOpen' ? e.open : null))).toEqual([true, false]);
  });
});
