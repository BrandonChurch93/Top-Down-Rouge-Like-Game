// A CASE of tests/tools/modules-watch.test.ts: a test file that loads the rules inside a test. The guard has
// loaded nothing by then; the test that loads them is not guarded for them (the guard's PICK (3)), the tests
// after it are.
import { expect, it } from 'vitest';
import { type Bag, keyAt, moduleAt, watch } from './names';

/** A module of the rules by its place, the rules loaded here and not before. */
const at = async (place: number): Promise<Bag> => moduleAt((await import('../../../src/sim/index')).buildModules(), place).module;
/** The runner's book of the modules this file has run, as the guard asks it. */
const ran = (file: string): boolean => {
  const worker = (globalThis as { __vitest_worker__?: { evaluatedModules: { fileToModulesMap: Map<string, unknown> } } }).__vitest_worker__!;
  return [...worker.evaluatedModules.fileToModulesMap.keys()].some((key) => key.endsWith(file));
};

it('NOT-LOADED finds the rules not loaded: the guard, read before this file, loaded nothing of them', () => {
  expect(ran('/tests/tools/modules-watch.setup.ts')).toBe(true);
  expect(ran('/src/sim/index.ts')).toBe(false);
  expect(ran('/src/sim/contract/stubs.ts')).toBe(false);
});

it('INSIDE loads the rules in its body and leaves a watch', async () => {
  const module = await at(0);
  module[keyAt(module)] = watch;
  expect(ran('/src/sim/index.ts')).toBe(true);
});

it('INSIDE-AFTER leaves a watch in a test after the one that loaded the rules', async () => {
  const module = await at(0);
  module[keyAt(module, 1)] = watch;
});
