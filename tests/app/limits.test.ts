// A test file that rides the real loop takes the ride's least time limit by its first import (the lead's rule
// of Dec 4, 2026, 1:22 AM MT; tests/ui/fit/patience.ts).
import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { RIDES_LOOP_MS } from '../ui/fit/patience';

it('a test that names no limit, in a file that imports the ride\'s, has the ride\'s', (ctx) => {
  expect(ctx.task.timeout).toBe(RIDES_LOOP_MS);
});
