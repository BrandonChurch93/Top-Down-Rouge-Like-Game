// A CASE of tests/tools/modules-watch.test.ts: a watch laid by the file before any test (in its top lines and
// in a beforeAll) is the file's for all its tests, and no test is red for it (the guard's PICK (1)).
import { beforeAll, expect, it } from 'vitest';
import { buildModules } from '../../../src/sim/index';
import { type Bag, keyAt, moduleAt } from './names';

const at = (place: number): Bag => moduleAt(buildModules(), place).module;
const top = (): unknown => undefined;
const hook = (): unknown => undefined;

at(0)[keyAt(at(0))] = top;
beforeAll(() => { at(1)[keyAt(at(1))] = hook; });

it('FILE-TOP rides on the watch the file laid in its top lines', () => {
  expect(at(0)[keyAt(at(0))]).toBe(top);
});

it('FILE-HOOK rides on the watch the file laid in a beforeAll', () => {
  expect(at(1)[keyAt(at(1))]).toBe(hook);
});
