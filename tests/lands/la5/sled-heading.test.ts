// LAND 5, the watch's own reading of a sled's heading (./boss-cards.ts, `headingAt`), on made fights.
//
// Why: the cards lay their marks "behind the sled" (game-plan/boss-cards/LA5-frostpeak-pass.md, the Mark cells
// of the Dread Draugr Sled-Robber; game-plan/ENEMIES-bosses.md l.556 "in a line behind it"). The marks are
// locked on the tell's first tick, where the sled stands and as it points THEN. After its opening the sled
// "turns and runs" (ENEMIES-bosses.md l.581): the step of that same tick may go another way. So the heading
// the marks stand behind is the way the sled rode BEFORE the tick, a stand looked through.
// MEASURED on the rider and field's builder's f3fb1df8 (his mail of 2:51 PM MT, Dec 10, 2026): LA5.7, the
// Sled-Robber stood open from tick 31600 to 31689 after its Ram, the Toss began at 31690 and the sled
// stepped off a third of a turn from its old way on that tick.
//
// The places and ticks below are this file's own: made fights, no number of the game.
import { describe, expect, it } from 'vitest';
import type { Vec } from '../../../src/sim/contract/index';
import type { Fight, Tock } from './boss-watch';
import { deg, headingAt, turn } from './boss-cards';

const FIRST = 100;
const STEP = 0.05;
type Leg = { ticks: number; way: Vec | null };

/** A fight whose boss walks the legs in their order from the origin: one step a tick along `way`, or a stand. */
function made(legs: Leg[]): { fight: Fight; last: number } {
  const ticks: Tock[] = [];
  let at: Vec = { x: 0, y: 0 };
  let tick = FIRST;
  ticks.push({ tick, boss: at } as Tock);
  for (const leg of legs) {
    for (let k = 0; k < leg.ticks; k += 1) {
      tick += 1;
      if (leg.way) at = { x: at.x + leg.way.x * STEP, y: at.y + leg.way.y * STEP };
      ticks.push({ tick, boss: at } as Tock);
    }
  }
  return { fight: { ticks } as unknown as Fight, last: tick };
}
const EAST: Vec = { x: 1, y: 0 };
const NORTH: Vec = { x: 0, y: 1 };
const wayOf = (v: Vec): number => deg(Math.atan2(v.y, v.x));
const off = (a: number | null, b: number): number => (a === null ? Number.NaN : Math.abs(turn(a, b)));

describe('the heading a sled\'s marks stand behind (the watch\'s own reading)', () => {
  it('a sled that rides straight heads the way it rides', () => {
    const { fight, last } = made([{ ticks: 20, way: EAST }]);
    expect(off(headingAt(fight, last), wayOf(EAST))).toBeCloseTo(0, 6);
  });

  it('a sled that stood and steps off another way on this tick: the way it rode before the stand', () => {
    const { fight, last } = made([{ ticks: 20, way: EAST }, { ticks: 90, way: null }, { ticks: 1, way: NORTH }]);
    expect(off(headingAt(fight, last), wayOf(EAST))).toBeCloseTo(0, 6);
  });

  it('a sled that turns on this tick: the stride before the tick, not the stride of it', () => {
    const { fight, last } = made([{ ticks: 20, way: EAST }, { ticks: 1, way: NORTH }]);
    expect(off(headingAt(fight, last), wayOf(EAST))).toBeCloseTo(0, 6);
  });

  it('a sled that stands on this tick after a ride: the way it rode last', () => {
    const { fight, last } = made([{ ticks: 20, way: NORTH }, { ticks: 30, way: null }]);
    expect(off(headingAt(fight, last), wayOf(NORTH))).toBeCloseTo(0, 6);
  });

  it('a sled that never rode has no heading', () => {
    const { fight, last } = made([{ ticks: 30, way: null }]);
    expect(headingAt(fight, last)).toBeNull();
  });

  it('a tick the fight does not hold has no heading', () => {
    const { fight, last } = made([{ ticks: 20, way: EAST }]);
    expect(headingAt(fight, last + 5)).toBeNull();
  });
});
