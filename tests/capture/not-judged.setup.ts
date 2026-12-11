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
// What this file does, read before a test file's own cases (by the runner's `setupFiles` in vite.config.ts,
// the lead's cap67 of Dec 10, 2026, 9:59 PM MT: one line there and not 62 in other owners' files; and by a
// line `import './not-judged.setup';` at the head of a file of this folder): it reads the data on disk once
// (tools/lib/judged-data.mjs) and, where a file of the data set is other bytes than the MANIFEST names, skips
// the cases of a test file that plays a ride, with the reason as the skip's note, and prints the reason once
// for the file. On the MANIFEST's own data it does nothing but the reading, and lays no watch.
//
// Which test files, where the data is turned:
//   (1) a file of the keeper's own list of those that read a stored ride, read anew from the tree
//       (tools/lib/quarters.mjs, rideTests), FROM ITS FIRST READING OF A FILE OF A STORED RIDE ON. The list
//       tells a file by its text (it names a ride's folder or a helper that reads one), and MEASURED Dec 10,
//       2026, 10:05 to 10:45 PM MT on the MANIFEST's data with a watch on Node's file readers: of its 62
//       files of other owners 38 read a file of a stored ride and 24 read none. The lead's cap67, (3): "a
//       test file that reads no stored ride is not skipped by it". So the reading itself is watched: a ride
//       read before the cases (most read theirs there) skips them all; a ride read in a case skips that
//       case at the reading, and the cases after it;
//   (2) a file that loads this one by the line above, by which its owner says that it plays a ride, read or
//       not. Why: MEASURED Dec 10, 2026, 6:32 PM MT on main caf5e0f3 with the start of the field's view
//       turned: five files of tests/capture that are not of the keeper's list ride and then play their ride
//       through tools/lib/replay-run.mjs or a command (barrier-rides, fall-press, judged-jobs, rates, road),
//       and went red on the lib's refusal;
//   and no other: a file that is neither is run as ever, whatever it reads.
//
// What it does not do: a hook a file runs before all its cases (beforeAll) is still run, on the data as it
// lies, so a hook that plays a ride asks NOT_JUDGED_WHY first (tests/capture/road.test.ts). A ride that
// reaches a test by another way than Node's readers in the runner's own process (a command the test starts,
// a file the runner's server loads for an `import`) is not seen. Cases run side by side (it.concurrent) are
// not told apart: the one that began last is taken for the reader.
import fs, { readFileSync } from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
import { relative, sep } from 'node:path';
import { afterEach, beforeEach, type TestContext } from 'vitest';
import { ROOT } from '../../tools/lib.mjs';
import { NOT_JUDGED_SETUP_FILE, NOT_JUDGED_SETUP_READ, dataOnDisk, notJudgedWhy, watchRides } from '../../tools/lib/judged-data.mjs';
import { rideTests } from '../../tools/lib/quarters.mjs';

/** This file, from the repo's top, and the line by which a test file of this folder loads it. */
export const NOT_JUDGED_SETUP = NOT_JUDGED_SETUP_FILE;
export const NOT_JUDGED_IMPORT = "import './not-judged.setup';";

/**
 * Why a case of a test file is not judged, or null where it is: the reason the data on disk gives (null
 * where it is the MANIFEST's), for a file that loads this one by its own line, for a file of the list of
 * those that read a stored ride once it has read a file of one, and for no other.
 * @param file the test file, from the repo's top
 * @param why what the data on disk says (notJudgedWhy)
 * @param rides the test files that read a stored ride, from the repo's top
 * @param loads true where the test file loads this file by the line of its own
 * @param read true where a file of a stored ride was read since the test file was begun
 */
export function notJudgedHere(file: string, why: string | null, rides: readonly string[], loads: boolean, read: boolean): string | null {
  return why !== null && (loads || (read && rides.includes(file))) ? why : null;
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
/** The mark that this file was read before the cases of the test file at hand (tests/capture/setup-for-all.test.ts asks it). */
(globalThis as Record<symbol, unknown>)[NOT_JUDGED_SETUP_READ] = true;
/** The test files the reason has been printed for. */
const said = new Set<string>();
const say = (file: string, reason: string): void => {
  if (said.has(file)) return;
  said.add(file);
  console.log(`${file}: ${reason}`);
};
/** True once a file of a stored ride was read in this process, which is one test file's. */
let read = false;
/** The case that runs now, where it is a case of a file of the list that has read no stored ride yet. */
let watched: { ctx: TestContext; file: string } | null = null;

if (why !== null) {
  // The watch is laid on Node's own readers, and the names a module took from `node:fs` are brought after
  // them. A ride read in a watched case skips that case at the reading: the skip is the runner's own
  // (ctx.skip), which marks the case before it throws, so the case stands skipped also where its code
  // catches what a reader throws.
  watchRides(fs as unknown as Record<string, unknown>, () => {
    read = true;
    const now = watched;
    if (now === null) return;
    watched = null;
    say(now.file, why);
    now.ctx.skip(why);
  });
  syncBuiltinESMExports();
}

beforeEach((ctx) => {
  if (why === null) return;
  const path = ctx.task.file.filepath;
  const file = relative(ROOT, path).split(sep).join('/');
  const reason = notJudgedHere(file, why, rides, loadsTheSetup(readFileSync(path, 'utf8')), read);
  if (reason === null) {
    watched = rides.includes(file) ? { ctx, file } : null;
    return;
  }
  say(file, reason);
  ctx.skip(reason);
});

afterEach(() => { watched = null; });
