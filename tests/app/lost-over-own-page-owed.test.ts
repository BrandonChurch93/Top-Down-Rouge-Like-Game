// OWED, RED TODAY: UNDER THE LOST CONTROLLER'S PROMPT STANDS THE PAGE THAT STOOD, NOT THE PLAN'S SAMPLE (a sight of
// floor reader 7, Dec 10, 2026, made while measuring rows O1749 and O1720 of the keeper's list; of the pairs floor
// reader 3 named NOT RULED on row O1720: "controller-lost over Pause").
//
// THE FAULT: over a page that halts the ride (a hand of a level up, the Pause) the lost controller's screen is the
// moment `ctrl_lost_over_overlay` (src/ui/flow.ts l.248). Its carried file lays a Pause dialog between its two
// dims, with the plan's sample words (a clock, gold, kills, a build of two weapons), and the binder of the screen
// (src/ui/binders/hud.ts, `screens`: `hud`, `controller_lost`) binds the HUD's parts alone. So under the prompt's
// shade the page shows the SAMPLE Pause: over a hand of cards a Pause that was never opened, and over the real
// Pause a Pause of other figures than the ride's own.
// THE RULE HELD HERE: every word that stands under the prompt's shade, outside the prompt, is a word the page
// showed before the controller was lost. Red today, on the four windows at the three Text sizes; the red lists
// the words (among them, on the upright phone at 150%, the HUD's own, which the hand had not shown: the rule is
// told to the page that stood, whole). THE CURE IS NOT LAID HERE (tests only): it is the binder's or the flow's (the dialog between the
// dims bound as the Pause binds it over a Pause, and left out or the hand kept over a hand), the app's builder's
// to say. No number and no word of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { pctOf } from '../../src/ui/chest-extras';
import type { Item } from '../../src/ui/compose';
import { textScales } from '../../src/ui/window-rule';
import { RIDES_REAL_LOOP_MS, WINDOWS } from './hand-head';
import { LOST_OVER, inPrompt, overOf } from './prompt-over';

const NONE = [].length;
/** How many words a red line shows of all it found. */
const SHOWN = WINDOWS.length * textScales().length;
const words = (items: readonly Item[]): string[] => items.flatMap((it) => (it.kind === 'text' ? [it.text] : []));

describe('OWED: under the lost controller\'s prompt stands the page that stood', () => {
  for (const window of WINDOWS) {
    it(`${window}: every word under the shade was on the page before the controller was lost`, () => {
      const faults: string[] = [];
      for (const scale of textScales()) {
        for (const road of LOST_OVER) {
          const at = `${window} at ${pctOf(scale)}%, ${road.name}`;
          const { core, before } = road.walk(window, scale);
          const o = overOf(core);
          expect(o.shade, at).not.toBeNull();
          const stood = new Set(words(before.items));
          const strange = words(o.under.filter((it) => !inPrompt(o, it.rect))).filter((w) => !stood.has(w));
          if (strange.length > NONE) faults.push(`${at}: ${strange.length} words under the shade that the page did not show: ${strange.slice(NONE, SHOWN).map((w) => `"${w}"`).join(', ')}`);
        }
      }
      console.log(`lost-over-own-page: ${window}:${faults.map((f) => `\n  ${f}`).join('') || ' the page that stood, everywhere'}`);
      expect(faults, `${window}: words of a page that did not stand`).toEqual([]);
    }, RIDES_REAL_LOOP_MS);
  }
});
