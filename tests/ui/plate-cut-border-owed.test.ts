// OWED, RED TODAY: A BORDERED PLAIN PLATE CUT BY A PANE LOSES THE OUTER HALF OF ITS BORDER ON THE SIDES THE PANE
// DOES NOT CUT (what is left of row O876 of the keeper's list after its cure).
//
// The painter draws a plain plate's border across its box's edge, part of it outside the box
// (tests/ui/plate-cut-foot.test.ts measures how far). The composer gives a plate that a pane cuts the part of
// its BOX in sight (src/ui/compose.ts `cut`: `sight(item.clip ?? r, box, y, x)`), and the painter shows no more
// than that part (src/ui/paint.ts `Cut`). So on every side where the pane does not cut the plate the window ends
// on the box's own edge, and the part of the border drawn outside the box is not shown: a cut plate stands with
// a thinner border on those sides than the same plate whole beside it.
// What is right: on a side the pane does not cut, a cut plate shows what a whole one shows.
// The cure is in src/ui/compose.ts, the screens and app builder's file: nothing is built for it here.
import { describe, expect, it } from 'vitest';
import { FAMILIES } from '../../src/ui/window-rule';
import { plateScene } from './plate-cut-scene';

/** The limit of each test here, its own: the painter and PixiJS are loaded and a made-up scene is painted. */
const PAINTS_MS = 60_000;
const NEAR = 6; // digits a place in the window is held to (tests/ui/compose-plate-cut.test.ts)

describe('a bordered plain plate cut at a pane\'s foot keeps its whole border on the sides the pane does not cut', () => {
  for (const family of FAMILIES) {
    it(`${family}: at its top, its left and its right the cut plate shows all that is drawn of it, as the whole plate does`, async () => {
      const { cutAtFoot, whole } = await plateScene(family);
      // The whole plate shows all that is drawn of it.
      expect(whole.shown).toEqual(whole.drawn);
      const lost = { top: cutAtFoot.shown.top - cutAtFoot.drawn.top, left: cutAtFoot.shown.left - cutAtFoot.drawn.left, right: cutAtFoot.drawn.right - cutAtFoot.shown.right };
      console.log(`plate-cut-border-owed ${family}: of a border of ${cutAtFoot.border} px, not shown at the top ${lost.top} px, at the left ${lost.left} px, at the right ${lost.right} px`);
      expect(lost.top).toBeCloseTo(0, NEAR);
      expect(lost.left).toBeCloseTo(0, NEAR);
      expect(lost.right).toBeCloseTo(0, NEAR);
    }, PAINTS_MS);
  }
});
