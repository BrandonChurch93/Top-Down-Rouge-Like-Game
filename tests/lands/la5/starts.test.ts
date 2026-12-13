// Every row of the list `field_zoom_start_choices` that is not the setting's own has its twin (the keeper's
// row O3012; ./ride.ts, "the start of the field's zoom a ride carries"): for each file of this folder that
// has a twin at all, the twins are ./<name>.start-<n>.test.ts, n from 1 to the count of those rows, each
// once and none beyond. So a row put into the list, or taken out of it, is red here until its twin is laid
// or taken out. And the word the twins ride by is held itself: a ride made before `startsAt` carries no row
// and its field starts at the setting; a ride made after it carries the row, and its field starts there
// (each ride ended by the watch at its first step). The tally the twins ask last (./ride.ts, ridesMade) is
// held with it: each of those rides is written down, with the row its state holds.
//
// No number of the game is typed: the count is the list's own, the level the land's first.
import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { fieldZoomStart } from '../../../src/sim/contract/index';
import type { LevelId, RunStart } from '../../../src/sim/contract/index';
import { RIDE_LIMIT_MS, landData, otherStarts, rideLevel, ridesMade, startsAt } from './ride';

const LAND = 5;
const land = landData.tables.levels.find((l) => l.number === LAND)!;
const FIRST = `LA${LAND}.${land.levels[0]!.level}` as LevelId;

/** The start of a ride of the land's first level as its state holds it, the ride ended at its first step. */
function startOfRide(): RunStart {
  let start: RunStart | null = null;
  rideLevel(FIRST, (state) => {
    start = structuredClone(state.meta.start);
    return true;
  });
  if (start === null) throw new Error(`The ride of ${FIRST} took no step`);
  return start;
}

const TWIN = /^(.+)\.start-(\d+)\.test\.ts$/;
const files = readdirSync(__dirname).sort();
const twins = files.map((f) => TWIN.exec(f)).filter((m): m is RegExpExecArray => m !== null);
const twinned = [...new Set(twins.map((m) => m[1]!))];

describe('Land 5: the twins of the files ridden at every other start of the field\'s zoom', () => {
  it('the list holds a row beside the setting\'s own, and a file of this folder has twins', () => {
    expect(otherStarts().length, 'the rows of the list that are not the setting\'s own').toBeGreaterThan(0);
    expect(twinned.length, 'the files of this folder that have a twin').toBeGreaterThan(0);
  });

  it.each(twinned)('%s: the file itself stands here, and its twins are one for each other row, numbered from 1', (name) => {
    expect(files, `the file the twins of ${name} ask`).toContain(`${name}.test.ts`);
    const places = twins.filter((m) => m[1] === name).map((m) => Number(m[2])).sort((a, b) => a - b);
    expect(places, `the places of the twins of ${name}`).toEqual(otherStarts().map((_, i) => i + 1));
  });

  it('a ride made before startsAt carries no row and starts at the setting; a ride made after it carries the row and starts there; the tally holds each ride with the row it carried', () => {
    const before = ridesMade().length;
    const plain = startOfRide();
    expect(new Set(ridesMade().slice(before)), 'the tally of the ride made before startsAt').toEqual(new Set([undefined]));
    expect(plain.fieldZoomStart, 'the row a ride carries before startsAt').toBeUndefined();
    const set = fieldZoomStart(plain, landData);
    for (const row of otherStarts()) {
      startsAt(row);
      const at = ridesMade().length;
      const carrying = startOfRide();
      expect(new Set(ridesMade().slice(at)), 'the tally of the ride made after startsAt').toEqual(new Set([row]));
      expect(carrying.fieldZoomStart, 'the row the ride carries').toBe(row);
      expect(fieldZoomStart(carrying, landData), 'where its field starts').toBe(row);
      expect(row, 'a row beside the setting\'s own').not.toBe(set);
    }
  }, RIDE_LIMIT_MS);
});
