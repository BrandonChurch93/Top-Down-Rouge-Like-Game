// The binder of the kit swatch: a reference sheet laid once, on the computer's canvas, with nothing laid over it.
// Every expectation is read from the data or from the layout as carried.
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import { BINDERS, bound } from '../../../src/ui/bound';
import * as binder from '../../../src/ui/binders/kit_swatch';
import { freshRunUi } from '../../../src/ui/flow';
import { FAMILIES, TEXT_SIZES, WINDOWS, boundBy, everyFile, fileOf, inWindow, momentsOf, wordFaults } from './screens3_helpers';
import { ruled } from './g3-rules';

const SCREEN = 'kit_swatch';
const files = everyFile(SCREEN);
const { MOMENT, bind, screens } = binder;

describe('the binder of the kit swatch', () => {
  it('is found by its file; the sheet is one moment, held by the first family alone, at every text size', () => {
    for (const id of screens) expect(BINDERS[id]).toBe(bind);
    expect(momentsOf(SCREEN)).toEqual([MOMENT]);
    expect([...new Set(files.map((f) => f.family))]).toEqual([FAMILIES[0]]);
    expect(files.map((f) => f.size).sort()).toEqual([...TEXT_SIZES].sort());
  });

  it('lays nothing over the sheet, and every word of it is a text key the data holds', () => {
    for (const { file } of files) {
      const elements = boundBy(bind, SCREEN, file);
      expect(elements).toEqual(ruled(file.elements));
      expect(wordFaults(elements)).toEqual([]);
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
