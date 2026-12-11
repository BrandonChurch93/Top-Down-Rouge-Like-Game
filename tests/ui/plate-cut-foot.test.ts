// A BORDERED PLAIN PLATE CUT BY A PANE SHOWS NOTHING OF ITS BORDER BEYOND THE PANE (row O876 of the keeper's list,
// the third screens' helper's line of Dec 3, 2026, 8:43 PM MT: "a plain plate (the stand-in of the lord's phase
// picture, no kit piece) cut" "by a pane is cut by SHRINKING its rect (`src/ui/compose.ts`), and its border is 12
// px drawn across the" [edge] "So 6 px (2 pt) of border show beyond the pane's foot and top").
//
// tests/ui/compose-plate-cut.test.ts holds the composer's half (the plate keeps its box and carries the part in
// sight). This holds the painter's: the plate is PAINTED by the screen's own painter and what it shows is read
// (tests/ui/plate-cut-scene.ts), in each family's own window. No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { FAMILIES } from '../../src/ui/window-rule';
import { plateScene } from './plate-cut-scene';

/** The limit of each test here, its own: the painter and PixiJS are loaded and a made-up scene is painted. */
const PAINTS_MS = 60_000;
const NEAR = 6; // digits a place in the window is held to (tests/ui/compose-plate-cut.test.ts)

describe('a bordered plain plate cut by a pane, as painted', () => {
  for (const family of FAMILIES) {
    it(`${family}: the painter draws its border across its box's edge; cut at the pane's foot it is drawn whole, in its own box, and shown to the pane's foot and no further`, async () => {
      const { pane, cutAtFoot, whole } = await plateScene(family);
      // A plate whole in the pane is held in no window, and its border is drawn across its edge: some of it outside the box, on every side alike.
      expect(whole.cut).toBe(false);
      const out = whole.box.left - whole.drawn.left;
      expect(out).toBeGreaterThan(0);
      expect(out).toBeLessThan(whole.border);
      for (const reach of [whole.box.top - whole.drawn.top, whole.drawn.right - whole.box.right, whole.drawn.bottom - whole.box.bottom]) expect(reach).toBeCloseTo(out, NEAR);
      // The cut plate keeps its box: it reaches under the pane's foot, and is drawn as the whole one is, border and all.
      expect(cutAtFoot.cut).toBe(true);
      expect(cutAtFoot.box.bottom).toBeGreaterThan(pane.bottom);
      expect(cutAtFoot.box.top).toBeGreaterThan(pane.top);
      expect(cutAtFoot.box.top).toBeLessThan(pane.bottom);
      expect(cutAtFoot.box.top - cutAtFoot.drawn.top).toBeCloseTo(out, NEAR);
      expect(cutAtFoot.drawn.bottom - cutAtFoot.box.bottom).toBeCloseTo(out, NEAR);
      // THE ROW: nothing of it shows beyond the pane's foot.
      expect(cutAtFoot.shown.bottom).toBeCloseTo(pane.bottom, NEAR);
      console.log(`plate-cut-foot ${family}: a border of ${cutAtFoot.border} px is drawn ${out} px outside the box; the cut plate is shown to ${cutAtFoot.shown.bottom}, the pane's foot ${pane.bottom}, its box's foot ${cutAtFoot.box.bottom}`);
    }, PAINTS_MS);
  }
});
