// The runner's settings for the cases of tests/tools/modules-watch.test.ts: the cases of this folder for its
// test files, and for its setup files the captures' setup and then the guard, in the order the repo's
// settings (vite.config.ts) name them. The cases end in `.case.ts`, so the whole run of the tests never
// takes them for test files: some of them are red on purpose.
//
// These settings do not bring the repo's own: vite.config.ts checks the whole config at its start, by calls
// of git that take 23 s on a seat with a large index (MEASURED Dec 11, 2026: `loadConfig()` of
// tools/config-env.mjs, 23,371 ms), and the cases need none of the page's two plugins: the rules load
// nothing through them. What they keep of the repo's settings is typed below, and
// tests/tools/modules-watch.test.ts holds vite.config.ts itself to the two setup files, in this order.
import type { UserConfig } from 'vite';
import type { InlineConfig } from 'vitest/node';
import { ROOT } from '../../../tools/lib.mjs';
import { NOT_JUDGED_SETUP_FILE } from '../../../tools/lib/judged-data.mjs';

/** The guard, from the repo's top (typed here and not brought from the guard: these settings load nothing of the tests). */
const GUARD = 'tests/tools/modules-watch.setup.ts';

export default {
  root: ROOT,
  // The cases load nothing of the page's carried files: the runner does not list that folder for them.
  publicDir: false,
  resolve: { preserveSymlinks: true },
  test: { include: ['tests/tools/modules-watch/*.case.ts'], environment: 'node', setupFiles: [NOT_JUDGED_SETUP_FILE, GUARD] },
} satisfies UserConfig & { test?: InlineConfig };
