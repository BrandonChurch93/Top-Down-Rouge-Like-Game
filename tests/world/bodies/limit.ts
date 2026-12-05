// The time limit of the bodies' tests (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a
// named number of milliseconds of its own; at least 60,000 for a test that reads a pack, a carried file or
// decodes pictures; none stands on vitest's own). None of these tests rides the real loop. A limit of a test,
// no number of the game.
export const BODY_TEST_LIMIT_MS = 60_000;
