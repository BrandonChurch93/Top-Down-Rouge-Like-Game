// ON THE STORED RIDES OF LAND 1'S EIGHTH AND TENTH LEVEL EVERY THING OF THE FLOORS IS PAINTED (the lead's fb31 of
// Dec 10, 2026, 11:09 AM MT: "take the next open row of the floors ... the failing test first"; the keeper's
// mail of 11:11 AM MT: "Your sweep of the stored rides ... stands beside it: a fault it shows is a new row").
// tests/world/floors/land1-rides-painted.test.ts rides the first level and the Bridge (replays/); the judged
// rides (judged/) hold two levels more that no test of the floors rode: the eighth, a walled map with gates
// ridden with no pick, and the tenth, the land's last, ridden with every pick to the giant's death, where
// Castellan Vane's pikes are raised (row O1671 of work/OWED.md: "one of them raises the fallen block and one
// Castellan Vane's pikes", "none of them is ridden") and a boss's and an elite's chest lie.
//
// WRITTEN TO FIND A FAULT AND FOUND NONE (MEASURED Dec 10, 2026, 11:50 AM MT, on main 57b00891 under the lent
// line, by a probe first): both rides are green as written, so no test of this file was red first and no file of
// src moves with it.
//
// WHAT IS HELD is rules a to c of the first file's head (a painter stands; every picture is a frame the packs
// hold; a picture is laid, or one of the four named there), by the same sweep (tests/world/floors/ride-sweep.ts),
// and that each test bites:
//   the eighth level: the map's walls and its gates are on the ride, and a wall is pictures at every look;
//   the tenth level: a chest is on the ride; the ring's wall is seen after its fight; a raised barrier is on
//     the ride and lays MORE THAN ONE picture a look, which a block never does (src/world/floors/raised.ts,
//     blockOf: one picture; row: one a clump), so it is a row of clumps: the pikes.
// NOT HELD HERE, said so: what the first file's head says (the painters named outright, no pixel drawn, the
// steps between two samples not read; the pikes' rise lasts less than a sample's gap and is another test's:
// tests/world/floors/raised.test.ts); one window a level (the ride's own); the other judged rides of the
// same levels, which differ by seed and window alone.
// No number of the game and no name of a frame is typed.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { BARRIER, MAP_GATE, MAP_WALL } from '../../../src/scenes/level/kinds';
import { LONG_RIDE_MS, RIDE_MS } from './limits';
import { dropFloors, holdFloors, rowsOf, sweep } from './ride-sweep';
import type { Row, Swept } from './ride-sweep';
import { rideOfView } from './showcase-ride';

/** The eighth level, no pick, in the wide window: read by the view of the showcase that names it (config/showcase.json:
 *  the run's screens, a Defeat inside a boss's ring on the wide screen) and by no name of a file. PICK: that view's
 *  ride is the walled map with gates this test wants; its first clause bites if a later record gives the view another. */
const EIGHTH = rideOfView('screens-run', 'still5');
/** The tenth level, every pick: read by the view of the showcase that names it (config/showcase.json: the land's
 *  lord on the iPad) and by no name of a file (tests/world/floors/showcase-ride.ts). */
const TENTH = rideOfView('land-1', 'still3');
/** The form of a ring's wall after its fight (src/world/floors/ring-wall.ts). */
const RING_DEAD = 'dead';

function clean(s: Swept): void {
  expect(s.standIn, 'things of the floors with no painter (the scene\'s stand-in)').toEqual([]);
  expect(s.unheld, 'pictures named that no pack holds (nothing is laid for them)').toEqual([]);
  expect(s.unseen, 'things of the floors whose painter lays no picture').toEqual([]);
}

describe('the things of the floors on the judged rides of land 1\'s eighth and tenth level, with the packs as they are made (the lead\'s fb31)', () => {
  beforeAll(holdFloors);
  afterAll(dropFloors);

  it('the eighth level, a walled map with gates, no pick: every thing of the floors has its painter, every picture he lays is held by the packs, none is unseen, and a wall is pictures at every look', { timeout: RIDE_MS }, () => {
    const s = sweep(EIGHTH);
    // the test bites: the walls and the gates are on this ride
    for (const look of [MAP_WALL, MAP_GATE]) expect(rowsOf(s, look).length, look).toBe(1);
    clean(s);
    const wall = rowsOf(s, MAP_WALL)[0]!;
    expect(wall.seen).toBeGreaterThan(0);
    expect(wall.pictures).toBeGreaterThanOrEqual(wall.seen);
  });

  it('the tenth level, every pick, to the giant\'s death: the same; and the raised row of pikes is ridden (O1671) and is more than one picture a look, a chest and the ring\'s wall after its fight are pictures', { timeout: LONG_RIDE_MS }, () => {
    const s = sweep(TENTH);
    clean(s);
    // O1671: the barrier is raised on this ride, and it is a row of clumps (a block is one picture a look)
    expect(rowsOf(s, BARRIER).length, BARRIER).toBe(1);
    const barrier = rowsOf(s, BARRIER)[0]!;
    expect(barrier.seen).toBeGreaterThan(0);
    expect(barrier.pictures).toBeGreaterThan(barrier.seen);
    // the chests and the ring's wall after its fight: each look at one is at least a picture
    const of = (kind: string, form?: string): Row[] => [...s.rows].filter(([key]) => key.startsWith(`${kind} "`) && (form === undefined || key.endsWith(` "${form}"`))).map(([, r]) => r);
    for (const rows of [of('chest'), of('arenaWall', RING_DEAD)]) {
      expect(rows.length).toBeGreaterThan(0);
      for (const r of rows) {
        expect(r.seen).toBeGreaterThan(0);
        expect(r.pictures).toBeGreaterThanOrEqual(r.seen);
      }
    }
  });
});
