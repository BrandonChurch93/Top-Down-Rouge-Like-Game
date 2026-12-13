// WHETHER THE RESULT OF AN ENDED STATE CAN BE LAID, tried with no screen and no picture (the keeper's row O3571;
// the lead's sb103 (1) and sb104 (2) of Dec 13, 2026: "The save takes an ended record as a result left open
// only where the pages trial of it does not throw"; "an UNFIT ended record STAYS in the store as it is, unseen
// ... and no throw holds the player"). The half of the page's trial (src/app/core.ts `resultFits`) that is
// the screens': the result the flow reads of the state (src/ui/flow.ts `runScreen`) is bound once on its own
// carried file by the page's one door to the binders (src/ui/bound.ts `bound`), on a copy as that door makes
// it, and the copy is let go. What it answers is whether that throws: a state the rules took up may still lack
// what the result's lines read (its clock, its field, its stats; tests/app/save/turned-ended-record.test.ts).
//
// NOTHING OF THE PAGE IS CHANGED: the carried file is not written (`bound`), the state is the trial's own copy
// and the binder reads it, and no fact of the page is set.
//
// WHERE THE FILE COMES FROM, as the hand's (src/app/hand-open.ts `WHOLE`): under Node (the riders, the tests)
// and on a page of the dev server the files of the results are here when this module is read; in the built
// page none is, and the file is read where the page holds it (src/ui/layouts.ts `loadedLayout`). The two
// words of Vite are set when the page is built, and the lines of the files leave the built page with them:
// the built page asks for no file it did not ask for before.
// PICK (the lead's sb103 and sb104 say what a throw of the trial does and name no trial without its file): a
// result whose file is not held THROWS, so the record stays as it is and is not opened by that page: of the
// two ways it is the one that cannot hold the player, and the record is there at the next launch. The built
// page gives the core no word to open a result yet (src/app/core.ts, CoreOptions.resultLeftOpen, "OFF WHERE
// ABSENT"), so no page meets it today; the page that gives the word holds the result's files before the core
// is made. To undo: `return` for the `throw` below, and a result is opened untried by its binder where its
// file is not held.
import { bound } from '../ui/bound';
import { runScreen } from '../ui/flow';
import type { RunUi } from '../ui/flow';
import { layoutPath, loadedLayout } from '../ui/layouts';
import type { LayoutFile } from '../ui/layouts';
import type { Family } from '../ui/window-rule';
import type { State } from '../sim/contract/index';

const WHOLE: boolean = import.meta.env.SSR || import.meta.env.DEV;
/** Where the carried files stand from here, for the path the layouts name a file by (src/ui/layouts.ts `layoutPath`: it begins at src/ui). */
const FROM_HERE = '../ui';
/**
 * The files of the results of every shape and Text size, here from the first under Node and the dev server
 * (`WHOLE`). The folders are the screens of src/ui/binders/results.ts (`screens`), written out because a
 * glob takes no name; tests/app/result-fit.test.ts holds the two against each other.
 */
const files: Record<string, LayoutFile> = WHOLE ? import.meta.glob<LayoutFile>(['../ui/layouts/victory/*.json', '../ui/layouts/defeat/*.json'], { import: 'default', eager: true }) : {};

/** The carried file of a moment of a screen for a shape at a Text size, where it is at hand without a wait; else null. */
function fileAt(id: string, moment: string, family: Family, textPct: number): LayoutFile | null {
  if (!WHOLE) return loadedLayout(id, moment, family, textPct);
  const path = layoutPath(id, moment, family, textPct);
  return files[`${FROM_HERE}${path.slice(path.indexOf('/'))}`] ?? null;
}

/** The screens whose files are here from the first (`files`), by the folders they stand in: for the test that holds them against the results' own. */
export function resultScreensHeld(): string[] {
  return [...new Set(Object.keys(files).map((path) => path.split('/').at(-2)!))].sort();
}

/**
 * The result of an ended state bound as the page binds it, for a shape at a Text size, with the facts the
 * page would tell its binder. Throws what the binder throws, and where the result's file is not held (the
 * PICK above). Gives nothing: the copy bound is let go.
 */
export function bindResultOf(state: State, facts: RunUi, family: Family, textPct: number): void {
  const screen = runScreen(state, facts);
  const moment = screen.moment ?? screen.id;
  const file = fileAt(screen.id, moment, family, textPct);
  if (file === null) throw new Error(`The result "${screen.id}/${moment}" has no file held for ${family} at text size ${textPct}%: it is not tried, and its record stays.`);
  bound(screen.id, file, state, facts, true, (other) => fileAt(screen.id, other, family, textPct));
}
