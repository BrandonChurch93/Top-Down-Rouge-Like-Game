// Test (a) of a mark under held bodies, judged HELD AGAINST FREE (the lead's ruling of Dec 4, 2026, 1:19 PM
// MT on BUILD-57 point 7 (a), work/manager/BUILD-57.md l.43: "test (a) is judged HELD AGAINST FREE for the
// take that is kept: the held pack hides no more of the land's smallest mark than the free pack does, by
// your script on these stills"). At the rules' nearest the free bodies themselves leave only specks of the
// smallest mark, so "not hidden whole" can be asked of no ice; what is asked is that every patch of the
// mark the free pack leaves to the eye is still seen, thinned or not, with the held one.
// src/world/marks/dev/ice_tests.py holds the judge (`against_test`, `against_line`); dense-sheet.py calls
// it. The test makes its own small fields with the same python3 the sheets are made with and runs where
// that python3 answers with numpy and cv2; every size and level here is the test's own and reaches no
// picture of the game.
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { describe, expect, it, vi } from 'vitest';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

const DEV = fileURLToPath(new URL('../../../src/world/marks/dev/', import.meta.url));
const py = (args: string[]) => spawnSync('python3', args, { encoding: 'utf8', env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } });
const answers = py(['-c', 'import numpy, cv2']).status === 0;

// A field of the test's own: a square mark, and three patches of it that the free pack leaves to the eye
// (two of some size and one crumb of two pixels). `held` names what the held pack leaves, patch by patch:
// 'all' every pixel, 'one' a single pixel, 'none' nothing; `more` adds a patch only the held pack shows.
const JUDGE = `
import json, sys
sys.path.insert(0, sys.argv[1])
import numpy as np
from ice_tests import NEAR, CRUMB, against_test, against_line
first, second, crumb, more = sys.argv[2:6]
mark = np.zeros((40, 40), bool); mark[5:35, 5:35] = True
free = np.zeros((40, 40), np.int16); held = np.zeros((40, 40), np.int16)
patches = {'first': (slice(8, 12), slice(8, 12)), 'second': (slice(20, 23), slice(20, 26)), 'crumb': (slice(30, 31), slice(30, 32))}
for name, how in (('first', first), ('second', second), ('crumb', crumb)):
    if how == 'absent':
        continue
    free[patches[name]] = 10 * NEAR
    if how == 'all':
        held[patches[name]] = NEAR
    elif how == 'one':
        ys, xs = patches[name]
        held[ys.start, xs.start] = NEAR
    elif how == 'under':
        held[patches[name]] = NEAR - 1
if more == 'more':
    held[14:17, 28:31] = 10 * NEAR
t = against_test(mark, free, held)
line, holds = against_line(t)
print(json.dumps({'t': t, 'line': line, 'holds': holds, 'crumb': CRUMB}))
`;
interface Judged {
  t: { patches: number; crumbs: number; hidden: number; seenFree: number; both: number; heldOnly: number; holds: boolean; nothing: boolean };
  line: string;
  holds: boolean;
  crumb: number;
}
const judge = (first: string, second: string, crumb: string, more = 'no'): Judged => {
  const ran = py(['-c', JUDGE, DEV, first, second, crumb, more]);
  expect(ran.status, ran.stderr).toBe(0);
  return JSON.parse(ran.stdout) as Judged;
};
// The test's own patches, in pixels: 4 x 4, 3 x 6 and 1 x 2.
const FIRST = 16, SECOND = 18, CRUMB_PX = 2;

describe.skipIf(!answers)('test (a), held against free: the held pack hides no patch of the mark that the free pack shows', () => {
  it('the crumb of the test is smaller than the measure\'s CRUMB and its patches are not', () => {
    const { crumb } = judge('all', 'all', 'all');
    expect(CRUMB_PX).toBeLessThan(crumb);
    expect(Math.min(FIRST, SECOND)).toBeGreaterThanOrEqual(crumb);
  });
  it('holds where every patch the free pack shows is still seen whole with the held one', () => {
    const { t, holds, line } = judge('all', 'all', 'all');
    expect(holds).toBe(true);
    expect(t).toMatchObject({ patches: 2, crumbs: 1, hidden: 0, seenFree: FIRST + SECOND + CRUMB_PX, both: FIRST + SECOND + CRUMB_PX, heldOnly: 0, holds: true, nothing: false });
    expect(line).toContain('HOLDS');
  });
  it('holds where every patch is thinned to a single pixel: no share is ruled', () => {
    const { t, holds } = judge('one', 'one', 'all');
    expect(holds).toBe(true);
    expect(t).toMatchObject({ patches: 2, hidden: 0, both: 2 + CRUMB_PX });
  });
  it('fails where one patch the free pack shows is hidden whole, and says how many', () => {
    const { t, holds, line } = judge('all', 'none', 'all');
    expect(holds).toBe(false);
    expect(t).toMatchObject({ patches: 2, hidden: 1, both: FIRST + CRUMB_PX, holds: false });
    expect(line).toContain('FAILS');
    expect(line).toContain('1 of 2');
  });
  it('a patch that the held pack leaves under the least step that counts is hidden', () => {
    const { t, holds } = judge('under', 'all', 'all');
    expect(holds).toBe(false);
    expect(t.hidden).toBe(1);
  });
  it('a crumb that is lost is no fault, and is counted', () => {
    const { t, holds, line } = judge('all', 'all', 'none');
    expect(holds).toBe(true);
    expect(t).toMatchObject({ patches: 2, crumbs: 1, hidden: 0, both: FIRST + SECOND });
    expect(line).toContain('1 crumb');
  });
  it('what only the held pack shows is counted and is no fault', () => {
    const { t, holds } = judge('all', 'all', 'all', 'more');
    expect(holds).toBe(true);
    expect(t.heldOnly).toBe(9);
  });
  it('where the free pack shows no patch there is nothing to judge, and the line says so', () => {
    const { t, holds, line } = judge('absent', 'absent', 'all');
    expect(t).toMatchObject({ patches: 0, crumbs: 1, nothing: true });
    expect(holds).toBe(true);
    expect(line).toContain('nothing to judge');
  });
});
