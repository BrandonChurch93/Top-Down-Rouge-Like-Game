// Two-Head Quarrel, the signature of the Avalanche Ettin, the Breaker of Frostpeak Pass (land 5):
// game-plan/boss-cards/LA5-frostpeak-pass.md l.27 to l.33. The blind side and the rider's hold in it, the
// quarrel the hold earns and when it begins, once a loop, and the three Landing rings of the ice-chunks after
// the Quake Stomp. Every expected number is read from the settings or off the kit's cards.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { boss } from '../../../src/sim/boss/index';
import { TWO_HEAD_QUARREL_KEY, blindMid, fromGap, inBlindSide, quarrelOwn, twoHeadQuarrel } from '../../../src/sim/boss/breaker-la5';
import type { Hazard, LevelId, Vec } from '../../../src/sim/contract/index';
import { NEAR, at, bossBody, bossFixture, enter, events, hazard, hit, inside, momentOf, moments, own, planNumber, radians, rideTo, tick, until, untilPhase } from './helpers';
import type { BossFixture } from './helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). The tests play the boss's fixture,
 * not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

const SIGN = twoHeadQuarrel();
const LAND = SIGN.land;
const QUARTER = Math.PI / 2;

/** The Avalanche Ettin in its ring, plain or stronger: the first such fight of the land. */
function ettin(strong = false): BossFixture {
  for (const lv of levels.find((l) => l.number === LAND)!.levels) {
    const fight = lv.fights.findIndex((x) => x.role === 'Breaker' && (x.strongerForm === true) === strong);
    if (fight < 0) continue;
    const level: LevelId = `LA${LAND}.${lv.level}`;
    const f = bossFixture({ level });
    enter(f, fight);
    expect(own(f).kind).toBe('breaker');
    return f;
  }
  throw new Error(`land ${LAND} has no ${strong ? 'stronger' : 'plain'} Breaker`);
}

function q(f: BossFixture) {
  return quarrelOwn(f.state.boss!);
}

/** The ticks of the hold (`ettin.blind_hold_s`). */
function holdTicks(f: BossFixture): number {
  return f.ctx.ticks(f.data.number('ettin.blind_hold_s'));
}

/** From the Ettin's middle to the middle of the Smash's ring (card B2). */
function reach(f: BossFixture): number {
  return f.data.number('enemy_boss_hurt_radius_L') + planNumber('breaker.smash.offset_L');
}

/** The middle of the blind side's band: half way between its two distances. */
function midBand(f: BossFixture): number {
  return (f.data.number('ettin.blind_from_L') + f.data.number('ettin.blind_to_L')) / 2;
}

/**
 * The tick the rest before an attack ends, with the Ettin and the rider where the test puts them: the
 * attack locks on it, aimed from the one at the other.
 */
function lock(f: BossFixture, after: string, attack: string, ettinAt: Vec, riderAt: Vec): void {
  until(f, () => own(f).phase === 'rest' && own(f).attack === after && own(f).until - f.state.clock.tick <= 1, `the last tick of the rest before the ${attack}`);
  const b = bossBody(f);
  b.pos = { ...ettinAt };
  b.prev = { ...ettinAt };
  rideTo(f, riderAt);
  tick(f);
  expect(own(f).phase).toBe('tell');
  expect(own(f).attack).toBe(attack);
}

/**
 * The Smash locked with the Ettin on the middle of the fight's ring and facing east at a rider in its ring;
 * the rider then rides to the middle of the blind side, straight to the Ettin's left: north, on a ground
 * whose y grows down. Gives that place.
 */
function flanked(f: BossFixture): Vec {
  const place = at(smashed(f), -QUARTER, midBand(f));
  rideTo(f, place);
  return place;
}

/** The Smash locked with the Ettin on the middle of the fight's ring, facing east at a rider on its ring's middle. */
function smashed(f: BossFixture): Vec {
  const ring = f.state.boss!.ring!;
  const mid = { x: ring.x, y: ring.y };
  lock(f, 'charge', 'smash', mid, { x: ring.x + reach(f), y: ring.y });
  expect(own(f).face).toBeCloseTo(0);
  return mid;
}

/**
 * The Quake Stomp of the loop locked with the Ettin where the test puts it, the rider east of it at the
 * band's near edge: after a Smash, so that the loop's rests are the plain ones.
 */
function stomp(f: BossFixture, ettinAt: Vec): void {
  smashed(f);
  lock(f, 'smash', 'quake', ettinAt, { x: ettinAt.x + planNumber('breaker.quake.inner_L'), y: ettinAt.y });
}

/**
 * The next loop begun with the Ettin against the west of the ring's wall and the rider on the ring's middle:
 * its Charge runs east and ends short of the wall, so that no Wall Stun takes the rest's place.
 */
function nextLoop(f: BossFixture): void {
  const ring = f.state.boss!.ring!;
  until(f, () => own(f).phase === 'opening' && own(f).until - f.state.clock.tick <= 1, 'the last tick of the opening');
  const loop = own(f).loop;
  const b = bossBody(f);
  b.pos = { x: ring.x - (ring.r - b.radius), y: ring.y };
  b.prev = { ...b.pos };
  rideTo(f, { x: ring.x, y: ring.y });
  tick(f);
  expect(own(f).loop).toBe(loop + 1);
  expect(own(f).phase).toBe('tell');
  expect(own(f).toWall).toBe(false);
}

/** The parts a turn and a distance are tried in for a place of the blind side that lies in the ring: a limit of the test. */
const PARTS = 48;

/**
 * A place of the blind side that lies inside the fight's ring, the nearest to the blind side's own middle:
 * where the Ettin stands at the wall that middle may lie beyond it.
 */
function flankInRing(f: BossFixture): Vec {
  const ring = f.state.boss!.ring!;
  const b = bossBody(f);
  const face = own(f).face;
  const mid = at(b.pos, blindMid(face), midBand(f));
  let best: Vec | null = null;
  for (let i = 0; i < PARTS; i++) {
    for (let j = 1; j <= PARTS; j++) {
      const p = at(b.pos, (i / PARTS) * 2 * Math.PI, (j / PARTS) * f.data.number('ettin.blind_to_L'));
      if (!inBlindSide(f.ctx, b.pos, face, p) || Math.hypot(p.x - ring.x, p.y - ring.y) >= ring.r) continue;
      if (best === null || Math.hypot(p.x - mid.x, p.y - mid.y) < Math.hypot(best.x - mid.x, best.y - mid.y)) best = p;
    }
  }
  if (best === null) throw new Error('no place of the blind side lies in the ring');
  return best;
}

/**
 * The fight's first Charge locked with the Ettin half way from the ring's middle to its east wall and the
 * rider between it and that wall: the run ends at the wall. Run to the first tick of the Wall Stun.
 */
function wallStunned(f: BossFixture): void {
  const ring = f.state.boss!.ring!;
  until(f, () => own(f).phase === 'entry' && own(f).until - f.state.clock.tick <= 1, 'the last tick of the entry');
  const b = bossBody(f);
  b.pos = { x: ring.x + ring.r / 2, y: ring.y };
  b.prev = { ...b.pos };
  rideTo(f, { x: ring.x + (3 * ring.r) / 4, y: ring.y });
  tick(f);
  expect(own(f).phase).toBe('tell');
  expect(own(f).attack).toBe('charge');
  expect(own(f).toWall).toBe(true);
  untilPhase(f, 'wallStun', 'charge');
}

/** The `bossOpen` events of the fight so far, as the words open and shut. */
function opens(f: BossFixture): string[] {
  return events(f, 'bossOpen').map((e) => (e.type === 'bossOpen' && e.open ? 'open' : 'shut'));
}

/** The chunks' rings on the field: the hazards this signature laid, spent or not. */
function chunks(f: BossFixture): Hazard[] {
  return f.state.hazards.filter((h) => h.attack === SIGN.name);
}

describe('Two-Head Quarrel: the blind side (LA5-frostpeak-pass.md l.28)', () => {
  it('it lies to the Ettin\'s left, ettin.blind_arc_deg wide, from ettin.blind_from_L to ettin.blind_to_L of its middle', () => {
    const f = ettin();
    const n = f.data.number;
    const from = { x: 0, y: 0 };
    const half = radians(n('ettin.blind_arc_deg')) / 2;
    for (const face of [0, QUARTER, -QUARTER * 2 + NEAR, radians(n('ettin.blind_arc_deg'))]) {
      const left = face - QUARTER;
      expect(blindMid(face)).toBeCloseTo(Math.atan2(Math.sin(left), Math.cos(left)));
      // Its middle, its two edges and its two ends, a hair inside each and a hair outside.
      expect(inBlindSide(f.ctx, from, face, at(from, left, midBand(f)))).toBe(true);
      for (const side of [-1, 1]) {
        expect(inBlindSide(f.ctx, from, face, at(from, left + side * (half - NEAR), midBand(f)))).toBe(true);
        expect(inBlindSide(f.ctx, from, face, at(from, left + side * (half + NEAR), midBand(f)))).toBe(false);
      }
      expect(inBlindSide(f.ctx, from, face, at(from, left, n('ettin.blind_from_L') + NEAR))).toBe(true);
      expect(inBlindSide(f.ctx, from, face, at(from, left, n('ettin.blind_from_L') - NEAR))).toBe(false);
      expect(inBlindSide(f.ctx, from, face, at(from, left, n('ettin.blind_to_L') - NEAR))).toBe(true);
      expect(inBlindSide(f.ctx, from, face, at(from, left, n('ettin.blind_to_L') + NEAR))).toBe(false);
      // Its front, its back and its right are none of it.
      for (const other of [face, face + QUARTER, face + 2 * QUARTER]) expect(inBlindSide(f.ctx, from, face, at(from, other, midBand(f)))).toBe(false);
    }
  });

  it('the fight keeps the state under the signature\'s key from its first tick; an Ettin that rests faces the rider, who is then never in it', () => {
    const f = ettin();
    expect(f.state.boss!.own[TWO_HEAD_QUARREL_KEY]).toBeDefined();
    untilPhase(f, 'rest', 'charge');
    const b = bossBody(f);
    // He rides round it at the band's middle, a hold's worth of ticks: it turns with him.
    for (let i = 0; i < holdTicks(f); i++) {
      rideTo(f, at(b.pos, own(f).face + (f.data.number('speed_run') * f.data.number('knight_ride_speed_L_s')) / f.data.stepHz / midBand(f), midBand(f)));
      if (own(f).phase !== 'rest') break;
      tick(f);
      expect(q(f).mid).toBeCloseTo(blindMid(own(f).face), 8);
      expect(q(f).inside).toBe(false);
      expect(q(f).held).toBe(0);
    }
    expect(q(f).ready).toBe(false);
  });
});

describe('Two-Head Quarrel: the hold and the quarrel (l.29, l.30)', () => {
  it('the hold is counted tick by tick while he stays inside, through the Smash\'s tell, its strike and its open recovery, and is whole after ettin.blind_hold_s', () => {
    const f = ettin();
    const place = flanked(f);
    // Clear of the Smash's ring: the blind side is no place of its mark.
    expect(inside(hazard(f).shape, place)).toBe(false);
    for (let i = 1; i < holdTicks(f); i++) {
      tick(f);
      expect(q(f).inside).toBe(true);
      expect(q(f).held).toBe(i);
      expect(q(f).ready).toBe(false);
      expect(q(f).mid).toBeCloseTo(-QUARTER);
    }
    tick(f);
    expect(q(f).ready).toBe(true);
    // Nothing is broken: the Ettin plays its attack on (l.31 "never shortens any tell").
    expect(['tell', 'strike', 'recovery']).toContain(own(f).phase);
    expect(own(f).attack).toBe('smash');
  });

  it('the heads quarrel on the first tick of the rest that follows: the Ettin is open for ettin.quarrel_open_s in the rest\'s place, with the pose quarrel, and the Quake Stomp\'s tell starts as it ends', () => {
    const f = ettin();
    flanked(f);
    until(f, () => q(f).ready, 'the hold is whole');
    const spent = own(f).phase;
    expect(spent).not.toBe('rest');
    // Whether the Ettin stood open as the tick before the quarrel ended: in the Smash's open recovery (card B2).
    let wasOpen = false;
    until(f, () => {
      const over = own(f).phase !== 'tell' && own(f).phase !== 'strike' && own(f).phase !== 'recovery';
      if (!over) wasOpen = f.state.boss!.open;
      return over;
    }, 'the Smash is over');
    expect(own(f).phase).toBe('earned');
    expect(own(f).sign).toBe(SIGN.name);
    expect(f.state.boss!.open).toBe(true);
    // The Smash's open recovery runs into the quarrel: ONE stretch of open (the lead's en20 of Dec 9, 2026:
    // "one bossOpen true at the start of a stretch of open and one false at its end, none between while
    // state.boss.open stays true"): open on both sides of this tick, and no `bossOpen` on it.
    expect(wasOpen).toBe(true);
    expect(events(f, 'bossOpen').filter((e) => e.tick === f.state.clock.tick)).toEqual([]);
    expect(f.state.boss!.pose).toBe('quarrel');
    expect(q(f).quarrelled).toBe(true);
    expect(q(f).ready).toBe(false);
    const open = f.ctx.ticks(f.data.number('ettin.quarrel_open_s'));
    expect(own(f).until - f.state.clock.tick).toBe(open);
    // No harmful area is made by the blind side or the quarrel (l.31).
    expect(f.state.hazards.filter((h) => h.owner === 'boss' && h.phase !== 'spent')).toEqual([]);
    for (let i = 1; i < open; i++) {
      tick(f);
      expect(own(f).phase).toBe('earned');
      expect(f.state.boss!.open).toBe(true);
    }
    tick(f);
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('quake');
    expect(f.state.boss!.open).toBe(false);
  });

  it('a hold that is broken a tick before it is whole earns nothing and is counted anew', () => {
    const f = ettin();
    const place = flanked(f);
    for (let i = 1; i < holdTicks(f); i++) tick(f);
    expect(q(f).held).toBe(holdTicks(f) - 1);
    // A hair beyond the far edge for one tick.
    rideTo(f, at(bossBody(f).pos, -QUARTER, f.data.number('ettin.blind_to_L') + NEAR));
    tick(f);
    expect(q(f).inside).toBe(false);
    expect(q(f).held).toBe(0);
    expect(q(f).ready).toBe(false);
    rideTo(f, place);
    tick(f);
    expect(q(f).held).toBe(1);
    until(f, () => own(f).phase === 'rest', 'the rest after the Smash');
    expect(q(f).ready).toBe(false);
    expect(q(f).quarrelled).toBe(false);
  });

  it('at most once a loop: a second hold in the loop of a quarrel earns nothing, and the next loop\'s earns one again', () => {
    const f = ettin();
    flanked(f);
    until(f, () => own(f).phase === 'earned', 'the quarrel');
    const loop = own(f).loop;
    // He holds the flank on, through the quarrel and the Quake Stomp that follows.
    untilPhase(f, 'tell', 'quake');
    rideTo(f, at(bossBody(f).pos, own(f).face - QUARTER, midBand(f)));
    for (let i = 0; i <= holdTicks(f) && own(f).phase !== 'rest'; i++) {
      tick(f);
      expect(q(f).held).toBe(0);
      expect(q(f).ready).toBe(false);
    }
    nextLoop(f);
    expect(q(f).quarrelled).toBe(false);
    flanked(f);
    until(f, () => own(f).phase === 'earned', 'the next loop\'s quarrel');
    expect(own(f).loop).toBe(loop + 1);
    expect(own(f).sign).toBe(SIGN.name);
  });

  it('what it says (beats.ts, sayMoment): the quarrel on the tick it starts, once; a hold that is whole says nothing before it, and a fight with no hold says none', () => {
    const f = ettin();
    const starts = momentOf(f, /signature Two-Head Quarrel, the moment it starts/);
    flanked(f);
    until(f, () => q(f).ready, 'the hold is whole');
    until(f, () => {
      if (own(f).phase !== 'earned') expect(moments(f, starts)).toEqual([]);
      return own(f).phase === 'earned';
    }, 'the quarrel');
    const at0 = f.state.clock.tick;
    expect(moments(f, starts)).toEqual([{ moment: starts, tick: at0 }]);
    nextLoop(f);
    expect(moments(f, starts)).toEqual([{ moment: starts, tick: at0 }]);
    const g = ettin();
    until(g, () => own(g).loop === 1, 'the second loop');
    expect(moments(g, starts)).toEqual([]);
  });

  it('a Rise again forgets a hold and a quarrel that waits', () => {
    const f = ettin();
    flanked(f);
    until(f, () => q(f).ready, 'the hold is whole');
    boss.rest!(f.state, f.ctx, f.data.number('revive_boss_rest_s'));
    expect(q(f).ready).toBe(false);
    expect(q(f).held).toBe(0);
    const rest = f.ctx.ticks(f.data.number('revive_boss_rest_s'));
    for (let i = 1; i < rest; i++) {
      tick(f);
      expect(own(f).phase).toBe('rest');
    }
  });
});

// THE LEAD'S RULING bb26 of Dec 10, 2026, 4:10 AM MT, with the card open at l.29 to l.31: "(i) a hold that
// comes whole inside a tell or a strike waits for the end of that strike, no tell shortened; (ii) a hold that
// comes whole while the Ettin already stands open (an open recovery, a Wall Stun, an Opening) pays at the
// step that open state ends, its 1.8 s on top of it, and NOT at a later rest ... (iii) still at most once a
// loop; the arc and the Quarrel never hurt."
describe('Two-Head Quarrel: a hold that comes whole while the Ettin stands open pays as that open state ends (the lead\'s bb26)', () => {
  it('in a Wall Stun: the heads quarrel on the tick the stun ends, the stun whole and ettin.quarrel_open_s on top of it, ONE stretch of open; the next place\'s tell starts as the quarrel ends, no shorter than ever', () => {
    const f = ettin();
    wallStunned(f);
    const stunEnds = own(f).until;
    expect(holdTicks(f)).toBeLessThan(stunEnds - f.state.clock.tick);
    rideTo(f, flankInRing(f));
    until(f, () => q(f).ready, 'the hold is whole');
    expect(own(f).phase).toBe('wallStun');
    until(f, () => own(f).phase !== 'wallStun', 'the Wall Stun is over');
    // The stun is as long as ever, and the quarrel begins on the tick it ends.
    expect(f.state.clock.tick).toBe(stunEnds);
    expect(own(f).phase).toBe('earned');
    expect(own(f).sign).toBe(SIGN.name);
    expect(f.state.boss!.pose).toBe('quarrel');
    expect(q(f).quarrelled).toBe(true);
    expect(q(f).ready).toBe(false);
    const open = f.ctx.ticks(f.data.number('ettin.quarrel_open_s'));
    expect(own(f).until - f.state.clock.tick).toBe(open);
    expect(f.state.boss!.openUntil).toBe(own(f).until);
    // ONE stretch of open: open since the stun began, and no `bossOpen` on this tick.
    expect(f.state.boss!.open).toBe(true);
    expect(opens(f)).toEqual(['open']);
    // The quarrel never hurts (l.31).
    expect(f.state.hazards.filter((h) => h.owner === 'boss' && h.phase !== 'spent')).toEqual([]);
    for (let i = 1; i < open; i++) {
      tick(f);
      expect(own(f).phase).toBe('earned');
      expect(f.state.boss!.open).toBe(true);
    }
    tick(f);
    // The loop goes on as after the Wall Stun: the next place's tell, with no rest between.
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('smash');
    expect(f.state.boss!.open).toBe(false);
    expect(opens(f)).toEqual(['open', 'shut']);
    // No tell is shortened (l.31): the Smash's tell is as long as that of an Ettin whose rider never held.
    const g = ettin();
    wallStunned(g);
    untilPhase(g, 'tell', 'smash');
    expect(hazard(f).liveAt - f.state.clock.tick).toBe(hazard(g).liveAt - g.state.clock.tick);
    expect(q(g).quarrelled).toBe(false);
  });

  it('in the loop\'s Opening: the heads quarrel on the tick the Opening ends, the Opening whole and ettin.quarrel_open_s on top of it, ONE stretch of open; the new loop\'s first tell starts as the quarrel ends', () => {
    const f = ettin();
    untilPhase(f, 'opening');
    expect(q(f).quarrelled).toBe(false);
    const loop = own(f).loop;
    const openingEnds = own(f).until;
    expect(holdTicks(f)).toBeLessThan(openingEnds - f.state.clock.tick);
    const said = opens(f).length;
    rideTo(f, flankInRing(f));
    until(f, () => q(f).ready, 'the hold is whole');
    expect(own(f).phase).toBe('opening');
    until(f, () => own(f).phase !== 'opening', 'the Opening is over');
    expect(f.state.clock.tick).toBe(openingEnds);
    expect(own(f).phase).toBe('earned');
    expect(own(f).sign).toBe(SIGN.name);
    expect(f.state.boss!.pose).toBe('quarrel');
    // The loop turned on this tick, as on every tick an Opening ends: the quarrel is the new loop's one.
    expect(own(f).loop).toBe(loop + 1);
    expect(q(f).quarrelled).toBe(true);
    const open = f.ctx.ticks(f.data.number('ettin.quarrel_open_s'));
    expect(own(f).until - f.state.clock.tick).toBe(open);
    expect(f.state.boss!.open).toBe(true);
    expect(opens(f)).toHaveLength(said);
    expect(f.state.hazards.filter((h) => h.owner === 'boss' && h.phase !== 'spent')).toEqual([]);
    for (let i = 1; i < open; i++) {
      tick(f);
      expect(own(f).phase).toBe('earned');
      expect(f.state.boss!.open).toBe(true);
    }
    // The place the new loop's first attack locks from, as nextLoop sets it: no Wall Stun follows.
    const ring = f.state.boss!.ring!;
    const b = bossBody(f);
    b.pos = { x: ring.x - (ring.r - b.radius), y: ring.y };
    b.prev = { ...b.pos };
    rideTo(f, { x: ring.x, y: ring.y });
    tick(f);
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('charge');
    expect(own(f).loop).toBe(loop + 1);
    expect(f.state.boss!.open).toBe(false);
    expect(opens(f).slice(said)).toEqual(['shut']);
    // At most once a loop (l.29): a second hold in the new loop earns nothing.
    flanked(f);
    until(f, () => own(f).phase === 'rest' && own(f).attack === 'smash', 'the rest after the Smash');
    expect(q(f).ready).toBe(false);
    expect(own(f).loop).toBe(loop + 1);
  });

  it('a hold that comes whole inside the tell or the strike of a Charge that ends at the wall waits out the strike and the Wall Stun, and pays as the stun ends', () => {
    const f = ettin();
    const ring = f.state.boss!.ring!;
    until(f, () => own(f).phase === 'entry' && own(f).until - f.state.clock.tick <= 1, 'the last tick of the entry');
    const b = bossBody(f);
    b.pos = { x: ring.x + ring.r / 2, y: ring.y };
    b.prev = { ...b.pos };
    rideTo(f, { x: ring.x + (3 * ring.r) / 4, y: ring.y });
    tick(f);
    expect(own(f).phase).toBe('tell');
    expect(own(f).toWall).toBe(true);
    const told = hazard(f).liveAt;
    // He keeps to the flank of the Ettin as it runs: placed there anew on every tick.
    let whole = '';
    until(f, () => {
      if (own(f).phase === 'wallStun') return true;
      rideTo(f, flankInRing(f));
      if (q(f).ready && whole === '') whole = own(f).phase;
      return false;
    }, 'the Wall Stun');
    expect(whole === 'tell' || whole === 'strike').toBe(true);
    // No tell shortened: the Charge struck on the tick its tell was laid to end.
    expect(told).toBeLessThanOrEqual(f.state.clock.tick);
    expect(q(f).ready).toBe(true);
    const stunEnds = own(f).until;
    until(f, () => own(f).phase !== 'wallStun', 'the Wall Stun is over');
    expect(f.state.clock.tick).toBe(stunEnds);
    expect(own(f).phase).toBe('earned');
    expect(f.state.boss!.pose).toBe('quarrel');
    expect(opens(f)).toEqual(['open']);
  });
});

describe('Two-Head Quarrel: the ice-chunks after the Quake Stomp (l.28)', () => {
  it('as the wave has passed three Landing rings are told: ettin.chunk.ring_L wide, ettin.chunk.dist_L from the Ettin at the three bearings from the gap\'s centre line, of the card\'s class, none before', () => {
    const f = ettin();
    const n = f.data.number;
    const ring = f.state.boss!.ring!;
    stomp(f, { x: ring.x, y: ring.y });
    untilPhase(f, 'strike', 'quake');
    until(f, () => own(f).until - f.state.clock.tick <= 1, 'the last tick of the wave');
    expect(chunks(f)).toEqual([]);
    tick(f);
    expect(own(f).phase).toBe('recovery');
    const laid = chunks(f);
    expect(laid.length).toBe(3);
    const b = bossBody(f);
    const bearings = [n('ettin.chunk.bearing_first_deg'), n('ettin.chunk.bearing_second_deg'), n('ettin.chunk.bearing_third_deg')];
    laid.forEach((h, i) => {
      const want = at(b.pos, own(f).gapMid + radians(bearings[i]!), n('ettin.chunk.dist_L'));
      const shape = h.shape as { kind: 'circle'; x: number; y: number; r: number };
      expect(shape.kind).toBe('circle');
      expect(shape.x).toBeCloseTo(want.x);
      expect(shape.y).toBeCloseTo(want.y);
      expect(shape.r).toBe(n('ettin.chunk.ring_L'));
      expect(h.class).toBe(f.data.word('ettin.chunk.class'));
      expect(h.owner).toBe('boss');
      expect(h.ownerId).toBe(b.id);
      expect(h.phase).toBe('tell');
      expect(h.tellAt).toBe(f.state.clock.tick);
      expect(h.raw).toBeGreaterThan(0);
      // Clear of the ring wall and of the gap's sector (l.28, l.31): no place of the ring is in the gap.
      expect(Math.hypot(shape.x - ring.x, shape.y - ring.y) + shape.r).toBeLessThan(ring.r);
      const off = Math.abs(Math.atan2(Math.sin(radians(bearings[i]!)), Math.cos(radians(bearings[i]!)))) - radians(n('breaker.quake.gap_deg')) / 2;
      expect(off).toBeGreaterThan(0);
      if (off < QUARTER) expect(n('ettin.chunk.dist_L') * Math.sin(off)).toBeGreaterThan(shape.r);
    });
    expect(q(f).chunks.map((c) => c.hazard)).toEqual(laid.map((h) => h.id));
  });

  it('a ring is told for ettin.chunk.tell_s, and the first loop\'s longer; it hurts for as long as card B2\'s Landing ring, and is spent', () => {
    const f = ettin();
    const n = f.data.number;
    const ring = f.state.boss!.ring!;
    const told = (extra: number): void => {
      stomp(f, { x: ring.x, y: ring.y });
      until(f, () => chunks(f).some((h) => h.phase === 'tell'), 'the chunks are told');
      const laid = chunks(f).filter((h) => h.phase === 'tell');
      expect(laid.length).toBe(3);
      const tell = f.ctx.ticks(n('ettin.chunk.tell_s') + extra);
      const live = f.ctx.ticks(planNumber('breaker.smash.strike_s'));
      for (const h of laid) {
        expect(h.liveAt - f.state.clock.tick).toBe(tell);
        expect(h.endAt - h.liveAt).toBe(live);
      }
      for (let i = 1; i < tell; i++) {
        tick(f);
        expect(laid.every((h) => h.phase === 'tell')).toBe(true);
      }
      for (let i = 0; i < live; i++) {
        tick(f);
        expect(laid.every((h) => h.phase === 'live')).toBe(true);
      }
      tick(f);
      expect(laid.every((h) => h.phase === 'spent')).toBe(true);
      expect(q(f).chunks).toEqual([]);
    };
    expect(own(f).loop).toBe(0);
    told(n('boss_first_loop_extra_tell_s'));
    nextLoop(f);
    told(0);
  });

  it('how far a place is from the gap\'s sector: none inside it, across to its edge beside it, the way to the Ettin behind it', () => {
    const f = ettin();
    const n = f.data.number;
    const from = { x: 0, y: 0 };
    const half = radians(n('breaker.quake.gap_deg')) / 2;
    const away = n('ettin.chunk.dist_L');
    for (const gapMid of [0, QUARTER, 2 * QUARTER - NEAR]) {
      for (const side of [-1, 1]) {
        expect(fromGap(from, gapMid, half, at(from, gapMid + side * (half - NEAR), away))).toBe(0);
        // Beside the edge by the angle a ring of the chunks' size is seen under: it only meets the edge.
        const seen = Math.asin(n('ettin.chunk.ring_L') / away);
        expect(fromGap(from, gapMid, half, at(from, gapMid + side * (half + seen), away))).toBeCloseTo(n('ettin.chunk.ring_L'));
        expect(fromGap(from, gapMid, half, at(from, gapMid + side * (half + QUARTER + NEAR), away))).toBeCloseTo(away);
      }
      expect(fromGap(from, gapMid, half, at(from, gapMid, away))).toBe(0);
      expect(fromGap(from, gapMid, half, from)).toBe(0);
    }
  });

  it('a ring that would touch the ring wall is not dropped', () => {
    const f = ettin();
    const n = f.data.number;
    const ring = f.state.boss!.ring!;
    // The Ettin stands east of the ring's middle, so far that a ring east of it would only meet the wall.
    const out = ring.r - n('ettin.chunk.dist_L') - n('ettin.chunk.ring_L');
    stomp(f, { x: ring.x + out, y: ring.y });
    until(f, () => own(f).phase === 'recovery' && own(f).attack === 'quake', 'the wave has passed');
    const b = bossBody(f);
    const laid = chunks(f);
    expect(laid.length).toBeGreaterThan(0);
    expect(laid.length).toBeLessThan(3);
    for (const h of laid) {
      const s = h.shape as { kind: 'circle'; x: number; y: number; r: number };
      expect(Math.hypot(s.x - ring.x, s.y - ring.y) + s.r).toBeLessThan(ring.r);
      expect(Math.hypot(s.x - b.pos.x, s.y - b.pos.y)).toBeCloseTo(n('ettin.chunk.dist_L'));
    }
  });

  it('the Charge and the Smash drop none; the rings leave with a Rise again and with the Ettin\'s death', () => {
    const f = ettin();
    const ring = f.state.boss!.ring!;
    until(f, () => own(f).phase === 'tell' && own(f).attack === 'quake', 'the Quake Stomp is told');
    expect(chunks(f)).toEqual([]);
    const g = ettin();
    for (const x of [f, g]) {
      const r = x.state.boss!.ring!;
      if (x === g) stomp(x, { x: r.x, y: r.y });
      else {
        const b = bossBody(x);
        b.pos = { x: ring.x, y: ring.y };
        b.prev = { ...b.pos };
      }
      until(x, () => chunks(x).some((h) => h.phase === 'tell'), 'the chunks are told');
    }
    boss.rest!(f.state, f.ctx, f.data.number('revive_boss_rest_s'));
    expect(chunks(f).every((h) => h.phase === 'spent')).toBe(true);
    expect(q(f).chunks).toEqual([]);
    expect(hit(g, bossBody(g).hp * 2).killed).toBe(true);
    expect(chunks(g).every((h) => h.phase === 'spent')).toBe(true);
  });
});
