// A plain plate cut by a pane (src/ui/compose.ts, `cut`; work/OWED.md O876, the third screens agent's line of
// Dec 3, 2026, 8:43 PM MT: "a plain plate ... cut by a pane is cut by SHRINKING its rect, and its border is ...
// drawn across the rect's edge. So ... border show beyond the pane's foot and top ..., and the plate looks closed
// where it is only cut. A plate with a kit piece is not so: it keeps its rect and carries a clip"). A plate that
// has an edge of its own (a border, or rounded corners) keeps its box and carries the part of it in sight, as a
// part of the kit does; a plate with no edge of its own is the same picture either way and is cut to the pane.
// The boxes are made up from the window's own touch cell; no number of the game is typed.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import { compose } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import type { LayoutFile } from '../../src/ui/layouts';
import { designBox, FAMILIES, layoutWindow, referenceInsets, referenceSize, touchMin } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';

/** The parts a made-up box is cut by: a count, not a number of the game. */
const PARTS = 4;
const NEAR = 6; // digits a place in the window is held to
const INK = '#ffffff';
/** The two sides of an edge a border lies on, half on each: a count, not a number of the game. */
const SIDES = 2;
function composed(file: LayoutFile, family: Family) {
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  const lay = layoutWindow(win);
  return { lay, made: compose(file, lay, { overScene: false, words, nameOf, deviceScale: win.deviceScale }) };
}
type Plate = Extract<Item, { kind: 'rect' | 'ellipse' | 'ring' }>;

describe('a plain plate cut by a pane', () => {
  for (const family of FAMILIES) {
    it(`${family}: with a border or rounded corners it keeps its box and carries the part in sight; with no edge of its own it is cut to the pane; whole in the pane nothing changes`, () => {
      const box = designBox(family);
      const cell = touchMin(family === 'computer' ? 'ipad' : family);
      const h = cell.height * PARTS;
      const w = cell.width * PARTS;
      const part = h / PARTS;
      const edge = part / PARTS;
      // A pane as tall as `h`. Each plate is `h` tall and begins a part over the pane's foot or stands whole in it.
      const plate = (x: number, y: number, height: number, more: Record<string, unknown>) => ({ name: 'plate', fill: INK, box: [x, y, part, height], ...more });
      const pane = {
        name: 'pane', clip: 'y', box: [box.x, box.y, w, h],
        children: [
          plate(0, h - part, h, { stroke: INK, stroke_w: edge }),
          plate(part, h - part, h, { radius: edge }),
          plate(part + part, h - part, h, {}),
          plate(part + part + part, 0, part, { stroke: INK, stroke_w: edge }),
        ],
      };
      const file = { screen: 'made up', screen_id: 'made_up', shape: family, text_scale: 1, elements: [pane] } as unknown as LayoutFile;
      const { made, lay } = composed(file, family);
      const k = lay.pxPerUnit;
      // The four plates, in the order laid (the pane's own scroll bar is laid after them, its content being taller than it).
      const plates = made.items.filter((item): item is Plate => item.kind === 'rect').slice(0, PARTS);
      expect(plates.length).toBe(PARTS);
      const [bordered, rounded, bare, whole] = plates as [Plate, Plate, Plate, Plate];
      for (const kept of [bordered, rounded]) {
        // The box as laid: its border and its corners stand where they stood, out of sight past the pane's foot.
        expect(kept.rect.height).toBeCloseTo(h * k, NEAR);
        expect(kept.clip).toBeDefined();
        // The part in sight ends at the pane's foot. On the sides the pane does not cut it reaches as far as the
        // plate is drawn: its box, and for the bordered one the half of the border that lies outside the box
        // (tests/ui/plate-cut-border.test.ts holds it on the painter).
        const out = kept.stroke !== null ? kept.strokeW / SIDES : 0;
        expect(kept.clip!.y).toBeCloseTo(kept.rect.y - out, NEAR);
        expect(kept.clip!.y + kept.clip!.height).toBeCloseTo(kept.rect.y + part * k, NEAR);
        expect(kept.clip!.x).toBeCloseTo(kept.rect.x - out, NEAR);
        expect(kept.clip!.width).toBeCloseTo(kept.rect.width + out + out, NEAR);
      }
      expect(bordered.strokeW).toBeGreaterThan(0);
      expect(bare.rect.height).toBeCloseTo(part * k, NEAR);
      expect(bare.clip).toBeUndefined();
      expect(whole.rect.height).toBeCloseTo(part * k, NEAR);
      expect(whole.clip).toBeUndefined();
    });
  }
});
