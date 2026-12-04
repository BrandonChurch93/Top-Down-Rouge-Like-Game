// The binder of the app icon's sheet: a reference sheet laid once, on the computer's canvas, with nothing laid over it.
// Every expectation is read from the data or from the layout as carried.
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import { byKey } from '../../../src/ui/bind';
import { BINDERS, bound } from '../../../src/ui/bound';
import * as binder from '../../../src/ui/binders/app_icon';
import { freshRunUi } from '../../../src/ui/flow';
import { words } from '../../../src/ui/words';
import { FAMILIES, TEXT_SIZES, WINDOWS, boundBy, everyFile, fileOf, inWindow, momentsOf, said, wordFaults } from './screens3_helpers';

const SCREEN = 'app_icon';
const files = everyFile(SCREEN);
const { MOMENT, bind, screens } = binder;

describe('the binder of the sheet of the app icon', () => {
  it('is found by its file; the sheet is one moment, held by the first family alone, at every text size', () => {
    for (const id of screens) expect(BINDERS[id]).toBe(bind);
    expect(momentsOf(SCREEN)).toEqual([MOMENT]);
    expect([...new Set(files.map((f) => f.family))]).toEqual([FAMILIES[0]]);
    expect(files.map((f) => f.size).sort()).toEqual([...TEXT_SIZES].sort());
  });

  it('lays nothing over the sheet, and every word of it is a text key the data holds', () => {
    for (const { file } of files) {
      const elements = boundBy(bind, SCREEN, file);
      expect(elements).toEqual(file.elements);
      expect(wordFaults(elements)).toEqual([]);
    }
  });

  it('the name under the icon is the app\'s name by its key, on both grounds', () => {
    for (const { file } of files) {
      const names = byKey(file.elements, binder.NAME);
      expect(names.length).toBeGreaterThan(0);
      for (const el of names) expect(said(el)).toBe(words(binder.NAME));
    }
  });

  it('composes in the window of its family, and has no layout in a window of another', () => {
    const made = WINDOWS.map((window) => inWindow(bind, SCREEN, MOMENT, window));
    const held = made.filter((m) => m !== null);
    expect(held.length).toBe(WINDOWS.length - (FAMILIES.length - 1));
    for (const m of held) expect(m!.items.length).toBeGreaterThan(0);
  });

  it('leaves the file untouched, and a screen opened from outside as its file stands', () => {
    const file = fileOf(SCREEN, MOMENT);
    const before = JSON.stringify(file);
    expect(bound(SCREEN, file, null, freshRunUi(), true)).not.toBe(file);
    expect(JSON.stringify(file)).toBe(before);
    expect(bound(SCREEN, file, null, freshRunUi(), false)).toBe(file);
  });
});
