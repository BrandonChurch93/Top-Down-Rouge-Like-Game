// ROW O904 OF work/OWED.md, WHAT STANDS OF IT, HELD ("the composer draws a gradient of a layout's `fill` as its
// first solid colour").
//
// tests/ui/radial.test.ts, radial-named.test.ts, rules.test.ts and fog.test.ts hold the forms the composer
// reads (one radial gradient on a plain box, a hairline rule, the fog's layers, an edge's fade). Held here,
// which gradients are flat still, by being asked of the composer and not by a list: every plain element of
// every carried file (no part of the kit, no picture) whose `fill` is a gradient is composed alone, and where
// the composer tells it as one flat colour it is of one of the two kinds the composer's own notes name:
//   - a piece with a stroke of its own (src/ui/compose.ts, the PICK above `wash`: "a piece with a stroke of its
//     own (the chest's ribbons) stays its first solid colour until its own rev"), or
//   - a gradient that repeats (`washOf` reads no such layer: "where a layer cannot be read the fill stays its
//     first solid colour").
// No other kind is flat. The test says nothing of how many there are, so it stands when either kind is
// mended; the count by screen is printed. No number of the game is typed here.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import { compose } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { READS_FILES_MS } from './fit/patience';
import { everyElement, layoutsOf, screenFolders, tally } from './fit/walk';

/** A walk that composes every such element once: twice the least of a test that reads the carried files. */
const WALK_MS = READS_FILES_MS + READS_FILES_MS;
/** How a layout's `fill` writes a gradient, and one that repeats (CSS). */
const GRADIENT = 'gradient(', REPEATS = 'repeating-';
const NONE = 0;

type Shape = Item & { kind: 'rect' | 'ellipse' | 'ring' };

/** One element of a file composed alone, shown, without its children: the shapes the painter is told. */
function alone(file: LayoutFile, el: LayoutElement): Shape[] {
  const family = file.shape as Family, ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  const one: LayoutElement = { ...el };
  delete one.children;
  delete one.hidden;
  return compose({ ...file, elements: [one] }, layoutWindow(win), { overScene: false, words, nameOf, deviceScale: win.deviceScale }).items.filter((item): item is Shape => item.kind !== 'text');
}

describe('row O904: which gradients of a layout\'s `fill` are one flat colour still', () => {
  it('in every carried file: a plain element whose fill is a gradient is told as that gradient, but one with a stroke of its own and one that repeats', () => {
    const how: Record<string, number> = {}, flatBy: Record<string, number> = {}, flatFiles: Record<string, number> = {}, kinds: Record<string, number> = {};
    const other: string[] = [];
    let files = NONE;
    const count = (into: Record<string, number>, key: string): void => { into[key] = (into[key] ?? NONE) + 1; };
    for (const screen of screenFolders()) for (const { name, file } of layoutsOf(screen)) {
      const asked = everyElement(file).filter(({ el }) => el.fill !== undefined && el.fill.includes(GRADIENT) && el.part === undefined && el.picture === undefined);
      if (asked.length === NONE) continue;
      files += 1;
      let flatHere = false;
      for (const { el, who } of asked) {
        const shapes = alone(file, el);
        const told = shapes.length === NONE ? 'no shape' : shapes.some((item) => item.wash !== undefined || item.glow !== undefined) ? 'gradient' : 'flat';
        count(how, told);
        if (told !== 'flat') continue;
        flatHere = true;
        count(flatBy, screen);
        const stroked = el.stroke !== undefined, repeats = el.fill!.trim().startsWith(REPEATS);
        if (stroked) count(kinds, 'with a stroke of its own');
        if (repeats) count(kinds, 'repeating');
        if (!stroked && !repeats) other.push(`${screen}/${name}: ${who}: ${el.fill}`);
      }
      if (flatHere) count(flatFiles, screen);
    }
    expect(other).toEqual([]);
    expect(files).toBeGreaterThan(NONE);
    expect(how['gradient'] ?? NONE).toBeGreaterThan(NONE);
    console.log(`O904-held: ${files} carried files hold a plain element with a gradient fill: ${tally(how)}; flat by screen: ${tally(flatBy)} (files: ${tally(flatFiles)}); kinds: ${tally(kinds)}`);
  }, WALK_MS);
});
