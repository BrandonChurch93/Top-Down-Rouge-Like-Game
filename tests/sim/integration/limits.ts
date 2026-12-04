// The time limits of the bed's, the loop's and the contract's tests (the lead's rule (1) of Dec 4, 2026,
// 1:22 AM MT: "a test's time limit is a named number of milliseconds of its own: at least 240,000 for a test
// that rides the real loop, at least 60,000 for one that reads a pack, a carried file or decodes pictures;
// none stands on vitest's own 5,000. A limit that falls under a loaded whole run on 2 cores is the test's
// fault"). They are the test machine's time: no rule of the game reads them and no ride is longer or
// shorter by them. A file says its limit once, at its head, for every test and every hook in it.
import { vi } from 'vitest';

const MS_PER_S = 1000;
/** A test or a hook that rides the loop: steps a sim, with stubs or with the real modules. */
export const RIDE_MS = 240 * MS_PER_S;
/** A test that reads much and rides nothing: a lattice of places against a reference, a carried file. */
export const READ_MS = 60 * MS_PER_S;
/** One test or hook of a bed's run: a whole run on the real modules, ridden, checked and ridden again. */
export const BED_MS = 600 * MS_PER_S;

/** Every test and every hook of the file that calls it may take RIDE_MS. */
export function rideLimit(): void {
  vi.setConfig({ testTimeout: RIDE_MS, hookTimeout: RIDE_MS });
}

/** Every test and every hook of the file that calls it may take READ_MS. */
export function readLimit(): void {
  vi.setConfig({ testTimeout: READ_MS, hookTimeout: READ_MS });
}
