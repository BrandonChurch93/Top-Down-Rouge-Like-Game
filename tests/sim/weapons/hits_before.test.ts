// The hits a tell must not move (hits_before.ts; the carried file hits_before.json): for every row of ROWS
// the hits of the made ride now equal the hits the tree before the tell wrote, hit for hit, in order. Green
// before the tell and after it: it holds what stays, beside each weapon's own test of the tell that is new.
//
// The test only reads. With the env word HITS_BEFORE_WRITE set the run WRITES the rows named and holds
// nothing (no case of the hold is in that run, so a writing run is never read as a pass); a run without
// the word has no writer in it.
// No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { HITS_MS, ROWS, WRITE, carriedHits, rideHits, writeRows } from './hits_before';

vi.setConfig({ testTimeout: HITS_MS });

const holds = (): void => {
  describe('the hits of the made ride are the hits the tree before the tell wrote', () => {
    it.each(ROWS.map(([id, form]) => ({ id, form })))('$id ($form): every hit of the ride, its tick, its foe and its amount, in order', ({ id, form }) => {
      const carried = carriedHits(id, form);
      const now = rideHits(id, form);
      // The case is the one named: the ride lands hits, and on more than one body.
      expect(carried.hits.length).toBeGreaterThan(1);
      expect(new Set(carried.hits.map((h) => h[1])).size).toBeGreaterThan(1);
      expect(now.length, `hits of the ride (carried from the tree ${carried.tree})`).toBe(carried.hits.length);
      expect(now).toEqual(carried.hits);
    });

    it('the ride is the same ride twice: made again, its hits are equal', () => {
      const [id, form] = ROWS[0]!;
      expect(rideHits(id, form)).toEqual(rideHits(id, form));
    });
  });
};

const writes = (): void => {
  describe('THE WRITER (the env word HITS_BEFORE_WRITE is set: this run holds nothing)', () => {
    it('writes the rows named into hits_before.json', () => {
      const written = writeRows();
      expect(written.length).toBeGreaterThan(0);
      for (const key of written) console.log(`hits_before.json: written anew: ${key}`);
    });
  });
};

if (WRITE === undefined) holds();
else writes();
