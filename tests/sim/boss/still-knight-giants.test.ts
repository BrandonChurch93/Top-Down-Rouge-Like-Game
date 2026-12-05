/**
 * THE KNIGHT WHO STANDS STILL, THE GIANTS OF EVERY OTHER LAND (the manager's BUILD-55, point 3 d, "whether a
 * giant shows the same anywhere"; the lead's order of Dec 4, 2026, 11:35 AM MT: the scan of all lands is a
 * keeper and not a scratch). Land 1's giants are held in still-knight.test.ts, whose head says the measure
 * and what is held; this file holds the same for every giant's fight of every other land, on a lattice of
 * its own field (still-knight-measure.ts): a thinner one in every whole run, and the whole lattice of 1 L
 * with STILL_KNIGHT=all, run alone on a hand-in and named in its report with its counts (the lead's order of
 * Dec 4, 2026, 1:01 PM MT). The place that bit is held by its own test whatever the lattice (run-stop.test.ts).
 *
 * What it found (Dec 4, 2026): the giant of the Pack Flanker of the second land's first level, the knight
 * at one place of the lattice, told nothing more after a Cut-in that a prop cut short; mended where a run
 * ends (src/sim/boss/index.ts, endOnRim; run-stop.test.ts).
 *
 * Every number of the game is read by name; the grain, the count of loops and the tolerances are the tests'.
 */
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { ALL, GRAIN_L, LAND, THIN_OPEN_L, fields, lattice, measure, say } from './still-knight-measure';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). The tests play the boss's fixture
 * from many places, not the real loop. No number of the game.
 */
const LATTICE_TEST_MS = 240_000;
vi.setConfig({ testTimeout: LATTICE_TEST_MS });

/** The grain of this run's lattice. */
const GRAIN = ALL ? GRAIN_L : THIN_OPEN_L;

describe('BUILD-55, point 3 d: the giants of every other land on their own fields, the knight standing still', () => {
  const lands = levels.map((l) => l.number).filter((n) => n !== LAND);

  it('every other land holds a giant', () => {
    expect(lands.length).toBeGreaterThan(0);
    for (const land of lands) expect(fields('giant', land).length, `land ${land}`).toBeGreaterThan(0);
  });

  for (const land of lands) {
    for (const w of fields('giant', land)) {
      it(`${w.what} of ${w.level} fight ${w.fight} (${w.shape}): from every place of the lattice an attack is told in every loop, each tell with its way out`, () => {
        const t = measure(w, lattice(w.bounds, Infinity, GRAIN));
        console.log(say(w, t, GRAIN));
        expect(t.places).toBeGreaterThan(0);
        expect(t.faults, `no tell without its counted way out (${t.worst})`).toBe(0);
        expect(t.bare, `no loop without an attack told (${t.worst})`).toBe(0);
      });
    }
  }
});
