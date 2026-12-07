// THE DIVES A RIDE'S END CUTS IN THEIR RISE (the lead's word of Dec 6, 2026, 6:53 PM MT: "write one small test
// that walks it (a ride ended inside a rise, by hand)"). The sound's reader of the Wild Hunt's ride
// (tests/sound/hunt.ts, huntRide) knows a dive by its circle that leaves phase `tell`, counted at the tick it
// stands from; a dive whose ride ends while its bird still rises has no tick left to leave the phase, and is
// read by the pair of circles a rising dive says (its own at the falcon, its tell at the foe). The sound's own
// ride cuts no dive in its rise, so this branch was walked by no test. Here the same ride is ended by hand on
// the very tick its first dive begins. What a dive's start is, is read HERE from the Hunt's beat `fire`
// (CONTRACT 3B; storm_falcons.ts says it on the tick a dive is born): the reader itself reads no event, so
// the events can be held against it. The file lies in the weapons' folder (the helper's), not in tests/sound:
// it holds the reader against the flock's own shapes. No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/index';
import type { SimEvent } from '../../../src/sim/index';
import { HUNT, huntRide } from '../../sound/hunt';
import { SOUND_TEST_LIMIT_MS } from '../../sound/limits';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

/** By tick: the dives the Hunt began on it, as its own beat `fire` says them. */
function begun(events: readonly SimEvent[]): Map<number, number> {
  const out = new Map<number, number>();
  for (const event of events) {
    if (event.type === 'weaponFired' && event.weapon === HUNT && event.beat === 'fire') out.set(event.tick, (out.get(event.tick) ?? 0) + 1);
  }
  return out;
}

describe('The Wild Hunt\'s ride ended by hand inside a rise: the sound\'s reader reads the dive', () => {
  // A bound for the search, read from the data: the ride's first checkpoint (the first dive begins well before it,
  // which the test holds below by name).
  const span = ticksOf(settingNumber('run_checkpoint_s'));
  const long = huntRide(span);

  it('the long ride, to the first checkpoint: dives begin in it, and every one is read at the tick the Hunt says `fire`', () => {
    const fires = begun(long.events);
    expect(fires.size, `no dive of the Hunt begins in the first ${span} steps of the ride`).toBeGreaterThan(0);
    expect([...long.dives].sort((a, b) => a[0] - b[0])).toEqual([...fires].sort((a, b) => a[0] - b[0]));
  });

  it('ended on the tick its first dive begins: the dive is read at that tick, once, as on the long ride', () => {
    // The shortest ride that holds a `fire` of the Hunt: it ends on the step that dive is born, the bird rising.
    // The same ride cut short is the same ride (one seed, one rider), so "holds a fire" only grows with its length.
    let none = 0;
    let some = span;
    for (let n = 0; n < span && some - none > 1; n++) {
      const mid = Math.floor((none + some) / 2);
      if (begun(huntRide(mid).events).size > 0) some = mid;
      else none = mid;
    }
    expect(some - none).toBe(1);
    const cut = huntRide(some);
    const fires = begun(cut.events);
    const first = Math.min(...begun(long.events).keys());
    // The cut ride ends on the first dive's first tick: its one `fire` is of that tick, and no event is later.
    expect([...fires.keys()]).toEqual([first]);
    expect(Math.max(...cut.events.map((event) => event.tick))).toBe(first);
    // THE READER: the dive is there, at its first tick, as many as the beat says and as the long ride reads it.
    expect([...cut.dives]).toEqual([[first, fires.get(first)]]);
    expect(cut.dives.get(first)).toBe(long.dives.get(first));
    // One step less and no dive has begun: nothing is read.
    expect(huntRide(none).dives.size).toBe(0);
  });
});
