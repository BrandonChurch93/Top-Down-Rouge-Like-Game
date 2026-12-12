// THE ATTACK-ENTRY CHEVRON OF A LANE IS LAID ON THE PAGE AS THE STAND-IN STILL: A DARK PLATE WITH A PALE ARROW
// (the keeper's row O1371, marked for the first ten minutes; LOT HH of floor reader 8, the keeper's order of
// Dec 11, 2026, 4:43 PM MT: "where a test can hold it and none stands: write the failing test, one new file a
// row ... red first; you cure nothing").
//
// THE PLAN. game-plan/BALANCE-feel.md l.127: "Always on (never hidden by `offscreen_arrows`): pulsing
// danger-coloured attack-entry chevrons at the HUD-safe edge where any off-screen telegraphed lane enters the
// screen". The row, by the lead (Dec 5, 2026, 12:51 AM MT): "its plate dark with a pale arrow where
// BALANCE-feel.md l.127 says pulsing danger-coloured"; his order for the kit's picture of 12:32 PM MT: "the
// double chevron, in the styles danger colour ... with a dark edge and no box".
// WHAT STANDS ON MAIN c8fa7029 (floor reader 3's reading on the row, Dec 11, 7:36 AM MT; read again by this
// seat): the chevron clear of the lord's marker is built and held (tests/ui/chevron-at-marker.test.ts); the
// look's reader is built and held there too (src/ui/lane-entry.ts `chevronsInKitLook`: each laid chevron given
// back as the kit's picture alone); and NO FILE OF src CALLS IT, so the page lays the stand-in still.
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. Where a boss's or a lord's lane comes into the window from off the
// screen, the chevron at the border is a dark plate with a pale arrow, which reads as a button (the lead), not
// the danger-coloured chevron of the plan.
//
// WHAT IS HELD. The page runs in a browser alone; what a test of Node holds of it is its lines, read (as
// tests/app/small-bar-ride.test.ts and tests/app/stilled-view.test.ts read src/app/game.ts):
//   1. CONTROL, which holds today: src/ui/lane-entry.ts makes the reader, and the reader of this file finds a
//      call where one is written.
//   2. A file of src/app or of src/ui, other than the reader's own, calls it: the chevrons the page lays pass
//      through the kit's look (FAILS today).
// NOT HELD HERE, said: THE PULSE. The plan says "pulsing" and names no rate, no depth and no curve, and no
// setting of the data holds one (src/ui/lane-entry.ts l.227, its own words): a number the plan does not give
// is the lead's to give, and this file asks none. Which row of the kit is handed and that the page's register
// holds it (pipeline/art/ui_kit.mjs keeps `icon.chevrons.danger` on NOT_DRAWN_YET "until the HUD's painter lays
// the chevron from this picture"; tests/world/kit/ui_kit.let_go.test.ts holds that no file of src names it:
// who lays it names it, with the kit's builder's child). The picture itself is "not approved" in the register:
// a working look under the guard, the look sample's to judge; this file calls no look finished.
// This file is the failing test alone. No number of the game is typed: what is typed is the reader's own name
// and the folders read.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import * as laneEntry from '../../src/ui/lane-entry';
import { READS_FILES_MS } from '../ui/fit/patience';

/** The reader of the kit's look and the file that makes it. */
const READER = 'chevronsInKitLook';
const OWN = join('src', 'ui', 'lane-entry.ts');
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
/** A file's code without its comments: a reader named in a comment is no call. */
const code = (source: string): string => source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
/** Whether a file's code calls the reader: its name before a bracket, and not its own making (`function name(`). */
const callsReader = (source: string): boolean => new RegExp(`(?<!function\\s)\\b${READER}\\s*\\(`).test(code(source));

describe('the page lays a lane\'s entry chevron in the kit\'s look (BALANCE-feel.md l.127; row O1371)', () => {
  it('CONTROL: the reader is made, and a call is found where one is written', () => {
    expect(typeof (laneEntry as Record<string, unknown>)[READER], `${OWN} exports ${READER}`).toBe('function');
    expect(callsReader(readFileSync(OWN, 'utf8')), 'the reader\'s own file makes it and does not call it').toBe(false);
    expect(callsReader(`const laid = ${READER}(chevrons, part, row);`), 'a call').toBe(true);
    expect(callsReader(`// ${READER}(chevrons, part, row)\nexport function ${READER}(a) { return a; }`), 'a comment and a making are no call').toBe(false);
  }, READS_FILES_MS);

  it('a file of the page or of what it lays, other than the reader\'s own, calls the reader', () => {
    const all = FOLDERS.flatMap(files).filter((file) => file !== OWN);
    expect(all.length, 'the files read').toBeGreaterThan(0);
    expect(all.filter((file) => callsReader(readFileSync(file, 'utf8'))), `the files of ${FOLDERS.join(' and ')} that call ${READER}`).not.toEqual([]);
  }, READS_FILES_MS);
});
