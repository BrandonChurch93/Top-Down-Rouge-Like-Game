// THE TWIN OF ./elite-cards.test.ts AT ANOTHER START OF THE FIELD'S ZOOM (the keeper's row O3012; ./ride.ts,
// "the start of the field's zoom a ride carries"). The file it is the twin of is asked whole and unchanged,
// every test of it, on rides that carry as their start the row of the list `field_zoom_start_choices` that
// stands at this twin's place among the rows that are not the setting's own (./ride.ts, otherStarts). What a
// test of that file holds of the two named elites it holds of them wherever the field's zoom starts: a
// clause that is true only of the rides of one start is a witness of those rides and no clause of the plan.
//
// THE PROBE THIS LAYS AS A TEST (the lords' builder, MEASURED Dec 12, 2026, 3:23 to 3:26 PM MT on the tree of
// 3dc88ecf3f3b33ae2cb6cb8ca67919cbc07a6c7f with the setting turned on disk to the list's first row): 1 failed
// of 56, the Caller's band on the veteran ride. Here no disk is turned: the row rides in the start.
//
// No number of the game is typed: the place below is a place in a list, read from the data.
import { expect, it } from 'vitest';
import { otherStarts, ridesMade, startsAt } from './ride';

/** This twin's place among the rows that are not the setting's own, the first at nought. */
const PLACE = 2;

const row = otherStarts()[PLACE];
if (row === undefined) {
  throw new Error(`The list of the starts holds no row at place ${PLACE} beside the setting's own: this twin has nothing to ride and goes out (./starts.test.ts)`);
}
startsAt(row);
// The file is read after the row is laid, so a ride it makes while it is read carries the row too.
await import('./elite-cards.test');

// Asked last, after every test of that file (./ride.ts, the tally): what stands above is held of the rides
// at this twin's row only if the rides were made and carried it.
it('the rides this twin asked were made, and each carried its row in its start', () => {
  const rides = ridesMade();
  expect(rides.length, 'the rides made by the file this is the twin of').toBeGreaterThan(0);
  expect(rides.filter((carried) => carried !== row), `the rides that did not carry the row ${row}`).toEqual([]);
});
