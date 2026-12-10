// The time limit of a test that rides the real loop (the lead's word of Dec 4, 2026, 12:30 AM MT: "a limit
// that falls under a loaded whole run is the test's fault, not the code's: give each of your ride tests a
// limit of at least 240 s"; the trial runs the whole list on two cores). It is the test machine's time, in
// milliseconds: no rule of the game reads it and no ride is longer or shorter by it.
const LIMIT_S = 240;
const MS_PER_S = 1000;
export const RIDE_LIMIT_MS = LIMIT_S * MS_PER_S;

// The time limit of every other test of the rider and the field (the lead's rule 1 of Dec 4, 2026, 1:22 AM
// MT: "A TEST'S TIME LIMIT IS A NAMED NUMBER OF MILLISECONDS OF ITS OWN: at least 240,000 for a test that
// rides the real loop, at least 60,000 for one that reads a pack, a carried file or decodes pictures; none
// stands on vitest's own 5,000"). The test machine's time alone, as above.
const TEST_LIMIT_S = 60;
export const TEST_LIMIT_MS = TEST_LIMIT_S * MS_PER_S;

// The time limit of a test that rides a WHOLE level with the bed's rider (tests/sim/rider/field-zoom-level.ts;
// MEASURED Dec 5, 2026: 78 s a ride with one other run beside it on the two cores). The test machine's
// time alone, as above; a loaded whole run has several times that.
const LEVEL_LIMIT_S = 900;
export const LEVEL_LIMIT_MS = LEVEL_LIMIT_S * MS_PER_S;
