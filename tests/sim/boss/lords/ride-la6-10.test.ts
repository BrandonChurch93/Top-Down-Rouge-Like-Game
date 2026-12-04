// Level 10 of the Ashen Citadel ridden to its end: The Ashen Monarch. The ride is ride-suite.ts.
import { vi } from 'vitest';
import { rideSuite } from './ride-suite';

// PICK (no line of the plan; the lead's word of Dec 3, 2:37 AM MT, "a limit raised is a pick"): the limit of
// one test on the machine's own clock is raised from vitest's own to the one below. A whole ride is one test
// and it is ridden twice; a slow machine under the whole npm test must not fail a ride that is right. It is
// of the test, no number of the game.
// MEASURED, Dec 3, 2026, 3:38 AM MT by this sandbox's clock, the four rides of lands 5 to 8 run side by side:
// the ride of LA6.10 took 5.75 s, its replay 4.98 s, the 50 locks of addendum 009's rule 8 0.99 s; vitest's
// own limit of one test is 5 s. Since LORD 009 the suite gives its two rides 60 s of their own (ride-suite.ts).
// Raised again, Dec 4, 2026 (the lead's rule of 1:22 AM MT: "at least 240,000 for a test that rides the real
// loop"), and named. MEASURED Dec 4, 2026, 2:15 to 2:39 AM MT, in a whole npm test: this file's longest test
// took 6,782 ms. The suite's own limit of its rides (ride-suite.ts, RIDE_MS) is the first lords' agent's.
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

rideSuite(6);
