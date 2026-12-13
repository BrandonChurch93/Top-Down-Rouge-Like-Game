// Pin the Shadow where the Horse-Thief plays its PLAIN Pin Flick in the place of another attack
// (game-plan/boss-cards/LA7-gloaming-glade.md l.193 "once each loop, in the rest after Pin Flick", l.194 "One
// stretch a loop"; game-plan/ENEMIES-bosses.md l.144: an attack with no way out is not played, "the plain
// attack ... in the place of" it).
//
// THE FAULT these tests were written against (found by the boss roles' builder on the real loop, LA7.7 fight
// 1, Dec 11, 2026, 12:52 AM MT; his test D7 in tests/sim/boss/stronger-form-lands-ride.test.ts on a head that
// is not main): the signature owed a stretch to EVERY Pin Flick under way, so a loop in which a plain Pin
// Flick stood in for an attack with no way out stretched the shadow twice, and held a second rest for it.
//
// WHAT A PLAYER SEES WHERE THIS FILE FAILS: in one loop the Horse-Thief's shadow stretches out twice, and the
// knight can pin it twice, where the card gives one stretch and one pin a loop.
//
// The way-out check is answered by the test for ONE place of the loop: the first check asked at that place in
// each loop is refused (the attack of that place has no way out), every other is left to the frame. No shape
// and no count of a mark is read for it. Every expected number is read from the data by its name, or from
// the role with no signature ridden the same way. No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { buildData } from '../../../src/sim/contract/index';
import { orderOf, runner, runnerOwn } from '../../../src/sim/boss/runner';
import type { RunnerAttack, RunnerKit } from '../../../src/sim/boss/runner';
import { PIN_THE_SHADOW_KEY, pinTheShadow, shadowOwn } from '../../../src/sim/boss/runner-la7';
import { at, rideTo, tick } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { landFixture } from './signs-b-helpers';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of Dec 4,
// 2026, 1:22 AM MT: no test file stands on vitest's own 5,000). These tests ride a fixture through two loops,
// under a second the file on a quiet machine. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

type F = RoleFixture<RunnerKit>;

const LAND = 7;
const real = buildData();
/** The loops each ride goes through: the first, and one more to show the next loop earns its own stretch. */
const LOOPS = [0, 1];
/** The Horse-Thief: the Runner's role with the Glade's signature. */
const thief = (strong: boolean): F => landFixture((frame) => runner(frame, [pinTheShadow()]), LAND, 'Runner', strong, real);
/** The role with no signature handed in. */
const plain = (strong: boolean): F => landFixture(runner, LAND, 'Runner', strong, real);
const own = (f: F) => runnerOwn(f.fight);
const placeOf = (f: F, name: RunnerAttack): number => orderOf(own(f)).indexOf(name);
const stretchTicks = (f: F) => f.ctx.ticks(f.data.number('horsethief.shadow_s'));

/** The attack of one place of the loop has no way out: the first check asked there in each loop is refused. */
function noWayOutAt(f: F, place: number): void {
  const refused = new Set<number>();
  f.answer = () => {
    const o = own(f);
    if (o.step !== place || refused.has(o.loop)) return undefined;
    refused.add(o.loop);
    return false;
  };
}

type Ride = {
  /** Each stretch begun: its loop, its place, its length in ticks. */
  began: { loop: number; step: number; ticks: number }[];
  /** The places a Pin Flick was under way at, loop by loop. */
  flicks: { loop: number; step: number }[];
  /** The ticks of rest at each place, loop by loop (`loop:place`). */
  rests: Record<string, number>;
};

/** Through the loops on its tail, the knight close behind the horse and never on the shadow's head. */
function ridden(f: F): Ride {
  const ride: Ride = { began: [], flicks: [], rests: {} };
  const close = f.body.radius + f.data.number('rider_body_radius_L');
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  for (let i = 0; own(f).loop < LOOPS.length; i++) {
    if (i >= limit) throw new Error('never reached: the loops of the ride');
    rideTo(f, at(f.body.pos, own(f).head + Math.PI, close));
    tick(f);
    const o = own(f);
    if (o.loop >= LOOPS.length) break;
    if (o.attack === 'flick' && !ride.flicks.some((x) => x.loop === o.loop && x.step === o.step)) ride.flicks.push({ loop: o.loop, step: o.step });
    if (o.phase === 'rest') ride.rests[`${o.loop}:${o.step}`] = (ride.rests[`${o.loop}:${o.step}`] ?? 0) + 1;
    // The role with no signature keeps no state of a shadow.
    const s = PIN_THE_SHADOW_KEY in f.fight.own ? shadowOwn(f.fight).stretch : null;
    if (s && s.from === f.state.clock.tick) ride.began.push({ loop: o.loop, step: o.step, ticks: s.until - s.from });
  }
  return ride;
}

/** Every form with every attack of its loop but the Pin Flick: the places a plain Pin Flick can stand in. */
const CASES = [false, true].flatMap((strong) => orderOf(own(plain(strong))).filter((name) => name !== 'flick').map((name) => ({ strong, name })));

describe('Pin the Shadow, one stretch a loop where a plain Pin Flick stands in for an attack with no way out (LA7 l.193, l.194; ENEMIES-bosses l.144)', () => {
  it('the cases are every other attack of both forms\' loops', () => {
    expect(CASES.length).toBe([false, true].reduce((sum, strong) => sum + orderOf(own(plain(strong))).length - 1, 0));
    expect(CASES.length).toBeGreaterThan(0);
  });

  for (const { strong, name } of CASES) {
    const form = strong ? 'the stronger form' : 'the first form';
    it(`${form}, no way out of its ${name}: the Pin Flick is played in that place too, and the shadow stretches once a loop, in the rest after the Pin Flick's own place`, () => {
      const f = thief(strong);
      const place = placeOf(f, name);
      const flick = placeOf(f, 'flick');
      noWayOutAt(f, place);
      const ride = ridden(f);
      // The stage is met: in each loop a Pin Flick was under way at its own place AND at the refused one.
      for (const loop of LOOPS) expect(ride.flicks.filter((x) => x.loop === loop).map((x) => x.step).sort(), `the places of a Pin Flick in loop ${loop}`).toEqual([place, flick].sort());
      expect(ride.began).toEqual(LOOPS.map((loop) => ({ loop, step: flick, ticks: stretchTicks(f) })));
    });

    it(`${form}, no way out of its ${name}: what follows the plain Pin Flick there is as long as with no signature (no rest is held for a shadow)`, () => {
      const f = thief(strong);
      const g = plain(strong);
      const place = placeOf(f, name);
      noWayOutAt(f, place);
      noWayOutAt(g, place);
      const with_ = ridden(f);
      const without = ridden(g);
      for (const loop of LOOPS) expect(with_.rests[`${loop}:${place}`] ?? 0, `the ticks of rest at the place of the ${name} in loop ${loop}`).toBe(without.rests[`${loop}:${place}`] ?? 0);
    });
  }

  it('THE CONTROL, with a way out everywhere: one Pin Flick a loop, at its own place, and its stretch', () => {
    for (const strong of [false, true]) {
      const f = thief(strong);
      const flick = placeOf(f, 'flick');
      const ride = ridden(f);
      expect(ride.flicks).toEqual(LOOPS.map((loop) => ({ loop, step: flick })));
      expect(ride.began).toEqual(LOOPS.map((loop) => ({ loop, step: flick, ticks: stretchTicks(f) })));
    }
  });
});
