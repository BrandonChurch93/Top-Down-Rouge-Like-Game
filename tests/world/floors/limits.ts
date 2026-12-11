// The time limits of the floors' tests, in milliseconds, each a named number of its own (the lead's rule of
// Dec 4, 2026, 1:22 AM MT, rule 1: "A TEST'S TIME LIMIT IS A NAMED NUMBER OF MILLISECONDS OF ITS OWN: at
// least 240,000 for a test that rides the real loop, at least 60,000 for one that reads a pack, a carried
// file or decodes pictures; none stands on vitest's own 5,000"). A limit that falls under a loaded whole run
// on two cores is the test's fault: these are named for that run, not for a machine at rest.

/** A test that rides the real loop (a run of the rules' own steps). */
export const RIDE_MS = 240_000;

/** A test that reads a pack, a carried file or a script's output, or decodes pictures. */
export const READ_MS = 60_000;

/** A test of sums alone (a layout, a painter on a sink that only counts): no ride and no file. */
export const SUMS_MS = 60_000;

/** A test that rides whole the longest stored ride (the land's last level, every pick): 153 s alone and niced on the two cores (MEASURED Dec 10, 2026), so the ride's limit above would fall under a loaded whole run. */
export const LONG_RIDE_MS = 720_000;
