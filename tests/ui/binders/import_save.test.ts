// Import Save's binder: the box and the line of a refused code on the entry view, and what a good code
// holds on the preview. Every expectation is read from the data, from the fixture or from the layout as carried.
import '../fit/limit-files';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { byKey, count, named } from '../../../src/ui/bind';
import { BINDERS, bound } from '../../../src/ui/bound';
import { saveBCode } from '../../../src/ui/binders/fixtures/account';
import {
  BOX, BOX_WORDS, CLEARED, GOLD, LAND, LINE_END, MOUNTS, PASTE, REFUSALS, REFUSAL_LINE, REFUSAL_WORDS, VERSION, WEAPONS,
  bind, importMoment, screens, show, viewOf,
} from '../../../src/ui/binders/import_save';
import type { ImportView, Refusal } from '../../../src/ui/binders/import_save';
import { freshRunUi } from '../../../src/ui/flow';
import { levels } from '../../../src/data/index';
import { nameOf, words } from '../../../src/ui/words';
import { WINDOWS, boundBy, everyFile, fileOf, inWindow, momentsOf, ownMomentOf, said, wordFaults } from './screens3_helpers';
import * as reducer from '../../../src/ui/binders/import_save';
import { liveControls, pressFaults } from './screens3_helpers';
import type { Dead } from './screens3_helpers';
import type { LayoutElement } from '../../../src/ui/layouts';
import { over, widths, wordWidth } from '../../../src/ui/own-words';
import { READS_FILES_MS } from '../fit/patience';
import { boundOf, carried } from './g2-kit';
import { ruled } from './g3-rules';

const SCREEN = 'import_save';
const files = everyFile(SCREEN);
/** The moment a moment of a device stands for (the data's builder's `<moment>_keys_not_approved`, `<moment>_pad_not_approved`); itself where it is no device's. */
const own = ownMomentOf(SCREEN);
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
        expect(importMoment(view)).toBe(own(moment));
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
        // A view's own moment is laid for every window; a moment of a device for the windows that take that device alone.
        if (made === null) { expect(own(moment), `${moment} in ${window}`).not.toBe(moment); continue; }
        const ids = made.controls.filter((k) => k.enabled).map((k) => k.id);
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

// THE ROAD'S VIEW (the scaffold builder's ask of Dec 10, 2026, 9:23 AM MT, O355's other side: the road holds the
// true view, the player's code in the box, the save's answer to CONTINUE; `bind` laid the file's sample and the
// code of Save B whatever it was handed).
describe('Import Save lays the view the road hands it', () => {
  beforeAll(async () => { await widths(); });
  const kept = carried(SCREEN);
  /** A code that is no file's sample: a sample with its payload's letters written twice (none typed). */
  const other = (): string => { const [head, payload, check] = sampleCode().split('.') as [string, string, string]; return [head, payload + payload, check].join('.'); };
  /** A code as long as a save's own are (a new account's is over a thousand letters): the sample's letters, so many times as it has letters. */
  const long = (): string => sampleCode().repeat(sampleCode().length);
  const entryFiles = kept.filter((of) => named(of.file.elements, BOX_WORDS) !== null);
  /** The code the box draws, its lines read as one (a narrow box at a larger Text size takes a short code on two lines). */
  const codeIn = (elements: LayoutElement[]): string => said(named(elements, BOX_WORDS)!).split(LINE_END).join('');

  it('the box says the code of the view, not the file\'s sample; a code not yet checked has no line and no fault', () => {
    expect(entryFiles.length).toBeGreaterThan(0);
    for (const of of entryFiles) {
      const elements = boundOf(bind, SCREEN, of, { pasted: other(), refusal: null, facts: null } satisfies ImportView);
      expect(codeIn(elements), of.name).toBe(other());
      expect(named(elements, REFUSAL_LINE)?.hidden ?? true, of.name).toBe(true);
      expect(named(elements, BOX)!.state, of.name).toBeUndefined();
    }
  }, READS_FILES_MS);
  it('an empty box asks for the code, whatever the file\'s sample', () => {
    for (const of of entryFiles) {
      const elements = boundOf(bind, SCREEN, of, empty);
      expect(said(named(elements, BOX_WORDS)!), of.name).toBe(words(PASTE));
    }
  }, READS_FILES_MS);
  it('each refusal of the save says its own line under the box, on every file of the entry view', () => {
    for (const reason of reasons) {
      for (const of of entryFiles) {
        const elements = boundOf(bind, SCREEN, of, { pasted: other(), refusal: reason, facts: null } satisfies ImportView);
        const line = named(elements, REFUSAL_WORDS);
        if (line === null) continue;
        expect(line.text_key, `${of.name}, ${reason}`).toBe(REFUSALS[reason]);
        expect(codeIn(elements), of.name).toBe(other());
      }
    }
  }, READS_FILES_MS);
  it('the preview says the facts of the view\'s code, not Save B\'s', () => {
    const b = saveBCode();
    const facts = { ...b, version: b.version + 1, gold: b.gold + 1, furthest: { ...b.furthest, cleared: b.furthest.cleared - 1 } };
    const previews = kept.filter((of) => byKey(of.file.elements, VERSION).length > 0);
    expect(previews.length).toBeGreaterThan(0);
    for (const of of previews) {
      const elements = boundOf(bind, SCREEN, of, { pasted: other(), refusal: null, facts } satisfies ImportView);
      expect(said(named(elements, GOLD)!), of.name).toBe(count(facts.gold));
      expect(byKey(elements, VERSION)[0]!.vars?.['version'], of.name).toBe(facts.version);
      expect(named(elements, CLEARED)!.vars?.['n'], of.name).toBe(facts.furthest.cleared);
    }
  }, READS_FILES_MS);
  it('with no view it is the file\'s sample and the code of Save B, as before', () => {
    for (const of of kept) expect(JSON.stringify(boundOf(bind, SCREEN, of)), of.name).toBe(JSON.stringify(boundBy(bind, SCREEN, of.file)));
    const preview = kept.find((of) => byKey(of.file.elements, VERSION).length > 0)!;
    expect(said(named(boundOf(bind, SCREEN, preview), GOLD)!)).toBe(count(saveBCode().gold));
  }, READS_FILES_MS);

  // A SAVE'S CODE IS LONGER THAN THE BOX (a new account's is over a thousand letters, in one word; the box is
  // composed for so many lines). The page breaks a line at a space alone, so a code laid whole would stand on
  // one line far out of its box. No smaller type, no ellipsis, no overlap (game-plan/GAME-PLAN-text.md l.34).
  describe('a code longer than the box', () => {
    /** The lines the box draws, and the room of one. */
    const laid = (of: (typeof kept)[number], pasted: string): { lines: string[]; box: LayoutElement; room: number } => {
      const elements = boundOf(bind, SCREEN, of, { pasted, refusal: null, facts: null } satisfies ImportView);
      const box = named(elements, BOX_WORDS)!;
      return { lines: box.text!.split(LINE_END), box, room: box.box![2]! };
    };
    it('stands on no more lines than the box is composed for, each line no wider than the box\'s room at the size of its words', () => {
      for (const of of entryFiles) {
        const { lines, box, room } = laid(of, long());
        expect(lines.length, of.name).toBeLessThanOrEqual(box.lines!);
        expect(lines.length, of.name).toBe(named(of.file.elements, BOX_WORDS)!.lines);
        for (const line of lines) expect(over(wordWidth(box, of.file, line)!, room), `${of.name}: "${line.slice(0, 12)}" of ${line.length} letters`).toBe(false);
        // The words keep their size and their box.
        expect(box.size, of.name).toBe(named(of.file.elements, BOX_WORDS)!.size);
        expect(box.box, of.name).toEqual(named(of.file.elements, BOX_WORDS)!.box);
      }
    }, READS_FILES_MS);
    it('draws the code from its first letter on, letter for letter, and every line but a last short one is as long as its room takes', () => {
      for (const of of entryFiles) {
        const { lines, box, room } = laid(of, long());
        const drawn = lines.join('');
        expect(long().startsWith(drawn), of.name).toBe(true);
        let at = 0;
        for (const line of lines) {
          at += line.length;
          const next = long()[at];
          if (next !== undefined) expect(over(wordWidth(box, of.file, line + next)!, room), `${of.name}: one letter more would stand in the room after "${line.slice(-6)}"`).toBe(true);
        }
      }
    }, READS_FILES_MS);
    it('a code that the box takes whole is drawn whole; on one line where its first line takes it, which some file of every family does', () => {
      const oneLine = new Set<string>();
      for (const of of entryFiles) {
        const { lines, box, room } = laid(of, other());
        expect(lines.join(''), of.name).toBe(other());
        if (!over(wordWidth(box, of.file, other())!, room)) { expect(lines, of.name).toEqual([other()]); oneLine.add(of.family); }
      }
      expect([...oneLine].sort()).toEqual([...new Set(entryFiles.map((of) => of.family))].sort());
    }, READS_FILES_MS);
    it('the view keeps the whole code: what the box does not draw is not lost to CONTINUE', () => {
      expect(reducer.typed(empty, long()).pasted).toBe(long());
    });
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
    expect(pasted, 'the folder bears a sample for the box').toBeDefined();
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

// ROW O4151 (the keeper's; sweep sheet 034, a lack): WHAT THE BOX DRAWS BEFORE THE TABLE OF WIDTHS HAS COME
// (src/ui/binders/import_save.ts `boxLines`: "the box then draws as many letters as its file's own sample has").
// Every case above that hands the binder a view stands behind the wait for the table. This one stands in a graph
// of the modules loaded anew, as a page loaded anew holds them (tests/ui/own-words-asked.test.ts does the same):
// there nothing has asked for the table, so nothing has come, whatever the cases above asked. It is the file's
// last case, and it waits for the table at its end, so no asking is on its way when the file is done.
describe('Import Save\'s box before the table of widths has come', () => {
  it('draws the view\'s code from its first letter, as many letters as the file\'s own sample has and one at the least', async () => {
    vi.resetModules();
    const measure = await import('../../../src/ui/own-words');
    const early = await import('../../../src/ui/binders/import_save');
    const code = sampleCode().repeat(sampleCode().length);
    const entry = carried(SCREEN).filter((of) => named(of.file.elements, BOX_WORDS) !== null);
    expect(entry.length).toBeGreaterThan(0);
    for (const of of entry) {
      const sample = named(of.file.elements, BOX_WORDS)!.text?.length ?? 0;
      const elements = boundOf(early.bind, SCREEN, of, { pasted: code, refusal: null, facts: null } satisfies ImportView);
      // The guard of the premise: the box asked for a measure and the table has not come, so a width is none here.
      expect(measure.widthsOwed(), of.name).not.toBeNull();
      expect(said(named(elements, BOX_WORDS)!), of.name).toBe(code.slice(0, Math.max(sample, 1)));
    }
    await measure.widths();
  }, READS_FILES_MS);
});
