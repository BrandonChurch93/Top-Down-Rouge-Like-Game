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
// SWEEP 5, three lines more:
//
// 4. THE OGRE FACES THE RIDER WHEREVER IN THE RING IT STANDS (game-plan/ENEMIES-bosses.md l.249 "always
//    facing him"; the card's l.37 "It turns to face the rider"). The sweep's change turned the Ogre toward a
//    place as far to the other side of the ring's middle line as it stood from it (`rider.y - boss.pos.y`
//    to `+` in `earns`), and every fixture's Ogre stood on that line. The scene: the rider off both lines
//    of the ring's middle at the lock, so that the Charge ends off them; in the recovery, where the Ogre
//    stands and nothing else turns it, the rider rides round it and it is shown facing him on every tick.
//
// 5. "MORE THAN" THE LIMIT: A TURN OF THE LIMIT TO THE LAST BIT IS NO TRIP (the card's l.38 "has to turn
//    more than `ogre.wrongfoot_turn_deg`"). The sweep's change tripped it at the limit itself (`<=` to `<`).
//    The scene: the watch begins with the rider straight east of the Ogre, so that it faces nothing of a
//    turn; he is put in one tick at a place whose bearing, by the game's own arithmetic, is the limit and
//    not a bit more: no trip; a small turn more on the next tick: the trip.
//
// 6. A STEP AT THE STRIDE ITSELF (the card's l.37 "one step for every 30 degrees"; the PICK of
//    breaker-la1.ts: a step is said each time the turn since the last step "reaches" the stride). The
//    sweep's change said no step at the stride to the last bit (`>=` to `>`). The scene: as 5, with the
//    stride for the limit: one shuffle step said on that tick and nothing left over.
//
// No number of the game is typed: the limit, the window, the stride and the opening are read by name, and
// the shares are the tests' own.
import { describe, expect, it, vi } from 'vitest';
import { bossBody, bossFixture, enter, events, momentOf, moments, own, radians, rideRound, rideTo, tick, untilPhase } from './helpers';
import { atan2 } from '../../../src/core/math';
import { wrongFoot, wrongFootOwn } from '../../../src/sim/boss/breaker-la1';
import { rad } from '../../../src/sim/boss/kit';
import type { BossFixture } from './helpers';
import type { Vec } from '../../../src/sim/contract/index';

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

/** The plan's own name of the shuffle step's cue (game-plan/sound/cues.tsv, by src/data/sound.json). */
const SHUFFLE = /ogre_shuffle_step/;

/** How many distances the search of `placeAtBearing` tries, and the share of the first that the last lies past it: the test's own. */
const TRIES = 4096;

/** The turn of a tilt off the ring's middle lines, as a share of a whole turn: the test's own, off the axes. */
const TILT = 5 / 16;

/**
 * The rider straight east of the Ogre as the rest after its Smash begins: the watch begins there, and the
 * Ogre faces a turn of nothing. Gives the Ogre's place and how far the rider stands.
 */
function watchedFromEast(f: BossFixture): { b: Vec; far: number } {
  untilPhase(f, 'recovery', 'smash');
  const far = away(f);
  expect(far).toBeGreaterThan(0);
  const b = { ...bossBody(f).pos };
  rideTo(f, { x: b.x + far, y: b.y });
  untilPhase(f, 'rest', 'smash');
  expect(bossBody(f).pos).toEqual(b);
  expect(wrongFootOwn(f.state.boss!).faceSet).toBe(true);
  expect(wrongFootOwn(f.state.boss!).face).toBe(0);
  expect(wrongFootOwn(f.state.boss!).stepped).toBe(0);
  return { b, far };
}

/**
 * A place whose bearing from `b`, by the game's own arithmetic (core/math atan2, on the two differences as
 * breaker-la1.ts takes them), is `angle` to the last bit: searched among distances from `far` to twice it,
 * as a place laid by a sine and a cosine lands a bit to either side. It throws where the search finds none.
 */
function placeAtBearing(b: Vec, angle: number, far: number): Vec {
  for (let i = 0; i < TRIES; i++) {
    const d = far * (1 + i / TRIES);
    const p = { x: b.x + Math.cos(angle) * d, y: b.y + Math.sin(angle) * d };
    if (atan2(p.y - b.y, p.x - b.x) === angle) return p;
  }
  throw new Error('no place at that bearing to the last bit');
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

  it('the Ogre that stands off the ring\'s middle lines is shown facing the rider on every tick of its recovery, as he rides round it', () => {
    const f = ogre();
    const ring = f.state.boss!.ring!;
    // The rider off both lines of the ring's middle before the Charge is told: its lane ends off them.
    rideTo(f, { x: ring.x + Math.cos(TILT * 2 * Math.PI) * (ring.r / 2), y: ring.y + Math.sin(TILT * 2 * Math.PI) * (ring.r / 2) });
    untilPhase(f, 'recovery', 'charge');
    expect(f.state.boss!.open).toBe(false);
    const body = bossBody(f);
    expect(Math.abs(body.pos.y)).toBeGreaterThan(body.radius);
    expect(Math.abs(body.pos.x)).toBeGreaterThan(body.radius);
    const step = limitOf(f) / windowOf(f) / 2;
    let seen = 0;
    while (own(f).phase === 'recovery') {
      rideRound(f, away(f), bearing(f) + step);
      tick(f);
      if (own(f).phase !== 'recovery') break;
      const far = away(f);
      const to = { x: (f.state.rider.pos.x - body.pos.x) / far, y: (f.state.rider.pos.y - body.pos.y) / far };
      const dir = body.act?.dir ?? { x: 0, y: 0 };
      expect(dir.x * to.x + dir.y * to.y).toBeCloseTo(1);
      expect(own(f).face).toBeCloseTo(bearing(f));
      seen += 1;
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('a turn of ogre.wrongfoot_turn_deg to the last bit is not more than it: no trip; a small turn more trips it', () => {
    const f = ogre();
    const { b, far } = watchedFromEast(f);
    const limit = rad(f.data.number('ogre.wrongfoot_turn_deg'));
    rideTo(f, placeAtBearing(b, limit, far));
    tick(f);
    expect(own(f).phase).toBe('rest');
    expect(wrongFootOwn(f.state.boss!).tripped).toBe(false);
    expect(f.state.boss!.open).toBe(false);
    expect(wrongFootOwn(f.state.boss!).turns).toEqual([limit]);
    // A small turn more, inside the same window.
    rideRound(f, away(f), bearing(f) + limit / windowOf(f));
    tick(f);
    expect(own(f).phase).toBe('earned');
    expect(own(f).sign).toBe(wrongFoot().name);
  });

  it('a turn of ogre.turn_step_deg to the last bit is a shuffle step: one said on that tick, and nothing left over', () => {
    const f = ogre();
    const { b, far } = watchedFromEast(f);
    const stride = rad(f.data.number('ogre.turn_step_deg'));
    expect(stride).toBeLessThan(rad(f.data.number('ogre.wrongfoot_turn_deg')));
    const shuffle = momentOf(f, SHUFFLE);
    const before = moments(f, shuffle).length;
    rideTo(f, placeAtBearing(b, stride, far));
    tick(f);
    expect(wrongFootOwn(f.state.boss!).turns).toEqual([stride]);
    expect(moments(f, shuffle).slice(before)).toEqual([{ moment: shuffle, tick: f.state.clock.tick }]);
    expect(wrongFootOwn(f.state.boss!).stepped).toBe(0);
    expect(wrongFootOwn(f.state.boss!).tripped).toBe(false);
  });
});
