// A STUN AND A FREEZE IN A SIGNATURE'S OWN BEAT (the mapper's row O1828; the phase 'sign' of the Breaker's
// frame, src/sim/boss/index.ts: `stuns` and `frozen`). Land 2's Crossed Graft is the one signature of the
// data that has a beat (breaker.ts, BreakerSeams.after; game-plan/boss-cards/LA2-blackwood-weald.md l.31 to
// l.37): its fill is "a tell of its own".
//
// 1. A FREEZE (lead ruling LR67, game-plan/LEAD-RULINGS.md l.93: it holds a boss "only while it walks, rests
//    or recovers"; "During a tell or a strike ... the attack's timing does not change"): a Freeze that falls
//    in the fill holds nothing, then or after it. Each case is a pair of fights driven the same way, one of
//    them frozen: the expected ticks are read from the fight that was not (as freeze.test.ts).
// 2. A SIGNATURE'S STUN (breaker.ts, BreakerSeams.stunned; the manager's ruling of Dec 3, 2026, BUILD-31,
//    item 6 c, as `stuns` has it: "the stagger begins on the hit's tick, or on the tick after a live
//    strike's last ... the times are not added"): no signature of the data both has a beat and stuns (land
//    8's Loose Drum stuns and has no beat), so no fight of the data reaches the frame's line. THE DOUBLE OF
//    THIS FILE: the list of the Breaker's signatures (roles.ts, breakerSigns) is given as it is, with one
//    seam added to land 2's: a `stunned` that answers once when the test arms it, as Loose Drum's does. No
//    rule is doubled: the frame, the kit and Crossed Graft are the real ones.
// Every expected number is read from the settings or from the twin fight.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { SEAM_STATES, crossedGraft, graftOwn } from '../../../src/sim/boss/breaker-la2';
import { groundStrays, groundsOf } from '../../../src/sim/contract/index';
import type { LevelId, Vec } from '../../../src/sim/contract/index';
import { NEAR, bossBody, bossFixture, enter, own, rideTo, tick, until } from './helpers';
import type { BossFixture } from './helpers';

/** The double's switch: armed by a test, taken by the frame's one asking; how often the frame asked and was answered. */
const drum = vi.hoisted(() => ({ armed: false, taken: 0, openS: 0 }));

vi.mock('../../../src/sim/boss/roles', async (original) => {
  const real = await original<typeof import('../../../src/sim/boss/roles')>();
  const { CROSSED_GRAFT_KEY } = await import('../../../src/sim/boss/breaker-la2');
  return {
    ...real,
    breakerSigns: () => real.breakerSigns().map((sign) => sign.key !== CROSSED_GRAFT_KEY ? sign : {
      ...sign,
      seams: {
        ...sign.seams,
        // "The signature answers once for each stun: who asks takes it" (index.ts, stunOf).
        stunned: () => {
          if (!drum.armed) return null;
          drum.armed = false;
          drum.taken += 1;
          return { openS: drum.openS };
        },
      },
    }),
  };
});

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). The tests play the boss's fixture,
 * not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

const LAND = crossedGraft().land;

/** The Hollow Sentinel in its ring, the plain body: the first such fight of the land (as breaker-la2.test.ts). */
function sentinel(): BossFixture {
  drum.armed = false;
  drum.taken = 0;
  for (const lv of levels.find((l) => l.number === LAND)!.levels) {
    const fight = lv.fights.findIndex((x) => x.role === 'Breaker' && x.strongerForm !== true);
    if (fight < 0) continue;
    const level: LevelId = `LA${LAND}.${lv.level}`;
    const f = bossFixture({ level });
    enter(f, fight);
    expect(own(f).kind).toBe('breaker');
    drum.openS = f.data.number('sentinel.graft.open_s');
    return f;
  }
  throw new Error(`land ${LAND} has no plain Breaker`);
}

/** The seam offered (as breaker-la2.test.ts): the Sentinel two body widths west of the ring's middle, the rider on the middle. Gives the rider's place and the seam's middle. */
function offered(f: BossFixture): { rider: Vec; mid: Vec } {
  const ring = f.state.boss!.ring!;
  const rider = { x: ring.x, y: ring.y };
  until(f, () => own(f).phase === 'recovery' && own(f).attack === 'quake' && own(f).until - f.state.clock.tick <= 1, 'the last tick of the Quake Stomp\'s recovery');
  const at = { x: ring.x - 4 * bossBody(f).radius, y: ring.y };
  const b = bossBody(f);
  b.pos = { ...at };
  b.prev = { ...at };
  rideTo(f, rider);
  tick(f);
  expect(own(f).phase).toBe('sign');
  return { rider, mid: { x: rider.x + f.data.number('sentinel.graft.reach_L'), y: rider.y } };
}

/** Ride straight toward a place, a tick's stride at the base speed a tick, until he is there or the fill is over. */
function ride(f: BossFixture, to: Vec): void {
  const stride = f.data.number('knight_ride_speed_L_s') / f.data.stepHz;
  for (;;) {
    const p = f.state.rider.pos;
    const d = Math.hypot(to.x - p.x, to.y - p.y);
    if (d <= NEAR) return;
    const step = Math.min(stride, d);
    rideTo(f, { x: p.x + ((to.x - p.x) / d) * step, y: p.y + ((to.y - p.y) / d) * step });
    tick(f);
    if (own(f).phase !== 'sign') return;
  }
}

/** What a tick of a fight reads as: the frame's phase, its attack, the ticks to the phase's end, whether it is open. */
function reading(f: BossFixture): string {
  const o = own(f);
  return `${o.phase} ${o.attack} ${o.until - f.state.clock.tick} ${f.state.boss!.open ? 'open' : 'closed'}`;
}

describe('a Freeze in the fill of Crossed Graft (LR67): the beat is a tell of its own', () => {
  it('holds nothing, then or after it: the fill ends on its own tick, the seam\'s ground with it, and what follows the fill keeps its ticks though the freeze runs on', () => {
    const cold = sentinel();
    const warm = sentinel();
    offered(cold);
    offered(warm);
    expect(reading(cold)).toBe(reading(warm));
    // Frozen on the fill's first tick, as the weapons write it, to a tick past the fill's end by a freeze's own time.
    const fill = graftOwn(cold.state.boss!).until;
    const freeze = cold.ctx.ticks(cold.data.number('status_freeze_s') * cold.data.number('boss_freeze_resistance'));
    expect(freeze).toBeGreaterThan(0);
    bossBody(cold).stunUntil = fill + freeze;
    // Tick by tick through the fill, through the freeze's own time after it, and as long again.
    const span = (fill - cold.state.clock.tick) + 2 * freeze;
    let inFill = 0;
    for (let k = 0; k < span; k++) {
      tick(cold);
      tick(warm);
      if (own(warm).phase === 'sign') inFill += 1;
      expect(reading(cold), `tick ${cold.state.clock.tick}`).toBe(reading(warm));
      expect(groundsOf(cold.state.boss!), `tick ${cold.state.clock.tick}`).toEqual(groundsOf(warm.state.boss!));
      expect(groundStrays(cold.state.boss, cold.state.clock.tick), `tick ${cold.state.clock.tick}`).toEqual([]);
      expect(bossBody(cold).pos, `tick ${cold.state.clock.tick}`).toEqual(bossBody(warm).pos);
    }
    // The pair is no empty pair: the fill was ridden and it ended inside the freeze.
    expect(inFill).toBeGreaterThan(0);
    expect(own(warm).phase).not.toBe('sign');
    expect(cold.state.clock.tick).toBeGreaterThan(fill);
  });
});

describe('a signature\'s stun in the signature\'s own beat (index.ts, stuns): it waits for the beat\'s end', () => {
  it('is not asked while the fill runs: the fill keeps its ticks, stays closed and is resolved by its signature; the stun is taken on the tick the fill ends, laid over the opening that begins there', () => {
    const f = sentinel();
    const twin = sentinel();
    offered(f);
    offered(twin);
    const name = crossedGraft().name;
    const fill = graftOwn(f.state.boss!).until;
    drum.armed = true;
    while (f.state.clock.tick < fill - 1) {
      tick(f);
      tick(twin);
      expect(drum.taken, `tick ${f.state.clock.tick}`).toBe(0);
      expect(reading(f), `tick ${f.state.clock.tick}`).toBe(reading(twin));
      expect(own(f).phase).toBe('sign');
      expect(groundStrays(f.state.boss, f.state.clock.tick), `tick ${f.state.clock.tick}`).toEqual([]);
    }
    // The tick the fill ends: the signature resolves its beat (the seam is gone), the loop's opening begins
    // as in the twin, and the stun that waited is taken on it.
    tick(f);
    drum.armed = false;
    tick(twin);
    const at = f.state.clock.tick;
    expect(at).toBe(fill);
    expect(graftOwn(f.state.boss!).shown).toBe(false);
    expect(groundsOf(f.state.boss!)).toEqual([]);
    expect(groundStrays(f.state.boss, at)).toEqual([]);
    expect(own(twin).phase).toBe('opening');
    expect(drum.taken).toBe(1);
    expect(own(f).phase).toBe('earned');
    expect(own(f).sign).toBe(name);
    expect(f.state.boss!.open).toBe(true);
    // "Open until the later of the two ends; the times are not added."
    const later = Math.max(at + f.ctx.ticks(drum.openS), twin.state.boss!.openUntil);
    expect(f.state.boss!.openUntil).toBe(later);
  });

  it('with the return ridden the hold begins as the fill ends and the stun that waited runs with it to the later end: the times are not added', () => {
    const f = sentinel();
    const n = f.data.number;
    const { rider, mid } = offered(f);
    drum.armed = true;
    ride(f, { x: mid.x + n('rider_body_radius_L'), y: mid.y });
    ride(f, rider);
    expect(graftOwn(f.state.boss!).crossings).toBe(SEAM_STATES.length);
    expect(own(f).phase).toBe('sign');
    until(f, () => own(f).phase !== 'sign', 'the end of the fill');
    const at = f.state.clock.tick;
    expect(drum.taken).toBe(1);
    expect(own(f).phase).toBe('earned');
    expect(f.state.boss!.open).toBe(true);
    // The hold the return earned and the stun are each sentinel.graft.open_s long from this tick: one opening of that length.
    expect(own(f).until).toBe(at + f.ctx.ticks(n('sentinel.graft.open_s')));
    expect(f.state.boss!.openUntil).toBe(at + f.ctx.ticks(n('sentinel.graft.open_s')));
    expect(groundsOf(f.state.boss!)).toEqual([]);
  });
});
