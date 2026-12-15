// O2886, THE CURE'S OWN CLAUSE (the enemies' builder; the failing test of the row is the weapons helper's,
// tests/sim/enemies/crowd-ends.test.ts, which holds that the tick is LEFT and takes either cure).
//
// The cure taken is a throw (src/sim/enemies/index.ts, `separate`, the PICK written there): a body whose
// place is no finite number has no cell of the crowd's grid, and the tick refuses it by an Error that names
// the body by its id and its place. This file holds the words of that refusal, and that a place that is no
// number at all (NaN) is refused by the same rule: before the cure a tick with such a body ended and said
// nothing (the weapons helper's probe at caf5e0f3, named in the head of his file), so the last clause here is
// red without the guard.
//
// No number of the game is typed. A view of 1 by name; the time limit is the bed's (driver.ts, RIDE_LIMIT_MS).
import { describe, expect, it } from 'vitest';
import { keysOf } from '../../../src/sim/enemies/hand';
import { VIEW_OF_ONE, bodiesOf, makeBed, wayOf } from './driver';
import type { Bed } from './driver';
import type { Enemy } from '../../../src/sim/contract/index';

/** The most ticks the body is waited on to begin its tell: a limit of this test's own, no number of the game. */
const TELL_WAIT_TICKS = 600;

/** A bed with one body of the first Ride, spawned by the module one step up the rider's line and stood in its tell. */
function stoodInItsTell(): { bed: Bed; e: Enemy } {
  const bed = makeBed(undefined, VIEW_OF_ONE);
  const b = bodiesOf(bed)[0]!;
  const way = wayOf(bed.state);
  const r = bed.state.rider.pos;
  const e = bed.put(b.body, b.form, { x: r.x + way.x, y: r.y + way.y });
  for (let i = 0; i < TELL_WAIT_TICKS && keysOf(e).st !== 'tell'; i++) bed.step();
  expect(keysOf(e).st, 'the body began its tell inside the wait').toBe('tell');
  return { bed, e };
}

/** The most lookups of a Map one tick of one body may make here: a limit of this test's own, no number of the game. */
const LOOKUPS_MOST = 100_000;
/** The word of the throw that stops a tick at the limit: this test's own, so that the guard's throw is told from it. */
const STOPPED = 'crowd-ends-throw: LOOKUPS_MOST';

/**
 * The words a tick threw, or null where it ended. THE LOOP HAS A BOUND: the crowd's walk asks its grid (a
 * Map) once a turn, so every lookup of a Map is counted and the tick is stopped by a throw of this file's own
 * word at LOOKUPS_MOST (the weapons helper's bound, crowd-ends.test.ts); with the guard undone the clauses of
 * an infinite place fail by that word and hang nothing. The Map is put back as it was whatever happens.
 */
function thrownBy(bed: Bed): string | null {
  const real = Map.prototype.get;
  let lookups = 0;
  Map.prototype.get = function (this: Map<unknown, unknown>, key: unknown): unknown {
    lookups += 1;
    if (lookups === LOOKUPS_MOST) throw new Error(STOPPED);
    return real.call(this, key);
  } as typeof real;
  try {
    bed.step();
  } catch (err) {
    return err instanceof Error ? err.message : String(err);
  } finally {
    Map.prototype.get = real;
  }
  return null;
}

describe('O2886, the cure: a body that stands at no finite place is refused by name', () => {
  it('the bed itself: with the body at its own finite place the tick throws nothing', () => {
    const { bed } = stoodInItsTell();
    expect(thrownBy(bed)).toBeNull();
  });

  it.each([
    ['+x', { x: Number.POSITIVE_INFINITY }],
    ['-y', { y: Number.NEGATIVE_INFINITY }],
  ] as const)('an infinite place on %s: the tick throws, and the words name the crowd\'s step, the body\'s id, its body and its place', (_name, far) => {
    const { bed, e } = stoodInItsTell();
    e.pos = { ...e.pos, ...far };
    const words = thrownBy(bed);
    expect(words).not.toBeNull();
    expect(words, 'the tick was stopped at the bound of lookups: the walk does not end').not.toBe(STOPPED);
    expect(words).toContain('enemies.separate');
    expect(words).toContain(`body ${e.id} (${e.body})`);
    expect(words).toContain('no finite place');
    expect(words).toContain('Infinity');
  });

  it.each([
    ['x', { x: Number.NaN }],
    ['y', { y: Number.NaN }],
  ] as const)('a place that is no number on %s: refused by the same throw (RED without the guard: the tick ended and said nothing)', (_name, far) => {
    const { bed, e } = stoodInItsTell();
    e.pos = { ...e.pos, ...far };
    const words = thrownBy(bed);
    expect(words).not.toBeNull();
    expect(words).toContain('enemies.separate');
    expect(words).toContain(`body ${e.id} (${e.body})`);
    expect(words).toContain('NaN');
  });
});
