// THE SWEEP OF CHANGES OVER THE OGRE OF LEVEL 1, SWEEP 4 (the keeper's row O3041; the lead's br192 of
// Dec 11, 2026): three lines of Wrong Foot, the Ogre's signature (src/sim/boss/breaker-la1.ts and the
// frame's `earns`, src/sim/boss/index.ts), that a change stood on through the lists, each held here by a
// scene that turns red with that change (MEASURED, see the record). Tests alone; no line of src.
//
// The card (game-plan/boss-cards/LA1-borderland-keep.md l.38): "if the Ogre has to turn more than
// `ogre.wrongfoot_turn_deg` ... within `ogre.wrongfoot_window_s` ... while it is resting or in a recovery
// that is not open, its boots cross. It stumbles to one knee ... and it is open".
//
// 1. THE WINDOW IS THE WHOLE OF ITS SECONDS. A rider who turns the Ogre by one even share a tick, the share
//    such that the turns of a whole window pass the limit and the turns of a window less one tick do not,
//    trips it on the tick that fills the window and on none before. The sweep's change kept one turn fewer
//    than the window's ticks (`own.turns.length > window` to `>=`): that rider never tripped it.
//
// 2. THE WATCH BEGINS WHERE THE RIDER STANDS, STRAIGHT EAST, NORTH, WEST OR SOUTH OF IT TOO. The turn is
//    counted from where the rider is when the rest begins (the PICK of breaker-la1.ts on the card's line).
//    The sweep's change gave no answer on a tick the rider stood on one of the Ogre's own two lines (`dx ===
//    0 && dy === 0` to `||`): the watch did not begin there, and the pass from there round its shoulder did
//    not trip it. The scenes: the rider stands straight to each of the four sides of the Ogre through its
//    open recovery after the Smash, so that the rest begins with him there, and then passes round it by more
//    than the limit in one tick.
//
// 3. THE OGRE THAT TRIPS TAKES NO STEP ON THAT TICK (the frame's `earns`: an answer opens it "in place of the
//    rest"; the card's "It stumbles to one knee"). In the rest after its Charge the Ogre walks at the rider.
//    The sweep's change told the rest that nothing was earned (`return true` to `return false` at the end of
//    `earns`): it opened and walked its step of the rest on the same tick, kneeling.
//
// No number of the game is typed: the limit, the window and the opening are read by name, and the shares
// are the tests' own.
import { describe, expect, it, vi } from 'vitest';
import { bossBody, bossFixture, enter, events, own, radians, rideRound, rideTo, tick, untilPhase } from './helpers';
import { wrongFoot, wrongFootOwn } from '../../../src/sim/boss/breaker-la1';
import type { BossFixture } from './helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). The tests play the boss's fixture,
 * not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** A share over the limit that a pass turns the Ogre by in one tick: the test's own; under a half turn with the limit of the card. */
const PASS = 4 / 3;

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

/** How far the rider is from the Ogre. */
function away(f: BossFixture): number {
  const b = bossBody(f).pos;
  return Math.hypot(f.state.rider.pos.x - b.x, f.state.rider.pos.y - b.y);
}

function limitOf(f: BossFixture): number {
  return radians(f.data.number('ogre.wrongfoot_turn_deg'));
}

function windowOf(f: BossFixture): number {
  return f.ctx.ticks(f.data.number('ogre.wrongfoot_window_s'));
}

describe('the sweep of changes over the Ogre of level 1: Wrong Foot (boss-cards/LA1-borderland-keep.md l.38)', () => {
  it('a rider whose even turn passes the limit only with the last tick of ogre.wrongfoot_window_s trips it on that tick: the window is its whole seconds', () => {
    const f = ogre();
    untilPhase(f, 'recovery', 'charge');
    const window = windowOf(f);
    const limit = limitOf(f);
    // The share of a tick: a whole window of it is over the limit, a window less one tick of it is under.
    const step = limit / (window - 1 / 2);
    expect(step * window).toBeGreaterThan(limit);
    expect(step * (window - 1)).toBeLessThan(limit);
    // The Ogre faced the rider on the tick its recovery began, so every move since is one turn.
    for (let move = 1; move <= window; move++) {
      expect(['recovery', 'rest']).toContain(own(f).phase);
      rideRound(f, away(f), bearing(f) + step);
      tick(f);
      if (move < window) {
        expect(own(f).phase, `after ${move} of ${window} turns`).not.toBe('earned');
        expect(wrongFootOwn(f.state.boss!).tripped).toBe(false);
      }
    }
    expect(own(f).phase).toBe('earned');
    expect(own(f).sign).toBe(wrongFoot().name);
    expect(f.state.boss!.open).toBe(true);
    expect(f.state.boss!.openUntil).toBe(f.state.clock.tick + f.ctx.ticks(f.data.number('ogre.wrongfoot_open_s')));
  });

  it('the watch begins with the rider straight east, north, west or south of the Ogre: the pass from there round its shoulder trips it', () => {
    const sides: { name: string; x: number; y: number }[] = [
      { name: 'east', x: 1, y: 0 },
      { name: 'north', x: 0, y: 1 },
      { name: 'west', x: -1, y: 0 },
      { name: 'south', x: 0, y: -1 },
    ];
    for (const side of sides) {
      for (const way of [1, -1]) {
        const what = `${side.name}, the pass ${way > 0 ? 'one' : 'the other'} way`;
        const f = ogre();
        // The recovery after the Smash is open: the signature is not asked in it, and the Ogre stands.
        untilPhase(f, 'recovery', 'smash');
        expect(f.state.boss!.open, what).toBe(true);
        const far = away(f);
        expect(far, what).toBeGreaterThan(0);
        const b = { ...bossBody(f).pos };
        rideTo(f, { x: b.x + side.x * far, y: b.y + side.y * far });
        untilPhase(f, 'rest', 'smash');
        // It stood, so the rider is on its own line still: one part of the way to him is nothing at all.
        expect(bossBody(f).pos, what).toEqual(b);
        expect(f.state.rider.pos.x - b.x === 0 || f.state.rider.pos.y - b.y === 0, what).toBe(true);
        // The rest began with him there: the watch began there.
        expect(wrongFootOwn(f.state.boss!).faceSet, what).toBe(true);
        expect(wrongFootOwn(f.state.boss!).face, what).toBe(Math.atan2(side.y, side.x));
        expect(wrongFootOwn(f.state.boss!).tripped, what).toBe(false);
        rideRound(f, far, bearing(f) + way * limitOf(f) * PASS);
        tick(f);
        expect(own(f).phase, what).toBe('earned');
        expect(own(f).sign, what).toBe(wrongFoot().name);
        expect(events(f, 'bossOpen').map((e) => (e.type === 'bossOpen' ? e.open : null)).pop(), what).toBe(true);
      }
    }
  });

  it('the Ogre that trips in its rest takes no step on the tick it trips', () => {
    const f = ogre();
    untilPhase(f, 'rest', 'charge');
    // The check's own ground: in this rest the Ogre walks at the rider, a step a tick.
    const before = { ...bossBody(f).pos };
    tick(f);
    expect(own(f).phase).toBe('rest');
    const stood = { ...bossBody(f).pos };
    expect(Math.hypot(stood.x - before.x, stood.y - before.y)).toBeGreaterThan(0);
    expect(wrongFootOwn(f.state.boss!).tripped).toBe(false);
    // The pass round its shoulder, in one tick.
    rideRound(f, away(f), bearing(f) + limitOf(f) * PASS);
    tick(f);
    expect(own(f).phase).toBe('earned');
    expect(f.state.boss!.open).toBe(true);
    expect(bossBody(f).pos).toEqual(stood);
    // And it stands so to the opening's end.
    const end = f.state.boss!.openUntil;
    while (f.state.clock.tick < end - 1) {
      tick(f);
      expect(own(f).phase).toBe('earned');
      expect(bossBody(f).pos).toEqual(stood);
    }
  });
});
