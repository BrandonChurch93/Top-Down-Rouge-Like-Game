// A TEST THAT PLAYS A STORED RIDE SAYS "NOT JUDGED" WHERE THE DATA ON DISK IS NOT THE MANIFEST'S (row O2013;
// the lead's cap59 of Dec 10, 2026, 3:24 PM MT, and the keeper's line of 4:02 PM: "every test that plays a
// stored ride says NOT JUDGED where the settings on disk are not the MANIFEST's").
//
// Why: the rules read the data's files as they lie on disk, the loop's refusal reads the MANIFEST's hash, so
// a builder who turns src/data/settings.json for a measure and leaves the MANIFEST plays every stored ride on
// another data set than the one it names. Such a ride differs from its first step, and a test of it goes red
// for a reason that is no fault of the game (MEASURED first by the enemies builder on
// tests/sim/director/walls-ride.test.ts, mended there in 3accb35f). The lead's ruling of Dec 8, 2026, 2:30 AM
// MT for such a ride: "NOT JUDGED, by name and with its reason printed, never as a pass".
//
// What this file does, loaded before a test file's own cases (a line `import './not-judged.setup';` at the
// head of the file, or the runner's `setupFiles`): it reads the data on disk once (tools/lib/judged-data.mjs)
// and, where a file of the data set is other bytes than the MANIFEST names, skips every case of a test file
// that plays a ride, with the reason as the skip's note, and prints the reason once for the file. On the
// MANIFEST's own data it does nothing but the reading.
//
// Which test files: (1) the keeper's own list of those that read a stored ride, read anew from the tree
// (tools/lib/quarters.mjs, rideTests); (2) a file that loads this one by the line above, by which its owner
// says that it plays a ride. Why (2): MEASURED Dec 10, 2026, 6:32 PM MT on main caf5e0f3 with the start of
// the field's view turned: five files of tests/capture that are not of the keeper's list ride and then play
// their ride through tools/lib/replay-run.mjs or a command (barrier-rides, fall-press, judged-jobs, rates,
// road), and went red on the lib's refusal.
//
// What it does not do: a hook a file runs before all its cases (beforeAll) is still run, on the data as it
// lies, so a hook that plays a ride asks NOT_JUDGED_WHY first (tests/capture/road.test.ts); a test file that
// plays no ride is run as ever.
import { readFileSync } from 'node:fs';
import { relative, sep } from 'node:path';
import { beforeEach } from 'vitest';
import { ROOT } from '../../tools/lib.mjs';
import { dataOnDisk, notJudgedWhy } from '../../tools/lib/judged-data.mjs';
import { rideTests } from '../../tools/lib/quarters.mjs';

/** This file, from the repo's top, and the line by which a test file of this folder loads it. */
export const NOT_JUDGED_SETUP = 'tests/capture/not-judged.setup.ts';
export const NOT_JUDGED_IMPORT = "import './not-judged.setup';";

/**
 * Why the cases of a test file are not judged, or null where they are: the reason the data on disk gives
 * (null where it is the MANIFEST's), for a file of the list of those that read a stored ride, for a file that
 * loads this one by its own line, and for no other.
 * @param file the test file, from the repo's top
 * @param why what the data on disk says (notJudgedWhy)
 * @param rides the test files that read a stored ride, from the repo's top
 * @param loads true where the test file loads this file by the line of its own
 */
export function notJudgedHere(file: string, why: string | null, rides: readonly string[], loads: boolean): string | null {
  return why !== null && (loads || rides.includes(file)) ? why : null;
}

/** True for the text of a test file that loads this file by the line of its own. */
export function loadsTheSetup(text: string): boolean {
  return text.split('\n').includes(NOT_JUDGED_IMPORT);
}

/**
 * What the data on disk says, read once for the test file that loads this one: null where it is the
 * MANIFEST's, else the reason no ride is judged here. A hook that plays a ride before a file's cases asks it.
 */
export const NOT_JUDGED_WHY: string | null = notJudgedWhy(dataOnDisk());
const why = NOT_JUDGED_WHY;
/** The files that read a stored ride: read only where the data is turned, since the reading walks every test. */
const rides: readonly string[] = why === null ? [] : rideTests(ROOT);
/** The test files the reason has been printed for. */
const said = new Set<string>();

beforeEach((ctx) => {
  if (why === null) return;
  const path = ctx.task.file.filepath;
  const file = relative(ROOT, path).split(sep).join('/');
  const reason = notJudgedHere(file, why, rides, loadsTheSetup(readFileSync(path, 'utf8')));
  if (reason === null) return;
  if (!said.has(file)) {
    said.add(file);
    console.log(`${file}: ${reason}`);
  }
  ctx.skip(reason);
});
