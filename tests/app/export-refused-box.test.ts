// ROW O795, A COPY REFUSED: the code of an Export the browser would not copy stands in the box of Import Save.
//
// THE PICK (the lead's kp135 (10) of Dec 13, 2026, 11:34 AM MT, "MY PICK, logged, to undo by taking the lay
// out"): "where the browser refuses the copy of an Export, the code is laid in the paste box of Import,
// selected, to be copied by hand; the line Save code copied. is shown only where the copy was made; no new
// word." It takes the manager's reading as the build's own (work/manager/BUILD-32B.md l.19, 1 (i): "the line
// of l.383 is shown only when the copy was made; when it was refused, the code stands in Import's paste box,
// selected, to be copied by hand").
// THE PLAN: game-plan/GAME-PLAN-text.md l.383 (`menu.save.export_done`, "Save code copied.", "After Export");
// game-plan/GAME-PLAN-settings.md l.68 ("Generates and copies the portable account code"), l.69 ("Opens paste
// box").
//
// MAIN AS THIS FILE WAS WRITTEN (48c727d8): src/app/core.ts l.487 says "A copy refused shows nothing yet (NOT
// DONE: what the player sees then is the manager's to say, BUILD-32B 1 (i))", and `exported` leaves at once
// where the copy was not made (l.3979). The page tells the road of a refusal already (src/app/game.ts l.370).
//
// RED FIRST: the two tests of the second describe (a failing test first, floor reader 1's; the cure is the
// apps builder's). GREEN FIRST, and to stay green under the cure: the three of the first describe.
//
// WHAT IS HELD HERE: the road's own view (`core.view()`), the screen and its moment, the words composed and
// the store, on a page that saves, outside a ride, from the Settings' Save group.
// NOT HELD HERE, the cure's own to hold with its lay:
//  - "selected": the view of Import Save (src/ui/binders/import_save.ts, ImportView) has no word for it, and
//    how a hand copies from the box is the page's;
//  - the way back from the box so opened;
//  - an Export pressed from the Pause, where Import is dimmed (GAME-PLAN-settings.md l.69), the banner's
//    Export code, and EXPORT CODE on the view of a save this build cannot read (core.ts l.1293);
//  - the built page.
// No number of the game is typed: the window is the showcase's, the code the save's own.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore, SETTINGS, SETTINGS_TAB } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { importMoment } from '../../src/ui/binders/import_save';
import type { ImportView } from '../../src/ui/binders/import_save';
import { words } from '../../src/ui/words';
import { READS_FILES_MS } from '../ui/fit/patience';
import { composed, quietField, SEED, windowOf } from './helpers';

/** The limit of a test of this file: it reads carried files and rides no loop. */
const TEST_MS = READS_FILES_MS;
const IMPORT_SCREEN = 'import_save';
const EXPORT = 'menu.settings.export';
/** The line the Save group says once the page tells it the code was copied (src/data/text.json). */
const COPIED = words('menu.save.export_done');

interface Page { saves: Saves; core: Core; map: Map<string, string>; handed: string[] }
/** A page that saves, at the Settings' Save group, opened from the Title; every code handed to the page is kept in `handed`. */
async function page(): Promise<Page> {
  const map = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(map) });
  await saves.open();
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves, modules: quietField });
  expect(core.act(SETTINGS), 'the Settings open').toBe('screen');
  for (const tab of composed(core).controls.map((c) => c.id).filter((id) => SETTINGS_TAB.test(id))) {
    if (composed(core).controls.some((c) => c.id === EXPORT)) break;
    core.act(tab);
  }
  expect(composed(core).controls.some((c) => c.id === EXPORT && c.enabled), 'the group that holds Export, live').toBe(true);
  const handed: string[] = [];
  core.onExport = (code) => { handed.push(code); };
  return { saves, core, map, handed };
}
/** Export pressed, and the page's answer: the copy made, or refused. */
function answered(at: Page, made: boolean): string {
  expect(at.core.act(EXPORT), 'the press of Export').toBe('screen');
  expect(at.handed).toHaveLength(1);
  at.core.exported(made);
  return at.handed[0]!;
}
const texts = (core: Core): string[] => composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));
const stored = (at: Page): string => JSON.stringify([...at.map.entries()].sort());

describe('row O795, the bed: an Export of the Settings and the line of a copy made (GAME-PLAN-text.md l.383)', () => {
  it('Export hands the page one code, the save\'s own, and the Settings stand until the page answers', async () => {
    const at = await page();
    expect(at.core.act(EXPORT), 'the press of Export').toBe('screen');
    expect(at.handed).toEqual([at.saves.exportCode()]);
    expect(at.core.screen().id).toBe(SETTINGS);
    expect(texts(at.core)).not.toContain(COPIED);
  }, TEST_MS);

  it('a copy made: the Settings stand and the Save group says "Save code copied."', async () => {
    const at = await page();
    answered(at, true);
    expect(at.core.screen().id).toBe(SETTINGS);
    expect(texts(at.core)).toContain(COPIED);
  }, TEST_MS);

  it('a copy refused: "Save code copied." is not said, and the store is as it was', async () => {
    const at = await page();
    await at.saves.retry();
    const before = stored(at);
    answered(at, false);
    expect(texts(at.core)).not.toContain(COPIED);
    await at.saves.retry();
    expect(stored(at)).toBe(before);
  }, TEST_MS);
});

describe('row O795, the lead\'s pick: where the browser refuses the copy, the code is laid in the paste box of Import', () => {
  it('a copy refused: the entry view of Import Save stands', async () => {
    const at = await page();
    answered(at, false);
    expect(at.core.screen().id).toBe(IMPORT_SCREEN);
  }, TEST_MS);

  it('a copy refused: the code handed to the page stands in the box, not yet read: no line, no preview, the moment the view\'s own', async () => {
    const at = await page();
    const code = answered(at, false);
    expect(at.core.view()).toEqual({ pasted: code, refusal: null, facts: null } satisfies ImportView);
    expect(at.core.screen()).toEqual({ id: IMPORT_SCREEN, moment: importMoment(at.core.view() as ImportView) });
  }, TEST_MS);
});
