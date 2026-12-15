// BEHIND "DELETE SAVE" AND "IMPORT SAVE", UNDER A TROUBLE OF THE SAVE, THE SETTINGS' SAVE STATUS SAYS THE TROUBLE
// (the keeper's row O4007; game-plan/GAME-PLAN-exact-rules.md l.131, H7: "retain the last known good save and
// avoid a saved check mark"; "Settings says what is available"; src/ui/own-rules.ts l.9: "nothing behind a prompt
// changes its look the moment the prompt opens").
// Under a trouble of the save the Settings' Save status row says the trouble in the banner's own words, and its
// rows stand where the moment composed for that trouble has them (src/ui/save-status-row.ts, the keeper's row
// O2771). The two prompts open over that group, and their files carry the plain group with the word of a save
// that is kept: so at the press the row behind the dim said that the save is kept, under the banner that says it
// is not. This file holds: told the trouble, as the Settings' view is (`save`), the value behind the prompt says
// the trouble's word and no word of a kept save stands; and the rows behind the prompt stand as the Settings'
// own rows stand under that trouble, part for part.
// A prompt's binder reaches its own screen's files alone (`sibling`), so the Settings' rows are read from a table
// made from the Settings' files, src/ui/save-rows-told.json: the third test here is its maker's sum and holds it
// to the carried files, row for row.
// PICK J117 (H7 names the check mark to avoid and no line of the plan says what stands behind a prompt): what
// the Settings' own row lays, and nothing else. To undo: the branch of `save` in src/ui/save-scope-behind.ts.
// No word and no number of the game is typed: the keys and the moments are read from src/ui/save-status-row.ts,
// the views from the binders, the files from the tree.
import '../fit/limit-files';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { byKey, each } from '../../../src/ui/bind';
import type { BindContext } from '../../../src/ui/bind';
import * as erase from '../../../src/ui/binders/delete_save';
import * as bring from '../../../src/ui/binders/import_save';
import { saveBCode } from '../../../src/ui/binders/fixtures/account';
import type { Banner } from '../../../src/ui/binders/g2/trouble';
import { freshRunUi } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { PLAIN_MOMENT, SCOPE_KEYS, SCOPE_SAYS, STATUS_MOMENT, STATUS_SAYS, laySaveStatus } from '../../../src/ui/save-status-row';
import type { SaveScope } from '../../../src/ui/save-status-row';
import { FAMILIES, TEXT_SIZES, everyFile, fileOf } from './screens3_helpers';
import type { Carried } from './screens3_helpers';

const SETTINGS = 'settings';
const DELETE = 'delete_save';
const IMPORT = 'import_save';
const SCOPES = Object.keys(SCOPE_SAYS) as SaveScope[];
const TROUBLES = Object.keys(STATUS_SAYS) as Banner[];
/** The table of the Settings' rows, as src/ui/save-scope-behind.ts reads it. */
const TABLE = fileURLToPath(new URL('../../../src/ui/save-rows-told.json', import.meta.url));
/** The moments the table tells: the plain group, and the group composed for each trouble. */
const TOLD = [PLAIN_MOMENT, ...TROUBLES.map((trouble) => STATUS_MOMENT[trouble])];

/** What a list and a line of words bear beyond a LayoutElement's own fields (src/ui/save-status-row.ts, `Placed`). */
type Placed = LayoutElement & { content_h?: number; lines?: number };
/** The look of a list's rows: the height of all its rows, and each part's box and lines, in the file's order. */
interface Look { rows_h: number | undefined; parts: { name: string; box: LayoutElement['box']; lines: number | undefined }[] }

/** The Save status value of a tree: the one part that says a word of a save that is kept. */
const status = (elements: LayoutElement[]): LayoutElement[] => SCOPE_KEYS.flatMap((key) => byKey(elements, key));
/** The list that holds a part by its name, with all it holds: the nearest part over it that bears the height of its rows. */
function listOf(elements: LayoutElement[], name: string): Placed[] {
  let over: Placed[] = [];
  for (const el of each(elements)) {
    const parts: Placed[] = [...each([el])];
    if ((el as Placed).content_h !== undefined && parts.some((part) => part.name === name)) over = parts;
  }
  return over;
}
const look = (parts: Placed[]): Look => ({ rows_h: parts[0]?.content_h, parts: parts.map((el) => ({ name: el.name, box: el.box, lines: el.lines })) });

/** A copy of a file's elements bound with a view, as the road hands it. */
function boundWith(bind: (elements: LayoutElement[], ctx: BindContext) => void, screen: string, c: Carried, view: unknown): LayoutElement[] {
  const elements = structuredClone(c.file.elements);
  bind(elements, { screen, state: null, ui: freshRunUi(), file: c.file, view });
  return elements;
}
/** What a prompt's file is bound with: its own view, told a scope or none, and a trouble of the save. */
const deleteView = (c: Carried, scope: SaveScope | undefined, save: Banner): unknown =>
  ({ step: erase.STEPS.find((step) => erase.deleteMoment(step) === c.moment)!, ...(scope === undefined ? {} : { scope }), save });
const importView = (c: Carried, scope: SaveScope | undefined, save: Banner): unknown =>
  ({ ...bring.viewOf(c.file.elements, saveBCode()), ...(scope === undefined ? {} : { scope }), save });
const where = (screen: string, c: Carried): string => `${screen}/${c.moment} ${c.family}${c.size}`;

/** The Settings' plain group in a file's family at its Text size, as carried. */
const plainOf = (c: Carried): LayoutFile => fileOf(SETTINGS, PLAIN_MOMENT, c.family, c.size);
/** The Settings' plain group under a trouble, as the Settings' own row lays it from the Settings' files. */
function settingsUnder(trouble: Banner, c: Carried): LayoutElement[] {
  const file = plainOf(c);
  const elements = structuredClone(file.elements);
  laySaveStatus(elements, trouble, { screen: SETTINGS, state: null, ui: freshRunUi(), file, sibling: (moment) => fileOf(SETTINGS, moment, c.family, c.size) });
  return elements;
}

/** Both prompts: the screen, its files, its binder and its view. */
const PROMPTS = [[DELETE, everyFile(DELETE), erase.bind, deleteView], [IMPORT, everyFile(IMPORT), bring.bind, importView]] as const;
/** Whether a prompt's file carries the Settings' plain group as the Settings carry it, part for part. */
const plain = (c: Carried): boolean => {
  const name = status(c.file.elements)[0]!.name;
  return JSON.stringify(look(listOf(c.file.elements, name))) === JSON.stringify(look(listOf(plainOf(c).elements, name)));
};

describe("behind Delete Save and Import Save, under a trouble of the save, the Settings' Save status says the trouble (O4007; GAME-PLAN-exact-rules.md l.131, H7)", () => {
  it('told a trouble of the save: the value behind the prompt says the trouble\'s word, and no word of a kept save stands, on both prompts, told a scope or none', () => {
    expect(TROUBLES.length).toBeGreaterThan(0);
    for (const trouble of TROUBLES) {
      for (const scope of [...SCOPES, undefined]) {
        for (const [screen, files, bind, viewOf] of PROMPTS) {
          expect(files.length).toBeGreaterThan(0);
          for (const c of files) {
            const kept = status(c.file.elements);
            expect(kept, `${where(screen, c)}: one status value`).toHaveLength(1);
            const elements = boundWith(bind, screen, c, viewOf(c, scope, trouble));
            expect(byKey(elements, STATUS_SAYS[trouble]).map((el) => el.name), `${where(screen, c)} under ${trouble}: the trouble's word`).toEqual([kept[0]!.name]);
            expect(status(elements), `${where(screen, c)} under ${trouble}: no word of a kept save`).toEqual([]);
          }
        }
      }
    }
  });

  it('told a trouble of the save: the rows behind the prompt stand as the Settings\' own rows stand under that trouble, part for part, where the file carries the plain group', () => {
    // ROW O4166 (the keeper's; sweep sheet 046): the premise of the loop over the scopes below, that there are scopes. That loop walks the scopes and none, as the first case's does (the lead's sh3ch (2)).
    expect(SCOPES.length, 'the scopes a view is told').toBeGreaterThan(0);
    for (const trouble of TROUBLES) {
      let moved = 0;
      for (const [screen, files, bind, viewOf] of PROMPTS) {
        const carry = files.filter(plain);
        expect(carry.length, `${screen}: files that carry the plain group`).toBeGreaterThan(0);
        for (const c of carry) {
          const name = status(c.file.elements)[0]!.name;
          const settings = look(listOf(settingsUnder(trouble, c), name));
          expect(settings.parts.length, `${where(screen, c)}: the Settings' list`).toBeGreaterThan(0);
          if (JSON.stringify(settings) !== JSON.stringify(look(listOf(c.file.elements, name)))) moved += 1;
          for (const scope of [...SCOPES, undefined]) expect(look(listOf(boundWith(bind, screen, c, viewOf(c, scope, trouble)), name)), `${where(screen, c)} under ${trouble}`).toEqual(settings);
        }
      }
      expect(moved, `under ${trouble}: files whose rows the Settings move`).toBeGreaterThan(0);
    }
  });

  it('the table of the Settings\' rows (src/ui/save-rows-told.json) says, of every family at every Text size, the list of the plain group and of the group composed for each trouble, as the files carry them', () => {
    const made: Record<string, { parts: string[]; told: Record<string, { rows_h: number; boxes: LayoutElement['box'][]; lines: (number | null)[] }> }> = {};
    for (const family of FAMILIES) {
      for (const size of TEXT_SIZES) {
        const file = fileOf(SETTINGS, PLAIN_MOMENT, family, size);
        const name = status(file.elements)[0]!.name;
        const list = listOf(file.elements, name)[0]!.name;
        const lists = TOLD.map((moment) => listOf(fileOf(SETTINGS, moment, family, size).elements, name));
        for (const parts of lists) {
          expect(parts[0]?.name, `${family}${size}: the same list in every moment`).toBe(list);
          expect(parts.map((el) => el.name), `${family}${size}: the same parts in every moment`).toEqual(lists[0]!.map((el) => el.name));
        }
        made[`${file.shape}|${file.text_scale}`] = {
          parts: lists[0]!.map((el) => el.name),
          told: Object.fromEntries(TOLD.map((moment, i) => [moment, { rows_h: lists[i]![0]!.content_h!, boxes: lists[i]!.map((el) => el.box), lines: lists[i]!.map((el) => el.lines ?? null) }])),
        };
      }
    }
    expect(Object.keys(made)).toHaveLength(FAMILIES.length * TEXT_SIZES.length);
    expect(existsSync(TABLE), 'the table is there').toBe(true);
    expect((JSON.parse(readFileSync(TABLE, 'utf8')) as { rows: unknown }).rows).toEqual(made);
  });

  it('a file that does not carry the plain group (a moment the road does not show): its rows stand as carried under a trouble', () => {
    expect(PROMPTS.flatMap(([, files]) => files.filter((of) => !plain(of))).length, 'files that do not carry the plain group').toBeGreaterThan(0);
    for (const trouble of TROUBLES) {
      for (const [screen, files, bind, viewOf] of PROMPTS) {
        for (const c of files.filter((of) => !plain(of))) {
          const name = status(c.file.elements)[0]!.name;
          expect(look(listOf(boundWith(bind, screen, c, viewOf(c, undefined, trouble)), name)), `${where(screen, c)} under ${trouble}`).toEqual(look(listOf(c.file.elements, name)));
        }
      }
    }
  });
});
