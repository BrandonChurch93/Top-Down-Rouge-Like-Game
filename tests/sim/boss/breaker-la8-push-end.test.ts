// A MEASURE, NO CURE (kit/REQUESTS.md R181; the lead's order of Dec 10, 2026, 9:11 PM MT: each call of
// field.lower that sends no fourth argument, and what the plan says of it).
//
// The call: src/sim/boss/breaker-la8.ts l.247. The knight pushes a lying drum. The role takes the drum's
// barrier off the field with no word, and the drum rolls on.
// The contract: src/sim/contract/types.ts, BARRIER_ENDS. An end with no word is told `lowered`.
// The plan: game-plan/boss-cards/LA8-dawnreach-terrace.md l.57. The drum rolls "until it hits a body or the
// ring of light, where it breaks into harmless gold dust". The break comes later than the push.
//
// So at the push an end is told of a drum that has not ended. This file holds WHAT IS today:
//   1. on the tick of the push one end is told, of the drum's barrier, as lowered, with the word drum;
//      the drum is still on the floor and rolls;
//   2. the drum rolls on after that end is told, and no second end is told while it rolls;
//   3. on the tick the drum breaks on the ring of light no end is told: the only end told was at the push,
//      and it came some ticks before the break.
// If an owner cures the call (a word of its own, or no telling at the push), these clauses turn red and are
// his to turn. The fixture's field is the contract's stub (tests/sim/boss/helpers.ts, bossFixture); what the
// real field tells at a lower is held by tests/sim/field/barrier-words.test.ts.
// Every number is read from the data by its name. No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { looseDrum, looseDrumOwn } from '../../../src/sim/boss/breaker-la8';
import type { Drum } from '../../../src/sim/boss/breaker-la8';
import type { Barrier, BarrierWhat, LevelId, SimEvent, Vec } from '../../../src/sim/contract/index';
import { bossBody, bossFixture, enter, hazard, own, planNumber, rideTo, tick, until, untilPhase } from './helpers';
import type { BossFixture } from './helpers';

/** This file's own limit for a test, in milliseconds: it plays the boss's fixture, not the real loop. No number of the game. */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

const LAND = looseDrum().land;
/** The drum's word of the contract's closed list (types.ts, BARRIER_WHATS); tsc holds the name. */
const DRUM: BarrierWhat = 'drum';

type Ended = Extract<SimEvent, { type: 'barrierEnded' }>;

/** The plain Gold-Seam Titan in its ring: the first such fight of the land. */
function titan(): BossFixture {
  for (const lv of levels.find((l) => l.number === LAND)!.levels) {
    const fight = lv.fights.findIndex((x) => x.role === 'Breaker' && x.strongerForm !== true);
    if (fight < 0) continue;
    const level: LevelId = `LA${LAND}.${lv.level}`;
    const f = bossFixture({ level });
    enter(f, fight);
    expect(own(f).kind).toBe('breaker');
    return f;
  }
  throw new Error(`land ${LAND} has no plain Breaker`);
}

function d(f: BossFixture) {
  return looseDrumOwn(f.state.boss!);
}

function barriers(f: BossFixture): Barrier[] {
  return f.state.field.barriers ?? [];
}

/** Every end of a barrier told so far, in the order told. */
function ended(f: BossFixture): Ended[] {
  return f.ctx.events.filter((e): e is Ended => e.type === 'barrierEnded');
}

/** The Overhead Smash played to its recovery, the Titan on the ring's middle looking east: one drum lies. */
function smashed(f: BossFixture): Drum {
  const ring = f.state.boss!.ring!;
  const mid: Vec = { x: ring.x, y: ring.y };
  const reach = f.data.number('enemy_boss_hurt_radius_L') + planNumber('breaker.smash.offset_L');
  until(f, () => own(f).phase === 'rest' && own(f).attack === 'charge' && own(f).until - f.state.clock.tick <= 1, 'the last tick of the rest before the smash');
  const b = bossBody(f);
  b.pos = { ...mid };
  b.prev = { ...mid };
  rideTo(f, { x: ring.x + reach, y: ring.y });
  tick(f);
  expect(own(f).phase).toBe('tell');
  expect(own(f).attack).toBe('smash');
  expect(hazard(f).shape.kind).toBe('circle');
  untilPhase(f, 'recovery', 'smash');
  expect(d(f).drums).toHaveLength(1);
  return d(f).drums[0]!;
}

/** The Titan out of the drum's way: north of its line. */
function aside(f: BossFixture): void {
  const ring = f.state.boss!.ring!;
  const b = bossBody(f);
  b.pos = { x: ring.x, y: ring.y - ring.r / 2 };
  b.prev = { ...b.pos };
}

/** The knight against the drum's west side, steering east at it: the tick after, the drum is pushed east. */
function pushEast(f: BossFixture, dr: Drum): void {
  const half = f.data.number('titan.drum_across_L') / 2;
  rideTo(f, { x: dr.x - half - f.data.number('rider_body_radius_L'), y: dr.y });
  f.state.rider.steer = { x: 1, y: 0 };
  tick(f);
  expect(dr.way).toBe(1);
}

describe('R181, a measure: the end told at the push of a Loose Drum (src/sim/boss/breaker-la8.ts l.247; LA8-dawnreach-terrace.md l.57)', () => {
  it('1. on the tick of the push one end is told, of the drum\'s barrier, as lowered, with the word drum, and the drum is still on the floor', () => {
    const f = titan();
    const dr = smashed(f);
    aside(f);
    expect(barriers(f)).toHaveLength(1);
    const solid = barriers(f)[0]!;
    expect(solid.what).toBe(DRUM);
    expect(dr.solid).toBe(solid.id);
    expect(ended(f)).toHaveLength(0);
    pushEast(f, dr);
    // The barrier is off the field, and its end is told once, with no word of the owner: lowered.
    expect(barriers(f)).toHaveLength(0);
    expect(ended(f)).toHaveLength(1);
    expect(ended(f)[0]!).toMatchObject({ id: solid.id, how: 'lowered', what: DRUM });
    // The drum has not ended: it is the one drum of the floor, shown, with a way to roll.
    expect(d(f).drums).toHaveLength(1);
    expect(d(f).drums[0]).toBe(dr);
    expect(dr.solid).toBeUndefined();
    expect(dr.shown).toBe(true);
    expect(d(f).brokeOn).toBe('');
  });

  it('2. the drum rolls on after that end is told, and no second end is told while it rolls', () => {
    const f = titan();
    const dr = smashed(f);
    aside(f);
    pushEast(f, dr);
    expect(ended(f)).toHaveLength(1);
    const stride = f.data.number('titan.drum_roll_speed_L_s') / f.data.stepHz;
    const x0 = dr.x;
    const n = 5;
    for (let i = 0; i < n; i++) {
      aside(f);
      tick(f);
    }
    expect(d(f).drums).toHaveLength(1);
    expect(dr.x).toBeCloseTo(x0 + stride * n, 6);
    expect(ended(f)).toHaveLength(1);
  });

  it('3. on the tick the drum breaks on the ring of light no end is told: the one end told came at the push, ticks before the break', () => {
    const f = titan();
    const dr = smashed(f);
    aside(f);
    pushEast(f, dr);
    const toldAt = f.state.clock.tick;
    expect(ended(f)).toHaveLength(1);
    until(f, () => {
      aside(f);
      return d(f).drums.length === 0;
    }, 'the drum breaks');
    expect(d(f).brokeOn).toBe('ring');
    expect(d(f).brokeAt).toBe(f.state.clock.tick);
    // The break is the drum's true end by the plan (l.57), and nothing of the field tells it.
    expect(ended(f)).toHaveLength(1);
    expect(d(f).brokeAt! - toldAt).toBeGreaterThan(0);
  });
});
