// Brings every file of bots/ under the type check of `npm test` (tsconfig.json includes tests/, not bots/).
import { describe, expect, it } from 'vitest';
import * as bots from '../../bots/index';
import { PACK_MS } from './limits';

describe('bots/', () => {
  it('gives its parts', () => {
    for (const name of ['runCommand', 'parseArgs', 'playRun', 'decide', 'riderStart', 'printTable', 'readTargets', 'readLr93'] as const) expect(typeof bots[name]).toBe('function');
  }, PACK_MS);
});
