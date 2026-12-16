/**
 * A sweep of the bosses' builder's own rules, lot 6: how a phase of the loop that is over hands on to the next
 * (src/sim/boss/index.ts, nextPhase). The lead's bb57 of Dec 10, 2026, 10:08 PM MT: one rule line changed at
 * a time in a scratch copy, a test written for each change that stood green and that a scene can reach.
 *
 * FOUR CHANGES STOOD GREEN and are red under a test now. Two of them are held in this file, on a Breaker:
 *   1. earned ends: the opening it was laid over is kept      (a later stun in a tell goes on from the tell's
 *                                                              place; it does not end a loop's opening again)
 *   2. Wall Stun ends: an owed opening is asked at the loop's (the stun at the loop's last place runs into
 *      last place too                                          the loop's opening; what is owed waits for it)
 * The other two are held where their scenes are: tests/sim/boss/giant.test.ts (only the Warcry calls helpers)
 * and tests/sim/boss/giant-flanker.test.ts (the crouch turns the body along the lane it crouches for).
 *
 * WHAT THE RULES SAY:
 *   - The manager's ruling of Dec 3, 2026 (BUILD-31, item 6 c), as `stuns` has it: a stun laid over an
 *     opening leaves the opening to end as itself, and "no place of the loop is used up"; a stun in a tell:
 *     "the attack is not played, and the Breaker stands open in its place; the loop goes on from the attack's
 *     place, its rest used up".
 *   - index.ts, `owes`: the signature is asked what it owes when a stand in which the kit alone held the
 *     Breaker open is over "and no opening of the loop follows on it"; nextPhase, 'wallStun': "At the loop's
 *     last place (a stronger Breaker's Twin Charge) the stun runs into the loop's opening"; nextPhase,
 *     'opening': what is owed is asked as that opening ends.
 *
 * THE DOUBLE OF THIS FILE, SAID PLAINLY (the same kind as tests/sim/boss/signs-lot5.test.ts): the list of the
 * Breaker's signatures (roles.ts, breakerSigns) is given as it is but for its first, whose seams are taken
 * out and two of the test's own put in their place: `stunned` and `owing`, each of which answers once when a
 * test arms it and says nothing else. The frame and the kit are the real ones; the signature of that land is
 * NOT played here, so no test of this file holds a rule of a land's card. The tests hold the frame's
 * readings, not a ride.
 *
 * Every number of the game is read by name from the data.
 */
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import type { LevelId } from '../../../src/sim/contract/index';
import { boss } from '../../../src/sim/boss/index';
import { bossFixture, enter, events, fieldStep, own, tick, until } from './helpers';
import type { BossFixture } from './helpers';

/** The double's switches: what each seam answers when it is next asked (null: nothing), and what was asked. */
const sw = vi.hoisted(() => ({
  land: 0,
  stunS: null as number | null,
  owingS: null as number | null,
  stunned: 0,
  owingAsked: 0,
  owed: 0,
}));

vi.mock('../../../src/sim/boss/roles', async (original) => {
  const real = await original<typeof import('../../../src/sim/boss/roles')>();
  const first = real.breakerSigns().find(() => true)!;
  sw.land = first.land;
  return {
    ...real,
    breakerSigns: () => real.breakerSigns().map((sign) => sign.land !== first.land ? sign : {
      ...sign,
      seams: {
        // Each answers once for an arming: "who asks takes it" (index.ts, stunOf).
        stunned: () => {
          if (sw.stunS === null) return null;
          const openS = sw.stunS;
          sw.stunS = null;
          sw.stunned += 1;
          return { openS };
        },
        owing: () => {
          sw.owingAsked += 1;
          if (sw.owingS === null) return null;
          const openS = sw.owingS;
          sw.owingS = null;
          sw.owed += 1;
          return { openS };
        },
      },
    }),
  };
});

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own). The tests play the boss's fixture, not the real loop. No number of the
 * game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** How many ticks the test's short stun lasts, and how many more a stand must have left: counts of the test. */
const SHORT = 3;

/** The plain Breaker of the double's land in its ring (or its stronger form): the first such fight of the land. */
function breaker(strong = false): BossFixture {
  sw.stunS = null;
  sw.owingS = null;
  sw.stunned = 0;
  sw.owingAsked = 0;
  sw.owed = 0;
  for (const lv of levels.find((l) => l.number === sw.land)!.levels) {
    const fight = lv.fights.findIndex((x) => x.role === 'Breaker' && (x.strongerForm === true) === strong);
    if (fight < 0) continue;
    const level: LevelId = `LA${sw.land}.${lv.level}`;
    const f = bossFixture({ level });
    enter(f, fight);
    expect(own(f).kind).toBe('breaker');
    return f;
  }
  throw new Error(`land ${sw.land} has no ${strong ? 'stronger' : 'plain'} Breaker`);
}

/** The seconds the double opens the Breaker for: the land's own opening, read by name. */
function openS(f: BossFixture): number {
  return f.data.number('ogre.wrongfoot_open_s');
}

/** One tick's seconds. */
function tickS(f: BossFixture): number {
  return 1 / f.data.stepHz;
}

describe('earned ends: the opening a stun was laid over is forgotten when it has ended as itself', () => {
  it('a stun over the loop\'s opening, then a stun in a tell of the next loop: the second ends into the tell\'s next place, and the loop is not counted again', () => {
    const f = breaker();
    until(f, () => own(f).phase === 'opening' && own(f).until - f.state.clock.tick > 2 * SHORT, 'the loop\'s opening, long enough');
    const openEnd = own(f).until;
    const loop = own(f).loop;
    // A stun shorter than what is left of the opening: laid over it, the opening ends as itself.
    sw.stunS = SHORT * tickS(f);
    tick(f);
    expect(sw.stunned).toBe(1);
    expect(own(f).phase).toBe('earned');
    expect(own(f).under).toEqual({ phase: 'opening', until: openEnd });
    until(f, () => own(f).phase !== 'earned', 'the stun\'s end');
    expect(own(f).phase).toBe('opening');
    expect(own(f).until).toBe(openEnd);
    // The opening ends on its own tick and the next loop begins: no place of the loop was used up.
    until(f, () => own(f).phase !== 'opening', 'the opening\'s end');
    expect(f.state.clock.tick).toBe(openEnd);
    expect(own(f).loop).toBe(loop + 1);
    until(f, () => own(f).phase === 'tell', 'a tell of the next loop');
    const place = own(f).step;
    // A stun in that tell: the Breaker is shut, so it stands open in the attack's place, laid over nothing.
    expect(f.state.boss!.open).toBe(false);
    sw.stunS = SHORT * tickS(f);
    tick(f);
    expect(sw.stunned).toBe(2);
    expect(own(f).phase).toBe('earned');
    until(f, () => own(f).phase !== 'earned', 'the second stun\'s end');
    // "the loop goes on from the attack's place, its rest used up": the next place, in the same loop.
    expect(own(f).loop).toBe(loop + 1);
    expect(own(f).step).toBe(place + 1);
    expect(own(f).phase).not.toBe('rest');
    expect(own(f).phase).not.toBe('opening');
  });
});

/**
 * One world tick as `tick` of ./helpers makes it (the clock on, step 6, the field's step) WITHOUT the fixture's
 * guard `oneBossOpenATick`. ROW O3705 (the keeper's, Dec 13, 2026, 9:24 AM MT): on the tick a shut is taken
 * back (index.ts, setOpen, its first arm: the boss was shut in this tick's turn of the loop and opens again
 * on it), neither the false nor the true is sent. The guard holds that by a throw, inside `tick`, before the
 * expect that asks it here is reached: measured Dec 13, 2026, with the false and the true both sent in that
 * arm, the test below came red by the guard's throw and by no expect. So that ONE tick is made by this step,
 * and the expect after it answers. Where `tick` of ./helpers gains a step, this gains it too.
 */
function tickNoGuard(f: BossFixture): void {
  f.state.clock.tick += 1;
  boss.move(f.state, f.ctx);
  fieldStep(f);
}

describe('Wall Stun ends: at the loop\'s last place it runs into the loop\'s opening, and what the signature owes waits for that opening\'s end', () => {
  it('a stronger Breaker\'s Twin Charge ends in the wall: as the stun ends the loop\'s opening begins and nothing is asked; as the opening ends the owed one begins', () => {
    const f = breaker(true);
    until(f, () => own(f).phase === 'wallStun' && own(f).attack === 'twin', 'a Wall Stun after a Twin Charge');
    const loop = own(f).loop;
    const place = own(f).step;
    sw.owingS = openS(f);
    until(f, () => own(f).until - f.state.clock.tick <= 1, 'the stun\'s last tick');
    expect(own(f).phase).toBe('wallStun');
    expect(f.state.boss!.open).toBe(true);
    const said = events(f, 'bossOpen').length;
    tick(f);
    // The loop's opening follows on the stun: nothing is asked, and the stretch of open goes on unsaid.
    expect(own(f).phase).toBe('opening');
    expect(own(f).step).toBe(place);
    expect(sw.owingAsked).toBe(0);
    expect(sw.owed).toBe(0);
    expect(f.state.boss!.open).toBe(true);
    expect(events(f, 'bossOpen').length).toBe(said);
    until(f, () => own(f).until - f.state.clock.tick <= 1, 'the opening\'s last tick');
    expect(own(f).phase).toBe('opening');
    expect(sw.owingAsked).toBe(0);
    // This tick without the fixture's guard (row O3705): the last expect below holds the shut taken back.
    tickNoGuard(f);
    // The opening is over and no opening of the loop follows on it: the owed one is asked, and begins.
    expect(sw.owed).toBe(1);
    expect(own(f).phase).toBe('earned');
    expect(own(f).loop).toBe(loop + 1);
    expect(f.state.boss!.open).toBe(true);
    // The boss was shut as the opening ended and opened again on the same tick: one stretch, nothing sent.
    expect(events(f, 'bossOpen').length).toBe(said);
  });
});
