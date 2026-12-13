// S6 of work/PHASE-1-MAP.md, 3.8: the Siege-Breaker Ogre at 10:00 (ENEMIES-bosses.md 2.1, cards B1 to B3;
// boss-cards/LA1-borderland-keep.md): its loop in ticks, the Charge and its Wall Stun (breaker.wall_stun_s),
// the Smash, the Quake and its gap, Wrong Foot (ogre.wrongfoot_turn_deg, ogre.wrongfoot_window_s,
// ogre.wrongfoot_open_s), and an open boss taking open_bonus_boss.
// Every expected number is read from the settings or from the plan's own line (plan-kit.ts).
import { describe, expect, it, vi } from 'vitest';
import { NEAR, at, bossBody, bossFixture, enter, events, hazard, hit, inside, momentOf, moments, own, phaseLog, planNumber, radians, rideRound, rideTo, tick, until, untilPhase } from './helpers';
import { breakerSeams, breakerSign } from '../../../src/sim/boss/breaker';
import { WRONG_FOOT_KEY, wrongFoot, wrongFootOwn } from '../../../src/sim/boss/breaker-la1';
import { breakerSigns } from '../../../src/sim/boss/roles';
import { bossSignature, levels, views } from '../../../src/data/index';
import type { LevelId } from '../../../src/sim/contract/index';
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

/** The Ogre in the ring; the rider stands at the ring's middle, where the fixture put him. */
function ogre(): BossFixture {
  const f = bossFixture();
  enter(f, 1);
  return f;
}

/** The bearing from the Ogre to the rider. */
function bearing(f: BossFixture): number {
  const b = bossBody(f).pos;
  return Math.atan2(f.state.rider.pos.y - b.y, f.state.rider.pos.x - b.x);
}

function away(f: BossFixture): number {
  const b = bossBody(f).pos;
  return Math.hypot(f.state.rider.pos.x - b.x, f.state.rider.pos.y - b.y);
}

/** Ride round the Ogre for some ticks, turning it by an angle each tick, at the distance the rider is at. */
function circle(f: BossFixture, perTick: number, count: number, stop: () => boolean = () => false): void {
  for (let i = 0; i < count && !stop(); i++) {
    rideRound(f, away(f), bearing(f) + perTick);
    tick(f);
  }
}

describe('the loop of the Siege-Breaker Ogre', () => {
  it('plays Charge, rest, Overhead Smash, rest, Quake Stomp, opening, each for the ticks of its card; the first loop tells longer', () => {
    const f = ogre();
    const T = (s: number) => f.ctx.ticks(s);
    const n = f.data.number;
    const extra = n('boss_first_loop_extra_tell_s');
    const rest = T(f.data.numbers('boss_rest_by_land_s')[f.state.meta.level.land - 1]!);
    // The first Charge runs its whole lane through the ring's middle and stops short of the wall.
    const expected: [string, string, number][] = [
      ['entry', '', T(planNumber('boss.entry_s'))],
      ['tell', 'charge', T(n('breaker.charge.tell_s') + extra)],
      ['strike', 'charge', T(n('breaker.charge.length_L') / n('breaker.charge.pace_L_per_s'))],
      ['recovery', 'charge', T(planNumber('breaker.charge.recovery_s'))],
      ['rest', 'charge', rest],
      ['tell', 'smash', T(n('breaker.smash.tell_s') + extra)],
      ['strike', 'smash', T(planNumber('breaker.smash.strike_s'))],
      ['recovery', 'smash', T(planNumber('breaker.smash.recovery_s'))],
      ['rest', 'smash', rest],
      ['tell', 'quake', T(n('breaker.quake.tell_s') + extra)],
      ['strike', 'quake', T(planNumber('breaker.quake.strike_s'))],
      ['recovery', 'quake', T(planNumber('breaker.quake.recovery_s'))],
      ['opening', 'quake', T(n('boss_opening_s'))],
    ];
    const log = phaseLog(f, () => own(f).loop === 1);
    expect(log.map((p) => [p.phase, p.attack, p.ticks])).toEqual(expected);
    // The second loop tells at the card's plain length.
    untilPhase(f, 'tell', 'charge');
    const h = hazard(f);
    expect(h.liveAt - f.state.clock.tick).toBe(T(n('breaker.charge.tell_s')));
  });

  it('plays a second Charge in the Smash\'s place when the rider is farther than breaker.smash.range_L', () => {
    const f = ogre();
    untilPhase(f, 'recovery', 'charge');
    // The rider rides straight on, away from the Ogre, out of the Smash's range (no turn for the Ogre).
    rideRound(f, f.data.number('breaker.smash.range_L') + f.data.number('boss_arena_radius_L'), bearing(f));
    untilPhase(f, 'tell');
    expect(own(f).attack).toBe('charge');
    expect(own(f).step).toBe(1);
  });

  it('plays the Smash when the rider is within breaker.smash.range_L at that place of the loop', () => {
    const f = ogre();
    untilPhase(f, 'rest');
    rideRound(f, f.data.number('breaker.smash.range_L') - NEAR, bearing(f));
    // The Ogre walks at him through the rest, so he is nearer still when the tell starts.
    untilPhase(f, 'tell');
    expect(own(f).attack).toBe('smash');
  });

  it('walks straight at the rider through its rest and stands still in a recovery', () => {
    const f = ogre();
    const b = bossBody(f);
    untilPhase(f, 'recovery', 'charge');
    const stood = { ...b.pos };
    tick(f);
    expect(b.pos).toEqual(stood);
    untilPhase(f, 'rest');
    const before = away(f);
    tick(f);
    const stride = (f.data.number('speed_walk') * f.data.number('knight_ride_speed_L_s')) / f.data.stepHz;
    expect(away(f)).toBeCloseTo(before - stride);
  });
});

describe('Breaker Charge (card B1)', () => {
  it('its lane is as wide as the body and breaker.charge.length_L long, locked at the tell', () => {
    const f = ogre();
    const b = bossBody(f);
    untilPhase(f, 'tell', 'charge');
    const h = hazard(f);
    const aim = bearing(f);
    const hurt = f.data.number('enemy_boss_hurt_radius_L');
    const length = f.data.number('breaker.charge.length_L');
    const start = at(b.pos, aim, hurt);
    expect(h.phase).toBe('tell');
    expect(h.class).toBe('Heavy');
    // The lane is told by its card's rectangle, the contract's box (lane.ts, laneTold; the row O779).
    expect(h.shape.kind).toBe('box');
    expect(own(f).lane).toBeCloseTo(length);
    expect(own(f).toWall).toBe(false);
    // Along the lane, and across it to the body's width.
    expect(inside(h.shape, at(start, aim, length - NEAR))).toBe(true);
    expect(inside(h.shape, at(at(start, aim, length / 2), aim + Math.PI / 2, hurt - NEAR))).toBe(true);
    expect(inside(h.shape, at(at(start, aim, length / 2), aim + Math.PI / 2, hurt + NEAR))).toBe(false);
    const locked = structuredClone(h.shape);
    rideRound(f, away(f), aim + Math.PI / 2);
    tick(f);
    expect(h.shape).toEqual(locked);
  });

  it('runs the lane at breaker.charge.pace_L_per_s; only the leading edge, boss_leading_edge_L deep, hurts; Heavy', () => {
    const f = ogre();
    const b = bossBody(f);
    untilPhase(f, 'tell', 'charge');
    const h = hazard(f);
    const aim = own(f).aim;
    const from = { ...b.pos };
    const hurt = f.data.number('enemy_boss_hurt_radius_L');
    const edge = f.data.number('boss_leading_edge_L');
    const pace = f.data.number('breaker.charge.pace_L_per_s');
    untilPhase(f, 'strike', 'charge');
    const n = h.endAt - h.liveAt;
    expect(n).toBe(f.ctx.ticks(f.data.number('breaker.charge.length_L') / pace));
    for (let i = 1; i <= n; i++) {
      expect(h.phase).toBe('live');
      expect(h.class).toBe('Heavy');
      // The body is where the pace puts it.
      expect(Math.hypot(b.pos.x - from.x, b.pos.y - from.y)).toBeCloseTo((pace * i) / f.data.stepHz);
      const front = at(b.pos, aim, hurt);
      // The band is cut at the lane's start (the lead's ruling of Dec 3, 2026, 5:25 PM MT, BUILD-36: "the
      // Charge's ... leading edge hurts nowhere behind the card's near end (the lane's start); its depth
      // (boss_leading_edge_L), its width and its place at the body's front are otherwise untouched"): it is as
      // deep as the front has gone, up to its own depth.
      const deep = Math.min(edge, (pace * i) / f.data.stepHz);
      // The band at the front hurts, to its depth and no farther back; nothing ahead of the front does.
      expect(inside(h.shape, at(front, aim, -NEAR))).toBe(true);
      expect(inside(h.shape, at(front, aim, -(deep - NEAR)))).toBe(true);
      expect(inside(h.shape, at(front, aim, -(deep + NEAR)))).toBe(false);
      expect(inside(h.shape, at(front, aim, NEAR))).toBe(false);
      // As wide as the lane at its middle line.
      const mid = at(front, aim, -deep / 2);
      expect(inside(h.shape, at(mid, aim + Math.PI / 2, hurt - NEAR))).toBe(true);
      expect(inside(h.shape, at(mid, aim + Math.PI / 2, hurt + NEAR))).toBe(false);
      tick(f);
    }
    expect(h.phase).toBe('spent');
    expect(Math.hypot(b.pos.x - from.x, b.pos.y - from.y)).toBeCloseTo(f.data.number('breaker.charge.length_L'));
    // It stopped short of the wall: a plain recovery, not open.
    expect(own(f).phase).toBe('recovery');
    expect(f.state.boss!.open).toBe(false);
    expect(events(f, 'bossOpen')).toEqual([]);
  });

  /** The rider baits the Ogre toward the wall beside it: the lane is cut by the ring wall. */
  function baited(): BossFixture {
    const f = bossFixture();
    enter(f, 1);
    const b = bossBody(f);
    const ring = f.state.boss!.ring!;
    // The Ogre stands at the wall on the ring's level line; the rider stands straight up the screen from it,
    // his body against its front edge and inside the wall, so the lane runs up the screen into the wall.
    const pos = { x: b.pos.x, y: ring.y - b.hurtRadius - f.data.number('rider_body_radius_L') };
    rideTo(f, pos);
    tick(f);
    // The wall did not move him: he stands where the test put him.
    expect(f.state.rider.pos).toEqual(pos);
    return f;
  }

  it('a lane that meets the ring wall ends there, and the run takes less time', () => {
    const f = baited();
    const b = bossBody(f);
    const ring = f.state.boss!.ring!;
    untilPhase(f, 'tell', 'charge');
    // From the front edge of the body straight up to the circle of the ring.
    const lane = Math.sqrt(ring.r * ring.r - (b.pos.x - ring.x) ** 2) - b.hurtRadius;
    expect(own(f).toWall).toBe(true);
    expect(own(f).lane).toBeCloseTo(lane);
    expect(lane).toBeLessThan(f.data.number('breaker.charge.length_L'));
    const h = hazard(f);
    expect(h.endAt - h.liveAt).toBe(f.ctx.ticks(lane / f.data.number('breaker.charge.pace_L_per_s')));
    untilPhase(f, 'wallStun');
    // Its front edge is on the wall.
    const front = at(b.pos, own(f).aim, b.hurtRadius);
    expect(Math.hypot(front.x - ring.x, front.y - ring.y)).toBeCloseTo(ring.r);
  });

  it('Wall Stun: a Charge that reaches the ring wall leaves the Ogre open for breaker.wall_stun_s, in place of the next rest', () => {
    const f = baited();
    const log = phaseLog(f, () => own(f).step === 1 && own(f).phase === 'tell');
    const stun = log[log.length - 1]!;
    expect(log.map((p) => p.phase)).toEqual(['entry', 'tell', 'strike', 'wallStun']);
    expect(stun.ticks).toBe(f.ctx.ticks(f.data.number('breaker.wall_stun_s')));
    // The next attack's tell follows the stun at once: no recovery, no rest.
    expect(own(f).phase).toBe('tell');
    expect(events(f, 'bossOpen').map((e) => (e.type === 'bossOpen' ? e.open : null))).toEqual([true, false]);
    expect(f.state.boss!.open).toBe(false);
    // The wall's crack is said on the stun's first tick, once (beats.ts, sayMoment; moments.test.ts holds every land's).
    const crack = momentOf(f, /ogre_wall_crack/);
    expect(moments(f, crack)).toEqual([{ moment: crack, tick: f.state.clock.tick - stun.ticks }]);
  });

  it('the stunned Ogre is open: it takes open_bonus_boss more', () => {
    const f = baited();
    untilPhase(f, 'wallStun');
    expect(f.state.boss!.open).toBe(true);
    expect(f.state.boss!.openUntil).toBe(f.state.clock.tick + f.ctx.ticks(f.data.number('breaker.wall_stun_s')));
    expect(hit(f, HIT).dealt).toBeCloseTo(HIT * (1 + f.data.number('open_bonus_boss')));
  });
});

describe('Overhead Smash (card B2)', () => {
  it('is a ring of the radius of its card, centred its offset in front of the front edge; Heavy; the whole ring hurts through the strike', () => {
    const f = ogre();
    const b = bossBody(f);
    untilPhase(f, 'tell', 'smash');
    const h = hazard(f);
    const aim = bearing(f);
    const centre = at(b.pos, aim, f.data.number('enemy_boss_hurt_radius_L') + planNumber('breaker.smash.offset_L'));
    expect(h.class).toBe('Heavy');
    expect(h.phase).toBe('tell');
    expect(h.shape.kind).toBe('circle');
    const s = h.shape as { kind: 'circle'; x: number; y: number; r: number };
    expect(s.x).toBeCloseTo(centre.x);
    expect(s.y).toBeCloseTo(centre.y);
    expect(s.r).toBe(planNumber('breaker.smash.radius_L'));
    const locked = structuredClone(h.shape);
    untilPhase(f, 'strike', 'smash');
    expect(h.phase).toBe('live');
    expect(h.shape).toEqual(locked);
    expect(h.endAt - h.liveAt).toBe(f.ctx.ticks(planNumber('breaker.smash.strike_s')));
  });

  it('its recovery is open: the Ogre takes open_bonus_boss more, and the plain amount before and after', () => {
    const f = ogre();
    untilPhase(f, 'strike', 'smash');
    expect(hit(f, HIT)).toEqual({ dealt: HIT, killed: false });
    untilPhase(f, 'recovery', 'smash');
    expect(f.state.boss!.open).toBe(true);
    expect(f.state.boss!.openUntil).toBe(f.state.clock.tick + f.ctx.ticks(planNumber('breaker.smash.recovery_s')));
    const before = bossBody(f).hp;
    const result = hit(f, HIT);
    expect(result.dealt).toBeCloseTo(HIT * (1 + f.data.number('open_bonus_boss')));
    expect(bossBody(f).hp).toBeCloseTo(before - result.dealt);
    untilPhase(f, 'rest');
    expect(f.state.boss!.open).toBe(false);
    expect(hit(f, HIT).dealt).toBe(HIT);
  });
});

describe('Quake Stomp (card B3)', () => {
  /** The gap's middle, found from the shape: the direction straight away from the sector's middle. */
  function gapMiddle(f: BossFixture): number {
    const s = hazard(f).shape as { kind: 'sector'; dir: number };
    return s.dir + Math.PI;
  }

  it('its mark is the whole path, from the inner to the outer radius of its card, with one gap of breaker.quake.gap_deg', () => {
    const f = ogre();
    const b = bossBody(f);
    untilPhase(f, 'tell', 'quake');
    const h = hazard(f);
    const inner = planNumber('breaker.quake.inner_L');
    const outer = planNumber('breaker.quake.outer_L');
    const gap = radians(f.data.number('breaker.quake.gap_deg'));
    const mid = gapMiddle(f);
    const r = (inner + outer) / 2;
    expect(h.class).toBe('Hit');
    expect(h.phase).toBe('tell');
    expect(inside(h.shape, at(b.pos, mid, r))).toBe(false);
    expect(inside(h.shape, at(b.pos, mid + gap / 2 - NEAR, r))).toBe(false);
    expect(inside(h.shape, at(b.pos, mid - gap / 2 + NEAR, r))).toBe(false);
    expect(inside(h.shape, at(b.pos, mid + gap / 2 + NEAR, r))).toBe(true);
    expect(inside(h.shape, at(b.pos, mid - gap / 2 - NEAR, r))).toBe(true);
    expect(inside(h.shape, at(b.pos, mid + Math.PI, r))).toBe(true);
    // Not inside the inner radius, not beyond the outer.
    expect(inside(h.shape, at(b.pos, mid + Math.PI, inner - NEAR))).toBe(false);
    expect(inside(h.shape, at(b.pos, mid + Math.PI, inner + NEAR))).toBe(true);
    expect(inside(h.shape, at(b.pos, mid + Math.PI, outer - NEAR))).toBe(true);
    expect(inside(h.shape, at(b.pos, mid + Math.PI, outer + NEAR))).toBe(false);
  });

  it("the gap's middle sits breaker.quake.gap_offset_deg round from the line to the rider, on one side in the first loop and the other in the second", () => {
    const f = ogre();
    const offset = radians(f.data.number('breaker.quake.gap_offset_deg'));
    const turn = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
    untilPhase(f, 'tell', 'quake');
    const first = turn(gapMiddle(f) - bearing(f));
    // PICK of the module (ENEMIES-bosses.md l.280, "on the left in odd loops"): the left is the aim less the offset.
    expect(first).toBeCloseTo(-offset);
    untilPhase(f, 'opening');
    untilPhase(f, 'tell', 'quake');
    expect(own(f).loop).toBe(1);
    expect(turn(gapMiddle(f) - bearing(f))).toBeCloseTo(offset);
  });

  it('its band, of the thickness of its card, grows from the inner to the outer radius over the strike; only the band hurts', () => {
    const f = ogre();
    const b = bossBody(f);
    untilPhase(f, 'strike', 'quake');
    const h = hazard(f);
    const inner = planNumber('breaker.quake.inner_L');
    const outer = planNumber('breaker.quake.outer_L');
    const band = planNumber('breaker.quake.band_L');
    const n = h.endAt - h.liveAt;
    expect(n).toBe(f.ctx.ticks(planNumber('breaker.quake.strike_s')));
    const struck = gapMiddle(f) + Math.PI;
    for (let i = 1; i <= n; i++) {
      expect(h.phase).toBe('live');
      const s = h.shape as { kind: 'sector'; rInner: number; rOuter: number };
      expect(s.rOuter).toBeCloseTo(inner + ((outer - inner) * i) / n);
      expect(s.rInner).toBeCloseTo(Math.max(inner, s.rOuter - band));
      // Behind the band and ahead of it nothing hurts; in the gap nothing hurts.
      expect(inside(h.shape, at(b.pos, struck, s.rOuter + NEAR))).toBe(false);
      expect(inside(h.shape, at(b.pos, struck, s.rInner - NEAR))).toBe(false);
      expect(inside(h.shape, at(b.pos, struck, (s.rInner + s.rOuter) / 2))).toBe(true);
      expect(inside(h.shape, at(b.pos, gapMiddle(f), (s.rInner + s.rOuter) / 2))).toBe(false);
      tick(f);
    }
    expect(h.phase).toBe('spent');
  });
});

describe('the opening at the end of the loop', () => {
  it('the Ogre is open for boss_opening_s and takes open_bonus_boss more', () => {
    const f = ogre();
    untilPhase(f, 'opening');
    expect(f.state.boss!.open).toBe(true);
    expect(f.state.boss!.openUntil).toBe(f.state.clock.tick + f.ctx.ticks(f.data.number('boss_opening_s')));
    expect(hit(f, HIT).dealt).toBeCloseTo(HIT * (1 + f.data.number('open_bonus_boss')));
    expect(f.data.number('open_bonus_boss')).toBeGreaterThan(0);
    untilPhase(f, 'tell', 'charge');
    expect(f.state.boss!.open).toBe(false);
    expect(hit(f, HIT).dealt).toBe(HIT);
  });
});

describe('Wrong Foot (boss-cards/LA1-borderland-keep.md, the Ogre\'s signature)', () => {
  /** The plan's own names of its two cues (game-plan/sound/cues.tsv, by src/data/sound.json). */
  const SHUFFLE = /ogre_shuffle_step/;
  const STUMBLE = /ogre_stumble_thud/;

  /** A share of ogre.wrongfoot_turn_deg turned in each tick, so that a whole window turns `times` the limit. */
  function perTick(f: BossFixture, times: number): number {
    return (radians(f.data.number('ogre.wrongfoot_turn_deg')) * times) / f.ctx.ticks(f.data.number('ogre.wrongfoot_window_s'));
  }

  it('a pass that turns the Ogre more than ogre.wrongfoot_turn_deg within ogre.wrongfoot_window_s trips it open for ogre.wrongfoot_open_s', () => {
    const f = ogre();
    untilPhase(f, 'recovery', 'charge');
    const window = f.ctx.ticks(f.data.number('ogre.wrongfoot_window_s'));
    const limit = radians(f.data.number('ogre.wrongfoot_turn_deg'));
    // More than twice the limit in a window: the limit is passed before half the window is over. (The share
    // is the test's own; it is chosen so that no whole count of steps lands on the limit itself.)
    const step = perTick(f, 7 / 3);
    let turned = 0;
    let moves = 0;
    while (own(f).phase !== 'earned' && moves < window) {
      rideRound(f, away(f), bearing(f) + step);
      tick(f);
      moves += 1;
      // The Ogre faced the rider on the tick its recovery began, so every step since is a turn.
      turned += step;
      if (own(f).phase !== 'earned') expect(turned).toBeLessThanOrEqual(limit + NEAR);
    }
    expect(own(f).phase).toBe('earned');
    // The frame names the signature whose opening it stands in.
    expect(own(f).sign).toBe(wrongFoot().name);
    // What it shows (the contract's B11, E15): the pose of the contract's own word, from this tick to the opening's end.
    expect(f.state.boss!.pose).toBe('wrongFoot');
    expect(bossBody(f).act).toMatchObject({ state: 'move', since: f.state.clock.tick, until: f.state.clock.tick + f.ctx.ticks(f.data.number('ogre.wrongfoot_open_s')), card: '' });
    expect(turned).toBeGreaterThan(limit);
    expect(turned - step).toBeLessThanOrEqual(limit + NEAR);
    expect(moves).toBeLessThan(window);
    const open = f.ctx.ticks(f.data.number('ogre.wrongfoot_open_s'));
    expect(f.state.boss!.open).toBe(true);
    expect(f.state.boss!.openUntil).toBe(f.state.clock.tick + open);
    expect(events(f, 'bossOpen').map((e) => (e.type === 'bossOpen' ? e.open : null))).toEqual([true]);
    // It takes the opening bonus while it kneels.
    expect(hit(f, HIT).dealt).toBeCloseTo(HIT * (1 + f.data.number('open_bonus_boss')));
    // The rest is used up: the next attack's tell starts as the opening ends.
    const log = phaseLog(f, () => own(f).phase !== 'earned');
    expect(log.length).toBe(1);
    expect(log[0]!.ticks).toBe(open);
    expect(own(f).phase).toBe('tell');
    expect(own(f).step).toBe(1);
    expect(f.state.boss!.open).toBe(false);
    expect(own(f).sign).toBe('');
    // No harmful area is made by the stumble.
    expect(f.state.hazards.filter((h) => h.phase !== 'spent').length).toBe(1);
  });

  it('a wide pass that turns it by less than the limit in any window does not trip it', () => {
    const f = ogre();
    untilPhase(f, 'recovery', 'charge');
    // Half the limit in a window, through the whole recovery and the rest.
    const step = perTick(f, 1 / 2);
    circle(f, step, f.ctx.ticks(f.data.number('level_length_s')), () => own(f).phase === 'tell');
    expect(own(f).phase).toBe('tell');
    expect(wrongFootOwn(f.state.boss!).tripped).toBe(false);
    expect(events(f, 'bossOpen')).toEqual([]);
  });

  it('the turn is the net turn: a rider who rocks to and fro in front of it does not trip it', () => {
    const f = ogre();
    untilPhase(f, 'recovery', 'charge');
    const step = perTick(f, 2);
    let side = 1;
    while (own(f).phase === 'recovery' || own(f).phase === 'rest') {
      rideRound(f, away(f), bearing(f) + step * side);
      side = -side;
      tick(f);
    }
    expect(wrongFootOwn(f.state.boss!).tripped).toBe(false);
    expect(own(f).phase).toBe('tell');
    // And it shuffles no step: the turn since its last step is the net turn too (the PICK of breaker-la1.ts).
    expect(moments(f, momentOf(f, SHUFFLE))).toEqual([]);
  });

  it('what it says (beats.ts, sayMoment): a shuffle step on each tick the turn since the last step reaches ogre.turn_step_deg, and the stumble once, on the tick it trips', () => {
    const f = ogre();
    untilPhase(f, 'recovery', 'charge');
    const stride = radians(f.data.number('ogre.turn_step_deg'));
    const shuffle = momentOf(f, SHUFFLE);
    const stumble = momentOf(f, STUMBLE);
    expect(moments(f, shuffle, stumble)).toEqual([]);
    const step = perTick(f, 7 / 3);
    const due: { moment: string; tick: number }[] = [];
    let turned = 0;
    while (own(f).phase !== 'earned') {
      const steps = Math.floor(turned / stride);
      rideRound(f, away(f), bearing(f) + step);
      tick(f);
      turned += step;
      // The share is chosen so that no whole count of the test's steps lands on a stride itself.
      expect(Math.abs(turned / stride - Math.round(turned / stride))).toBeGreaterThan(NEAR);
      if (Math.floor(turned / stride) > steps) due.push({ moment: shuffle, tick: f.state.clock.tick });
    }
    // "the third quick step crosses the boots" (the cue's own words): the steps said before it trips.
    expect(due.length).toBe(Math.floor(radians(f.data.number('ogre.wrongfoot_turn_deg')) / stride));
    due.push({ moment: stumble, tick: f.state.clock.tick });
    expect(moments(f, shuffle, stumble)).toEqual(due);
    // It kneels: nothing is said through the opening, a rider still circling it.
    until(f, () => {
      rideRound(f, away(f), bearing(f) + step);
      return own(f).phase !== 'earned';
    }, 'the end of the opening');
    expect(moments(f, shuffle, stumble)).toEqual(due);
  });

  it('a turn of several strides in one tick says as many steps on that tick; a turn the other way takes steps back', () => {
    const f = ogre();
    untilPhase(f, 'recovery', 'charge');
    const stride = radians(f.data.number('ogre.turn_step_deg'));
    const shuffle = momentOf(f, SHUFFLE);
    // Two strides and a half at once (the share is the test's own), under the turn that trips it.
    const jump = (stride * 5) / 2;
    expect(jump).toBeLessThan(radians(f.data.number('ogre.wrongfoot_turn_deg')));
    rideRound(f, away(f), bearing(f) + jump);
    tick(f);
    const at2 = f.state.clock.tick;
    expect(moments(f, shuffle)).toEqual([{ moment: shuffle, tick: at2 }, { moment: shuffle, tick: at2 }]);
    expect(wrongFootOwn(f.state.boss!).stepped).toBeCloseTo(jump - 2 * stride);
    // Back by a stride: the half stride left over is spent and half a stride stands the other way. No step.
    rideRound(f, away(f), bearing(f) - stride);
    tick(f);
    expect(moments(f, shuffle)).toHaveLength(2);
    expect(wrongFootOwn(f.state.boss!).stepped).toBeCloseTo(-stride / 2);
    // And a stride more that way is a step.
    rideRound(f, away(f), bearing(f) - stride);
    tick(f);
    expect(moments(f, shuffle)).toEqual([{ moment: shuffle, tick: at2 }, { moment: shuffle, tick: at2 }, { moment: shuffle, tick: f.state.clock.tick }]);
    expect(wrongFootOwn(f.state.boss!).tripped).toBe(false);
    // Half a stride stands that way. The next attack is played and the watch starts anew in the rest after
    // it: what stood is forgotten, and a turn of less than a stride is no step.
    untilPhase(f, 'tell');
    untilPhase(f, 'rest');
    tick(f);
    const before = moments(f, shuffle).length;
    expect(Math.abs(wrongFootOwn(f.state.boss!).stepped)).toBeLessThan(stride / 2 - NEAR);
    rideRound(f, away(f), bearing(f) - (stride * 3) / 4);
    tick(f);
    expect(own(f).phase).toBe('rest');
    expect(moments(f, shuffle)).toHaveLength(before);
    expect(wrongFootOwn(f.state.boss!).stepped).toBeLessThan(-stride / 2);
  });

  it('it never trips during a tell, a strike or an opening, nor in the open recovery of the Smash', () => {
    const f = ogre();
    const step = perTick(f, 2);
    const window = f.ctx.ticks(f.data.number('ogre.wrongfoot_window_s'));
    untilPhase(f, 'tell', 'charge');
    circle(f, step, window, () => own(f).phase !== 'tell');
    expect(wrongFootOwn(f.state.boss!).tripped).toBe(false);
    // Back to the ring's middle, in the lane, so that the loop goes on to the Smash.
    rideTo(f, { x: f.state.boss!.ring!.x, y: f.state.boss!.ring!.y });
    untilPhase(f, 'tell', 'smash');
    circle(f, step, window, () => own(f).phase !== 'tell');
    untilPhase(f, 'recovery', 'smash');
    circle(f, step, window, () => own(f).phase !== 'recovery');
    expect(wrongFootOwn(f.state.boss!).tripped).toBe(false);
    untilPhase(f, 'strike', 'quake');
    circle(f, step, window, () => own(f).phase !== 'strike');
    expect(wrongFootOwn(f.state.boss!).tripped).toBe(false);
    untilPhase(f, 'opening');
    circle(f, step, f.ctx.ticks(f.data.number('boss_opening_s')), () => own(f).phase !== 'opening');
    expect(wrongFootOwn(f.state.boss!).tripped).toBe(false);
    expect(own(f).loop).toBe(1);
  });

  it('it happens at most once a loop, and can happen again in the next', () => {
    const f = ogre();
    const step = perTick(f, 2);
    const loopLength = f.ctx.ticks(f.data.number('level_length_s'));
    untilPhase(f, 'recovery', 'charge');
    circle(f, step, loopLength, () => own(f).phase === 'earned');
    expect(own(f).phase).toBe('earned');
    // The rider keeps circling for the rest of the loop: no second trip.
    let trips = 1;
    let was = own(f).phase;
    while (own(f).loop === 0) {
      rideRound(f, away(f), bearing(f) + step);
      tick(f);
      if (own(f).phase === 'earned' && was !== 'earned') trips += 1;
      was = own(f).phase;
    }
    expect(trips).toBe(1);
    // The next loop: it can trip again, in a rest or a recovery that is not open.
    circle(f, step, loopLength, () => own(f).phase === 'earned');
    expect(own(f).phase).toBe('earned');
    expect(own(f).loop).toBe(1);
  });

  it('the giant has no Wrong Foot', () => {
    const f = bossFixture();
    enter(f, 0);
    const step = perTick(f, 2);
    let tripped = false;
    while (own(f).loop === 0) {
      // Close enough for the giant to play its loop.
      rideRound(f, bossBody(f).radius + f.data.number('rider_body_radius_L'), bearing(f) + step);
      tick(f);
      if ((own(f).phase as string) === 'earned') tripped = true;
    }
    expect(tripped).toBe(false);
  });

  it('Wrong Foot is the Breaker of land 1\'s alone: the Breaker of every other land plays the kit, turned as fast, and never trips', () => {
    let fights = 0;
    for (const land of levels) {
      if (land.number === wrongFoot().land) continue;
      for (const strong of [false, true]) {
        // The first fight of the land's Breaker, in its plain and in its stronger form.
        let where: { level: LevelId; fight: number } | null = null;
        for (const lv of land.levels) {
          const at = lv.fights.findIndex((x) => x.role === 'Breaker' && x.strongerForm === strong);
          if (at >= 0) {
            where = { level: `LA${land.number}.${lv.level}`, fight: at };
            break;
          }
        }
        if (where === null) continue;
        fights += 1;
        const f = bossFixture({ level: where.level });
        enter(f, where.fight);
        expect(f.state.boss!.own[WRONG_FOOT_KEY], where.level).toBeUndefined();
        const step = perTick(f, 7 / 3);
        const opens: number[] = [];
        while (own(f).loop === 0) {
          rideRound(f, away(f), bearing(f) + step);
          tick(f);
          expect(own(f).phase, where.level).not.toBe('earned');
          if (f.state.boss!.open) opens.push(f.state.clock.tick);
        }
        expect(own(f).sign).toBe('');
        // It was open in its loop's own opening and at no other time (the Smash's open recovery is the kit's,
        // played only where the rider is in its range).
        expect(opens.length, where.level).toBeGreaterThan(0);
      }
    }
    // The data holds a Breaker in other lands, or the test said nothing.
    expect(fights).toBeGreaterThan(0);
    console.log(`Wrong Foot: ${fights} first fights of the Breaker of other lands (plain and stronger) played a whole loop without a trip`);
  });
});

describe('the signatures of the Breaker (breaker.ts; BOSS-CARD-FORMAT.md l.46)', () => {
  it('there is at most one a land, each under a key of its own, and the frame finds it by its land', () => {
    const signs = breakerSigns();
    expect(new Set(signs.map((s) => s.land)).size).toBe(signs.length);
    expect(new Set(signs.map((s) => s.key)).size).toBe(signs.length);
    for (const sign of signs) {
      expect(sign.role).toBe('Breaker');
      expect(breakerSign(signs, sign.land)).toBe(sign);
      expect(breakerSeams(signs, sign.land)).toBe(sign.seams);
      // The land has a Breaker in the data.
      const land = levels.find((l) => l.number === sign.land)!;
      expect(land.levels.some((lv) => lv.fights.some((x) => x.role === 'Breaker'))).toBe(true);
    }
    // A land with no signature among those handed in: the plain kit.
    expect(breakerSign([], wrongFoot().land)).toBeNull();
    expect(breakerSeams([], wrongFoot().land)).toBeNull();
  });

  it('each carries the name the data gives the signature of its land\'s Breaker (DV21, bossSignature), and every Breaker the data names a signature for has one built', () => {
    const signs = breakerSigns();
    // The data's Breakers, by the id of the Bestiary: one a land.
    const ids = views.bossSignatures.order.filter((id) => bossSignature(id).role === 'Breaker');
    expect(ids.length).toBeGreaterThan(0);
    expect(new Set(ids.map((id) => bossSignature(id).land)).size).toBe(ids.length);
    for (const id of ids) {
      const told = bossSignature(id);
      const sign = signs.find((x) => `LA${x.land}` === told.land);
      expect(sign, `${told.land} ${told.shown}: ${told.name}`).toBeDefined();
      expect(sign!.name).toBe(told.name);
      // The body the land's fights show is the one the data names the signature for.
      const land = levels.find((l) => l.number === sign!.land)!;
      const shown = land.levels.flatMap((lv) => lv.fights).filter((x) => x.role === 'Breaker').map((x) => x.cardName);
      expect(shown.length).toBeGreaterThan(0);
      for (const name of shown) expect(name).toBe(told.shown);
    }
    expect(signs.length).toBe(ids.length);
  });

  it('the state of Wrong Foot is laid on the tick the Ogre stands in the ring, and is plain data', () => {
    const f = ogre();
    const laid = wrongFootOwn(f.state.boss!);
    expect(laid).toEqual({ face: 0, faceSet: false, turns: [], stepped: 0, tripped: false });
    expect(JSON.parse(JSON.stringify(f.state.boss!.own))).toEqual(f.state.boss!.own);
  });
});

// The marks' painter's row of kit/REQUESTS.md (update 17; ENEMIES-animation.md l.113 "the lane behind it is
// cleared"): the scene needs the told lane while the body runs it.
describe('the printed lane of a Charge while it runs (the contract\'s Hazard.mark, H7)', () => {
  it('the hazard carries the whole told lane as its mark from the tell to the run\'s end; only its hurt shape becomes the leading body', () => {
    const f = ogre();
    untilPhase(f, 'tell', 'charge');
    const h = hazard(f);
    const start = { ...bossBody(f).pos };
    const aim = own(f).aim;
    const told = structuredClone(h.mark!);
    expect(told.kind).toBe('lane');
    expect(told.from).toBe(h.tellAt);
    // The lane's far end is in the printed lane and in the told hurt shape.
    const far = at(start, aim, bossBody(f).hurtRadius + own(f).lane - NEAR);
    expect(inside(told.shape, far)).toBe(true);
    expect(inside(h.shape, far)).toBe(true);
    untilPhase(f, 'strike', 'charge');
    let ran = 0;
    let leading = 0;
    while (own(f).phase === 'strike') {
      expect(h.phase).toBe('live');
      // The printed lane stays as it was told, letter for letter.
      expect(h.mark).toEqual(told);
      // The hurt shape is the leading body: for all but the run's last ticks the lane's far end is outside it.
      if (!inside(h.shape, far)) leading += 1;
      ran += 1;
      tick(f);
    }
    expect(ran).toBe(h.endAt - h.liveAt);
    expect(leading).toBeGreaterThan(0);
  });
});
