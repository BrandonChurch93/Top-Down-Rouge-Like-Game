// A WORD WHOLE IN ITS WINDOW IS NOT CUT BY A HAIR LOST IN A SUM (work/OWED.md O2183, found by the third
// screens' helper, Dec 8, 2026, 10:35 PM MT: "`cut` l.963 compares a word's width with what is in sight by
// plain sums, so a hair lost in a sum cuts a whole word"). src/ui/compose.ts, `cut`, reckons the part of a box
// in sight as the lesser far edge less the greater near edge, and held a box cut where that part was less than
// the box's own width or height. For a word that stands exactly in its window the two are one length reckoned
// two ways, and for many places of the window the sum comes out a grain of the machine's arithmetic short: the
// word then carried a `clip`, the part of it "in sight", though all of it is.
// What is held: a word as wide and as tall as the window that cuts it carries no `clip`, at every place of the
// window tried here; a word that truly reaches past its window still carries the part in sight.
// The boxes are made up from the window's own touch cell; no number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { compose } from '../../src/ui/compose';
import type { LayoutFile } from '../../src/ui/layouts';
import { designBox, FAMILIES, layoutWindow, referenceInsets, referenceSize, touchMin } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';

/**
 * The time limit of one test of this file, in the machine's milliseconds (the screens app builder's brief of
 * Dec 10, 2026, 2:01 AM MT: "Each test of yours carries its own named time limit (60,000 ms at least where it
 * reads a carried file or a pack"). PICK (no line of the plan): the least the brief names, though this file
 * reads no carried file. A limit of the clock only: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** The parts a made-up box is cut by: a count, not a number of the game. */
const PARTS = 4;
/** How many places of the window are tried along each way, and the shares of a cell they stand apart by: the test's own. */
const PLACES = 24;
const SHARES = [3, 7, 10] as const;
const NEAR = 6; // digits a place in the window is held to

function composed(file: LayoutFile, family: Family) {
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  const lay = layoutWindow(win);
  return { lay, made: compose(file, lay, { overScene: false, words, nameOf, deviceScale: win.deviceScale }) };
}

/** The windows of one family: every way a window cuts, at every place tried, each holding one word of its own size. */
function windowsOf(family: Family): { file: LayoutFile; names: string[] } {
  const box = designBox(family);
  const cell = touchMin(family === 'computer' ? 'ipad' : family);
  const names: string[] = [];
  const elements: unknown[] = [];
  for (const clip of ['y', 'x', true] as const) {
    for (const share of SHARES) {
      for (let n = 1; n <= PLACES; n++) {
        const w = cell.width + cell.width / share;
        const h = cell.height + cell.height / share;
        const name = `whole ${String(clip)} ${share} ${n}`;
        names.push(name);
        elements.push({ name: `pane ${name}`, clip, box: [box.x + (cell.width * n) / share, box.y + (cell.height * n) / share, w, h], children: [{ name, text: name, size: h / PARTS, box: [0, 0, w, h] }] });
      }
    }
  }
  return { file: { screen: 'made up', screen_id: 'made_up', shape: family, text_scale: 1, elements } as unknown as LayoutFile, names };
}

describe('a word whole in the window that cuts it (O2183)', () => {
  for (const family of FAMILIES) {
    it(`${family}: a word as wide and as tall as its window carries no part in sight, at every place of the window`, () => {
      const { file, names } = windowsOf(family);
      const { made } = composed(file, family);
      const laid = names.map((name) => made.items.find((item) => item.kind === 'text' && item.text === name));
      // Every word is kept: none is dropped as out of sight.
      expect(laid.filter((item) => item === undefined).length).toBe(0);
      const cut = names.filter((_, i) => laid[i]!.clip !== undefined);
      console.log(`READING compose-cut-hair, ${family}: ${names.length} words whole in their windows, ${cut.length} of them carry a clip${cut.length > 0 ? ` (the first: ${cut[0]})` : ''}`);
      expect(cut).toEqual([]);
    });

    it(`${family}: a word that reaches past its window by a part of itself still carries the part in sight`, () => {
      const box = designBox(family);
      const cell = touchMin(family === 'computer' ? 'ipad' : family);
      const w = cell.width * PARTS;
      const h = cell.height * PARTS;
      const part = h / PARTS;
      // A pane as tall as `h`, its word a part taller; a row as wide as `w`, its word a part of the width wider.
      const pane = { name: 'pane', clip: 'y', box: [box.x, box.y, w, h], children: [{ name: 'tall', text: 'tall', size: part, box: [0, 0, w, h + part] }] };
      const row = { name: 'row', clip: 'x', box: [box.x, box.y + h + part + part, w, part], children: [{ name: 'wide', text: 'wide', size: part, box: [0, 0, w + w / PARTS, part] }] };
      const file = { screen: 'made up', screen_id: 'made_up', shape: family, text_scale: 1, elements: [pane, row] } as unknown as LayoutFile;
      const { made, lay } = composed(file, family);
      const k = lay.pxPerUnit;
      const text = (name: string) => made.items.find((item) => item.kind === 'text' && item.text === name)!;
      expect(text('tall').clip).toBeDefined();
      expect(text('tall').clip!.height).toBeCloseTo(h * k, NEAR);
      expect(text('wide').clip).toBeDefined();
      expect(text('wide').clip!.width).toBeCloseTo(w * k, NEAR);
    });
  }
});
