// THE TAKES THE REGULAR OGRE-KNIGHT'S THREE WIND-UP KEYS ARE OF, NAMED (the mapper's row O1808).
// The lead ruled the three keys of the Shield Shove's wind-up painted anew (Dec 6, 2026, 4:55 PM MT: "the Shield Shove
// cannot be read today"), and then which figure of which take is which key (his rulings of 7:09 PM and 7:19 PM MT
// that day, as assets-src/body-la1-ogre-knight/RECIPE.md holds them in the rows of `original/t5_windup.png` and
// `original/t6_windup.png`): KEYS 1 AND 3 ARE OF TAKE 5, KEY 2 IS THE THIRD FIGURE OF TAKE 6. The knight's painter's
// read of the row: "no test of main names the takes the three keys are of beyond keys.json's own chain".
// tests/world/bodies/keys.test.ts holds that every key is cut of a sheet that stands untouched beside it; it does not
// say WHICH sheet. This file says which, in every file of the part that names it, so that a key cut of another take
// (the first take's three keys were one stance) fails here by its name.
// It holds a state and cures nothing: no look is judged here and none is called finished (the lead's b5).
// No size or time of the game is typed here. The sums are read of the files; none is typed.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const PART = 'assets-src/body-la1-ogre-knight';
/** THE RULING (RECIPE.md of the part, the rows of the two takes): the key, the take it is of, the figure of that take's sheet from the left, the first being `cal`. */
const RULED: Record<string, { take: string; figure: number }> = {
  'windup-1': { take: 't5_windup.png', figure: 2 },
  'windup-2': { take: 't6_windup.png', figure: 3 },
  'windup-3': { take: 't5_windup.png', figure: 4 },
};
/** The word keys.json lays on a figure of a sheet that gives no key. */
const UNUSED = 'unused';
/** The first figure of every sheet: it sets the sheet's scale and is no key (RECIPE.md, "The first figure of every sheet is `cal`"). */
const CAL = 'cal';
/** The model every take of this part was asked of, as the call names it (RECIPE.md, the column Model). */
const MODEL = 'gpt_image_2_6_flare';
const KEYS = Object.keys(RULED);
const TAKES = [...new Set(KEYS.map((k) => RULED[k]!.take))].sort();

const read = <T>(file: string): T => JSON.parse(readFileSync(join(PART, file), 'utf8')) as T;
const sumOf = (file: string): string => createHash('sha256').update(readFileSync(join(PART, file))).digest('hex');
/** The row of RECIPE.md's table of takes that begins with a file's name, cell by cell. */
const recipeRow = (file: string): string[] => {
  const rows = readFileSync(join(PART, 'RECIPE.md'), 'utf8').split('\n').filter((l) => l.startsWith(`| \`${file}\` |`));
  expect(rows.length, `RECIPE.md holds one row that begins with ${file}`).toBe(1);
  return rows[0]!.split(' | ').map((c) => c.replace(/^\| /, '').replace(/ \|$/, ''));
};

describe('THE REGULAR OGRE-KNIGHT\'S THREE WIND-UP KEYS ARE OF THE TAKES THE LEAD RULED: keys 1 and 3 of take 5, key 2 the third figure of take 6 (row O1808)', () => {
  it('keys.json lays each key on the figure of the take the ruling names, every other figure of the two sheets gives no key, and no other sheet names a key of the wind-up', () => {
    const spec = read<{ sheets: Record<string, string[]> }>('keys.json');
    for (const take of TAKES) {
      // a sheet of the wind-up is the approved pose and the three figures of the card (RECIPE.md, "four figures")
      const want = [CAL, ...KEYS.map(() => UNUSED)];
      for (const k of KEYS) if (RULED[k]!.take === take) want[RULED[k]!.figure - 1] = k;
      expect(spec.sheets[take], take).toEqual(want);
    }
    const elsewhere = Object.entries(spec.sheets).filter(([sheet, figures]) => !TAKES.includes(sheet) && figures.some((f) => f.startsWith('windup-'))).map(([sheet]) => sheet);
    expect(elsewhere, 'the sheets beside the two takes that name a key of the wind-up').toEqual([]);
  });

  it('part.json names for each of the three frames the take it is of', () => {
    const part = read<{ frames: { name: string; from: string }[] }>('part.json');
    for (const k of KEYS) {
      const frames = part.frames.filter((f) => f.name === k);
      expect(frames.map((f) => f.from), k).toEqual([`original/${RULED[k]!.take}`]);
    }
  });

  it('keys/index.json names for each key the same take, and the sum it holds of it is the sum of the file that lies in original/', () => {
    const index = read<{ keys: Record<string, { sheet: string; sheetSha256: string }> }>('keys/index.json');
    for (const k of KEYS) {
      const file = `original/${RULED[k]!.take}`;
      expect(existsSync(join(PART, file)), file).toBe(true);
      expect(`${k}: ${index.keys[k]?.sheet} ${index.keys[k]?.sheetSha256}`).toBe(`${k}: ${file} ${sumOf(file)}`);
    }
  });

  it('RECIPE.md holds one row for each of the two takes, with the sum of the file, the model named in the call, and the word that the take is a working picture for the keys it gives', () => {
    for (const take of TAKES) {
      const file = `original/${take}`;
      const cells = recipeRow(file);
      const given = KEYS.filter((k) => RULED[k]!.take === take);
      expect(cells.some((c) => c === `\`${sumOf(file)}\``), `${take}: a cell that is the file's sum`).toBe(true);
      expect(cells.some((c) => c.includes(`\`${MODEL}\``)), `${take}: a cell that names the model`).toBe(true);
      const kept = cells[cells.length - 1]!;
      // a take that gives all the keys it was asked for is WORKING as a sheet; one that gives a single key says so by the key's number
      const word = given.length > 1 ? /^WORKING, / : new RegExp(`WORKING FOR KEY ${given[0]!.replace('windup-', '')} ALONE`);
      expect(word.test(kept), `${take}: its last cell says ${word} (${kept.slice(0, 60)})`).toBe(true);
    }
  });

  it('marks.json names for each key, and for every picture made of it (its edge, its flash, its baked frame), the same take and the same sum', () => {
    const marks = read<{ files: Record<string, { original: string; sha256: string }> }>('marks.json');
    for (const k of KEYS) {
      const file = `original/${RULED[k]!.take}`;
      const lines = Object.entries(marks.files).filter(([path]) => path.endsWith(`/${k}.png`));
      expect(lines.length, `${k}: lines of marks.json`).toBeGreaterThan(0);
      for (const [path, line] of lines) expect(`${path}: ${line.original} ${line.sha256}`).toBe(`${path}: ${PART}/${file} ${sumOf(file)}`);
    }
  });

  it('the ruling\'s own record (proof/windup-ruled.json) names under `ruled` the same take and sum for each key, and under `today` another sheet: the three keys were painted anew', () => {
    const record = read<{ stages: Record<'today' | 'ruled', { keys: Record<string, { sheet: string; sheetSha256: string }> }> }>('proof/windup-ruled.json');
    for (const k of KEYS) {
      const file = `original/${RULED[k]!.take}`;
      expect(`${k}: ${record.stages.ruled.keys[k]?.sheet} ${record.stages.ruled.keys[k]?.sheetSha256}`).toBe(`${k}: ${file} ${sumOf(file)}`);
      expect(record.stages.today.keys[k]?.sheet, `${k}: the sheet it was of before the ruling`).not.toBe(file);
    }
  });
});
