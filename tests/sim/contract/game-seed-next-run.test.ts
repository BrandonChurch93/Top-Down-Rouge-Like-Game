// THE SEED OF THE NEXT RUN IS TAKEN ON EITHER PAGE (row O2529 of work/OWED.md; the lead's ct44 of Dec 10,
// 2026, 1:08 AM MT: "O2529: the two words out of src/contracts/game.ts l.101, in a sha of its own").
// The game's contract said of `seedNextRun` that it is for the driven page only. The sheets' builder measured
// that the played page takes the seed too (the keeper's row, his mail of Dec 9, 2026, 11:06 PM MT), and the
// app's code asks no drive there. My reading, which the lead took: the page is right and the two words were
// too narrow; no player reaches the call but by the console.
// Held here: the sentence without the two words; that the two calls beside it which ARE for the driven page
// alone still say so; that the app's one line of the call names no drive. That a played page's next run has
// the seed is the app's builder's to hold (tests/app/core.test.ts), not held here.
// No rule reads the sentence and no stored ride moves by it. No number of the game is typed.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { Game } from '../../../src/contracts/game';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
const FILE = 'src/contracts/game.ts';
const APP = 'src/app/core.ts';
/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;

/** The call and the two beside it that are for the driven page alone: each a key of the Game (held by tsc). */
const CALL: keyof Game = 'seedNextRun';
const DRIVEN_ALONE: readonly (keyof Game)[] = ['advance', 'draw'];
/** The two words, as the contract writes them of a call for the driven page alone. */
const TWO_WORDS = '`driven` only';

const read = (file: string): string => fs.readFileSync(path.join(ROOT, file), 'utf8');
const lines = read(FILE).split('\n');

/** The one-line comment right over a call of the Game, by the call's name. */
function over(call: string): string {
  const found = lines.map((row, i) => (row.startsWith(`  ${call}(`) ? i : -ONCE)).filter((i) => i >= NONE);
  expect(found.length, `${call} in ${FILE}`).toBe(ONCE);
  const above = lines[found[NONE]! - ONCE]!.trim();
  expect(above.startsWith('/**') && above.endsWith('*/'), `a comment of one line over ${call}`).toBe(true);
  return above;
}

/** A file's text with its comments taken out: what the machine runs. */
const codeOf = (text: string): string => text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');

describe('Game.seedNextRun: the next run takes the seed on the driven page and on the played one', () => {
  it('the sentence says what the call does and no longer says it is for the driven page alone', () => {
    const said = over(CALL);
    expect(said).toBe('/** The next run started from a screen (Ride pressed on the real Title) takes this seed, once. */');
    expect(said).not.toContain(TWO_WORDS);
  });

  it('the two calls beside it that are for the driven page alone still say so', () => {
    for (const call of DRIVEN_ALONE) expect(over(call), call).toContain(`/** ${TWO_WORDS}: `);
  });

  it('the app\'s line of the call asks no drive: it keeps the seed, whatever the page', () => {
    const rows = codeOf(read(APP)).split('\n').filter((row) => row.includes(`${CALL}(seed) {`));
    expect(rows.length, `${CALL} in ${APP}`).toBe(ONCE);
    expect(rows[NONE]!).not.toContain('drive');
    expect(rows[NONE]!.trim().endsWith('},')).toBe(true);
  });
});
