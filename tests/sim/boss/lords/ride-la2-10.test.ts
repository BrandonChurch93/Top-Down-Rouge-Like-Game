// Level 10 of the Wildwood ridden to its end: the Warden of the Oaks. The ride is ride-suite.ts.
import { vi } from 'vitest';
import { rideSuite } from './ride-suite';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

rideSuite(2);
