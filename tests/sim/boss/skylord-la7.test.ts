// Lost in the Dust, the signature of the Deathshead Moth (game-plan/boss-cards/LA7-gloaming-glade.md l.136 to
// l.142, its Dust Ball l.132): one describe a line of its card, Sees, Happens, Can do, Never. Every expected
// number is read from the data by its name, never from the role's kit or the signature's file.
//
// The role asks at every seam of the signature (`begin`, `tick`, `landed`, `before`), and the tests ride the
// role's own Dust Ball to its burst and on to the Swoop that follows it. Where a test needs a cloud at a
// place of its own it lays one on the signature's state, as `landed` lays it.
//
// Every number of this signature has its name in the data: no stand-in is used.
import { describe, expect, it, vi } from 'vitest';
import { SOUND_KEY_JOIN, kitCardNumber, soundCues, soundEnds } from '../../../src/data/index';
import { skylord, skylordOwn } from '../../../src/sim/boss/skylord';
import type { SkylordKit } from '../../../src/sim/boss/skylord';
import { LOST_IN_THE_DUST_KEY, dustOwn, lostInTheDust } from '../../../src/sim/boss/skylord-la7';
import type { Cloud } from '../../../src/sim/boss/skylord-la7';
import { NEAR, at, rideTo, standing, tick, until, untilPhase } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { cueAsks, landFixture, saidAt } from './signs-b-helpers';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of Dec 4,
// 2026, 1:22 AM MT, and his word of 3:17 AM MT: no test file stands on vitest's own 5,000). Its ground: these
// tests ride a fixture, a second or two the file on a quiet machine, and a whole run on two cores under load
// has made such files many times slower; no limit nobody named may redden it. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

type F = RoleFixture<SkylordKit>;
type P = { x: number; y: number };

const LAND = 7;
const S = lostInTheDust().seams;

/** The Deathshead Moth: the Skylord's role with the Glade's signature. */
const moth = (strong = false): F => landFixture((frame) => skylord(frame, [lostInTheDust()]), LAND, 'Skylord', strong);
/** The role with no signature handed in. */
const plain = (strong = false): F => landFixture(skylord, LAND, 'Skylord', strong);
const own = (f: F) => skylordOwn(f.fight);
const dust = (f: F) => dustOwn(f.fight);
const n = (f: F, name: string) => f.data.number(name as Parameters<F['data']['number']>[0]);
const far = (a: P, b: P) => Math.hypot(a.x - b.x, a.y - b.y);
const ringOfBall = () => kitCardNumber('S2', 'Tell', 'radius_L');
/** Outside every cloud of the test: beyond the cloud's edge by the knight's own body. */
const outOf = (f: F, c: P) => at(c, Math.atan2(f.fight.ring!.y - c.y, f.fight.ring!.x - c.x), ringOfBall() + n(f, 'rider_body_radius_L'));

/** The role's own Dust Ball is told: the ring of its tell. */
function told(f: F): { x: number; y: number; r: number } {
  untilPhase(f, 'tell', 'drop');
  const ring = standing(f)[0]!.shape;
  if (ring.kind !== 'circle') throw new Error('the Dust Ball tells no ring');
  return { x: ring.x, y: ring.y, r: ring.r };
}

/** The role's own Dust Ball bursts: the cloud it leaves, on the tick it burst. */
function burst(f: F): Cloud {
  untilPhase(f, 'flight');
  return dust(f).clouds[dust(f).clouds.length - 1]!;
}

/** The knight stands at a place until the Moth has flown to the ring wall and the next attack is on, or a search. */
function swoopDue(f: F, where: P): void {
  rideTo(f, where);
  until(f, () => own(f).phase !== 'flight', 'the end of the flight to the wall');
}

/** Runs the search out: the ticks it stood open. */
function searched(f: F): number {
  until(f, () => f.fight.open, 'the Moth lands and searches');
  return until(f, () => !f.fight.open, 'the search ends');
}

describe('Lost in the Dust, the Dust Ball (LA7 l.132)', () => {
  it('no block lies where a Dust Ball burst; the role with no signature leaves its block there', () => {
    const f = moth();
    expect(f.fight.own[LOST_IN_THE_DUST_KEY]).toEqual({ clouds: [], burst: null, lost: null, searched: -1 });
    burst(f);
    expect(own(f).blocks).toEqual([]);
    expect(own(f).fallen).toBe(1);
    const p = plain();
    untilPhase(p, 'flight');
    expect(p.fight.own[LOST_IN_THE_DUST_KEY]).toBeUndefined();
    expect(own(p).blocks).toHaveLength(1);
  });

  it('no block lies through the whole loop, and through the stronger form\'s', () => {
    for (const strong of [false, true]) {
      const f = moth(strong);
      until(f, () => {
        expect(own(f).blocks).toEqual([]);
        return own(f).loop >= 1;
      }, 'the second loop');
    }
  });
});

describe('Lost in the Dust, Sees (LA7 l.137)', () => {
  it('a cloud hangs where the ring was, the ring\'s size, for deathshead.cloud_life_s from the burst', () => {
    const f = moth();
    // The knight stands off the ring's middle and off its axes: the ball is thrown at him.
    rideTo(f, at(f.fight.ring!, Math.PI / 3, f.fight.ring!.r / 2));
    const ring = told(f);
    expect(ring.x - f.fight.ring!.x).not.toBeCloseTo(ring.y - f.fight.ring!.y, 3);
    const cloud = burst(f);
    expect(dust(f).clouds).toHaveLength(1);
    expect({ x: cloud.x, y: cloud.y, r: cloud.r }).toEqual(ring);
    expect(cloud.r).toBe(ringOfBall());
    expect(cloud.until - f.state.clock.tick).toBe(f.ctx.ticks(n(f, 'deathshead.cloud_life_s')));
    expect(dust(f).burst).toEqual({ loop: 0, step: 0 });
  });

  it('the cloud drifts away when its time has run, and not a tick sooner', () => {
    const f = moth();
    const cloud = burst(f);
    rideTo(f, outOf(f, cloud));
    until(f, () => f.state.clock.tick >= cloud.until - 1, 'the cloud\'s last tick');
    expect(dust(f).clouds.map((c) => c.id)).toEqual([cloud.id]);
    tick(f);
    expect(dust(f).clouds).toEqual([]);
  });

  it('each cloud drifts away at its own time: one that ends a tick later hangs a tick longer', () => {
    const f = moth();
    const cloud = burst(f);
    rideTo(f, outOf(f, cloud));
    const later = { ...cloud, id: cloud.id + f.ctx.ticks(n(f, 'level_length_s')), until: cloud.until + 1 };
    dust(f).clouds.push(later);
    until(f, () => f.state.clock.tick >= cloud.until - 1, 'the first cloud\'s last tick');
    tick(f);
    expect(dust(f).clouds.map((c) => c.id)).toEqual([later.id]);
    tick(f);
    expect(dust(f).clouds).toEqual([]);
  });

  it('the Moth flies off to the ring wall for its rest (the role\'s flight after its Block Drop)', () => {
    const f = moth();
    burst(f);
    expect(own(f).phase).toBe('flight');
  });

  it('the cloud never hurts: it is no hazard of the fight, and the signature\'s state is plain data', () => {
    const f = moth();
    const cloud = burst(f);
    expect(standing(f)).toEqual([]);
    rideTo(f, { x: cloud.x, y: cloud.y });
    until(f, () => f.fight.open, 'the search');
    expect(standing(f)).toEqual([]);
    expect(JSON.parse(JSON.stringify(f.fight.own[LOST_IN_THE_DUST_KEY]))).toEqual(f.fight.own[LOST_IN_THE_DUST_KEY]);
  });
});

describe('Lost in the Dust, Happens (LA7 l.138)', () => {
  it('the knight inside the cloud when the Swoop\'s tell would start: the Moth lands at the cloud\'s edge nearest it and searches, open, for deathshead.lost_open_s', () => {
    const f = moth();
    const cloud = burst(f);
    rideTo(f, { x: cloud.x, y: cloud.y });
    until(f, () => own(f).phase !== 'flight', 'the end of the flight');
    expect(own(f).phase).toBe('beat');
    expect(own(f).attack).toBe('');
    expect(standing(f)).toEqual([]);
    expect(dust(f).lost).toEqual({ cloud: cloud.id });
    // The edge nearest it: on the line from the cloud's middle to where the Moth was when it lost him.
    const from = { ...f.body.prev };
    const toward = Math.atan2(from.y - cloud.y, from.x - cloud.x);
    const edge = at(cloud, toward, cloud.r);
    until(f, () => f.fight.open, 'the Moth lands');
    expect(far(f.body.pos, edge)).toBeLessThan(NEAR);
    expect(far(f.body.pos, cloud)).toBeCloseTo(cloud.r, 9);
    const open = until(f, () => !f.fight.open, 'the search ends');
    expect(open).toBe(f.ctx.ticks(n(f, 'deathshead.lost_open_s')));
  });

  it('then the Swoop starts with its full tell, and the cloud is fanned away', () => {
    const f = moth();
    const p = plain();
    const cloud = burst(f);
    swoopDue(f, { x: cloud.x, y: cloud.y });
    searched(f);
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('swoop');
    expect(standing(f)).toHaveLength(1);
    const tellOf = (g: F) => {
      untilPhase(g, 'tell', 'swoop');
      return until(g, () => own(g).phase !== 'tell', 'the Swoop\'s strike');
    };
    expect(tellOf(f)).toBe(tellOf(p));
    expect(dust(f).clouds).toEqual([]);
    expect(dust(f).lost).toBeNull();
  });

  it('the cloud the Moth is lost at hangs past its time, until the search is over', () => {
    const f = moth();
    const cloud = burst(f);
    swoopDue(f, { x: cloud.x, y: cloud.y });
    until(f, () => f.state.clock.tick > cloud.until, 'the cloud\'s time has run');
    expect(own(f).phase).toBe('beat');
    expect(f.fight.open).toBe(true);
    expect(dust(f).clouds.map((c) => c.id)).toEqual([cloud.id]);
    until(f, () => own(f).phase !== 'beat', 'the search is over');
    tick(f);
    expect(dust(f).clouds).toEqual([]);
  });

  it('the Moth fans the cloud away when the search is over, even a cloud whose time has not run', () => {
    const f = moth();
    const cloud = burst(f);
    swoopDue(f, { x: cloud.x, y: cloud.y });
    until(f, () => f.fight.open, 'the Moth lands');
    // A stage of the test: this cloud would hang on long after the search.
    cloud.until = f.state.clock.tick + f.ctx.ticks(n(f, 'level_length_s'));
    until(f, () => own(f).phase !== 'beat', 'the search is over');
    expect(dust(f).clouds).toHaveLength(1);
    tick(f);
    expect(dust(f).clouds).toEqual([]);
    expect(dust(f).lost).toBeNull();
  });

  it('a search broken off by a Rise again is over: the cloud is gone and the Moth is lost no more', () => {
    const f = moth();
    const cloud = burst(f);
    swoopDue(f, { x: cloud.x, y: cloud.y });
    until(f, () => f.fight.open, 'the Moth lands');
    cloud.until = f.state.clock.tick + f.ctx.ticks(n(f, 'level_length_s'));
    f.role.rest(f.state, f.ctx, f.fight, f.body, n(f, 'deathshead.lost_open_s'));
    expect(own(f).phase).toBe('rest');
    tick(f);
    expect(own(f).phase).toBe('rest');
    expect(dust(f).clouds).toEqual([]);
    expect(dust(f).lost).toBeNull();
  });

  it('the knight outside the cloud then: no search, the Swoop is told at once', () => {
    const f = moth();
    const cloud = burst(f);
    swoopDue(f, outOf(f, cloud));
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('swoop');
    expect(dust(f).lost).toBeNull();
    expect(dust(f).searched).toBe(-1);
    expect(f.fight.open).toBe(false);
  });

  it('inside is the knight\'s middle on the cloud or its edge: a hair inside the edge he is lost, a hair beyond it he is found', () => {
    for (const [off, lost] of [[-NEAR, true], [NEAR, false]] as const) {
      const f = moth();
      const cloud = burst(f);
      swoopDue(f, at(cloud, Math.PI / 3, cloud.r + off));
      expect(own(f).phase).toBe(lost ? 'beat' : 'tell');
    }
  });

  it('a cloud that drifted away before the Swoop\'s tell would start hides nobody: its time ran out on the tick the tell starts', () => {
    const f = moth();
    const cloud = burst(f);
    rideTo(f, { x: cloud.x, y: cloud.y });
    cloud.until = own(f).until;
    until(f, () => own(f).phase !== 'flight', 'the end of the flight');
    expect(f.state.clock.tick).toBe(cloud.until);
    expect(own(f).phase).toBe('tell');
    expect(dust(f).clouds).toEqual([]);
  });

  it('a cloud whose nearest edge lies beyond the ring wall: it lands on that line, a body\'s radius inside the wall', () => {
    const f = moth();
    const cloud = burst(f);
    const ring = f.fight.ring!;
    // The cloud hangs against the wall, on the side the Moth has flown to.
    untilPhase(f, 'flight');
    const side = Math.atan2(f.body.pos.y - ring.y, f.body.pos.x - ring.x);
    const moved = at(ring, side, ring.r - cloud.r / 2);
    cloud.x = moved.x;
    cloud.y = moved.y;
    f.body.pos = at(ring, side, ring.r - f.body.radius);
    f.body.prev = { ...f.body.pos };
    own(f).step = 1;
    rideTo(f, { x: cloud.x, y: cloud.y });
    const got = S.before!(f.state, f.ctx, f.fight, f.body, 'swoop');
    if (!got || !('at' in got)) throw new Error('not lost');
    expect(far(got.at, ring)).toBeCloseTo(ring.r - f.body.radius, 9);
    expect(far(got.at, cloud)).toBeLessThan(cloud.r);
    expect(Math.atan2(got.at.y - cloud.y, got.at.x - cloud.x)).toBeCloseTo(side, 9);
    expect(got.openS).toBe(n(f, 'deathshead.lost_open_s'));
  });
});

describe('Lost in the Dust, Can do (LA7 l.139)', () => {
  it('dodge out of the Dust Ball\'s ring, then ride back into the cloud while the Moth is at the wall: the flight leaves the time for it at the knight\'s speed', () => {
    const f = moth();
    const ring = told(f);
    const outside = at(ring, 0, ring.r + n(f, 'rider_body_radius_L'));
    rideTo(f, outside);
    untilPhase(f, 'flight');
    // He rides back in, a stride a tick, toward the cloud's middle.
    const stride = n(f, 'knight_ride_speed_L_s') / f.ctx.ticks(1);
    let rode = 0;
    until(f, () => {
      if (own(f).phase !== 'flight') return true;
      rode = Math.min(rode + stride, far(outside, ring));
      rideTo(f, at(outside, Math.PI, rode));
      return false;
    }, 'the end of the flight');
    expect(rode).toBeGreaterThan(n(f, 'rider_body_radius_L'));
    expect(own(f).phase).toBe('beat');
    expect(searched(f)).toBe(f.ctx.ticks(n(f, 'deathshead.lost_open_s')));
  });
});

describe('Lost in the Dust, Never (LA7 l.140)', () => {
  it('the cloud never moves, and nothing of the knight is touched while he stands in it', () => {
    const f = moth();
    const cloud = burst(f);
    const where = { x: cloud.x, y: cloud.y, r: cloud.r, until: cloud.until };
    rideTo(f, { x: cloud.x, y: cloud.y });
    rideTo(f, { x: cloud.x, y: cloud.y });
    const knight = JSON.stringify(f.state.rider);
    until(f, () => {
      const c = dust(f).clouds[0];
      if (c) expect({ x: c.x, y: c.y, r: c.r, until: c.until }).toEqual(where);
      return !c;
    }, 'the cloud is gone');
    expect(JSON.stringify(f.state.rider)).toBe(knight);
  });

  it('only the Swoop that follows a Dust Ball can be lost: not the loop\'s second Swoop, with a cloud about the knight', () => {
    const f = moth();
    const cloud = burst(f);
    swoopDue(f, outOf(f, cloud));
    untilPhase(f, 'tell', 'call');
    // A cloud hangs about the knight when the second Swoop's tell would start.
    until(f, () => {
      dust(f).clouds = [{ id: cloud.id, x: f.state.rider.pos.x, y: f.state.rider.pos.y, r: cloud.r, until: f.state.clock.tick + f.ctx.ticks(n(f, 'deathshead.cloud_life_s')) }];
      return own(f).attack === 'swoop';
    }, 'the second Swoop');
    expect(own(f).step).toBe(3);
    expect(own(f).phase).toBe('tell');
    expect(dust(f).searched).toBe(-1);
  });

  it('nor the Cross Swoop, nor the Dust Ball itself, nor a Swoop no Dust Ball burst before', () => {
    const f = moth(true);
    const cloud = burst(f);
    const about = () => { dust(f).clouds = [{ ...cloud, x: f.state.rider.pos.x, y: f.state.rider.pos.y, until: f.state.clock.tick + 1 }]; };
    const ask = (attack: 'drop' | 'swoop' | 'call' | 'cross', step: number) => {
      own(f).step = step;
      about();
      return S.before!(f.state, f.ctx, f.fight, f.body, attack);
    };
    expect(ask('cross', 1)).toBeNull();
    expect(ask('call', 1)).toBeNull();
    expect(ask('drop', 1)).toBeNull();
    // The Swoop at the place after the Dust Ball's is lost; at another place of the loop, or in another loop, it is not.
    expect(ask('swoop', 3)).toBeNull();
    dust(f).burst = { loop: own(f).loop + 1, step: 0 };
    expect(ask('swoop', 1)).toBeNull();
    dust(f).burst = null;
    expect(ask('swoop', 1)).toBeNull();
    dust(f).burst = { loop: own(f).loop, step: 0 };
    expect(ask('swoop', 1)).not.toBeNull();
  });

  it.todo('any mark inside the cloud is drawn on top of the haze (l.140): the picture\'s');
});

describe('Lost in the Dust, the stronger form (LA7 l.142)', () => {
  it('a lost Moth searches once per loop, in both forms: a second Swoop asked in the loop of a search is not lost; the next loop\'s is', () => {
    for (const strong of [false, true]) {
      const f = moth(strong);
      const cloud = burst(f);
      swoopDue(f, { x: cloud.x, y: cloud.y });
      expect(searched(f)).toBe(f.ctx.ticks(n(f, 'deathshead.lost_open_s')));
      expect(dust(f).searched).toBe(0);
      // Asked again in the same loop, with a cloud about the knight and the Dust Ball just before it.
      dust(f).clouds = [{ ...cloud, x: f.state.rider.pos.x, y: f.state.rider.pos.y, until: f.state.clock.tick + 1 }];
      expect(S.before!(f.state, f.ctx, f.fight, f.body, 'swoop')).toBeNull();
      dust(f).searched = -1;
      expect(S.before!(f.state, f.ctx, f.fight, f.body, 'swoop')).not.toBeNull();
      dust(f).searched = 0;
      dust(f).lost = null;
      dust(f).clouds = [];
      // The next loop's Dust Ball: he waits in its cloud again.
      until(f, () => own(f).loop === 1 && own(f).phase === 'flight', 'the next loop\'s Dust Ball');
      const next = dust(f).clouds[dust(f).clouds.length - 1]!;
      swoopDue(f, { x: next.x, y: next.y });
      expect(own(f).phase).toBe('beat');
      expect(searched(f)).toBe(f.ctx.ticks(n(f, 'deathshead.lost_open_s')));
      expect(dust(f).searched).toBe(1);
    }
  });

  it('the stronger form\'s loop holds the Cross Swoop after the second Swoop, and the search is before the first Swoop alone', () => {
    const f = moth(true);
    const seen: string[] = [];
    until(f, () => {
      if (own(f).loop >= 1) return true;
      const cloud = dust(f).clouds[0];
      if (cloud) rideTo(f, { x: cloud.x, y: cloud.y });
      const now = own(f).phase === 'beat' ? 'search' : own(f).phase === 'tell' ? own(f).attack : '';
      if (now && seen[seen.length - 1] !== now) seen.push(now);
      return false;
    }, 'the loop\'s end');
    expect(seen).toEqual(['drop', 'search', 'swoop', 'call', 'swoop', 'cross']);
  });
});

describe('Lost in the Dust, its sounds (game-plan/sound/cues.tsv, B316 and B317)', () => {
  it('the data asks for both cues by a moment of the Deathshead Moth, and of its stronger form', () => {
    for (const strong of [false, true]) {
      const f = moth(strong);
      expect(cueAsks(f, 'B316', 'bossBeat', 'B316')).toBe(true);
      expect(cueAsks(f, 'B317', 'bossBeat', 'B317')).toBe(true);
    }
  });

  it('B316, the search click: said on the tick the Moth loses the knight in the cloud, once, and not before nor through the search', () => {
    const f = moth();
    const cloud = burst(f);
    rideTo(f, { x: cloud.x, y: cloud.y });
    until(f, () => {
      if (own(f).phase === 'flight') expect(saidAt(f, 'B316')).toEqual([]);
      return own(f).phase !== 'flight';
    }, 'the end of the flight to the wall');
    expect(dust(f).lost).toEqual({ cloud: cloud.id });
    const lost = f.state.clock.tick;
    expect(saidAt(f, 'B316')).toEqual([lost]);
    searched(f);
    expect(saidAt(f, 'B316')).toEqual([lost]);
  });

  it('B317, the wings fan: not said while it searches; said on the tick the cloud is fanned away, the tick after the stand\'s last, once', () => {
    const f = moth();
    const cloud = burst(f);
    swoopDue(f, { x: cloud.x, y: cloud.y });
    until(f, () => own(f).phase !== 'beat', 'the search is over');
    expect(dust(f).clouds.map((c) => c.id)).toEqual([cloud.id]);
    expect(saidAt(f, 'B317')).toEqual([]);
    tick(f);
    expect(dust(f).clouds).toEqual([]);
    const fanned = f.state.clock.tick;
    expect(saidAt(f, 'B317')).toEqual([fanned]);
    // The Swoop's full tell follows it, and nothing more is said through it.
    expect(own(f).phase).toBe('tell');
    until(f, () => own(f).phase !== 'tell', 'the Swoop\'s strike');
    expect(saidAt(f, 'B317')).toEqual([fanned]);
  });

  it('B317 is said for a search broken off by a Rise again as well: the cloud goes on the next tick', () => {
    const f = moth();
    const cloud = burst(f);
    swoopDue(f, { x: cloud.x, y: cloud.y });
    until(f, () => f.fight.open, 'the Moth lands');
    f.role.rest(f.state, f.ctx, f.fight, f.body, n(f, 'deathshead.lost_open_s'));
    expect(saidAt(f, 'B317')).toEqual([]);
    tick(f);
    expect(dust(f).lost).toBeNull();
    expect(saidAt(f, 'B317')).toEqual([f.state.clock.tick]);
  });

  it('neither is said for a knight outside the cloud, nor for a cloud that drifts away on its own time, nor by the role with no signature', () => {
    const f = moth();
    const cloud = burst(f);
    swoopDue(f, outOf(f, cloud));
    expect(own(f).attack).toBe('swoop');
    until(f, () => dust(f).clouds.length === 0, 'the cloud drifts away');
    expect(saidAt(f, 'B316')).toEqual([]);
    expect(saidAt(f, 'B317')).toEqual([]);
    const p = plain();
    until(p, () => own(p).loop >= 1, 'a whole loop');
    expect(saidAt(p, 'B316')).toEqual([]);
    expect(saidAt(p, 'B317')).toEqual([]);
  });

  it('once per loop, as the search: both are said again in the next loop\'s search', () => {
    const f = moth();
    const cloud = burst(f);
    swoopDue(f, { x: cloud.x, y: cloud.y });
    searched(f);
    until(f, () => own(f).loop === 1 && own(f).phase === 'flight', 'the next loop\'s Dust Ball');
    expect(saidAt(f, 'B316')).toHaveLength(1);
    expect(saidAt(f, 'B317')).toHaveLength(1);
    const next = dust(f).clouds[dust(f).clouds.length - 1]!;
    swoopDue(f, { x: next.x, y: next.y });
    expect(saidAt(f, 'B316')).toHaveLength(2);
    searched(f);
    tick(f);
    expect(saidAt(f, 'B317')).toHaveLength(2);
  });
});

describe('Lost in the Dust, the stronger form\'s eyes blink at key 3 (game-plan/sound/cues.tsv, B319; LA7 l.141 and l.143)', () => {
  /** The plan's own words of a cue for when it plays (the data's `plays_when`). */
  const when = (cue: string) => String((soundCues as Readonly<Record<string, Record<string, string | number | null>>>)[cue]!['plays_when'] ?? '');
  /** The first number the words give after a mark, as the data wrote it; throws where the words have none. */
  const numberAfter = (words: string, mark: string): number => {
    const found = new RegExp(`${mark}(\\d+)`).exec(words);
    if (!found) throw new Error(`"${words}" names no number after "${mark}"`);
    return Number(found[1]);
  };
  /** The key pose the eyes blink at ("... Lost in the Dust key 3", the cue B319). */
  const blinkKey = () => numberAfter(when('B319'), 'Lost in the Dust key ');
  /** The search's last key pose ("the end of the Lost in the Dust window (key 4)", the cue B317): its count of keys. */
  const keys = () => numberAfter(when('B317'), 'Lost in the Dust window \\(key ');
  /**
   * The tick a key pose of the search begins at, from the tick the stand opened.
   * PICK (l.141 numbers the search's four key poses and names no time of any; l.138 gives the whole search
   * `deathshead.lost_open_s`): the keys share the search evenly, so key k begins when k - 1 of its shares
   * have run, on a whole tick, rounded down.
   */
  const keyTick = (f: F, opened: number, key: number) => opened + Math.floor((f.ctx.ticks(n(f, 'deathshead.lost_open_s')) * (key - 1)) / keys());
  /** The ticks the blink was said at from a tick to a tick, both within. */
  const blinks = (f: F, from: number, to: number) => saidAt(f, 'B319').filter((t) => t >= from && t <= to);
  /** Rides to the search's opening: the tick the Moth stood open at. */
  function opened(f: F): number {
    const cloud = burst(f);
    swoopDue(f, { x: cloud.x, y: cloud.y });
    until(f, () => f.fight.open, 'the Moth lands and searches');
    return f.state.clock.tick;
  }

  it('the data asks for the cue by a moment of the Deathshead Moth, names key 3 of the search for it, and key 4 as the search\'s last', () => {
    const f = moth(true);
    expect(cueAsks(f, 'B319', 'bossBeat', 'B319')).toBe(true);
    expect(when('B319')).toContain(lostInTheDust().name);
    expect(blinkKey()).toBeGreaterThan(1);
    expect(blinkKey()).toBeLessThan(keys());
  });

  it('the stronger form: said once in the search, on the tick key 3 begins, inside the open stand', () => {
    const f = moth(true);
    const open = opened(f);
    const at = keyTick(f, open, blinkKey());
    expect(at).toBeGreaterThan(open);
    until(f, () => !f.fight.open, 'the search ends');
    const end = f.state.clock.tick;
    expect(at).toBeLessThan(end);
    expect(blinks(f, open, end)).toEqual([at]);
  });

  it('the stronger form: not said while the Moth comes down to the cloud, nor in the search before key 3 begins', () => {
    const f = moth(true);
    const cloud = burst(f);
    swoopDue(f, { x: cloud.x, y: cloud.y });
    expect(dust(f).lost).toEqual({ cloud: cloud.id });
    const lost = f.state.clock.tick;
    until(f, () => f.fight.open, 'the Moth lands and searches');
    const open = f.state.clock.tick;
    expect(open).toBeGreaterThan(lost);
    const at = keyTick(f, open, blinkKey());
    until(f, () => f.state.clock.tick === at - 1, 'the tick before key 3');
    expect(f.fight.open).toBe(true);
    expect(blinks(f, lost, at - 1)).toEqual([]);
    tick(f);
    expect(blinks(f, lost, at)).toEqual([at]);
  });

  it('the plain form never says it: not in the search, nor anywhere in a loop', () => {
    const f = moth();
    const open = opened(f);
    until(f, () => !f.fight.open, 'the search ends');
    expect(f.state.clock.tick - open).toBe(f.ctx.ticks(n(f, 'deathshead.lost_open_s')));
    until(f, () => own(f).loop >= 1, 'a whole loop');
    expect(saidAt(f, 'B319')).toEqual([]);
  });

  it('the stronger form: a search broken off before key 3 says none', () => {
    const f = moth(true);
    const open = opened(f);
    const at = keyTick(f, open, blinkKey());
    f.role.rest(f.state, f.ctx, f.fight, f.body, n(f, 'deathshead.lost_open_s'));
    until(f, () => f.state.clock.tick === at, 'the tick key 3 would have begun at');
    expect(dust(f).lost).toBeNull();
    expect(blinks(f, open, at)).toEqual([]);
  });

  it('the stronger form: said again in the next loop\'s search, once, at its own key 3', () => {
    const f = moth(true);
    const first = opened(f);
    until(f, () => !f.fight.open, 'the search ends');
    until(f, () => own(f).loop === 1 && own(f).phase === 'flight', 'the next loop\'s Dust Ball');
    const next = dust(f).clouds[dust(f).clouds.length - 1]!;
    swoopDue(f, { x: next.x, y: next.y });
    until(f, () => f.fight.open, 'the Moth lands and searches again');
    const second = f.state.clock.tick;
    until(f, () => !f.fight.open, 'the second search ends');
    expect(blinks(f, first, first + f.ctx.ticks(n(f, 'deathshead.lost_open_s')))).toEqual([keyTick(f, first, blinkKey())]);
    expect(blinks(f, second, f.state.clock.tick)).toEqual([keyTick(f, second, blinkKey())]);
  });
});

describe('Lost in the Dust, the hush of the hanging dust (game-plan/sound/cues.tsv, B314, a loop, and its end)', () => {
  /** The moment that ends the hush, as the data's sound ends name it. */
  const GONE = 'cloudGone';

  it('the data starts B314 by a moment of the Deathshead Moth and ends it by another, of the Moth and of its stronger form', () => {
    for (const strong of [false, true]) {
      const f = moth(strong);
      expect(cueAsks(f, 'B314', 'bossBeat', 'B314')).toBe(true);
      const ends = (soundEnds.ends as Record<string, { key: string; trigger: string }[]>)['B314'] ?? [];
      expect(ends.some((l) => l.trigger === 'bossBeat' && l.key === [f.body.body, GONE].join(SOUND_KEY_JOIN))).toBe(true);
    }
  });

  it('B314 is said on the tick a Dust Ball bursts with no cloud hanging, and its end on the tick that cloud\'s life has run, once each; nothing between', () => {
    const f = moth();
    untilPhase(f, 'tell', 'drop');
    expect(saidAt(f, 'B314')).toEqual([]);
    const cloud = burst(f);
    const hung = f.state.clock.tick;
    expect(saidAt(f, 'B314')).toEqual([hung]);
    rideTo(f, outOf(f, cloud));
    until(f, () => {
      if (dust(f).clouds.length > 0) expect(saidAt(f, GONE)).toEqual([]);
      return dust(f).clouds.length === 0;
    }, 'the cloud drifts away');
    expect(f.state.clock.tick).toBe(cloud.until);
    expect(saidAt(f, GONE)).toEqual([cloud.until]);
    expect(saidAt(f, 'B314')).toEqual([hung]);
    tick(f);
    expect(saidAt(f, GONE)).toEqual([cloud.until]);
  });

  it('by the fan: the cloud the Moth is lost at hangs past its life and the hush with it; its end is said on the tick of the fan (B317), beside it', () => {
    const f = moth();
    const cloud = burst(f);
    swoopDue(f, { x: cloud.x, y: cloud.y });
    until(f, () => own(f).phase !== 'beat', 'the search is over');
    expect(f.state.clock.tick).toBeGreaterThan(cloud.until);
    expect(saidAt(f, GONE)).toEqual([]);
    tick(f);
    expect(dust(f).clouds).toEqual([]);
    expect(saidAt(f, GONE)).toEqual([f.state.clock.tick]);
    expect(saidAt(f, 'B317')).toEqual([f.state.clock.tick]);
    expect(saidAt(f, 'B314')).toHaveLength(1);
  });

  it('one hush for all the clouds that hang: a second cloud while one hangs starts no second, and the end is said when the last is gone, not the first', () => {
    const f = moth();
    const cloud = burst(f);
    rideTo(f, outOf(f, cloud));
    tick(f);
    // A second Dust Ball bursts beside the first (a stage of the test: the signature's own seam, asked as the role asks it).
    const second = { id: cloud.id + 1, x: cloud.x, y: cloud.y, r: cloud.r, until: f.state.clock.tick };
    S.landed!(f.state, f.ctx, f.fight, f.body, second);
    expect(dust(f).clouds).toHaveLength(2);
    const later = dust(f).clouds[1]!.until;
    expect(later).toBeGreaterThan(cloud.until);
    expect(saidAt(f, 'B314')).toHaveLength(1);
    until(f, () => dust(f).clouds.length < 2, 'the first cloud drifts away');
    expect(f.state.clock.tick).toBe(cloud.until);
    expect(saidAt(f, GONE)).toEqual([]);
    until(f, () => dust(f).clouds.length === 0, 'the second cloud drifts away');
    expect(saidAt(f, GONE)).toEqual([later]);
    expect(saidAt(f, 'B314')).toHaveLength(1);
  });

  it('the next loop\'s cloud starts the hush again and ends it again; the role with no signature says neither', () => {
    const f = moth();
    const cloud = burst(f);
    rideTo(f, outOf(f, cloud));
    until(f, () => own(f).loop === 1 && own(f).phase === 'flight', 'the next loop\'s Dust Ball');
    const next = dust(f).clouds[dust(f).clouds.length - 1]!;
    rideTo(f, outOf(f, next));
    expect(saidAt(f, 'B314')).toHaveLength(2);
    expect(saidAt(f, 'B314')[1]).toBe(f.state.clock.tick);
    until(f, () => dust(f).clouds.length === 0, 'the cloud drifts away');
    expect(saidAt(f, GONE)).toEqual([cloud.until, next.until]);
    const p = plain();
    until(p, () => own(p).loop >= 1, 'a whole loop');
    expect(saidAt(p, 'B314')).toEqual([]);
    expect(saidAt(p, GONE)).toEqual([]);
  });
});
