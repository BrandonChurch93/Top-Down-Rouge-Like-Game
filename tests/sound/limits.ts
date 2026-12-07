// The time limit of every test of the sound, a named number of milliseconds of its own.
// HIS RULING (the lead's mail of 1:22 AM MT, Dec 4, 2026, rule 1): "A TEST'S TIME LIMIT IS A NAMED NUMBER OF
// MILLISECONDS OF ITS OWN: at least 240,000 for a test that rides the real loop, at least 60,000 for one that reads
// a pack, a carried file or decodes pictures; none stands on vitest's own 5,000." Every file of tests/sound takes
// the longer of the two, so none has to be sorted by what it rides.
export const SOUND_TEST_LIMIT_MS = 240_000;

// THE KEPT RIDES' OWN LIMITS (tests/sound/deaf.test.ts: the rides of a knight kept alive, which ride only under
// their switches, SOUND_KEPT, SOUND_REST_KEPT, SOUND_KEPT_AWAY, and in the tool that makes the lists).
// HIS RULING (the lead's mail of Dec 6, 2026, 8:51 PM MT): "YES to a named limit of their own for the kept rides
// in tests/sound/limits.ts, since they ride only under their switches; but TWO named figures, not one for all,
// each about three times its slowest measure alone with the measure written beside it: the tenth levels (your
// slowest 182,751 ms) 600,000 ms; the other levels (your slowest 92,421 ms) 300,000 ms. ... No kept ride is
// dropped or cut short."
// THE MEASURES (SOUND_KEPT=1 on 7f7a53e3, alone on the builder's machine, niced, Dec 6, 2026, 7:28 to 8:15 PM MT;
// the report's SOUND 47m): the slowest kept ride of a land's last level 182,751 ms (LA8.10 at, kept alive); the
// slowest kept ride of another level 92,421 ms. Only the levels the review samples were measured: the kept rides
// of the other levels (SOUND_REST_KEPT) and the away rider's (SOUND_KEPT_AWAY) have no measure of that run.
// THE LATER MEASURES (SOUND_KEPT=1 on 68998e4d, over the landed main 6315bbcc, alone on the builder's machine,
// niced, Dec 6, 2026, 9:51 to 10:38 PM MT; the report's SOUND 49), written beside the earlier by the lead's yes
// (his mail of Dec 6, 2026, 10:42 PM MT: "the later measure beside the earlier in your next rev, the figures
// unmoved"): the slowest kept ride of a land's last level 195,875 ms (LA8.10 at, kept alive); the slowest kept
// ride of another level 101,163 ms (LA8.4 at, kept alive). Whether the landed main or the machine made them
// slower is not known: one run of each.
/** The limit of a kept ride of a land's last level. Its slowest measures alone: 182,751 ms, later 195,875 ms. */
export const SOUND_KEPT_LAST_LIMIT_MS = 600_000;
/** The limit of a kept ride of any other level. Its slowest measures alone: 92,421 ms, later 101,163 ms. */
export const SOUND_KEPT_LIMIT_MS = 300_000;
