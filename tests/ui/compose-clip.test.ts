// A word kept in a window that cuts carries the part of itself in sight (src/ui/compose.ts, `clip`): lore
// grown past a pane's foot, a chip's word past its row (G3's sight, the lead's mail of Dec 3, 2026, 7:55 AM
// MT). A word whole in the window carries none. And over every carried file: no word or mark kept in a
// window that cuts is left to be drawn past it.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import { compose } from '../../src/ui/compose';
import type { LayoutFile } from '../../src/ui/layouts';
import { designBox, FAMILIES, layoutWindow, referenceInsets, referenceSize, touchMin } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { everyElement, layoutsOf, screenFolders } from './fit/walk';
import { patience } from './fit/patience';

/** The parts a made-up box is cut by: a count, not a number of the game. */
const PARTS = 4;
const NEAR = 6; // digits a place in the window is held to
function composed(file: LayoutFile, family: Family) {
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  const lay = layoutWindow(win);
  return { lay, made: compose(file, lay, { overScene: false, words, nameOf, deviceScale: win.deviceScale }) };
}

/** The two sides of an edge a border lies on, half on each: a count, not a number of the game. */
const SIDES = 2;

describe('a word kept in a window that cuts', () => {
  for (const family of FAMILIES) {
    it(`${family}: past the window's foot or its side it carries the part in sight; whole in the window it carries none`, () => {
      const box = designBox(family);
      const cell = touchMin(family === 'computer' ? 'ipad' : family);
      const h = cell.height * PARTS;
      const w = cell.width * PARTS;
      const part = h / PARTS;
      const word = (name: string, y: number, height: number, x = 0, width = w) => ({ name, text: name, size: part, box: [x, y, width, height] });
      // A pane as tall as `h`: a word whole in it; a word whose middle is in it and whose foot is a part below it.
      const pane = { name: 'pane', clip: 'y', box: [box.x, box.y, w, h], children: [word('whole', 0, part), word('grown', part + part, h - part)] };
      // A row that cuts sideways: a chip's word that begins in it and ends past its right side.
      const row = { name: 'row', clip: 'x', box: [box.x, box.y + h + part, w, part], children: [word('chip', 0, part, w / PARTS, w)] };
      // A pane in a pane: the inner one is taller than the outer, and its word reaches past both.
      const inner = { name: 'inner', clip: 'y', box: [0, 0, w, h], children: [word('deep', 0, h + part)] };
      const outer = { name: 'outer', clip: 'y', box: [box.x, box.y + h + h, w, h - part], children: [inner] };
      const file = { screen: 'made up', screen_id: 'made_up', shape: family, text_scale: 1, elements: [pane, row, outer] } as unknown as LayoutFile;
      const { made, lay } = composed(file, family);
      const k = lay.pxPerUnit;
      const text = (name: string) => made.items.find((item) => item.kind === 'text' && item.text === name)!;
      expect(text('whole').clip).toBeUndefined();
      const grown = text('grown');
      expect(grown.rect.height).toBeCloseTo((h - part) * k, NEAR);
      expect(grown.clip!.y).toBeCloseTo(grown.rect.y, NEAR);
      expect(grown.clip!.height).toBeCloseTo((h - part - part) * k, NEAR);
      expect(grown.clip!.width).toBeCloseTo(grown.rect.width, NEAR);
      const chip = text('chip');
      expect(chip.clip!.x).toBeCloseTo(chip.rect.x, NEAR);
      expect(chip.clip!.width).toBeCloseTo((w - w / PARTS) * k, NEAR);
      expect(chip.clip!.height).toBeCloseTo(chip.rect.height, NEAR);
      // Cut by the inner pane to its height, then by the outer to the outer's.
      const deep = text('deep');
      expect(deep.rect.height).toBeCloseTo((h + part) * k, NEAR);
      expect(deep.clip!.y).toBeCloseTo(deep.rect.y, NEAR);
      expect(deep.clip!.height).toBeCloseTo((h - part) * k, NEAR);
    });
  }

  it('in every carried file a word or a mark kept in a window that cuts is drawn no further than the window', () => {
    let files = 0;
    let carrying = 0;
    for (const screen of screenFolders()) for (const { name, file } of layoutsOf(screen)) {
      if (!everyElement(file).some(({ el }) => el.clip !== undefined && el.clip !== false)) continue;
      files += 1;
      const { made } = composed(file, file.shape as Family);
      for (const item of made.items) {
        if (item.clip === undefined) continue;
        carrying += 1;
        // A plain plate with a border is drawn half its border's width outside its box (the painter strokes it
        // across the edge), and on a side the window leaves whole its part in sight reaches that far (O876's
        // border half, tests/ui/plate-cut-border.test.ts): its box is asked as it is drawn.
        const out = item.kind === 'rect' && item.piece === undefined && item.stroke !== null && item.strokeW > 0 ? item.strokeW / SIDES : 0;
        const r = { x: item.rect.x - out, y: item.rect.y - out, width: item.rect.width + out + out, height: item.rect.height + out + out };
        const c = item.clip;
        const where = `${screen}/${name}`;
        // The part in sight lies in the item's own box and is less than the whole of it.
        expect(c.x >= r.x - 1 / 10 ** NEAR && c.y >= r.y - 1 / 10 ** NEAR && c.x + c.width <= r.x + r.width + 1 / 10 ** NEAR && c.y + c.height <= r.y + r.height + 1 / 10 ** NEAR, where).toBe(true);
        expect(c.width * c.height, where).toBeLessThan(r.width * r.height);
        expect(c.width * c.height, where).toBeGreaterThan(0);
      }
    }
    expect(files).toBeGreaterThan(0);
    console.log(`compose-clip: ${files} carried files hold a window that cuts; ${carrying} words or marks carry a clip`);
  }, patience('clipInWindow'));
});
