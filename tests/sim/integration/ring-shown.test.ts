// The bed's ring watch and the ring as drawn (tests/sim/integration/ring.ts, watchRing and shownSpot;
// kit/addenda/007-a-ring-and-the-solids.md, rule 6): the watch's own reckoning, no rule. The fight, the view
// and the places here are the test's own, laid by the settings in a state no run is ridden on.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { buildModules, createSim, ticksOf } from '../../../src/sim/index';
import type { State } from '../../../src/sim/index';
import { BED_SEEDS, data, start } from './bed';
import { RING_BAND_L, newRingFacts, newRingWatch, shownSpot, watchRing } from './ring';
import type { RingFacts } from './ring';
import { rideLimit } from './limits';

rideLimit();

const R = data.number('boss_arena_radius_L');
const OUTER = R + RING_BAND_L;
const EASE = ticksOf(settingNumber('boss_camera_ease_s'));
/** A length the test's places stand apart by: more than nothing, less than the view's spare room. */
const APART = OUTER / 2;

type Spot = { x: number; y: number };
interface Laid { locked: boolean; ring: Spot; own?: Spot; field?: Spot; view: Spot }

/** A fresh state with a fight whose ring stands at `ring`, and a view with the outer ring's width to spare on every side, its middle at `view`. */
function laid(at: Laid): State {
  const state = createSim(start, BED_SEEDS[0], 'computer', buildModules()).state;
  const fight = {
    fight: 0,
    stage: at.locked ? 'fight' : 'warning',
    ring: { x: at.ring.x, y: at.ring.y, r: R, locked: at.locked },
    own: at.own === undefined ? {} : { ringShown: at.own },
    ...(at.field === undefined ? {} : { ringShown: at.field }),
  };
  state.boss = fight as unknown as State['boss'];
  const side = 2 * (OUTER + APART);
  state.view = { ...state.view, x: at.view.x, y: at.view.y, w: side, h: side, zoom: 1, base: { ...state.view.base, hudTop: 0 } };
  return state;
}

/** The watch over `ticks` world ticks past the ease on one state that does not move. */
function watched(state: State, ticks = 1, before?: State): RingFacts {
  const facts = newRingFacts();
  const watch = newRingWatch();
  for (let n = 0; n < EASE; n += 1) watchRing(facts, watch, before ?? state, true);
  for (let n = 0; n < ticks; n += 1) watchRing(facts, watch, state, true);
  return facts;
}

const HERE: Spot = { x: 0, y: 0 };
const east = (far: number): Spot => ({ x: far, y: 0 });

describe('the bed\'s ring watch and the ring as drawn', () => {
  it('reads no shown spot where the fight carries none, and the fight\'s own field before its bag', () => {
    expect(shownSpot(laid({ locked: true, ring: HERE, view: HERE }))).toBe(null);
    expect(shownSpot(laid({ locked: true, ring: HERE, own: east(APART), view: HERE }))).toEqual(east(APART));
    expect(shownSpot(laid({ locked: true, ring: HERE, own: east(APART), field: east(-APART), view: HERE }))).toEqual(east(-APART));
    const none = laid({ locked: true, ring: HERE, view: HERE });
    none.boss = null;
    expect(shownSpot(none)).toBe(null);
  });

  it('with no shown spot it measures the wall after the lock and the knight\'s ring before it, as it did', () => {
    const on = watched(laid({ locked: true, ring: HERE, view: HERE }));
    expect([on.watched, on.cutTicks, on.wallCutTicks, on.shownTicks, on.glideTicks]).toEqual([1, 0, 0, 0, 0]);
    expect(on.slackLeast).toBeCloseTo(APART);

    // The view stands more than its spare room off the wall: the wall is cut, and it is the ring measured.
    const off = watched(laid({ locked: true, ring: HERE, view: east(2 * APART) }));
    expect([off.cutTicks, off.wallCutTicks, off.wallCutAtRest, off.shownTicks]).toEqual([1, 1, 1, 0]);
    expect(off.wallCutMost).toBeCloseTo(APART);

    // Before the lock the ring is the knight's: the view on him cuts nothing wherever the state's ring stands.
    const warned = laid({ locked: false, ring: east(2 * APART), view: HERE });
    warned.rider.pos = { x: HERE.x, y: HERE.y };
    const faint = watched(warned);
    expect([faint.watched, faint.cutTicks, faint.wallCutTicks, faint.locks]).toEqual([1, 0, 0, 0]);
  });

  it('with a shown spot the ring measured is the drawn one, and the wall is counted apart', () => {
    // The drawn ring glides: it stands off the locked wall, the view on it. The wall is cut, the drawn ring is not.
    const glide = watched(laid({ locked: true, ring: HERE, own: east(2 * APART), view: east(2 * APART) }), 3);
    expect([glide.watched, glide.shownTicks, glide.cutTicks]).toEqual([3, 3, 0]);
    expect([glide.glideTicks, glide.glideLongest, glide.wallCutTicks, glide.wallCutAtRest]).toEqual([3, 3, 3, 0]);
    expect(glide.wallCutMost).toBeCloseTo(APART);
    expect(glide.firstWallCut).not.toBe('');
    expect([glide.wallCutPastGap, glide.wallCutPastGapMost, glide.gapGrewTicks]).toEqual([0, 0, 0]);

    // The view left on the wall while the drawn ring stands off it: the drawn ring is cut, and that is the count the bed's tests hold at nothing.
    const left = watched(laid({ locked: true, ring: HERE, own: east(2 * APART), view: HERE }));
    expect([left.cutTicks, left.wallCutTicks, left.glideTicks]).toEqual([1, 0, 1]);
    expect(left.firstCut).not.toBe('');

    // The view farther off than the drawn ring stands from the wall: the wall is cut by more than the gap left.
    const past = watched(laid({ locked: true, ring: HERE, own: east(APART), view: east(3 * APART) }));
    expect([past.cutTicks, past.wallCutTicks, past.wallCutAtRest, past.wallCutPastGap]).toEqual([1, 1, 0, 1]);
    expect(past.wallCutPastGapMost).toBeCloseTo(APART);

    // At rest on the wall the two are one ring.
    const rest = watched(laid({ locked: true, ring: HERE, own: HERE, view: east(2 * APART) }));
    expect([rest.cutTicks, rest.wallCutTicks, rest.wallCutAtRest, rest.glideTicks]).toEqual([1, 1, 1, 0]);

    // Through the warning the drawn ring is the shown spot, not the knight's place.
    const warned = laid({ locked: false, ring: east(APART), own: east(APART), view: east(APART) });
    warned.rider.pos = { x: -2 * APART, y: 0 };
    const faint = watched(warned);
    expect([faint.watched, faint.shownTicks, faint.cutTicks, faint.glideTicks, faint.wallCutTicks]).toEqual([1, 1, 0, 0, 0]);
  });

  it('counts a lock once and keeps the largest gap, on the lock\'s own tick, between the drawn ring and the wall', () => {
    const before = laid({ locked: false, ring: HERE, own: east(APART), view: east(APART) });
    const after = laid({ locked: true, ring: HERE, own: east(APART), view: east(APART) });
    const facts = watched(after, 2, before);
    expect(facts.locks).toBe(1);
    expect(facts.gapAtLock).toBeCloseTo(APART);
    expect(facts.glideLongest).toBe(2);

    expect([facts.wallCutPastGap, facts.gapGrewTicks]).toEqual([0, 0]);

    // The drawn ring a step farther from the wall than on the tick before: the gap grew, once.
    const farther = laid({ locked: true, ring: HERE, own: east(2 * APART), view: east(2 * APART) });
    const grew = watched(farther, 2, after);
    expect(grew.gapGrewTicks).toBe(1);
    expect(grew.firstGapGrew).not.toBe('');
    // A step nearer: it did not.
    expect(watched(after, 2, farther).gapGrewTicks).toBe(0);
    // A new lock starts its own count: the gap of the warning's last tick is not held against it.
    expect(watched(farther, 1, before).gapGrewTicks).toBe(0);

    // A lock inside the ease is counted too, though no tick of it is watched yet.
    const early = newRingFacts();
    watchRing(early, newRingWatch(), after, true);
    expect([early.locks, early.watched]).toEqual([1, 0]);
    expect(early.gapAtLock).toBeCloseTo(APART);
  });
});
