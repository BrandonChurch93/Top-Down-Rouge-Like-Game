// ROW O499 OF work/OWED.md, HELD ("The composer draws no icon beside a word yet ...: \"With every piece cut,
// Pause's four buttons show no icon until that rule is built.\"").
//
// tests/ui/compose-icon.test.ts holds, on every carried file, that an icon rides on its word with the file's
// height, gap and side, and that none is lost where no pane cuts and no layer covers; tests/ui/paint-beside.test.ts
// that the painter draws the two as one group. Pause lays a layer over the field, so its files are not of
// those read for what they lack. Held here, on the row's own screen: on every carried file of Pause, every
// word that asks an icon beside it is told to the painter as a word that carries that icon, as many as the
// file asks, and each such icon is a part the kit's register holds a picture for. The screen is the row's; no
// number of the game is typed here.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import { compose } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import { COMMITTED } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { READS_FILES_MS } from './fit/patience';
import { everyElement, layoutsOf } from './fit/walk';

/** The row's screen, by its folder of src/ui/layouts. */
const SCREEN = 'pause';
const NONE = 0;

function made(file: LayoutFile): Item[] {
  const family = file.shape as Family, ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  return compose(file, layoutWindow(win), { overScene: false, words, nameOf, deviceScale: win.deviceScale }).items;
}
const worded = (el: LayoutElement): boolean => el.text !== undefined || el.text_key !== undefined || el.name_id !== undefined;
const tally = (keys: string[]): Record<string, number> => {
  const out: Record<string, number> = {};
  for (const k of keys.sort()) out[k] = (out[k] ?? NONE) + 1;
  return out;
};

describe('row O499: an icon beside a word, on Pause', () => {
  it('on every carried file of Pause: each word that asks an icon carries it, as many as asked, and the kit holds each icon\'s picture', () => {
    let files = NONE, laid = NONE;
    const icons = new Set<string>();
    for (const { name, file } of layoutsOf(SCREEN)) {
      const asked = everyElement(file).filter(({ el, outer }) => el.hidden !== true && !outer.some((o) => o.hidden === true) && el.icon !== undefined && worded(el));
      if (asked.length === NONE) continue;
      files += 1;
      const told = made(file).flatMap((item) => (item.kind === 'text' && item.icon !== undefined ? [item.icon.piece.part] : []));
      expect([name, told.length]).toEqual([name, asked.length]);
      expect([name, Object.values(tally(told)).sort()]).toEqual([name, Object.values(tally(asked.map(({ el }) => el.icon!))).sort()]);
      for (const part of told) {
        expect([name, part, COMMITTED.parts[part] !== undefined]).toEqual([name, part, true]);
        icons.add(part);
      }
      laid += told.length;
    }
    for (const n of [files, laid, icons.size]) expect(n).toBeGreaterThan(NONE);
    console.log(`O499-held: ${files} carried files of Pause, ${laid} words carry their icon, as many as asked; ${icons.size} icons, each a picture of the kit: ${[...icons].sort().join(', ')}`);
  }, READS_FILES_MS);
});
