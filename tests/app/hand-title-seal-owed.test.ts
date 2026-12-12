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
// RED AS IT STANDS: this file holds the look the row asks (the words under their seal with the counter shown
// too). Whether that is a fault or the plan is the screens and app builder's word (game-plan/SCREENS-run.md
// l.14 and game-plan/GAME-PLAN-text.md l.138 name the counter and no place of the words beside it); nothing of
// src/ is touched by the reader who wrote it. No length is typed: every place is read from the composed screen
// and the carried file.
import '../ui/fit/limit-loop';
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
