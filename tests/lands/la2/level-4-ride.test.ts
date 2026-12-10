// The fighter's ride of the fourth level of the second land, Blackwood Weald (level.ts says what is held;
// ride.ts what is ridden and what the watcher writes down). One ride, on the real loop.
//
// THE PLAN AGAINST THIS RIDE (the land team's reading; the ride is the one above, ridden once a process):
// - D2, THE LEVEL'S TWO LESSONS COME IN THE ORDER OF ITS FIRST-MEETING ENTRY (game-plan/ENEMIES-behaviours.md
//   l.703: "In each two-item cell the comma is order, not simultaneity"; l.708, the row of LA2, "L4, air plus
//   one": "Flier, Summoner"; l.646: "`Lesson A` means the first new regular role in that level's
//   first-meeting entry ...; `Lesson B` means the second"). The two roles are the ones the land's roster
//   first meets on this level (read from the data); their order is the entry's, which the data does not
//   carry today, so the test names the two role words as the plan's row writes them. Held on what the ride
//   shows: the first regular body of the entry's first role is seen before the first of its second.
import { describe, expect, it } from 'vitest';
import { newRoles } from '../../../src/sim/director/plan-of-level';
import { data } from '../../sim/integration/bed';
import { BED_MS, rideLimit } from '../../sim/integration/limits';
import { landLevel, rideOf } from './level';
import { waveS } from './ride';

rideLimit();

/** The level's place in the second land's list, counted from nought: the fourth. No number of the game. */
const FOURTH = 3;
/** The level's first-meeting entry, in its written order (ENEMIES-behaviours.md l.708): role words, no number. */
const ENTRY = ['Flier', 'Summoner'] as const;
/** The form of a body of the ordinary waves. */
const REGULAR = 'regular';

landLevel(FOURTH);

describe('the plan against the ride of the fourth level: the lessons in the order of the first-meeting entry', () => {
  it.fails('EXPECTED FAIL D2 (game-plan/ENEMIES-behaviours.md l.703, l.708, l.646; the cure is enemies_builder (the director), on the data\'s view of pipeline_builder\'s): the entry\'s two roles are the roster\'s new roles of this level, and the first of them is met first', () => {
    const { level, seen } = rideOf(FOURTH);
    expect([...newRoles(data, level)].sort()).toEqual([...ENTRY].sort());
    const firstOf = (role: string): number | undefined => seen.bodies.find((b) => b.role === role && b.form === REGULAR && b.parentBody === null)?.wave;
    const met = ENTRY.map(firstOf);
    console.log(`  ${level.id}: first met on the wave clock, ${ENTRY.map((role, i) => `${role} at ${met[i] === undefined ? 'never' : `${waveS(met[i]!)} s`}`).join(', ')}`);
    for (const at of met) expect(at).toBeDefined();
    const [first, second] = met as [number, number];
    expect(first, `the ${ENTRY[0]} is Lesson A, the ${ENTRY[1]} Lesson B`).toBeLessThan(second);
  }, BED_MS);
});
