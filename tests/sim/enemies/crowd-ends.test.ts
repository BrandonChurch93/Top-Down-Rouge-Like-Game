// O2886 (the enemies' builder's row; this file by the weapons helper, the keeper's mail of Dec 10, 2026,
// 5:51 PM MT: "The failing test alone: a NEW file under tests/sim/enemies ... with a named limit so a loop
// that never ends fails and does not hang the list; no file of src; the cure stays the enemies' builder's").
//
// The rule held: one tick of the enemies ENDS, wherever a body stands (by its end or by a throw of a guard).
// At main caf5e0f3 it does not when a body that stands still (in its tell) has a place that is infinite on
// one axis: `separate` of src/sim/enemies/index.ts (l.2135) reckons the body's cell as
// Math.floor(place / cell), which is infinite, and the walk over the cells beside it (l.2175 to l.2177,
// `gx <= cx + 1; gx++`) then never ends, since an infinite number plus one is itself. A body that still
// moves is not a case: its step makes the place NaN before the crowd is reckoned, and a NaN ends that walk
// at once (both MEASURED at caf5e0f3 by a probe of the writer of this file, kept out of the list).
//
// No call of main is known to this file's writer that lays a body at an infinite place: the place is laid
// here by the test's own hand, on a body the module itself spawned and brought to its tell.
//
// The bound: the walk asks its grid (a Map) once a turn, so the test counts every `Map.prototype.get` of the
// tick and stops the tick by a throw at LOOKUPS_MOST. A tick that never ends therefore fails in well under a
// second and hangs nothing; the Map is put back as it was whatever happens.
import { describe, expect, it } from 'vitest';
import { keysOf } from '../../../src/sim/enemies/hand';
import { VIEW_OF_ONE, bodiesOf, makeBed, wayOf } from './driver';
import type { Bed } from './driver';
import type { Enemy } from '../../../src/sim/contract/index';

/** The most lookups of a Map one tick of one body may make here: a limit of this test's own, no number of the game. */
const LOOKUPS_MOST = 100_000;
/** The most ticks the body is waited on to begin its tell: a limit of this test's own, no number of the game. */
const TELL_WAIT_TICKS = 600;
/** The word of the throw that stops a tick at the limit: this test's own, so that a guard's throw is told from it. */
const STOPPED = 'crowd-ends: LOOKUPS_MOST';

/** How a counted tick came out: it ended, it threw a word of its own, or it was stopped at the limit. */
interface Counted { lookups: number; out: 'ended' | 'threw' | 'stopped' }

/** Runs `run` with every lookup of a Map counted, and stops it by a throw at the limit. */
function counted(run: () => void): Counted {
  const real = Map.prototype.get;
  let lookups = 0;
  let out: Counted['out'] = 'ended';
  Map.prototype.get = function (this: Map<unknown, unknown>, key: unknown): unknown {
    lookups += 1;
    if (lookups === LOOKUPS_MOST) throw new Error(STOPPED);
    return real.call(this, key);
  } as typeof real;
  try {
    run();
  } catch (err) {
    out = err instanceof Error && err.message === STOPPED ? 'stopped' : 'threw';
  } finally {
    Map.prototype.get = real;
  }
  return { lookups, out };
}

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

describe('O2886: a tick of the enemies ends wherever a body stands', () => {
  it('the bed itself: with the body at its own finite place the tick ends far under the limit', () => {
    const { bed } = stoodInItsTell();
    const got = counted(() => bed.step());
    expect(got.out).toBe('ended');
    expect(got.lookups).toBeLessThan(LOOKUPS_MOST);
  });

  it.each([
    ['+x', { x: Number.POSITIVE_INFINITY }],
    ['-x', { x: Number.NEGATIVE_INFINITY }],
    ['+y', { y: Number.POSITIVE_INFINITY }],
    ['-y', { y: Number.NEGATIVE_INFINITY }],
  ] as const)('a body in its tell whose place is infinite on %s: the tick ends, or refuses the place by a throw', (_name, far) => {
    const { bed, e } = stoodInItsTell();
    e.pos = { ...e.pos, ...far };
    const got = counted(() => bed.step());
    // Either cure is the owner's (the enemies' builder, Dec 10, 2026, 6:13 PM MT: "my pick of the cure a guard
    // that throws, so write the clause to either a throw or an end"): what is held is that the walk is left.
    expect(got.out, `the tick was stopped at ${LOOKUPS_MOST} lookups of a Map: it does not end`).not.toBe('stopped');
  });
});
