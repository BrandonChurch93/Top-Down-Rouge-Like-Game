// The bed's watch of `weaponFired.way` (T52; src/sim/contract/events.ts, the sentence beside the event;
// the scene's builder's need of Dec 6, 2026, 5:14 AM MT). The contract says the way is "in radians as a
// sector's dir, from -PI to PI": the watch (fills.ts, fillFaults) names an event whose way is no number of
// that span, at every tick of a whole run, and says nothing of an event that carries none. From T52 the
// weapons' builder writes the way on the Rune Stones' bounce (src/sim/weapons/rune_stones.ts): the watch reads
// every one a ride of the bed sends.
// No number is typed: the bounds are the core's PI and TAU.
import { describe, expect, it } from 'vitest';
import { PI, TAU } from '../../../src/core/math';
import { WEAPON_BEATS, makeFixture } from '../../../src/sim/index';
import type { SimEvent } from '../../../src/sim/index';
import { fillFaults, newFillFacts, newFillWatch } from './fills';
import { readLimit } from './limits';

readLimit();

type Fired = Extract<SimEvent, { type: 'weaponFired' }>;
/** The word the watch's line holds. */
const WORD = 'way';

/** The watch's faults for one weaponFired of the fixture's starter with the way given, or none. */
function faultsOf(way?: number): string[] {
  const { state } = makeFixture({});
  const fired: Fired = { type: 'weaponFired', tick: state.clock.tick, slot: 0, weapon: state.meta.start.loadout.starter, form: 'base', beat: WEAPON_BEATS[0], pos: { ...state.rider.pos } };
  if (way !== undefined) fired.way = way;
  return fillFaults([fired], state, true, newFillWatch(state), newFillFacts(), state.nextId.pickup);
}

describe('the bed\'s watch: a way told by weaponFired is a number of a sector\'s dir', () => {
  it('an event with no way gives no fault', () => {
    expect(faultsOf()).toEqual([]);
  });

  it.each([
    ['straight to the right', 0],
    ['straight to the left, by the one end', PI],
    ['straight to the left, by the other end', -PI],
    ['a quarter turn', PI / 2],
    ['a quarter turn the other way', -PI / 2],
  ])('a way %s gives no fault', (_name, way) => {
    expect(faultsOf(way)).toEqual([]);
  });

  it.each([
    ['a whole turn', TAU],
    ['a whole turn the other way', -TAU],
    ['no number', Number.NaN],
    ['without end', Number.POSITIVE_INFINITY],
  ])('a way of %s is named, once, by its word', (_name, way) => {
    const faults = faultsOf(way);
    expect(faults.length).toBe([way].length);
    expect(faults[0]).toContain(WORD);
    expect(faults[0]).toContain('weaponFired');
  });
});
