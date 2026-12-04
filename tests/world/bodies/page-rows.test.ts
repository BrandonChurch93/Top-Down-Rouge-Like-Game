// O535, the lead's yes of Dec 3, 5:49 PM MT: the dev page's run of the level rides the cap row of its window,
// as the game's own run does (src/app/core.ts `capRowOfWindow`: no touch, computer; else the family the window
// got, LR515 (d)), and no longer the row `computer` in every window.
import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { CAP_ROW_NAMES } from '../../../src/sim/contract/types';
import { pageRowOf } from '../../../src/world/bodies/dev/rows.mjs';
import { BODY_TEST_LIMIT_MS } from './limit';

vi.setConfig({ testTimeout: BODY_TEST_LIMIT_MS });

const WINDOWS = Object.entries((JSON.parse(readFileSync('config/showcase.json', 'utf8')) as { windows: Record<string, { width: number; height: number } | string> }).windows)
  .filter(([, w]) => typeof w === 'object').map(([name]) => name);
const STILL = readFileSync('src/world/bodies/dev/still.mjs', 'utf8');

describe('the dev page rides the cap row of its window', () => {
  it('names a cap row of the rules for each of the four judged windows', () => {
    expect(WINDOWS).toHaveLength(4);
    for (const name of WINDOWS) expect(CAP_ROW_NAMES as readonly string[], name).toContain(pageRowOf(name));
  });
  it('gives the wide window the computer, the iPad its own row and both phones the row phone', () => {
    expect(WINDOWS.map((name) => [name, pageRowOf(name)])).toEqual([['wide', 'computer'], ['ipad', 'ipad'], ['phoneUpright', 'phone'], ['phoneSideways', 'phone']]);
  });
  it('refuses a window the showcase does not name (red control: a row is never guessed)', () => {
    expect(() => pageRowOf('watch')).toThrow(/no window/);
  });
  it('starts every run of still.mjs in that row (red control: the row `computer` typed into a start)', () => {
    const starts = STILL.match(/startRun\(([^,)]*)/g) ?? [];
    expect(starts.length).toBeGreaterThan(0);
    for (const s of starts) expect(s).toBe('startRun(row');
    expect('startRun(\'computer\'').not.toBe('startRun(row');
  });
});
