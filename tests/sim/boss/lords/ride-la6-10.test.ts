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
vi.setConfig({ testTimeout: 120_000 });

rideSuite(6);
