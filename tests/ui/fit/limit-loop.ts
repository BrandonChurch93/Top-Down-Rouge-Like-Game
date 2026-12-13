// The time limit of every test of the file that imports this, where the test names none of its own: the least
// of a test that rides the real loop (tests/ui/fit/patience.ts). No test of such a file stands on vitest's own
// limit. Imported for its doing alone, as a test file's first import.
import { vi } from 'vitest';
import { RIDES_LOOP_MS } from './patience';

vi.setConfig({ testTimeout: RIDES_LOOP_MS, hookTimeout: RIDES_LOOP_MS });
