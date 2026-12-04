// Head Off, the signature of the Coin-Thief Fox (game-plan/boss-cards/LA1-borderland-keep.md l.174 to l.178,
// its gold l.181): one test a line of its card, Sees, Happens, Can do, Never. Every expected number is read
// from the data, never from the role's kit or the signature's file.
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file that names none of its own, in milliseconds: a named number of
// the file's own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT, and his word of 3:17 AM MT: no test file
// stands on vitest's own 5,000). Its ground: such a test rides a fixture, well under a second alone, and a
// whole run on two cores has made a file many times slower. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });
import { kitCardNumber } from '../../../src/data/index';
import type { Vec } from '../../../src/sim/contract/index';
import { runner, runnerOwn } from '../../../src/sim/boss/runner';
import type { RunnerKit } from '../../../src/sim/boss/runner';
import { headOff, headOffOwn, HEAD_OFF_KEY } from '../../../src/sim/boss/runner-la1';
import { NEAR, at, events, rideTo, roleFixture, standing, tick, ticks, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';

type F = RoleFixture<RunnerKit>;

/** The Fox: the Runner's role with the Keep's signature. */
const fox = (strong = false): F => roleFixture((frame) => runner(frame, [headOff()]), 'Runner', strong);
/** The role with no signature handed in. */
const plain = (): F => roleFixture(runner, 'Runner');
const own = (f: F) => runnerOwn(f.fight);
const trail = (f: F) => headOffOwn(f.fight).trail;
const n = (f: F, name: Parameters<F['data']['number']>[0]) => f.data.number(name);
const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
const place = (p: Vec): Vec => ({ x: p.x, y: p.y });
const middle = (f: F): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y });
/** A Run's stride, in L a tick. */
const stride = (f: F) => (n(f, 'speed_run') * n(f, 'knight_ride_speed_L_s')) / f.data.stepHz;
/** The places of the trail: the ticks of fox.path_preview_s. */
const places = (f: F) => f.ctx.ticks(n(f, 'fox.path_preview_s'));
/** Farther from the Runner than every card's range: no attack starts. */
const beyond = (f: F) => Math.max(...(['R1', 'R2', 'R3', 'R4'] as const).map((c) => kitCardNumber(c, 'When', 'within_L'))) + n(f, 'rider_body_radius_L');
/** How far along the trail from its middle the Head Off reaches: to fox.headoff_range_L in front of its body. */
const reach = (f: F) => f.body.hurtRadius + n(f, 'fox.headoff_range_L');
/** The length of a line of places from a start. */
const lengthOf = (from: Vec, line: Vec[]) => line.reduce((sum, p, k) => sum + far(k === 0 ? from : line[k - 1]!, p), 0);

/**
 * The scene of most tests: the Runner flees from the middle of the ring toward the right (where x grows),
 * the rider far behind it on the left, and the first stride of that flight is ridden: the trail is laid.
 */
function fleeing(f: F): void {
  rideTo(f, at(f.body.pos, Math.PI, beyond(f)));
  tick(f);
  expect(own(f).phase).toBe('run');
  const from = middle(f);
  f.body.pos = { ...from };
  f.body.prev = { ...from };
  headOffOwn(f.fight).trail = [];
  rideTo(f, at(from, Math.PI, beyond(f)));
  tick(f);
  expect(own(f).phase).toBe('run');
}

/** The place on the trail so far ahead of the Runner's middle, and so far off the trail to its side. */
function ahead(f: F, along: number, aside = 0): Vec {
  return { x: f.body.pos.x + along, y: f.body.pos.y + aside };
}

/** The rider stays far from the Runner, on its other side of the ring, and rides about there. */
function roam(f: F, k: number): void {
  const ring = f.fight.ring!;
  const toMiddle = Math.atan2(ring.y - f.body.pos.y, ring.x - f.body.pos.x);
  rideTo(f, at(f.body.pos, toMiddle + (k % 2 === 0 ? 1 : -1) / 2, beyond(f)));
}

describe('Head Off, Sees (LA1 l.175)', () => {
  it('a trail shows the path of the next fox.path_preview_s: a place a tick of that time, a Run\'s stride apart, from where it stands', () => {
    const f = fox();
    expect(f.fight.own[HEAD_OFF_KEY]).toEqual({ trail: [] });
    fleeing(f);
    const t = trail(f);
    expect(t).toHaveLength(places(f));
    expect(far(f.body.pos, t[0]!)).toBeCloseTo(stride(f), 9);
    for (let k = 1; k < t.length; k++) expect(far(t[k - 1]!, t[k]!)).toBeCloseTo(stride(f), 9);
    expect(lengthOf(f.body.pos, t)).toBeCloseTo(n(f, 'speed_run') * n(f, 'knight_ride_speed_L_s') * n(f, 'fox.path_preview_s'), 6);
    // Away from the rider.
    for (const p of t) expect(p.y).toBeCloseTo(f.body.pos.y, 9);
    expect(t[t.length - 1]!.x).toBeGreaterThan(f.body.pos.x);
  });

  it('it curves along the inside of the ring wall: no place of it lies beyond the wall, and where the flight meets the wall the trail turns along it', () => {
    const f = fox();
    fleeing(f);
    const ring = f.fight.ring!;
    const most = ring.r - f.body.radius;
    // A stage of the test: the Runner stands half the trail's length from the wall and flees straight at it.
    const from = { x: ring.x + most - (stride(f) * places(f)) / 2, y: ring.y };
    f.body.pos = { ...from };
    f.body.prev = { ...from };
    headOffOwn(f.fight).trail = [];
    rideTo(f, at(from, Math.PI * (1 + 1 / 16), beyond(f)));
    tick(f);
    const t = trail(f);
    expect(t).toHaveLength(places(f));
    for (const p of t) expect(far(p, ring)).toBeLessThanOrEqual(most + NEAR);
    const end = t[t.length - 1]!;
    // Along the wall: within a stride of it.
    expect(most - far(end, ring)).toBeLessThan(stride(f));
    // Its end rides along the wall: at right angles to the line from the ring's middle.
    const out = Math.atan2(end.y - ring.y, end.x - ring.x);
    // As near as one stride turns the wall under it.
    expect(Math.abs(Math.cos(end.head - out))).toBeLessThan(stride(f) / (most - stride(f)));
    expect(end.wall).toBe(true);
    expect(t[0]!.wall).toBe(false);
  });

  it('it is neutral ground: the trail is no hazard and no mark of the fight', () => {
    const f = fox();
    fleeing(f);
    expect(trail(f).length).toBeGreaterThan(0);
    expect(f.state.hazards).toHaveLength(0);
    expect(own(f).hazards).toHaveLength(0);
  });
});

describe('Head Off, Happens (LA1 l.176)', () => {
  it('the rider on the trail within fox.headoff_range_L in front of it: the boar shies, stands open for runner.opening_s and spills fox.headoff.coins coins, counted in the fight\'s gold', () => {
    const f = fox();
    fleeing(f);
    const stood = place(f.body.pos);
    const before = { step: own(f).step, loop: own(f).loop };
    rideTo(f, ahead(f, reach(f) - NEAR));
    tick(f);
    expect(own(f).phase).toBe('opening');
    expect(f.fight.open).toBe(true);
    expect(f.fight.openUntil - f.state.clock.tick).toBe(f.ctx.ticks(n(f, 'runner.opening_s')));
    expect(events(f, 'bossOpen')).toMatchObject([{ type: 'bossOpen', fight: f.fight.fight, open: true }]);
    const coins = n(f, 'fox.headoff.coins');
    expect(coins).toBeGreaterThan(0);
    expect(f.calls.placed).toHaveLength(coins);
    for (const thing of f.calls.placed) expect(thing).toMatchObject({ kind: 'coin', gold: n(f, 'coin'), line: 'coin' });
    expect(own(f).spilt).toBe(coins * n(f, 'coin'));
    // It stops where it shied, and the trail it shied from is gone.
    expect(place(f.body.pos)).toEqual(stood);
    expect(trail(f)).toHaveLength(0);
    // It stands for the opening's time, and then the loop goes on from its place, on a new trail.
    const stands = until(f, () => {
      if (own(f).phase !== 'opening') return true;
      expect(place(f.body.pos)).toEqual(stood);
      expect(trail(f)).toHaveLength(0);
      return false;
    }, 'the opening ends');
    expect(stands).toBe(f.ctx.ticks(n(f, 'runner.opening_s')));
    expect(f.fight.open).toBe(false);
    expect(own(f).phase).toBe('run');
    expect(own(f).step).toBe(before.step);
    expect(own(f).loop).toBe(before.loop);
    expect(trail(f)).toHaveLength(places(f));
    // It turned: it runs from the rider.
    expect(far(f.body.pos, f.state.rider.pos)).toBeGreaterThan(far(stood, f.state.rider.pos));
  });

  it('the range is fox.headoff_range_L in front of its body: a rider on the trail a little farther does not turn it yet, and turns it as it comes so near', () => {
    const f = fox();
    fleeing(f);
    const touch = n(f, 'rider_body_radius_L');
    const rider = ahead(f, reach(f) + touch + 2 * stride(f) + NEAR);
    rideTo(f, rider);
    tick(f);
    expect(own(f).phase).toBe('run');
    expect(f.fight.open).toBe(false);
    until(f, () => own(f).phase === 'opening', 'it shies');
    const gap = far(f.body.pos, rider) - touch;
    expect(gap).toBeLessThanOrEqual(reach(f));
    expect(gap).toBeGreaterThan(reach(f) - 2 * stride(f));
  });

  it('on the path is his body on the trail\'s line: a rider beside the trail who does not touch it turns nothing, and one who touches it does', () => {
    const f = fox();
    fleeing(f);
    const touch = n(f, 'rider_body_radius_L');
    rideTo(f, ahead(f, reach(f) / 2, touch + NEAR));
    tick(f);
    expect(own(f).phase).toBe('run');
    expect(f.fight.open).toBe(false);
    expect(f.calls.placed).toHaveLength(0);
    const g = fox();
    fleeing(g);
    rideTo(g, ahead(g, reach(g) / 2, touch - NEAR));
    tick(g);
    expect(own(g).phase).toBe('opening');
  });

  it('ahead of the Runner: a rider who chases it at its heels turns nothing', () => {
    const f = fox();
    fleeing(f);
    for (let k = 0; k < places(f); k++) {
      rideTo(f, ahead(f, -(f.body.radius + n(f, 'rider_body_radius_L'))));
      tick(f);
      expect(f.fight.open).toBe(false);
    }
    expect(f.calls.placed).toHaveLength(0);
  });

  it('a spray past runner.trail_gold_cap drops nothing (l.181): it shies and stands open all the same', () => {
    const f = fox();
    fleeing(f);
    const spray = n(f, 'fox.headoff.coins') * n(f, 'coin');
    own(f).spilt = n(f, 'runner.trail_gold_cap') - spray + n(f, 'coin');
    const spilt = own(f).spilt;
    rideTo(f, ahead(f, reach(f) - NEAR));
    tick(f);
    expect(own(f).phase).toBe('opening');
    expect(f.fight.open).toBe(true);
    expect(f.calls.placed).toHaveLength(0);
    expect(own(f).spilt).toBe(spilt);
  });

  it('an attack under way is played out first: in a tell it does not shy, and it shies in the rest that follows, the loop going on after with the next attack', () => {
    const f = fox();
    fleeing(f);
    // Caltrop Spill, the loop's first: the rider behind it within the card's range.
    rideTo(f, ahead(f, -kitCardNumber('R1', 'When', 'within_L') / 2));
    tick(f);
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('caltrop');
    const rings = own(f).hazards.slice();
    expect(rings.length).toBeGreaterThan(0);
    let told = 0;
    until(f, () => {
      rideTo(f, ahead(f, reach(f) - NEAR));
      if (own(f).phase !== 'tell') return true;
      told += 1;
      expect(f.fight.open).toBe(false);
      return false;
    }, 'the tell ends');
    expect(told).toBeGreaterThan(0);
    // The caltrops landed as their tell said.
    for (const id of rings) expect(f.state.hazards.find((h) => h.id === id)!.phase).toBe('live');
    // The tick the tell ended is the rest's first, and the rest is no attack: it shies there.
    until(f, () => own(f).phase === 'opening', 'it shies');
    expect(own(f).loop).toBe(0);
    for (const id of rings) expect(f.state.hazards.find((h) => h.id === id)!.phase).toBe('live');
    rideTo(f, at(f.body.pos, Math.PI, beyond(f)));
    until(f, () => own(f).phase !== 'opening', 'the opening ends');
    expect(own(f).phase).toBe('run');
    expect(own(f).step).toBe(1);
    expect(own(f).loop).toBe(0);
  });

  it('no opening while it is running for the gate (ENEMIES-bosses.md l.550): a rider in its way does not turn it, and it shows no trail', () => {
    const f = fox();
    fleeing(f);
    own(f).lived = f.ctx.ticks(n(f, 'runner.escape_s'));
    tick(f);
    expect(own(f).phase).toBe('gate');
    expect(trail(f)).toHaveLength(0);
    const gate = own(f).gate!;
    for (let k = 0; k < places(f); k++) {
      const way = Math.atan2(gate.y - f.body.pos.y, gate.x - f.body.pos.x);
      rideTo(f, at(f.body.pos, way, reach(f) - NEAR));
      tick(f);
      expect(own(f).phase).toBe('gate');
      expect(f.fight.open).toBe(false);
      expect(trail(f)).toHaveLength(0);
    }
    expect(f.calls.placed).toHaveLength(0);
  });

  it('the stronger form shies as the plain one does', () => {
    const f = fox(true);
    expect(own(f).strong).toBe(true);
    fleeing(f);
    expect(trail(f)).toHaveLength(places(f));
    rideTo(f, ahead(f, reach(f) - NEAR));
    tick(f);
    expect(own(f).phase).toBe('opening');
    expect(f.fight.openUntil - f.state.clock.tick).toBe(f.ctx.ticks(n(f, 'runner.opening_s')));
    expect(f.calls.placed).toHaveLength(n(f, 'fox.headoff.coins'));
  });

  it('is the Keep\'s alone: the role with no signature shows no trail and does not shy', () => {
    const f = plain();
    expect(f.fight.own[HEAD_OFF_KEY]).toBeUndefined();
    rideTo(f, at(f.body.pos, Math.PI, beyond(f)));
    tick(f);
    for (let k = 0; k < places(f); k++) {
      rideTo(f, ahead(f, f.body.hurtRadius + n(f, 'fox.headoff_range_L') - NEAR));
      tick(f);
      expect(f.fight.open).toBe(false);
    }
    expect(f.calls.placed).toHaveLength(0);
    expect(f.fight.own[HEAD_OFF_KEY]).toBeUndefined();
  });
});

describe('Head Off, Can do (LA1 l.177)', () => {
  it('cut across to the trail\'s end, plant the horse on the trail and wait: the Runner rides its trail to him and shies, and the opening is the rider\'s', () => {
    const f = fox();
    fleeing(f);
    const t = trail(f).map(place);
    const end = t[t.length - 1]!;
    rideTo(f, end);
    let rode = 0;
    for (; rode < t.length; rode++) {
      tick(f);
      if (own(f).phase === 'opening') break;
      // Until it shies it is on the trail it showed.
      expect(place(f.body.pos)).toEqual(t[rode]!);
    }
    expect(rode).toBeGreaterThan(0);
    expect(rode).toBeLessThan(t.length);
    expect(far(f.body.pos, end) - n(f, 'rider_body_radius_L')).toBeLessThanOrEqual(reach(f));
    expect(f.fight.open).toBe(true);
    expect(f.fight.openUntil - f.state.clock.tick).toBe(f.ctx.ticks(n(f, 'runner.opening_s')));
  });
});

describe('Head Off, Never (LA1 l.178)', () => {
  it('heading it off never hurts the rider: the shy lays no hazard, and none stands through its opening', () => {
    const f = fox();
    fleeing(f);
    const health = f.state.rider.hp;
    rideTo(f, ahead(f, reach(f) - NEAR));
    until(f, () => {
      expect(f.state.hazards).toHaveLength(0);
      expect(standing(f)).toHaveLength(0);
      return own(f).phase === 'run' && !f.fight.open && f.calls.placed.length > 0;
    }, 'the opening ends');
    expect(f.state.rider.hp).toBe(health);
  });

  it('the trail is never a lie: the Runner stands on every place of it in turn, whatever the rider does after', () => {
    const f = fox();
    fleeing(f);
    const t = trail(f).map(place);
    for (let k = 0; k < t.length; k++) {
      roam(f, k);
      tick(f);
      expect(own(f).phase).toBe('run');
      expect(place(f.body.pos)).toEqual(t[k]!);
    }
  });

  it('the trail grows only at its far end: every place it showed stays on it until the Runner has ridden it', () => {
    const f = fox();
    fleeing(f);
    for (let k = 0; k < places(f); k++) {
      const was = trail(f).map(place);
      roam(f, k);
      tick(f);
      const now = trail(f).map(place);
      expect(now).toHaveLength(was.length);
      expect(now.slice(0, -1)).toEqual(was.slice(1));
    }
  });

  it('a slow of the weapons changes how fast it rides the trail, never where it runs', () => {
    const f = fox();
    fleeing(f);
    const t = trail(f).map(place);
    f.body.slowMult = 1 / 2;
    for (let k = 0; k < t.length / 2; k++) {
      roam(f, k);
      ticks(f, 2);
      expect(f.body.pos.x).toBeCloseTo(t[k]!.x, 9);
      expect(f.body.pos.y).toBeCloseTo(t[k]!.y, 9);
    }
    expect(trail(f)).toHaveLength(places(f));
  });

  it('a trail shows only a path it will run: on the tick it plants its feet for the Wheel and Gore the trail is gone, and it is laid anew when it runs again', () => {
    const f = fox();
    fleeing(f);
    // A stage of the test: the loop stands at the Wheel and Gore's place, the rider beside the Runner within
    // that card's range and off its trail.
    own(f).step = 2;
    rideTo(f, ahead(f, 0, kitCardNumber('R3', 'When', 'within_L') / 2));
    tick(f);
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('gore');
    expect(trail(f)).toHaveLength(0);
    // It stands through the tell, charges its lane and stands open: no trail on any of those ticks.
    let stood = 0;
    until(f, () => {
      if (own(f).attack !== 'gore' && own(f).phase !== 'opening') return true;
      stood += 1;
      expect(trail(f)).toHaveLength(0);
      return false;
    }, 'it runs again');
    expect(stood).toBeGreaterThan(f.ctx.ticks(n(f, 'runner.gore.tell_s')));
    // The tick it flees again the trail is laid anew.
    expect(trail(f)).toHaveLength(places(f));
  });

  it('at a Rise again a shy\'s opening closes and the loop starts from its first attack', () => {
    const f = fox();
    fleeing(f);
    own(f).step = 1;
    rideTo(f, ahead(f, reach(f) - NEAR));
    tick(f);
    expect(own(f).phase).toBe('opening');
    const seconds = n(f, 'revive_boss_rest_s');
    f.role.rest(f.state, f.ctx, f.fight, f.body, seconds);
    expect(f.fight.open).toBe(false);
    expect(own(f).shied).toBe(false);
    expect(own(f).phase).toBe('rest');
    rideTo(f, at(f.body.pos, Math.PI, beyond(f)));
    until(f, () => {
      roam(f, 0);
      return own(f).phase !== 'rest';
    }, 'the rest ends');
    expect(own(f).phase).toBe('run');
    expect(own(f).step).toBe(0);
  });
});
