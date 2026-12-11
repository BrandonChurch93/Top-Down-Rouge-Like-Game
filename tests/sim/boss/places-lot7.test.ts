/**
 * A sweep of the bosses' builder's own rules, lot 7: how a place of the loop begins and what follows an attack
 * (src/sim/boss/index.ts: beginStep, afterAttack, restBegins, restInstead). The lead's bb57 of Dec 10, 2026,
 * 10:08 PM MT: one rule line changed at a time in a scratch copy, a test written for each change that stood
 * green and that a scene can reach.
 *
 * TWO CHANGES STOOD GREEN over the whole list that was ridden:
 *   1. a Breaker's Smash: `away <= range` read as `away < range`   HELD NOW, by the first test of this file
 *   2. a giant's slot: it backs on at the loop's last place too    NOT HELD: no scene shows it (below)
 *
 * WHAT THE RULES SAY:
 *   - ENEMIES-bosses.md l.253, the Breaker's loop: the second place is the Smash if the rider is within its
 *     range, otherwise a second Charge. "Within" takes the edge itself.
 *   - Addendum 011, rule 3: a slot of the loop's last place opens only where the rider is farther than the
 *     far end of the added attack's When. A giant backs on only while the rider is in the range of its own
 *     inherited card (index.ts, backsOn). Of the four giants only the Pack Flanker has both a lunge for its
 *     plain attack and an added attack with a far end; its slot of the last place opens beyond the Pounce
 *     Chain's far end, and the Giant Cut-in's far end lies nearer than that. So the mark `backs`, were it laid
 *     at the last place, is taken back on the very tick it is laid (the loop's walk up), and nothing reads it.
 *     The second test of this file holds the one thing that stands on: the two far ends, as the data has them.
 *
 * Every number of the game is read by name from the data.
 */
import { describe, expect, it, vi } from 'vitest';
import { hypot } from '../../../src/core/math';
import { levels } from '../../../src/data/index';
import { kitOf } from '../../../src/sim/boss/kit';
import type { Vec } from '../../../src/sim/contract/index';
import { bossBody, bossFixture, enter, own, rideTo, tick, until } from './helpers';
import type { BossFixture } from './helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT). The tests
 * play the boss's fixture, not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** How far a place is from another, as index.ts measures it (dist). */
function dist(a: Vec, b: Vec): number {
  return hypot(a.x - b.x, a.y - b.y);
}

/** The next number a float can hold above or below one. */
function next(v: number, up: boolean): number {
  let size = 1;
  let step = Number.EPSILON;
  while (size * 2 <= Math.abs(v)) { size *= 2; step *= 2; }
  while (size > Math.abs(v)) { size /= 2; step /= 2; }
  // Going toward nought from a power of two the floats lie twice as close.
  const toward = (v > 0) !== up;
  if (toward && Math.abs(v) === size) step /= 2;
  return up ? v + step : v - step;
}

/** The slants the search tries and the steps it takes on each: limits of the test, no numbers of the game. */
const SLANTS = [6, 7, 8, 9, 10, 11, 12];
const STEPS = 20_000;

/**
 * A place whose distance from a middle is a length to the last bit, and the nearest place beyond it on the
 * same line of the search. Along an axis no such place need be (the floats of a place far from nought are
 * coarser than the length's), so the place is sought a little off the axis, where one step of a float up or
 * down moves the distance by less than its own last bit.
 */
function onTheEdge(mid: Vec, length: number): { on: Vec; beyond: Vec } {
  for (const slant of SLANTS) {
    const dy = length / 2 ** slant;
    const x = mid.x + Math.sqrt(length * length - dy * dy);
    let y = mid.y + dy;
    for (let i = 0; i < STEPS; i++) {
      const d = dist({ x, y }, mid);
      if (d === length) {
        let out = y;
        for (let j = 0; j < STEPS && dist({ x, y: out }, mid) <= length; j++) out = next(out, true);
        return { on: { x, y }, beyond: { x, y: out } };
      }
      y = next(y, d < length);
    }
  }
  throw new Error('no place on the very edge was found');
}

/** The Ogre in the ring; the rider stands at the ring's middle, where the fixture put him. */
function ogre(): BossFixture {
  const f = bossFixture();
  enter(f, 1);
  expect(own(f).kind).toBe('breaker');
  return f;
}

/** The Ogre on the last tick of the rest before the loop's second place. */
function beforeSecond(): BossFixture {
  const f = ogre();
  until(f, () => own(f).phase === 'rest' && own(f).attack === 'charge' && own(f).until - f.state.clock.tick <= 1, 'the last tick of the rest before the second place');
  return f;
}

describe('lot 7: a place of the loop begins', () => {
  it('a Breaker\'s second place: the Smash with the rider on the very edge of its range, a second Charge one float beyond', () => {
    const range = bossFixture().data.number('breaker.smash.range_L');

    const near = beforeSecond();
    const edge = onTheEdge(bossBody(near).pos, range);
    expect(dist(edge.on, bossBody(near).pos)).toBe(range);
    rideTo(near, edge.on);
    tick(near);
    expect(own(near).phase).toBe('tell');
    expect(own(near).step).toBeGreaterThan(0);
    expect(own(near).attack).toBe('smash');

    const far = beforeSecond();
    const past = onTheEdge(bossBody(far).pos, range);
    expect(dist(past.beyond, bossBody(far).pos)).toBeGreaterThan(range);
    expect(dist(past.beyond, bossBody(far).pos) - range).toBeLessThan(range * Number.EPSILON * 2);
    rideTo(far, past.beyond);
    tick(far);
    expect(own(far).phase).toBe('tell');
    expect(own(far).step).toBeGreaterThan(0);
    expect(own(far).attack).toBe('charge');
  });

  it('a giant\'s slot of the last place: it opens only beyond the Pounce Chain\'s far end, and the Cut-in\'s far end, inside which alone a Pack Flanker backs on, lies nearer in every land', () => {
    const data = bossFixture().data;
    let lands = 0;
    for (const land of levels) {
      const giant = kitOf(data, land.number).giant;
      expect(giant.cutin.toL, `land ${land.number}`).toBeLessThan(giant.pounce.toL);
      lands += 1;
    }
    expect(lands).toBeGreaterThan(0);
  });
});
