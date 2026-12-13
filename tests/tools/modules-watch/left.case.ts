// CASES of tests/tools/modules-watch.test.ts, ridden by its own run of the runner (cases.config.ts) and never
// by the whole run: a test file that loads the rules before its tests, and whose tests lay watches over the
// modules' functions. Each title begins with the word the test knows it by. No name of the game is typed:
// a module and a function are named by their place among the keys (names.ts).
import { afterEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import { stubModules } from '../../../src/sim/contract/stubs';
import { buildModules } from '../../../src/sim/index';
import { NEW_KEY, keyAt, moduleAt, watch } from './names';

describe('a test file that loads the rules before its tests', () => {
  it('CLEAN lays a watch by assignment and takes it off', () => {
    const { module } = moduleAt(buildModules(), 0);
    const key = keyAt(module);
    const was = module[key];
    module[key] = watch;
    expect(moduleAt(buildModules(), 0).module[key]).toBe(watch);
    module[key] = was;
  });

  it('LEFT lays a watch by assignment and leaves it', () => {
    const { module } = moduleAt(buildModules(), 0);
    module[keyAt(module)] = watch;
  });

  it('AFTER rides after it, on the watch it left, and lays nothing', () => {
    const { module } = moduleAt(buildModules(), 0);
    expect(module[keyAt(module)]).toBe(watch);
  });

  it('SPY-OFF lays a spy and restores it', () => {
    const { module } = moduleAt(buildModules(), 1);
    const spy = vi.spyOn(module as Record<string, () => unknown>, keyAt(module));
    spy.mockRestore();
  });

  it('SPY-LEFT lays a spy and leaves it', () => {
    const { module } = moduleAt(buildModules(), 1);
    vi.spyOn(module as Record<string, () => unknown>, keyAt(module));
  });

  it('ADDED adds a function that was not there at the start and leaves it', () => {
    moduleAt(buildModules(), 2).module[NEW_KEY] = watch;
  });

  it('GONE takes a function away and leaves it so', () => {
    const { module } = moduleAt(buildModules(), 3);
    delete module[keyAt(module)];
  });

  it('STUB leaves a watch on a stub', () => {
    const { module } = moduleAt(stubModules(), 0);
    module[keyAt(module)] = watch;
  });

  it('FINISHED takes its watch off where the test asks it at its end', () => {
    const { module } = moduleAt(buildModules(), 4);
    const key = keyAt(module);
    const was = module[key];
    onTestFinished(() => { module[key] = was; });
    module[key] = watch;
  });

  it('TWO leaves two watches on one module', () => {
    const { module } = moduleAt(buildModules(), 5);
    module[keyAt(module)] = watch;
    module[keyAt(module, 1)] = watch;
  });

  describe('with an afterEach of its own that restores every spy', () => {
    afterEach(() => { vi.restoreAllMocks(); });
    it('AFTER-EACH lays a spy and leaves the restoring to the afterEach', () => {
      const { module } = moduleAt(buildModules(), 6);
      vi.spyOn(module as Record<string, () => unknown>, keyAt(module));
    });
  });

  it.fails('FAILS-LEFT is marked to fail, fails, and leaves a watch', () => {
    const { module } = moduleAt(buildModules(), 6);
    module[keyAt(module, 1)] = watch;
    expect(true).toBe(false);
  });
});
