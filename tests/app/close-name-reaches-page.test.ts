// THE NAME OF THE X AT A PANEL'S CORNER, `menu.common.close`, REACHES NO PLAYER: NO FILE OF THE PAGE READS IT
// (the keeper's row O1788, marked for the first ten minutes; LOT HH of floor reader 8, the keeper's order of
// Dec 11, 2026, 4:43 PM MT: "where a test can hold it and none stands: write the failing test, one new file a
// row ... red first; you cure nothing").
//
// THE PLAN. game-plan/GAME-PLAN-text.md l.362: `menu.common.close`, `CLOSE`: "The X icon box on a panel (LR242);
// its name on the key legend and for a screen reader". game-plan/LEAD-RULINGS.md l.329, LR242 (5), as
// src/ui/spoken.ts quotes it: "that key and a new `menu.common.close` (`CLOSE`, PROPOSAL) are also the controls'
// names for a screen reader."
// WHAT STANDS ON MAIN c8fa7029 (floor reader 9's reading on the row, Dec 11, 8:23 AM MT; read again by this
// seat): src/ui/spoken.ts gives the name of a control drawn with no word (`spokenKey`, `spokenName`), held
// against every carried file by tests/ui/spoken.test.ts; and no file of src reads it, so the name is drawn on
// no legend and laid in no element a screen reader reads.
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. A panel's X has no name anywhere: the key legend does not say
// CLOSE and a screen reader finds nothing to read for it. Nothing of it is met inside a ride of Level 1, by
// the row's own words; a panel with an X is met from the menus.
//
// WHAT IS HELD. The page runs in a browser alone; what a test of Node holds of it is its lines, read (as
// tests/app/small-bar-ride.test.ts and tests/app/stilled-view.test.ts read src/app/game.ts):
//   1. CONTROL, which holds today: the name is given for the X by src/ui/spoken.ts, in the words of the table.
//   2. A file of src/app or of src/ui, other than src/ui/spoken.ts, takes something from it: the name has a
//      reader on the page's side (FAILS today).
// NOT HELD HERE: where the name is laid (the legend's word, an element a screen reader reads: the app's
// builder's to lay, by the third screens' helper's pick on the row, and his to hold); that a screen reader
// reads it on a built page; the other word of the row, `menu.codex.lands`, whose retiring is the third
// screens' helper's own pick and a line of the plan's table, no test of this seat.
// This file is the failing test alone. No number of the game is typed and no word of it: what is typed is the
// file's own name and the folders read.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ICON_BOX, SPOKEN_KEYS, spokenName } from '../../src/ui/spoken';
import { words } from '../../src/ui/words';
import { READS_FILES_MS } from '../ui/fit/patience';

/** The file that gives the names, and its name as another file asks for it. */
const OWN = join('src', 'ui', 'spoken.ts');
const ASKED = /from\s+'(?:\.{1,2}\/)+(?:ui\/)?spoken'/;
/** The key of the X's name (game-plan/GAME-PLAN-text.md l.362). */
const CLOSE = 'menu.common.close';
/** The folders of the page and of what it lays. */
const FOLDERS = [join('src', 'app'), join('src', 'ui')];

/** Every file of code under a folder, the folders under it too. */
function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const at = join(dir, entry.name);
    if (entry.isDirectory()) return files(at);
    return /\.(ts|tsx|mts)$/.test(entry.name) ? [at] : [];
  });
}
/** A file's code without its comments: a file named in a comment is not read. */
const code = (source: string): string => source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
/** Whether a file's code takes something from the file of the names. */
const asks = (source: string): boolean => ASKED.test(code(source));

describe('the name of a panel\'s X has a reader on the page (GAME-PLAN-text.md l.362; LR242 (5); row O1788)', () => {
  it('CONTROL: the X is named by the words of `menu.common.close`, and an asking is found where one is written', () => {
    const icon = Object.entries(SPOKEN_KEYS).find(([, key]) => key === CLOSE)?.[0];
    expect(icon, `the icon named by ${CLOSE}`).toBeDefined();
    expect(spokenName({ name: 'x', part: ICON_BOX, icon: icon! }), 'the name of the X').toBe(words(CLOSE));
    expect(asks('import { spokenName } from \'./spoken\';'), 'from a file beside it').toBe(true);
    expect(asks('import { spokenName } from \'../ui/spoken\';'), 'from the page\'s folder').toBe(true);
    expect(asks('// import { spokenName } from \'./spoken\';'), 'a comment asks nothing').toBe(false);
  }, READS_FILES_MS);

  it('a file of the page or of what it lays, other than the names\' own, takes something from it', () => {
    const all = FOLDERS.flatMap(files).filter((file) => file !== OWN);
    expect(all.length, 'the files read').toBeGreaterThan(0);
    expect(all.filter((file) => asks(readFileSync(file, 'utf8'))), `the files of ${FOLDERS.join(' and ')} that take from ${OWN}`).not.toEqual([]);
  }, READS_FILES_MS);
});
