// ROW O3869 OF THE KEEPER'S LIST (the apps' builder's): THE PAGE'S OWN LINE OF THE PACKS' NOTICE OVER THE
// LOADOUT AND THE WORLD MAP (src/app/game.ts), AND THE DECIDING IT CALLS (src/app/pack-notice-over.ts).
//
// THE ORDER: the lead's sa172 of Dec 14, 2026, 6:43 AM MT, pick 3, a working pick of his: "The plate of files
// that did not come holds the Loadout or the map, with TRY AGAIN and the road back; the notice stays owed and
// stands when the form has come. No new state enters the core by this row"; and with it: "that block of
// src/app/game.ts gets a clause in the test of this row, so that it is SHOWN and no longer READ alone: failing
// first, on the same name as the cure".
//
// HOW IT IS HELD UNDER NODE. No test makes the page: src/app/game.ts wants a card and a browser. As the loop's
// one picture is held (tests/app/frame-clock.test.ts, O832: the order stands in one function the page's loop
// runs with its own doings, and the page's source is read for that one line), the deciding of the notice
// stands as ONE function of the layer, ridden here with doors that write down what was asked of them, and the
// page's source is read for its one call of it and for what it takes of the answer.
//
// RED BY INTENT on the head it is born on: the layer gives no such function there and the page has no such
// line. The function is read off the layer by its name, so that this file is of one text on that head and on
// the head of its cure.
//
// NOT HELD HERE, and said so: the page in a browser. No page check tells a pack's notice today; what the
// built page shows where Main's form did not come is NOT MEASURED ON A PAGE. That the core names none under
// the plate of files that did not come and puts none away there is tests/app/pack-notice-over.test.ts.
//
// No number of the game is typed here: the windows are config/showcase.json's, the files' names the folder's,
// the pack the test adapter's sample list; the counts are of this file's own askings.
import '../ui/fit/limit-loop';
import { readFileSync, readdirSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import * as layer from '../../src/app/pack-notice-over';
import { NOTICE_FORM, underPackNotice } from '../../src/app/pack-notice-over';
import { NOTICE_ADDED } from '../../src/packs/owned';
import { screens as LOADOUT_SCREENS } from '../../src/ui/binders/loadout';
import type { Said } from '../../src/ui/binders/main_menu';
import { screens as MAP_SCREENS } from '../../src/ui/binders/world_map';
import type { LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { A, SHAPES, pack } from '../packs/helpers';
import { READS_FILES_MS } from '../ui/fit/patience';
import { layoutFile } from './helpers';

type Form = (id: string, moment: string) => LayoutFile | null;
/** The page's deciding, as the layer is to give it. */
type Decide = (laid: LayoutFile, plated: boolean, named: () => Said | null, form: Form, failed: (id: string, moment: string) => boolean) => { laid: LayoutFile; owed: boolean; lost: boolean };
/** Its name in src/app/pack-notice-over.ts and in the page's line. */
const DECIDE = 'pageUnderNotice';
/** The deciding, read off the layer by its name (the head of this file: one text on both heads). */
function deciding(): Decide {
  const found = (layer as unknown as Record<string, Decide | undefined>)[DECIDE];
  expect(found, `${DECIDE} of src/app/pack-notice-over.ts`).toBeTypeOf('function');
  return found!;
}

/** A notice as the pages give one and the text table fills it. */
const NOTICE: Said = { key: NOTICE_ADDED, vars: { pack: pack(A).name } };
/** Main's form, as the layer and the doors below name it. */
const MAINS = `${NOTICE_FORM.id}/${NOTICE_FORM.moment}`;
/** The moments of a screen a family holds a carried file of, by the folder's own names. */
const momentsOf = (id: string, family: string): string[] => {
  const tail = `_${family}.json`;
  return readdirSync(new URL(`../../src/ui/layouts/${id}/`, import.meta.url)).filter((name) => name.endsWith(tail)).map((name) => name.slice(0, -tail.length)).sort();
};
interface Cell { at: string; file: LayoutFile; held: Form }
/** The two screens that bear the notice, in each window of the showcase, by the first file the folder holds of each. */
const cells = (): Cell[] => SHAPES.flatMap(({ family }) => [LOADOUT_SCREENS[0], MAP_SCREENS[0]].map((id) => {
  const moment = momentsOf(id, family)[0]!;
  return { at: `${id}/${moment} ${family}`, file: layoutFile(id, moment, family), held: (i: string, m: string) => layoutFile(i, m, family) };
}));

/** The page's doors, each writing down that it was asked, in the order of the askings. */
function doors(notice: Said | null, form: Form, didNotCome: boolean): { said: string[]; named: () => Said | null; form: Form; failed: (id: string, moment: string) => boolean } {
  const said: string[] = [];
  return {
    said,
    named: () => { said.push('named'); return notice; },
    form: (id, moment) => { said.push(`form ${id}/${moment}`); return form(id, moment); },
    failed: (id, moment) => { said.push(`failed ${id}/${moment}`); return didNotCome; },
  };
}
const never: Form = () => null;

describe('O3869: the page\'s deciding of the packs\' notice (src/app/pack-notice-over.ts), as src/app/game.ts calls it', () => {
  // The words are measured by the widths' table (src/ui/own-words.ts), as on the page once it has come.
  beforeAll(async () => { await widths(); });

  it('the control: the two screens are met in every window, and Main\'s form is the one the layer names', () => {
    const all = cells();
    expect(all.length).toBe(SHAPES.length * [LOADOUT_SCREENS[0], MAP_SCREENS[0]].length);
    for (const cell of all) expect(underPackNotice(cell.file, NOTICE, cell.held), cell.at).not.toBeNull();
  }, READS_FILES_MS);

  it('Main\'s form held: the plate is laid as the layer lays it and nothing is owed; whether the form failed is not asked', () => {
    const decide = deciding();
    for (const cell of cells()) {
      const door = doors(NOTICE, cell.held, true);
      const got = decide(cell.file, false, door.named, door.form, door.failed);
      expect([got.owed, got.lost], cell.at).toEqual([false, false]);
      expect(got.laid.elements.length, `${cell.at}: one plate more`).toBe(cell.file.elements.length + 1);
      expect(JSON.stringify(got.laid), cell.at).toBe(JSON.stringify(underPackNotice(cell.file, NOTICE, cell.held)));
      expect(door.said, cell.at).toEqual(['named', `form ${MAINS}`]);
    }
  }, READS_FILES_MS);

  it('Main\'s form not come yet: the screen is owed and not lost, nothing is laid over it; the failing is asked AFTER the form', () => {
    const decide = deciding();
    for (const cell of cells()) {
      const door = doors(NOTICE, never, false);
      const got = decide(cell.file, false, door.named, door.form, door.failed);
      expect([got.owed, got.lost], cell.at).toEqual([true, false]);
      expect(got.laid, cell.at).toBe(cell.file);
      expect(door.said, cell.at).toEqual(['named', `form ${MAINS}`, `failed ${MAINS}`]);
    }
  }, READS_FILES_MS);

  it('Main\'s form DID NOT COME: the screen is owed and lost, so the page raises the plate of files that did not come', () => {
    const decide = deciding();
    for (const cell of cells()) {
      const door = doors(NOTICE, never, true);
      const got = decide(cell.file, false, door.named, door.form, door.failed);
      expect([got.owed, got.lost], cell.at).toEqual([true, true]);
      expect(got.laid, cell.at).toBe(cell.file);
    }
  }, READS_FILES_MS);

  it('under a plate of the page nothing is asked, of the core or of the door; where the core names none no form is asked', () => {
    const decide = deciding();
    for (const cell of cells()) {
      const plated = doors(NOTICE, never, true);
      expect(decide(cell.file, true, plated.named, plated.form, plated.failed), `${cell.at}: under a plate`).toEqual({ laid: cell.file, owed: false, lost: false });
      expect(plated.said, `${cell.at}: under a plate`).toEqual([]);
      const none = doors(null, never, true);
      expect(decide(cell.file, false, none.named, none.form, none.failed), `${cell.at}: none named`).toEqual({ laid: cell.file, owed: false, lost: false });
      expect(none.said, `${cell.at}: none named`).toEqual(['named']);
    }
  }, READS_FILES_MS);
});

describe('O3869: the page\'s own line of the packs\' notice (src/app/game.ts)', () => {
  const page = readFileSync(new URL('../../src/app/game.ts', import.meta.url), 'utf8');
  /** The save's banner is laid; the screen that is owed is answered (the plate raised where a file is lost). */
  const BANNER = 'laid = underSaveBanner(';
  const ANSWER = 'if (owed) { stale = true; if (lost && !plated && composed !== null) core.formAnswer(false); return; }';
  const count = (text: string, part: string): number => text.split(part).length - 1;

  it('the control: the banner\'s laying and the answer to a screen that is owed stand in the page, one time each, in that order', () => {
    expect(count(page, BANNER)).toBe(1);
    expect(count(page, ANSWER)).toBe(1);
    expect(page.indexOf(ANSWER)).toBeGreaterThan(page.indexOf(BANNER));
  });

  it('between them the page calls the deciding ONE time, with its own borrower and the forms\' word of a file that did not come, and takes its three answers', () => {
    const between = page.slice(page.indexOf(BANNER), page.indexOf(ANSWER));
    expect(between).toContain(`const packs = ${DECIDE}(laid, plated, () => core.noticeOver(), (id, from) => borrow(id, from, pct), (id, from) => forms.owed(id, from, lay.family, pct));`);
    for (const taken of ['laid = packs.laid;', 'if (packs.owed) owed = true;', 'if (packs.lost) lost = true;']) expect(between, taken).toContain(taken);
  });

  it('and nowhere else: the page asks the core\'s notice and the deciding one time, and lays no notice by a line of its own', () => {
    expect(count(page, `${DECIDE}(`)).toBe(1);
    expect(count(page, 'core.noticeOver(')).toBe(1);
    expect(count(page, 'underPackNotice')).toBe(0);
  });
});
