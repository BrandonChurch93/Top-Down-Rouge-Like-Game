// The time limit of every test of the sound, a named number of milliseconds of its own.
// HIS RULING (the lead's mail of 1:22 AM MT, Dec 4, 2026, rule 1): "A TEST'S TIME LIMIT IS A NAMED NUMBER OF
// MILLISECONDS OF ITS OWN: at least 240,000 for a test that rides the real loop, at least 60,000 for one that reads
// a pack, a carried file or decodes pictures; none stands on vitest's own 5,000." Every file of tests/sound takes
// the longer of the two, so none has to be sorted by what it rides.
export const SOUND_TEST_LIMIT_MS = 240_000;
