// A HAND OWED, THE UPRIGHT PHONE: THE WORDS LEVEL UP STAND LEFT OF THEIR SEAL (row O1634 of the keeper's list;
// the weapons helper on the stills of main 1fe21cdc: "LEVEL UP's title 130 px (phone) ... left of its seal").
//
// MEASURED on 12e25f35 (Dec 10, 2026, 2:46 AM MT), the upright phone of the showcase, a ride from the Title to
// its first hand, one hand more owed (the counter `run.card.queue` shown), composed as the page composes it:
// the middle of the words stands LEFT of the middle of the seal drawn over them by 132 px at the first Text
// size, 147 px at the second, 168 px at the third. The carried files lay it so (the six moments of the hand
// that lay a seal on the upright phone, at each Text size: the seal in the panel's middle, the words and the
// counter side by side, the two together in that middle), and the binder moves the words under the seal only
// where it hides the counter (src/ui/binders/level_up.ts `bannerToMiddle`). With no hand owed, and on the
// computer and the iPad with a hand owed or none, the words stand under the seal:
// tests/app/hand-title-seal.test.ts holds that.
//
// MEASURED AGAIN on d9a010f9 (Dec 10, 2026, 5:49 PM MT), this file alone: 3 failed of 12, the same three and
// the same 132, 147 and 168 px.
//
// RED AS IT STANDS, AND NOT CURED IN THE BINDER (the screens and app builder's lot of Dec 10, 5:46 PM MT: "If
// the cure is not there but in the carried files' lay, STOP"). This file holds the look the row asks (the words
// under their seal with the counter shown too). The carried files lay what the look's own rule says:
// research/round7/compose/look/level_up/RULES.md l.58, "the crest 155.5 by 41 pt lapping the top edge ... the
// word in `title` 32 pt with the counter pill 65 by 24 pt at its right, the pair centred", and its rule 7
// (l.84), "the counter ... at the word's right with the pair centred"; the look's sample of the same folder,
// m23_upright_100.jpg, shows the seal in the panel's middle and the words left of it beside `1 of 3`.
// MEASURED in the 18 carried files of the hand on the upright phone that lay a head (six moments, three Text
// sizes), in the file's own units: the panel 361 wide, the seal's middle at 180.5, the middle of the pair at
// 180.5, the words' middle 44, 49 and 56 left of it. The words moved under the seal with the counter kept
// beside them at the file's own gap (20) would end the counter at 345.5 and 355.5 of 361 at the first two Text
// sizes and at 369.5 at the third: 8.5 past the panel's edge. So no move of the words alone holds at every Text
// size, and the crest moved over the words would leave the panel's middle and the diamond of the rule under
// it: where the words and the counter stand is the composing's to lay. Nothing of src/ is touched here.
// (game-plan/SCREENS-run.md l.14 and game-plan/GAME-PLAN-text.md l.138 name the counter and no place of the
// words beside it.) No length is typed: every place is read from the composed screen and the carried file.
import { describe, expect, it } from 'vitest';
import { textScales } from '../../src/ui/window-rule';
import { RIDES_REAL_LOOP_MS, WINDOWS, headOf, laidOf, middle, openHand, owe } from './hand-head';
import { composed } from './helpers';

describe('a hand owed: the words of the hand stand under their seal on every window that draws one', () => {
  for (const window of WINDOWS) for (const scale of textScales()) {
    it(`${window} at ${scale}: the middle of the words is the middle of the seal drawn over them`, () => {
      const { core, state } = openHand(window, scale);
      owe(state, true);
      const laid = laidOf(core);
      const { title, seal } = headOf(composed(core));
      expect(title.length).toBeGreaterThan(0);
      expect(seal.length).toBe([laid.seal].filter((it) => it !== null).length);
      // How far the words' middle stands right of the seal's, in whole pixels: none.
      for (const it of seal) expect([window, scale, Math.round(middle(title[0]!) - middle(it))]).toEqual([window, scale, 0]);
    }, RIDES_REAL_LOOP_MS);
  }
});
