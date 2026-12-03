// Level 10 of Frostpeak Pass ridden to its end: The Winter Sovereign. The ride is ride-suite.ts.
import { vi } from 'vitest';
import { rideSuite } from './ride-suite';

// A whole ride is one test, and it is ridden twice. Its limit on the machine's own clock is of the test, no
// number of the game: a slow machine under the whole npm test must not fail a ride that is right.
vi.setConfig({ testTimeout: 120_000 });

rideSuite(5);
