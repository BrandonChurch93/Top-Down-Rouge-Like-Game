// BEHIND "DELETE SAVE" AND "IMPORT SAVE" THE SETTINGS' SAVE STATUS SAYS WHERE THE PAGE KEEPS ITS SAVE
// (the keeper's row O3951; game-plan/STORES.md l.932: the showcase says the browser's word, `menu.settings.save_browser`,
// "where it applies"; game-plan/GAME-PLAN-settings.md l.67: the Save status is a "Read-only status showing storage
// scope"; src/ui/own-rules.ts l.9: "nothing behind a prompt changes its look the moment the prompt opens").
// The two prompts open over the Settings' Save group, and their files carry that group with the store build's
// word. On a page that saves in a browser the Settings said the browser's word (src/ui/save-status-row.ts,
// the keeper's row O2811), so the word behind the dim changes at the press. This file holds: where the view
// given to a prompt's binder says the scope of the page, the value behind the prompt says that scope's word.
// PICK J116 (STORES.md l.932 and settings l.67 name the row's word; no line of the plan says what stands behind
// a prompt): the key alone is laid, and the look is a composed one because the first test here holds that every
// file of a moment the road shows carries the value as the Settings' file composed with that word carries it,
// in every field but its key. To undo: the call in the two binders.
// UNDER A TROUBLE OF THE SAVE (game-plan/GAME-PLAN-exact-rules.md l.131, H7: "avoid a saved check mark") the view is
// told the trouble as the Settings' view is (`save`), and no word of a kept save is laid that the file did not
// carry. NOT HELD HERE: the trouble's own word behind a prompt (the Settings say it on a taller row; the prompts'
// files carry the plain group).
// No word and no number of the game is typed: the keys and the moments are read from src/ui/save-status-row.ts,
// the views from the binders, the files from the tree.
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import { byKey, named } from '../../../src/ui/bind';
import type { BindContext } from '../../../src/ui/bind';
import * as erase from '../../../src/ui/binders/delete_save';
import * as bring from '../../../src/ui/binders/import_save';
import { saveBCode } from '../../../src/ui/binders/fixtures/account';
import { freshRunUi } from '../../../src/ui/flow';
import type { LayoutElement } from '../../../src/ui/layouts';
import { SCOPE_KEYS, SCOPE_MOMENT, SCOPE_SAYS, STATUS_SAYS } from '../../../src/ui/save-status-row';
import type { SaveScope } from '../../../src/ui/save-status-row';
import { everyFile, fileOf } from './screens3_helpers';
import type { Carried } from './screens3_helpers';

const SETTINGS = 'settings';
const DELETE = 'delete_save';
const IMPORT = 'import_save';
const SCOPES = Object.keys(SCOPE_SAYS) as SaveScope[];
/** The troubles of the save a view is told, by the names the Settings' row knows them by. */
const TROUBLES = Object.keys(STATUS_SAYS);
/** The key of a scope's word, and the keys of every other word of a save that is kept. */
const others = (scope: SaveScope): string[] => SCOPE_KEYS.filter((key) => key !== SCOPE_SAYS[scope]);

/** The files of Delete Save: each is of a step the road shows (tests/ui/binders/delete_save.test.ts holds that the folder has no other moment). */
const deletes = everyFile(DELETE);
/** A code in the box: any words at all, here the sample save's facts written out (the moment of a view asks only whether the box is empty). */
const CODE = JSON.stringify(saveBCode());
const EMPTY: bring.ImportView = { pasted: '', refusal: null, facts: null };
/** Every view Import Save has, as tests/ui/binders/import_save.test.ts makes them: the empty box, a code not checked yet, each refusal, the preview. */
const VIEWS: bring.ImportView[] = [EMPTY, { ...EMPTY, pasted: CODE }, ...(Object.keys(bring.REFUSALS) as bring.Refusal[]).map((refusal) => ({ pasted: CODE, refusal, facts: null })), { pasted: CODE, refusal: null, facts: saveBCode() }];
/** The moments the road shows of Import Save: a view's (`focus_cancel` is of no view: src/ui/binders/import_save.ts, `importMoment`). */
const ROAD = new Set(VIEWS.map(bring.importMoment));
/** The files of Import Save of a moment the road shows. */
const imports = everyFile(IMPORT).filter((c) => ROAD.has(c.moment));

/** The Save status value of a tree: the one part that says a word of a save that is kept. */
function status(elements: LayoutElement[]): LayoutElement[] {
  return SCOPE_KEYS.flatMap((key) => byKey(elements, key));
}
/** The value the Settings' file composed with a scope's word holds, in a file's family at its Text size. */
function composed(scope: SaveScope, c: Carried): LayoutElement {
  const all = byKey(fileOf(SETTINGS, SCOPE_MOMENT[scope], c.family, c.size).elements, SCOPE_SAYS[scope]);
  expect(all, `${SETTINGS}/${SCOPE_MOMENT[scope]} ${c.family}${c.size}: the value with the scope's word`).toHaveLength(1);
  return all[0]!;
}
/** A copy of a file's elements bound with a view, as the road hands it. */
function boundWith(bind: (elements: LayoutElement[], ctx: BindContext) => void, screen: string, c: Carried, view: unknown): LayoutElement[] {
  const elements = structuredClone(c.file.elements);
  bind(elements, { screen, state: null, ui: freshRunUi(), file: c.file, view });
  return elements;
}
/** What a prompt's file is bound with: its own view (the first step of Delete Save; the view an Import Save file was composed for), told a scope or none. */
const deleteView = (c: Carried, scope?: SaveScope, save?: string): unknown => ({ step: erase.STEPS.find((step) => erase.deleteMoment(step) === c.moment)!, ...(scope === undefined ? {} : { scope }), ...(save === undefined ? {} : { save }) });
const importView = (c: Carried, scope?: SaveScope, save?: string): unknown => ({ ...bring.viewOf(c.file.elements, saveBCode()), ...(scope === undefined ? {} : { scope }), ...(save === undefined ? {} : { save }) });
const where = (screen: string, c: Carried): string => `${screen}/${c.moment} ${c.family}${c.size}`;

describe("behind Delete Save and Import Save the Settings' Save status says where the page keeps its save (O3951; STORES.md l.932; GAME-PLAN-settings.md l.67)", () => {
  it('the ground of PICK J116: every file of a moment the road shows carries one status value, and it is the value the Settings composed with each scope\'s word, in every field but its key', () => {
    expect(SCOPES.length).toBeGreaterThan(0);
    expect(deletes.length).toBeGreaterThan(0);
    expect(imports.length).toBeGreaterThan(0);
    expect([...new Set(imports.map((c) => c.moment))].sort(), 'every moment of a view has its files').toEqual([...ROAD].sort());
    for (const [screen, files] of [[DELETE, deletes], [IMPORT, imports]] as const) {
      for (const c of files) {
        const carried = status(c.file.elements);
        expect(carried, `${where(screen, c)}: one status value`).toHaveLength(1);
        for (const scope of SCOPES) expect({ ...carried[0]!, text_key: SCOPE_SAYS[scope] }, `${where(screen, c)}: as composed for ${scope}`).toEqual(composed(scope, c));
      }
    }
  });

  it('Delete Save, told the scope of the page: the value behind the prompt is the one the Settings composed with that scope\'s word, and no other word of a kept save stands', () => {
    for (const scope of SCOPES) {
      for (const c of deletes) {
        const elements = boundWith(erase.bind, DELETE, c, deleteView(c, scope));
        expect(byKey(elements, SCOPE_SAYS[scope]), `${where(DELETE, c)}: the word of ${scope}`).toEqual([composed(scope, c)]);
        expect(others(scope).flatMap((key) => byKey(elements, key)), `${where(DELETE, c)}: no other word`).toEqual([]);
      }
    }
  });

  it('Import Save, told the scope of the page: the value behind the prompt is the one the Settings composed with that scope\'s word, and no other word of a kept save stands', () => {
    for (const scope of SCOPES) {
      for (const c of imports) {
        const elements = boundWith(bring.bind, IMPORT, c, importView(c, scope));
        expect(byKey(elements, SCOPE_SAYS[scope]), `${where(IMPORT, c)}: the word of ${scope}`).toEqual([composed(scope, c)]);
        expect(others(scope).flatMap((key) => byKey(elements, key)), `${where(IMPORT, c)}: no other word`).toEqual([]);
      }
    }
  });

  it('told no scope (a page with no save; a still of the file): the status value stands as carried, on both prompts', () => {
    for (const c of deletes) {
      const kept = status(c.file.elements)[0]!;
      expect(named(boundWith(erase.bind, DELETE, c, deleteView(c)), kept.name), where(DELETE, c)).toEqual(kept);
    }
    for (const c of imports) {
      const kept = status(c.file.elements)[0]!;
      expect(named(boundWith(bring.bind, IMPORT, c, importView(c)), kept.name), where(IMPORT, c)).toEqual(kept);
    }
  });

  it('told a trouble of the save beside the scope: no word of a kept save is laid that the file did not carry, on both prompts (H7)', () => {
    expect(TROUBLES.length).toBeGreaterThan(0);
    for (const save of TROUBLES) {
      for (const scope of SCOPES) {
        for (const [screen, files, bind, viewOf] of [[DELETE, deletes, erase.bind, deleteView], [IMPORT, imports, bring.bind, importView]] as const) {
          for (const c of files) {
            const carried = status(c.file.elements)[0]!.text_key;
            const elements = boundWith(bind, screen, c, viewOf(c, scope, save));
            // ROW O4164 (the keeper's; sweep sheet 045): the premise of the next line, that a word of a kept save stands that the file does not carry.
            expect(SCOPE_KEYS.filter((key) => key !== carried).length, `${where(screen, c)}: a word of a kept save the file does not carry`).toBeGreaterThan(0);
            expect(SCOPE_KEYS.filter((key) => key !== carried).flatMap((key) => byKey(elements, key)), `${where(screen, c)} under ${save}`).toEqual([]);
          }
        }
      }
    }
  });
});
