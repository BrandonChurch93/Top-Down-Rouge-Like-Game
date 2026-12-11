// ROW O539 OF work/OWED.md, HELD ("No file of `src/ui/*.ts` reads an element's `flip` ...: the Stable's right
// turn arrow is drawn as the left one (`stable/mutation_preview_computer.json`, `Turn right arrow`:
// `"part": "icon.turn_left", "flip": "h"`)").
//
// tests/ui/compose-icon.test.ts holds, on every carried file, that a part the file mirrors is told mirrored
// and no other is; tests/ui/paint-beside.test.ts that the painter mirrors such an item in its own box. Held
// here, on the row's own screen: on every carried file of the Stable, each element that names a part and
// asks a mirror is told to the painter as an item of that part with that mirror, as many as the file asks;
// and the part it mirrors is told unmirrored as well where the file names it so (the left arrow beside the
// right one), so the two are not one drawing. The screen is the row's; no number of the game is typed here.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import { compose } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import type { LayoutFile } from '../../src/ui/layouts';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { READS_FILES_MS } from './fit/patience';
import { everyElement, layoutsOf } from './fit/walk';

/** The row's screen, by its folder of src/ui/layouts. */
const SCREEN = 'stable';
const NONE = 0;

function made(file: LayoutFile): Item[] {
  const family = file.shape as Family, ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  return compose(file, layoutWindow(win), { overScene: false, words, nameOf, deviceScale: win.deviceScale }).items;
}
const tally = (keys: string[]): Record<string, number> => {
  const out: Record<string, number> = {};
  for (const k of keys.sort()) out[k] = (out[k] ?? NONE) + 1;
  return out;
};

describe('row O539: a part the Stable mirrors is told mirrored', () => {
  it('on every carried file of the Stable: each mirrored part is told with its mirror, as many as asked, and its unmirrored fellow is told bare', () => {
    let files = NONE, mirrored = NONE, fellows = NONE;
    for (const { name, file } of layoutsOf(SCREEN)) {
      const shown = everyElement(file).filter(({ el, outer }) => el.hidden !== true && !outer.some((o) => o.hidden === true) && el.part !== undefined);
      const asked = shown.filter(({ el }) => el.flip !== undefined);
      if (asked.length === NONE) continue;
      files += 1;
      const items = made(file).filter((item) => item.kind !== 'text' && item.piece !== undefined) as Extract<Item, { kind: 'rect' | 'ellipse' | 'ring' }>[];
      const told = items.filter((item) => item.flip !== undefined);
      expect([name, tally(told.map((item) => `${item.piece!.part} ${item.flip}`))]).toEqual([name, tally(asked.map(({ el }) => `${el.part} ${el.flip}`))]);
      mirrored += told.length;
      // The fellow: the same part asked with no mirror in the same file is told with none.
      for (const part of new Set(asked.map(({ el }) => el.part!))) {
        const bare = shown.filter(({ el }) => el.part === part && el.flip === undefined).length;
        if (bare === NONE) continue;
        fellows += 1;
        expect([name, part, items.filter((item) => item.piece!.part === part && item.flip === undefined).length >= bare]).toEqual([name, part, true]);
      }
    }
    for (const n of [files, mirrored, fellows]) expect(n).toBeGreaterThan(NONE);
    console.log(`O539-held: ${files} carried files of the Stable ask a mirror; ${mirrored} mirrored parts told, as many as asked; ${fellows} times the unmirrored fellow stands beside, told bare`);
  }, READS_FILES_MS);
});
