// O297 ON THE REAL LOOP (the lead's order of Dec 6, 2026, 9:00 PM MT: "an absent key not hashed, held by your
// test on the bed"). The three words of a helper its boss sends or stands still, `Enemy.goTo`,
// `Enemy.harmlessUntil` and `Enemy.pausedUntil`, are mays of the contract. The plan's two lines:
// boss-cards/LA3-blighted-mire.md l.141, "Already risen guards walk to the indicated bank, harmless while
// moving"; boss-cards/LA4-scorched-wastes.md l.158, "pauses that opposite flank's guards for 1.0 s".
// Held here, on the real loop and the real modules: a ride whose bodies carry the three keys with no value
// (what a writer leaves that sets a word to nothing in place of taking it off) is the ride without them, at
// every checkpoint and at its end, with no fault of the bed (which takes the state to a text and back and
// asks sentStrays of every tick). So the keys by themselves move no stored ride.
// Red control: a tick written on each body moves the hash and nothing else. The tick is the one it was
// written on, so it has passed for every reader from then on (harmlessAt and pausedAt ask "before"), and
// the control stands when the owners read the words.
// No number is typed: the ride's length is a length of the plan, every count is of what the ride met.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { STEER_GRID, buildModules, harmlessAt, pausedAt, sentTo, ticksOf } from '../../../src/sim/index';
import type { Enemy, InputBody, Modules, State } from '../../../src/sim/index';
import { BED_SEEDS, BODY_L, bedRun } from './bed';
import type { BedRun } from './bed';
import { rideLimit } from './limits';

rideLimit();

const KEYS = ['goTo', 'harmlessUntil', 'pausedUntil'] as const;
/** The ride's length in calls: the time between two checkpoints of live play, so the ride holds one at least beside its start's. */
const CALLS = ticksOf(settingNumber('run_checkpoint_s'));
/** A count that has not begun, and a count's step: no numbers of the game. */
const NONE = 0;
const ONE = 1;
/** His steer: to the right, at a whole tilt (the steer's grid is STEER_GRID wide). */
const RIGHT = [STEER_GRID, NONE] as const;

interface Laid { modules: Modules; count: () => number }

/**
 * The real modules, with a hand after the enemies' own walk: `empty` lays each of the three keys with no
 * value on every body that says none; `passed` writes the tick it is called on as the
 * harmlessUntil of every body that says none, so each body's tick is the one it was first met on. Null: the modules as they are.
 */
function modulesWith(how: 'empty' | 'passed' | null): Laid {
  const real = buildModules();
  let count = NONE;
  if (how === null) return { modules: real, count: () => count };
  const modules: Modules = {
    ...real,
    enemies: {
      ...real.enemies,
      move(state, ctx) {
        real.enemies.move(state, ctx);
        if (how === 'empty') {
          for (const e of state.enemies) for (const key of KEYS) if (!(key in e)) { (e as unknown as Record<string, unknown>)[key] = undefined; count += ONE; }
        } else {
          for (const e of state.enemies) if (e.harmlessUntil === undefined) { e.harmlessUntil = state.clock.tick; count += ONE; }
        }
      },
    },
  };
  return { modules, count: () => count };
}

/** A ride of CALLS calls on those modules, his steer held to the right from the first call (a steer is sent when it changes). */
function ride(name: string, laid: Laid): BedRun {
  const inputs = (state: State): InputBody[] => (state.rider.steer.x === RIGHT[0] && state.rider.steer.y === RIGHT[1] ? [] : [{ type: 'steer', x: RIGHT[0], y: RIGHT[1] }]);
  return bedRun(name, BED_SEEDS[0], { inputs }, { capSteps: CALLS, modules: laid.modules, keepSaves: true });
}

describe('O297 on the real loop: the three words of a sent or a paused helper move no ride that gives them no value', () => {
  it('the premise of the rides: he rides to the right at a whole tilt, and in the ride with no key he rode farther than his own body is wide', () => {
    // The steer's grid is STEER_GRID wide: a way of length 1 would be a thousandth of a tilt, nearly a stand.
    expect([RIGHT[0], RIGHT[1]]).toEqual([STEER_GRID, NONE]);
    expect(ride('no key', modulesWith(null)).facts.rider.ridden).toBeGreaterThan(BODY_L + BODY_L);
  });

  it('a ride whose bodies carry goTo, harmlessUntil and pausedUntil with no value is the ride without them: every checkpoint, the end and the faults of the bed', () => {
    const plain = ride('no key', modulesWith(null));
    const laid = modulesWith('empty');
    const keyed = ride('the three keys with no value', laid);
    expect(laid.count(), 'keys laid on the bodies of the ride').toBeGreaterThan(NONE);
    expect(plain.faults).toEqual([]);
    expect(keyed.faults).toEqual([]);
    expect(keyed.steps).toBe(plain.steps);
    expect(plain.saves.length).toBeGreaterThan(NONE);
    expect(keyed.saves.map((s) => s.json)).toEqual(plain.saves.map((s) => s.json));
    expect(keyed.hash).toBe(plain.hash);
  });

  it('red control: a tick written on each body moves the ride\'s hash, with no fault; the tick has passed, so no reading says yes of it', () => {
    const plain = ride('no key', modulesWith(null));
    const laid = modulesWith('passed');
    const keyed = ride('a tick that has passed on each body', laid);
    expect(laid.count(), 'bodies written').toBeGreaterThan(NONE);
    expect(keyed.faults).toEqual([]);
    expect(keyed.steps).toBe(plain.steps);
    expect(keyed.hash).not.toBe(plain.hash);
    const last = JSON.parse(keyed.saves[keyed.saves.length - ONE]!.json) as State;
    const said = last.enemies.filter((e: Enemy) => e.harmlessUntil !== undefined);
    expect(said.length, 'bodies of the last checkpoint that say the word').toBeGreaterThan(NONE);
    for (const e of said) expect([harmlessAt(e, last.clock.tick), pausedAt(e, last.clock.tick), sentTo(e)]).toEqual([false, false, undefined]);
  });
});
