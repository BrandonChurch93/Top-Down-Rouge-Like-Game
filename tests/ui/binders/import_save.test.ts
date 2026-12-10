// Import Save's binder: the box and the line of a refused code on the entry view, and what a good code
// holds on the preview. Every expectation is read from the data, from the fixture or from the layout as carried.
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import { byKey, count, named } from '../../../src/ui/bind';
import { BINDERS, bound } from '../../../src/ui/bound';
import { saveBCode } from '../../../src/ui/binders/fixtures/account';
import {
  BOX, BOX_WORDS, CLEARED, GOLD, LAND, MOUNTS, PASTE, REFUSALS, REFUSAL_LINE, REFUSAL_WORDS, VERSION, WEAPONS,
  bind, importMoment, screens, show, viewOf,
} from '../../../src/ui/binders/import_save';
import type { ImportView, Refusal } from '../../../src/ui/binders/import_save';
import { freshRunUi } from '../../../src/ui/flow';
import { levels } from '../../../src/data/index';
import { nameOf, words } from '../../../src/ui/words';
import { WINDOWS, boundBy, everyFile, fileOf, inWindow, momentsOf, said, wordFaults } from './screens3_helpers';
import * as reducer from '../../../src/ui/binders/import_save';
import { liveControls, pressFaults } from './screens3_helpers';
import type { Dead } from './screens3_helpers';
import { ruled } from './g3-rules';

const SCREEN = 'import_save';
const files = everyFile(SCREEN);
const CANCEL = 'menu.common.cancel';
const CONTINUE = 'menu.common.continue';
const IMPORT = 'menu.save.import_btn';
const reasons = Object.keys(REFUSALS) as Refusal[];
/** A code as a file's box shows one: read from the carried sample, none typed here. */
const sampleCode = (): string => named(fileOf(SCREEN, importMoment({ pasted: '', refusal: reasons[0]!, facts: null })).elements, BOX_WORDS)!.text!;
const empty: ImportView = { pasted: '', refusal: null, facts: null };

describe('the binder of Import Save', () => {
  it('is found by its file; every view has a moment of the folder, and every moment but the focus\'s is a view\'s', () => {
    for (const id of screens) expect(BINDERS[id]).toBe(bind);
    const code = sampleCode();
    const views: ImportView[] = [empty, { ...empty, pasted: code }, ...reasons.map((refusal) => ({ pasted: code, refusal, facts: null })), { pasted: code, refusal: null, facts: saveBCode() }];
    const named_ = new Set(views.map(importMoment));
    for (const m of named_) expect(momentsOf(SCREEN)).toContain(m);
    // The moments no view names are the app's (where the focus stands), and they show a view that has one.
    for (const m of momentsOf(SCREEN).filter((x) => !named_.has(x))) expect(named_).toContain(importMoment(viewOf(fileOf(SCREEN, m).elements, saveBCode())));
    expect(new Set(reasons.map((refusal) => importMoment({ pasted: code, refusal, facts: null }))).size).toBe(reasons.length);
  });

  it('each file read as a view and laid again says what the file says: the sample in the box, the line of its refusal, the code of Save B', () => {
    const facts = saveBCode();
    for (const { file, moment } of files) {
      const view = viewOf(file.elements, facts);
      const elements = boundBy(bind, SCREEN, file);
      // The one change of the preview: the land is said by its name of the data, where the file names its code.
      const land = named(elements, LAND);
      const asFile = structuredClone(file.elements);
      if (land !== null) Object.assign(named(asFile, LAND)!, { text: land.text, name_id: undefined });
      expect(JSON.parse(JSON.stringify(elements))).toEqual(JSON.parse(JSON.stringify(ruled(asFile))));
      if (view.facts === null) {
        expect(land).toBeNull();
        expect(importMoment(view)).toBe(moment);
        const box = named(elements, BOX_WORDS)!;
        if (view.pasted === '') expect(said(box)).toBe(words(PASTE));
        else expect(said(box)).toBe(view.pasted);
        expect(named(elements, REFUSAL_WORDS)?.text_key).toBe(view.refusal === null ? undefined : REFUSALS[view.refusal]);
      }
    }
  });

  it('the preview shows what the code holds: version, the furthest land and its cleared levels, the gold, one owned thing by name and more by count', () => {
    const facts = saveBCode();
    const previews = files.filter((f) => byKey(f.file.elements, VERSION).length > 0);
    expect(previews.length).toBeGreaterThan(0);
    const land = levels.find((l) => l.code !== facts.furthest.land)!;
    const other = { version: facts.version + 1, furthest: { land: land.code!, cleared: facts.furthest.cleared - 1 }, gold: facts.gold + facts.furthest.cleared, mounts: [...facts.mounts, ...facts.mounts], weapons: [] as string[] };
    for (const { file } of previews) {
      for (const f of [facts, other]) {
        const elements = structuredClone(file.elements);
        show(elements, { pasted: '', refusal: null, facts: f });
        expect(said(byKey(elements, VERSION)[0]!)).toBe(words(VERSION, { version: f.version }));
        expect(said(named(elements, LAND)!)).toBe(levels.find((l) => l.code === f.furthest.land)!.name);
        expect(said(named(elements, CLEARED)!)).toBe(words('menu.map.land_count', { n: f.furthest.cleared }));
        expect(said(named(elements, GOLD)!)).toBe(count(f.gold));
        for (const [name, ids] of [[MOUNTS, f.mounts], [WEAPONS, f.weapons]] as const) {
          const [only, ...more] = ids;
          expect(said(named(elements, name)!)).toBe(only !== undefined && more.length === 0 ? nameOf(only) : count(ids.length));
        }
        expect(wordFaults(elements)).toEqual([]);
      }
    }
  });

  it('the entry view: an empty box asks for the code and CONTINUE is off; a code not yet checked has no line and no fault; a refused code has its own line', () => {
    const code = sampleCode();
    for (const family of new Set(files.map((f) => f.family))) {
      for (const size of new Set(files.map((f) => f.size))) {
        const at = (view: ImportView): ReturnType<typeof structuredClone<typeof files[number]['file']['elements']>> => {
          const elements = structuredClone(fileOf(SCREEN, importMoment(view), family, size).elements);
          show(elements, view);
          return elements;
        };
        const blank = at(empty);
        expect(said(named(blank, BOX_WORDS)!)).toBe(words(PASTE));
        expect(named(blank, REFUSAL_LINE)).toBeNull();
        const typed = at({ ...empty, pasted: code.slice(1) });
        expect(said(named(typed, BOX_WORDS)!)).toBe(code.slice(1));
        expect(named(typed, REFUSAL_LINE)!.hidden).toBe(true);
        expect(named(typed, BOX)!.state).toBeUndefined();
        for (const refusal of reasons) {
          const refused = at({ pasted: code, refusal, facts: null });
          expect(said(named(refused, REFUSAL_WORDS)!)).toBe(words(REFUSALS[refusal]));
          expect(named(refused, REFUSAL_LINE)!.hidden).toBeUndefined();
          expect(named(refused, BOX)!.state).toBe(named(fileOf(SCREEN, importMoment({ pasted: code, refusal, facts: null }), family, size).elements, BOX)!.state);
        }
      }
    }
  });

  it('every word is a text key the data holds; it composes in the four windows: CANCEL always, IMPORT on the preview, CONTINUE on the entry view once a code stands in the box', () => {
    for (const { file } of files) expect(wordFaults(boundBy(bind, SCREEN, file))).toEqual([]);
    for (const window of WINDOWS) {
      for (const moment of momentsOf(SCREEN)) {
        const made = inWindow(bind, SCREEN, moment, window);
        expect(made).not.toBeNull();
        const ids = made!.controls.filter((k) => k.enabled).map((k) => k.id);
        const view = viewOf(fileOf(SCREEN, moment).elements, saveBCode());
        expect(ids.filter((id) => id === CANCEL).length).toBe(1);
        expect(ids.includes(IMPORT)).toBe(view.facts !== null);
        expect(ids.includes(CONTINUE)).toBe(view.facts === null && view.pasted !== '');
      }
    }
  });

  it('leaves the file untouched, and a screen opened from outside as its file stands', () => {
    const file = fileOf(SCREEN, importMoment(empty));
    const before = JSON.stringify(file);
    expect(bound(SCREEN, file, null, freshRunUi(), true)).not.toBe(file);
    expect(JSON.stringify(file)).toBe(before);
    expect(bound(SCREEN, file, null, freshRunUi(), false)).toBe(file);
  });
});

describe('Import Save\'s reducer', () => {
  const DEAD: Dead[] = [];
  const code = saveBCode();
  /** A pasted code as the lists composed one: the words of the box on a moment that holds some. */
  const pasted = momentsOf(SCREEN).map((m) => reducer.viewOf(fileOf(SCREEN, m).elements, code).pasted).find((t) => t !== '')!;

  it('takes every control a composed moment leaves live', () => {
    for (const moment of momentsOf(SCREEN)) {
      const view = reducer.viewOf(fileOf(SCREEN, moment).elements, code);
      const ids = liveControls(bind, SCREEN, moment);
      expect(ids.length, moment).toBeGreaterThan(0);
      expect(pressFaults((id) => reducer.press(view, id) !== null, ids, DEAD), moment).toEqual([]);
    }
  });

  it('the box takes the focus, CONTINUE asks the save to read the code, IMPORT asks it to replace the profile and goes to the Title, CANCEL returns', () => {
    const empty: ImportView = { pasted: '', refusal: null, facts: null };
    expect(reducer.press(empty, reducer.BOX_CONTROL)).toEqual({ kind: 'stay', view: empty });
    expect(reducer.press(empty, CONTINUE)).toBeNull();
    expect(reducer.press(empty, CANCEL)).toEqual({ kind: 'back', view: empty });
    const filled = reducer.typed(empty, pasted);
    expect(filled.pasted).toBe(pasted);
    expect(pasted).not.toBe('');
    expect(reducer.press(filled, CONTINUE)).toEqual({ kind: 'deed', view: filled, deed: { type: 'preview_code', code: pasted }, then: 'stay' });
    expect(reducer.press(filled, IMPORT)).toBeNull();
    for (const refusal of reasons) {
      const refused: ImportView = { ...filled, refusal };
      expect(reducer.press(refused, CONTINUE)!.kind).toBe('deed');
      expect(reducer.typed(refused, '')).toEqual(empty);
    }
    const read: ImportView = { ...filled, facts: code };
    expect(reducer.press(read, IMPORT)).toEqual({ kind: 'deed', view: read, deed: { type: 'confirm_import', code: pasted }, then: { screen: reducer.TITLE } });
    expect(reducer.press(read, CONTINUE)).toBeNull();
    expect(reducer.press(read, reducer.BOX_CONTROL)).toBeNull();
    expect(reducer.press(read, CANCEL)).toEqual({ kind: 'back', view: read });
  });
});
