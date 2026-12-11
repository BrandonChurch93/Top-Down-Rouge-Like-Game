// THE STRETCH OF A RIDE THE FLASH MEASURE TAKES, BY ONE EVENT'S NAME (src/world/effects/dev/busiest.ts; the one method, the lead's fx99
// of Dec 11, 2026). WHY: the stretch with the most events of every kind is the end of the boss fight on all six stored rides measured
// (work/reports/effects_painter.md, Dec 11, 1:35 AM), while the flash found over the web guide's bar on the computer is at a HIT ON THE
// KNIGHT (the knight painter's rides, 2:45 AM: the shake at a hit), which that stretch need not hold. So the ride may be asked for the
// stretch with the most of ONE event, by the name the rules give it; with no name the count stays what it was.
import { describe, expect, it, vi } from 'vitest';
import { busiestOf } from '../../../src/world/effects/dev/busiest';
import type { StepEvents } from '../../../src/world/effects/dev/busiest';

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

// This file's own ride, none of the game's: twelve steps; the many events lie late, the hits on the knight early. The names are the rules'
// own words for two events (src/sim/contract/events.ts, `riderHit`, `enemyHit`), used here as names alone.
const HIT = 'riderHit';
const OTHER = 'enemyHit';
const RIDE: StepEvents[] = [
  undefined, { [HIT]: 1 }, { [HIT]: 2, [OTHER]: 1 }, undefined,
  { [OTHER]: 1 }, undefined, { [HIT]: 1, [OTHER]: 1 }, { [HIT]: 2 },
  { [OTHER]: 5 }, { [OTHER]: 6 }, { [OTHER]: 4 }, undefined,
];
const SPAN = 3;

describe('the stretch of a ride chosen by the ride', () => {
  it('with no name counts every event, as it did: the late stretch', () => {
    expect(busiestOf(RIDE, SPAN)).toEqual({ first: 9, events: 15, eventsOfTheRide: 24, by: '' });
  });

  it('by one event\'s name counts that event alone: the early stretch, though more events lie late', () => {
    const got = busiestOf(RIDE, SPAN, HIT);
    expect(got).toEqual({ first: 1, events: 3, eventsOfTheRide: 6, by: HIT });
  });

  it('takes the earliest where two stretches tie', () => {
    // steps 1 to 3 hold three hits and so do three later stretches (2 to 4, 6 to 8, 7 to 9): the first is named
    expect(busiestOf(RIDE, SPAN, HIT).first).toBe(1);
    expect(busiestOf([undefined, { [HIT]: 1 }, undefined, undefined, { [HIT]: 1 }], 2, HIT).first).toBe(1);
  });

  it('an event no step reported is said as none, never as the stretch of another event', () => {
    expect(busiestOf(RIDE, SPAN, 'neverReported')).toEqual({ first: 1, events: 0, eventsOfTheRide: 0, by: 'neverReported' });
  });

  it('fewer steps than the stretch: no stretch is named', () => {
    expect(busiestOf(RIDE.slice(0, 2), SPAN, HIT).events).toBe(-1);
    expect(busiestOf(RIDE.slice(0, 2), SPAN).events).toBe(-1);
  });
});
