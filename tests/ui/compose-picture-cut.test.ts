// A plate that shows a picture of its own, cut by a pane (src/ui/compose.ts, `cut`): an item's picture
// (src/ui/item-art.ts) and a ground that fades (`radialOf`, `washOf`) are laid by their WHOLE box, as a part of
// the kit is. Shrunk to the pane, the picture would be drawn small and whole inside what is left of its box (a
// tile of the Codex's Armoury at the list's foot), and a fade would be squeezed. So such a plate keeps its box
// and carries the part in sight, as a bordered plate does (work/OWED.md O876). The boxes are made up from the
// window's own touch cell; the item is the data's first; no number of the game is typed.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import { compose } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import { composedPicture, ITEM_IDS } from '../../src/ui/item-art';
import type { LayoutFile } from '../../src/ui/layouts';
import { designBox, FAMILIES, layoutWindow, referenceInsets, referenceSize, touchMin } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';

/** The parts a made-up box is cut by: a count, not a number of the game. */
const PARTS = 4;
const NEAR = 6; // digits a place in the window is held to
const INK = '#ffffff';
const CLEAR = '#ffffff00';
/** A ground that fades round its middle, and one of two such over a colour, in the forms the layouts use. */
const ROUND = `radial-gradient(closest-side, ${INK} 0%, ${CLEAR} 100%)`;
const LAYERED = `radial-gradient(ellipse 50% 50% at 50% 50%,${INK} 0%,${CLEAR} 100%),radial-gradient(ellipse 25% 25% at 25% 25%,${INK} 0%,${CLEAR} 100%),${INK}`;
function composed(file: LayoutFile, family: Family) {
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  const lay = layoutWindow(win);
  return { lay, made: compose(file, lay, { overScene: false, words, nameOf, deviceScale: win.deviceScale }) };
}
type Plate = Extract<Item, { kind: 'rect' | 'ellipse' | 'ring' }>;

describe('a plate with a picture of its own, cut by a pane', () => {
  for (const family of FAMILIES) {
    it(`${family}: an item's picture and a fading ground keep their boxes and carry the part in sight; whole in the pane nothing changes`, () => {
      const box = designBox(family);
      const cell = touchMin(family === 'computer' ? 'ipad' : family);
      const h = cell.height * PARTS;
      const w = cell.width * PARTS;
      const part = h / PARTS;
      const item = [...ITEM_IDS][0]!;
      // A pane as tall as `h`. The first three plates are `h` tall and begin a part over the pane's foot; the last stands whole in it.
      const plate = (x: number, y: number, height: number, more: Record<string, unknown>) => ({ name: 'plate', fill: INK, box: [x, y, part, height], ...more });
      const pane = {
        name: 'pane', clip: 'y', box: [box.x, box.y, w, h],
        children: [
          plate(0, h - part, h, { picture: composedPicture(item), fit: 'contain' }),
          plate(part, h - part, h, { fill: ROUND }),
          plate(part + part, h - part, h, { fill: LAYERED }),
          plate(part + part + part, 0, part, { picture: composedPicture(item), fit: 'contain' }),
        ],
      };
      const file = { screen: 'made up', screen_id: 'made_up', shape: family, text_scale: 1, elements: [pane] } as unknown as LayoutFile;
      const { made, lay } = composed(file, family);
      const k = lay.pxPerUnit;
      const plates = made.items.filter((it): it is Plate => it.kind === 'rect').slice(0, PARTS);
      expect(plates.length).toBe(PARTS);
      const [pictured, round, layered, whole] = plates as [Plate, Plate, Plate, Plate];
      expect(pictured.art).toBeDefined();
      expect(round.glow).toBeDefined();
      expect(layered.wash).toBeDefined();
      for (const kept of [pictured, round, layered]) {
        expect(kept.rect.height).toBeCloseTo(h * k, NEAR);
        expect(kept.clip).toBeDefined();
        expect(kept.clip!.y).toBeCloseTo(kept.rect.y, NEAR);
        expect(kept.clip!.height).toBeCloseTo(part * k, NEAR);
        expect(kept.clip!.x).toBeCloseTo(kept.rect.x, NEAR);
        expect(kept.clip!.width).toBeCloseTo(kept.rect.width, NEAR);
      }
      expect(whole.art).toBeDefined();
      expect(whole.rect.height).toBeCloseTo(part * k, NEAR);
      expect(whole.clip).toBeUndefined();
    });
  }
});
