// A CASE of tests/tools/modules-watch.test.ts: a test file that loads nothing of the rules, and whose every
// test is green: the guard costs it no load.
import { expect, it } from 'vitest';

it('NONE-ONE rides with nothing of the rules loaded', () => {
  const worker = (globalThis as { __vitest_worker__?: { evaluatedModules: { fileToModulesMap: Map<string, unknown> } } }).__vitest_worker__!;
  const files = [...worker.evaluatedModules.fileToModulesMap.keys()];
  expect(files.some((key) => key.endsWith('/tests/tools/modules-watch.setup.ts'))).toBe(true);
  expect(files.filter((key) => key.includes('/src/sim/'))).toEqual([]);
});

it('NONE-TWO rides after it', () => {
  expect(true).toBe(true);
});
