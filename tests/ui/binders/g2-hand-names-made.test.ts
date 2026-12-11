// THE MADE TABLE OF THE NAMES' RUNGS IS WHAT ITS MAKER GIVES (the keeper's row O2754).
// src/ui/binders/g2/hand-names.json is made by pipeline/compose/hand_names.py from the planning's one type scale
// and never edited by hand; src/ui/binders/g2/hand-names.ts reads it (`nameSizes`). It is the build's own marked
// stand-in until the data's table of the same rungs lands (src/data/views.json `handNames`: the lead's s2am of
// Dec 10, 2026), when the maker, the file and this test go out in the sha that turns the read.
// Held here: the maker's own --check, where python3 answers with the planning's composer (as
// tests/ui/binders/land_view-panel.test.ts holds its made table), and that every shape the carried files of the
// hand are laid in is named by the table.
// Each of the two reads the carried files or the planning's composer, so each holds the least limit of such a test
// by name (tests/ui/fit/patience.ts, READS_FILES_MS; tests/ui/patience.test.ts holds it for every file of the folder).
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { nameSizes } from '../../../src/ui/binders/g2/hand-names';
import { screens } from '../../../src/ui/binders/level_up';
import { READS_FILES_MS } from '../fit/patience';
import { carried } from './g2-kit';

const NONE = 0;
const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const MAKER = 'pipeline/compose/hand_names.py';
/** Whether python3 answers here with the planning's composer and what it reads the faces with (the maker stages the composer as pipeline/compose/lay.py does). */
const COMPOSER = existsSync(`${ROOT}research/round7/compose/dk/shapes.py`) && spawnSync('python3', ['-c', 'import PIL, uharfbuzz, fontTools'], { encoding: 'utf8' }).status === NONE;

describe('the made table of the rungs of a hand\'s names', () => {
  it('names every shape a carried file of the hand is laid in, largest first', () => {
    const shapes = new Set(screens.flatMap((screen) => carried(screen).map((c) => c.file.shape)));
    expect(shapes.size).toBeGreaterThan(NONE);
    for (const shape of shapes) {
      const sizes = nameSizes(shape);
      expect(sizes.length, shape).toBeGreaterThan(NONE);
      expect([...sizes].sort((a, b) => b - a), shape).toEqual([...sizes]);
    }
  }, READS_FILES_MS);

  it.skipIf(!COMPOSER)('is what the planning\'s type scale gives now: the maker\'s own --check, where python3 answers with the planning\'s composer', () => {
    const ran = spawnSync('python3', ['-B', MAKER, '--check'], { cwd: ROOT, encoding: 'utf8', env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } });
    expect(`${ran.status} ${ran.stdout.trim()}`).toMatch(/^0 hand_names\.py: /);
  }, READS_FILES_MS);
});
