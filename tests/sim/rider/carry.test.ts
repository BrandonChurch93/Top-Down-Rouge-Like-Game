// THE DOOR THAT MOVES THE KNIGHT (OWED O885; the contract's Rider.carry, RiderCarry and the two doors
// carryFree and carry of RiderModule; game-plan/boss-cards/LA7-gloaming-glade.md l.82: "If the knight rides
// into the near arch's mouth ... he comes out of the far arch 0.25 s later, 1.0 L behind her ... Nothing can
// hurt the knight for `courtier.arch_arrival_grace_s` = 0.4 s after he comes out"; l.84: "if any mark is
// live or showing there ... the near arch wilts shut in front of him ... and he simply rides on").
//
// The lead's rulings of Dec 3, 2026 (10:33, 10:34 and 10:39 PM MT): (a) nothing can hurt him through the
// wait in the arch too; (b) while carried he stays at `from` for every other reader and nothing else
// changes; (c) the camera follows by its own rule; "THE DOOR READS NO MARK. carryFree answers only what is
// the riders own: he is at zero health, or a carry stands; to is not a free place for his body ..., or lies
// outside a locked ring"; no event in this rev.
//
// The asker gives the place, the tick he comes out and the tick his safety ends: the card's 0.25 s, 1.0 L
// and 3 L are the asker's to read, and none is typed here. The spans of these tests are settings of the
// data taken as a test's own sizes; every expected number is read from the data or computed from it.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { NO_TICK, STEER_GRID, makeFixture, solidCircle, stepSeconds, ticksOf } from '../../../src/sim/contract/index';
import type { BossFight, Fixture, RiderCarry, SimEvent, Vec } from '../../../src/sim/contract/index';
import { rider } from '../../../src/sim/rider/index';
import { wayOut } from '../../../src/sim/rider/way-out';
import { body, hazard } from './helpers';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const TWO = 1 + 1;
const BODY = settingNumber('rider_body_radius_L');
const HURT = settingNumber('rider_hurt_radius_L');
const BACK = settingNumber('rider_rear_hoof_back_L');
const RING_R = settingNumber('boss_arena_radius_L');
/** The safety after he comes out, as the card names it. */
const GRACE = ticksOf(settingNumber('courtier.arch_arrival_grace_s'));
/** The wait of these tests: a span of the data that is not the grace (the card's own has no setting yet). */
const WAIT = ticksOf(settingNumber('route_probe_step_s'));
/** How far these tests carry him: half the ring's radius, so both ends lie inside a ring about his start. */
const LEAP = RING_R / TWO;
const ACCEL = ticksOf(settingNumber('rider_accel_s'));

interface Own { speedUnits: number; dirX: number; dirY: number; bumped?: string[] }
const own = (f: Fixture): Own => f.state.rider.own as unknown as Own;
/** What step 5 keeps of his riding in his own part: the speed, the heading and what he touches. */
const ridden = (f: Fixture): Own => { const o = own(f); return copy({ speedUnits: o.speedUnits, dirX: o.dirX, dirY: o.dirY, bumped: o.bumped }); };
const copy = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

function tick(f: Fixture, n = 1): void {
  for (let i = 0; i < n; i++) {
    f.state.clock.tick += 1;
    rider.move(f.state, f.ctx);
  }
}
function steer(f: Fixture, x: number, y: number): void {
  rider.steer(f.state, f.ctx, { type: 'steer', x, y, tick: f.state.clock.tick });
}
/** A knight who stands, at tick 1, with nothing near him. */
function standing(): Fixture {
  const f = makeFixture({ modules: { rider } });
  f.state.clock.tick = 1;
  return f;
}
/** A rider at full speed toward +x, with nothing near him. */
function riding(): Fixture {
  const f = makeFixture({ modules: { rider } });
  steer(f, STEER_GRID, 0);
  tick(f, ACCEL);
  f.ctx.takeEvents();
  return f;
}
/** The ask of a carry from where he is to a place LEAP on, toward +y: across his riding. */
function ask(f: Fixture, more: Partial<RiderCarry> = {}): RiderCarry {
  const now = f.state.clock.tick;
  const { x, y } = f.state.rider.pos;
  return { to: { x, y: y + LEAP }, at: now + WAIT, safeUntil: now + WAIT + GRACE, by: -1, source: 'test-carry', ...more };
}
const free = (f: Fixture, a: RiderCarry): boolean => rider.carryFree!(f.state, f.ctx, a);
const carry = (f: Fixture, a: RiderCarry): boolean => rider.carry!(f.state, f.ctx, a);
function ringAbout(f: Fixture, at: Vec, locked: boolean): BossFight {
  const fight: BossFight = {
    fight: 0, last: false, card: 'test-card', enemyId: -1, stage: 'fight', warningUntil: f.state.clock.tick,
    ring: { x: at.x, y: at.y, r: RING_R, locked }, open: false, openUntil: 0, own: {},
  };
  f.state.boss = fight;
  return fight;
}
const told = (f: Fixture): SimEvent['type'][] => f.ctx.takeEvents().map((e) => e.type);

describe('carryFree: only what is the rider\'s own', () => {
  it('is true on open ground, writes nothing and draws nothing', () => {
    const f = riding();
    const before = copy(f.state);
    expect(free(f, ask(f))).toBe(true);
    expect(copy(f.state)).toEqual(before);
    expect(told(f)).toEqual([]);
  });

  it('is false at zero health', () => {
    const f = riding();
    f.state.rider.hp = 0;
    expect(free(f, ask(f))).toBe(false);
  });

  it('is false while a carry stands', () => {
    const f = riding();
    const a = ask(f);
    expect(carry(f, a)).toBe(true);
    expect(free(f, a)).toBe(false);
    expect(free(f, { ...a, to: { x: a.to.x + LEAP, y: a.to.y } })).toBe(false);
  });

  it('is false where his body at the place lies in a solid of the field, and true where it only touches', () => {
    const f = riding();
    const a = ask(f);
    const r = BODY;
    // A solid whose rim passes through the place: his body lies in it by his whole radius.
    f.state.field.solids = [{ id: 0, class: 'pillar', shape: solidCircle(a.to.x + r, a.to.y, r) }];
    expect(free(f, a)).toBe(false);
    // The same solid a body's width further: his rim on its rim.
    f.state.field.solids = [{ id: 0, class: 'pillar', shape: solidCircle(a.to.x + r + BODY + BODY, a.to.y, r) }];
    expect(free(f, a)).toBe(true);
  });

  it('is false where his body at the place passes a wall of the map', () => {
    const f = riding();
    const a = ask(f);
    // The wall's inner face a body's radius beyond the place: he stands against it, free.
    f.state.field.bounds = { x0: null, y0: null, x1: null, y1: a.to.y + BODY };
    expect(free(f, a)).toBe(true);
    // The face through the place: half of him is past it.
    f.state.field.bounds = { x0: null, y0: null, x1: null, y1: a.to.y };
    expect(free(f, a)).toBe(false);
  });

  it('is false where the place lies outside a locked ring, and true in it', () => {
    const f = riding();
    const a = ask(f);
    const start = { x: f.state.rider.pos.x, y: f.state.rider.pos.y };
    ringAbout(f, start, true);
    expect(free(f, a)).toBe(true);
    expect(free(f, { ...a, to: { x: start.x, y: start.y + RING_R } })).toBe(false);
    expect(free(f, { ...a, to: { x: start.x, y: start.y + RING_R + LEAP } })).toBe(false);
  });

  it('a ring that is not locked refuses no place', () => {
    const f = riding();
    const a = ask(f);
    const start = { x: f.state.rider.pos.x, y: f.state.rider.pos.y };
    ringAbout(f, start, false);
    expect(free(f, { ...a, to: { x: start.x, y: start.y + RING_R + LEAP } })).toBe(true);
  });

  it('reads no mark: a live shape and one in its tell over the place change nothing', () => {
    const f = riding();
    const a = ask(f);
    hazard(f, { kind: 'circle', x: a.to.x, y: a.to.y, r: HURT });
    hazard(f, { kind: 'circle', x: a.to.x, y: a.to.y, r: HURT }, 'Heavy', { phase: 'tell', liveAt: a.at });
    expect(free(f, a)).toBe(true);
  });

  it('is false for a place that is no number', () => {
    const f = riding();
    const a = ask(f);
    expect(free(f, { ...a, to: { x: Number.NaN, y: a.to.y } })).toBe(false);
    expect(free(f, { ...a, to: { x: a.to.x, y: Number.POSITIVE_INFINITY } })).toBe(false);
  });
});

describe('carry: the ask', () => {
  it('writes nothing where carryFree is false', () => {
    const f = riding();
    const a = ask(f);
    f.state.field.bounds = { x0: null, y0: null, x1: null, y1: a.to.y };
    const before = copy(f.state);
    expect(carry(f, a)).toBe(false);
    expect(copy(f.state)).toEqual(before);
    expect(told(f)).toEqual([]);
  });

  it('lays the key: the ask whole and the place he stood, each a point of its own', () => {
    const f = riding();
    const a = ask(f);
    const from = { x: f.state.rider.pos.x, y: f.state.rider.pos.y };
    expect(carry(f, a)).toBe(true);
    expect(f.state.rider.carry).toEqual({ ...a, from });
    // The asker's point and the rider's are two: moving either moves no place of the carry.
    const to = { x: a.to.x, y: a.to.y };
    a.to.x += LEAP;
    f.state.rider.pos.x += LEAP;
    expect(f.state.rider.carry!.to).toEqual(to);
    expect(f.state.rider.carry!.from).toEqual(from);
  });

  it('nothing can hurt him from the ask to the tick his safety ends: safetyUntil is raised to it', () => {
    const f = riding();
    const a = ask(f);
    expect(f.state.rider.safetyUntil).toBeLessThan(a.safeUntil);
    expect(carry(f, a)).toBe(true);
    expect(f.state.rider.safetyUntil).toBe(a.safeUntil);
  });

  it('a longer safety that stands is not cut short', () => {
    const f = riding();
    const a = ask(f);
    f.state.rider.safetyUntil = a.safeUntil + GRACE;
    expect(carry(f, a)).toBe(true);
    expect(f.state.rider.safetyUntil).toBe(a.safeUntil + GRACE);
  });

  it('tells no event (the lead\'s ruling: none in this rev)', () => {
    const f = riding();
    expect(carry(f, ask(f))).toBe(true);
    expect(told(f)).toEqual([]);
  });
});

describe('step 5 while a carry stands', () => {
  it('his steering is taken and moves him nowhere: he stays where he stood, on every tick before the last', () => {
    const f = riding();
    const from = { x: f.state.rider.pos.x, y: f.state.rider.pos.y };
    expect(carry(f, ask(f))).toBe(true);
    steer(f, 0, STEER_GRID);
    expect(f.state.rider.steer).toEqual({ x: 0, y: STEER_GRID });
    for (let i = 1; i < WAIT; i++) {
      tick(f);
      expect(f.state.rider.pos).toEqual(from);
      expect(f.state.rider.prev).toEqual(from);
      expect(f.state.rider.carry).toBeDefined();
    }
  });

  it('nothing else of him changes in the wait: his speed, his heading, his facing, and no event', () => {
    const f = riding();
    expect(carry(f, ask(f))).toBe(true);
    const was = { vel: copy(f.state.rider.vel), facing: f.state.rider.facing, own: ridden(f), hoof: copy(f.state.rider.rearHoof) };
    expect(was.own.speedUnits).toBeGreaterThan(0);
    // He lets go, then pulls the other way: neither is ridden before he comes out.
    steer(f, 0, 0);
    tick(f);
    steer(f, -STEER_GRID, 0);
    tick(f, WAIT - TWO);
    expect(f.state.rider.vel).toEqual(was.vel);
    expect(f.state.rider.facing).toBe(was.facing);
    expect(ridden(f)).toEqual(was.own);
    expect(f.state.rider.rearHoof).toEqual(was.hoof);
    expect(told(f)).toEqual([]);
  });

  it('a body that walks onto him in the wait shoves him nowhere', () => {
    const f = riding();
    const from = { x: f.state.rider.pos.x, y: f.state.rider.pos.y };
    expect(carry(f, ask(f))).toBe(true);
    body(f, from.x + BODY / TWO, from.y, { hpClass: 'Heavy', radius: BODY });
    tick(f, WAIT - 1);
    expect(f.state.rider.pos).toEqual(from);
  });

  it('on the first tick at or past `at` he stands at the place, and so does his last place', () => {
    const f = riding();
    const a = ask(f);
    expect(carry(f, a)).toBe(true);
    tick(f, WAIT - 1);
    expect(f.state.clock.tick).toBe(a.at - 1);
    expect(f.state.rider.pos).not.toEqual(a.to);
    tick(f);
    expect(f.state.clock.tick).toBe(a.at);
    expect(f.state.rider.pos).toEqual(a.to);
    expect(f.state.rider.prev).toEqual(a.to);
  });

  it('the key is taken off on that tick', () => {
    const f = riding();
    expect(carry(f, ask(f))).toBe(true);
    tick(f, WAIT);
    expect(f.state.rider.carry).toBeUndefined();
    expect('carry' in f.state.rider).toBe(false);
  });

  it('a step 5 that first runs past `at` (ticks under a hand are no ticks, but a late one is) brings him out too', () => {
    const f = riding();
    const a = ask(f);
    expect(carry(f, a)).toBe(true);
    f.state.clock.tick = a.at + WAIT;
    rider.move(f.state, f.ctx);
    expect(f.state.rider.pos).toEqual(a.to);
    expect(f.state.rider.carry).toBeUndefined();
  });

  it('the rear hoof point lies behind the place, along the heading he kept', () => {
    const f = riding();
    const a = ask(f);
    expect(carry(f, a)).toBe(true);
    tick(f, WAIT);
    expect(f.state.rider.rearHoof).toEqual({ x: a.to.x - own(f).dirX * BACK, y: a.to.y - own(f).dirY * BACK });
  });

  it('no event is told at the arrival, and no first steering is counted by it', () => {
    const f = makeFixture({ modules: { rider } });
    // A knight who never steered is carried: the leap is no steering that moved him.
    expect(f.state.stats.firstSteerTick).toBe(NO_TICK);
    expect(carry(f, ask(f))).toBe(true);
    tick(f, WAIT);
    expect(f.state.stats.firstSteerTick).toBe(NO_TICK);
    expect(told(f)).toEqual([]);
  });

  it('from the next tick he rides on at the pace he rode in, in the heading his input asks then', () => {
    const f = riding();
    const a = ask(f);
    expect(carry(f, a)).toBe(true);
    steer(f, 0, -STEER_GRID);
    tick(f, WAIT);
    tick(f);
    const stride = f.state.build.derived.mountSpeed * stepSeconds();
    expect(f.state.rider.prev).toEqual(a.to);
    expect(f.state.rider.pos.x).toBe(a.to.x);
    expect(f.state.rider.pos.y).toBe(a.to.y - stride);
  });

  it('the view follows by the camera\'s own rule: it starts toward the place on that tick and does not cut to it', () => {
    const f = riding();
    const a = ask(f);
    expect(carry(f, a)).toBe(true);
    tick(f, WAIT - 1);
    const before = f.state.view.y;
    tick(f);
    const moved = f.state.view.y - before;
    expect(moved).toBeGreaterThan(0);
    expect(moved).toBeLessThan(LEAP);
  });
});

describe('the safe time against step 10', () => {
  /** A pool over a place: it hurts on every tick it touches him, and no hit of it spends it. */
  const pool = (f: Fixture, at: Vec): void => {
    hazard(f, { kind: 'circle', x: at.x, y: at.y, r: HURT }, 'Graze', { once: false });
  };
  const hits = (f: Fixture): number => {
    rider.takeHits(f.state, f.ctx);
    return f.ctx.takeEvents().filter((e) => e.type === 'riderHit').length;
  };

  it('a pool where he stands in the wait and one where he comes out land nothing before his safety ends', () => {
    const f = standing();
    const a = ask(f);
    pool(f, f.state.rider.pos);
    pool(f, a.to);
    expect(carry(f, a)).toBe(true);
    const hp = f.state.rider.hp;
    // On the tick of the ask itself, and on every tick after it before the end.
    expect(hits(f)).toBe(0);
    for (let t = f.state.clock.tick + 1; t < a.safeUntil; t++) {
      tick(f);
      expect(hits(f)).toBe(0);
    }
    expect(f.state.clock.tick).toBe(a.safeUntil - 1);
    expect(f.state.rider.pos).toEqual(a.to);
    expect(f.state.rider.hp).toBe(hp);
  });

  it('on the tick his safety ends the pool he stands in lands', () => {
    const f = standing();
    const a = ask(f);
    pool(f, a.to);
    expect(carry(f, a)).toBe(true);
    tick(f, a.safeUntil - f.state.clock.tick);
    expect(f.state.rider.pos).toEqual(a.to);
    expect(hits(f)).toBe(1);
  });

  it('no shape between the two places is swept by the leap', () => {
    const f = standing();
    const a = ask(f);
    const from = f.state.rider.pos;
    // A live shape midway, clear of both ends by more than his hurt circle.
    hazard(f, { kind: 'circle', x: (from.x + a.to.x) / TWO, y: (from.y + a.to.y) / TWO, r: HURT }, 'Graze', { once: false });
    expect(carry(f, a)).toBe(true);
    // The safety is taken off by the test's hand, so that the sweep alone is asked.
    f.state.rider.safetyUntil = 0;
    tick(f, WAIT);
    expect(f.state.rider.pos).toEqual(a.to);
    expect(hits(f)).toBe(0);
  });
});

describe('the carry and the rider\'s other doors', () => {
  it('a level\'s init drops the key', () => {
    const f = riding();
    expect(carry(f, ask(f))).toBe(true);
    rider.init(f.state, f.ctx);
    expect(f.state.rider.carry).toBeUndefined();
  });

  it('a death drops the key', () => {
    const f = riding();
    expect(carry(f, ask(f))).toBe(true);
    f.state.rider.hp = 0;
    rider.death(f.state, f.ctx);
    expect(f.state.rider.carry).toBeUndefined();
  });

  it('the way out asked while a carry stands is null, and is given again once he is out', () => {
    const f = riding();
    const laid = [{ shape: { kind: 'circle' as const, x: f.state.rider.pos.x + RING_R + RING_R, y: f.state.rider.pos.y, r: HURT }, from: f.state.clock.tick + WAIT, to: f.state.clock.tick + WAIT + GRACE }];
    expect(wayOut(f.state, f.ctx, laid)).not.toBeNull();
    expect(carry(f, ask(f))).toBe(true);
    expect(wayOut(f.state, f.ctx, laid)).toBeNull();
    steer(f, 0, 0);
    tick(f, WAIT);
    expect(wayOut(f.state, f.ctx, laid)).not.toBeNull();
  });
});
