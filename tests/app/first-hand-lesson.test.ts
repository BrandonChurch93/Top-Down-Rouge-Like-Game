// THE FIRST HAND'S LESSON ON A REAL RIDE (work/OWED.md O1054: "The hand's and the chest's lessons are not
// answered by the flow"; game-plan/SCREENS-run.md, Screen 15 (2), l.899: "First level-up hand
// (`run.teach.first_card`, `run.teach.first_card_tools`): `Choose a weapon or relic`"; l.907: "The first-card
// and first-chest captions stay until that first hand or chest closes and do not repeat once shown. The tools'
// lesson (`run.teach.first_card_tools`) stands on the first hand only where the shape at that Text size holds
// both lessons").
//
// When the lesson is due is the binder's rule and it holds (src/ui/binders/teach_captions.ts, lessonNow;
// tests/ui/binders/teach_captions.test.ts, "the first hand's lesson"). The first chest's lesson is shown and
// kept (tests/app/chest-lesson.test.ts). What is held here is what a new player meets on the first hand of a
// first ride, in every window:
//  - the binder says the first card's lesson is due, and its words stand in the picture the page composes,
//    with the tools' words beside them where the window's own file of the moment holds both;
//  - they stand until that hand closes, and are not the account's while they stand;
//  - on the step the hand has closed the lesson is the account's (`lessonsSeen` holds its key), so it is not
//    shown again.
// RED ON MAIN 57b00891 (runner 4, Dec 10, 2026, by a probe in the four windows): the words are in no item the
// page composes on the first hand, and after the hand closes the account's lessons hold `run.teach.ride`
// alone (src/ui/flow.ts, lessonStands: "OWED: the first hand's and the first chest's lessons ((2), (3)) are
// plates over the screens level_up and chest ... they are not answered here").
// How the plate is laid (a screen of the lessons, a plate of the hand's binder) is the builder's: nothing here
// asks which. No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { Core } from '../../src/app/core';
import { CARD_TOOLS, FIRST, FIRST_CARD, HAND_MOMENTS, factsOf, lessonNow, screens as lessonScreens } from '../../src/ui/binders/teach_captions';
import type { LessonNow } from '../../src/ui/binders/teach_captions';
import { words } from '../../src/ui/words';
import { WINDOW_NAMES, composed, handLimit, layoutFile, makeCore, toHand } from './helpers';

/** The reference windows (the list's one line that is no window is left out). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The first card of a hand, by its control. */
const CARD = 'card:0';

/** Whether the words of a lesson stand in the picture the page composes now. */
const shows = (core: Core, key: string): boolean => composed(core).items.some((item) => item.kind === 'text' && item.text.includes(words(key)));
/** Whether the account holds a lesson as seen. */
const seen = (core: Core, key: string): boolean => (core.ui().lessonsSeen ?? []).includes(key);
/** The hand that stands open, or null. */
const hand = (core: Core): { handNo: number } | null => {
  const overlay = core.state()?.run.overlay ?? null;
  return overlay !== null && overlay.kind === 'hand' ? overlay : null;
};
/** The lesson the binder's rule says is due, by the app's own facts and the window's own file of the first hand's moment. */
function due(core: Core): LessonNow | null {
  const file = layoutFile(lessonScreens[0]!, HAND_MOMENTS.first, core.layout().family);
  return lessonNow(core.state()!, factsOf(file.elements, core.ui()));
}

describe('the first hand\'s lesson on a real ride (Screen 15 (2); O1054)', () => {
  for (const window of WINDOWS) {
    it(`${window}: on the first hand of a first ride the lesson is due and its words stand in the picture, the tools' beside them where the window's file holds both`, () => {
      const core = makeCore(window);
      toHand(core);
      expect(hand(core)?.handNo).toBe(FIRST);
      const lesson = due(core);
      expect(lesson?.moment).toBe(HAND_MOMENTS.first);
      expect(lesson?.keys).toContain(FIRST_CARD);
      expect(seen(core, FIRST_CARD), 'not the account\'s while it stands').toBe(false);
      expect(shows(core, FIRST_CARD), `"${words(FIRST_CARD)}" stands on the first hand`).toBe(true);
      if (lesson!.keys.includes(CARD_TOOLS)) expect(shows(core, CARD_TOOLS), `"${words(CARD_TOOLS)}" stands beside it`).toBe(true);
    });

    it(`${window}: it stays while that hand is open and is not marked; on the step the hand has closed it is the account's`, () => {
      const core = makeCore(window);
      toHand(core);
      // While the hand is open, whatever the clock: shown, and not the account's.
      core.step();
      expect(hand(core)?.handNo).toBe(FIRST);
      expect(seen(core, FIRST_CARD), 'not the account\'s while it stands').toBe(false);
      expect(shows(core, FIRST_CARD), `"${words(FIRST_CARD)}" still stands on the open hand`).toBe(true);
      // The hand closes by a card picked.
      expect(core.act(CARD)).not.toBe('none');
      for (let n = 0; n < handLimit() && hand(core) !== null; n += 1) core.step();
      expect(hand(core), 'the hand has closed').toBeNull();
      core.step();
      expect(seen(core, FIRST_CARD), 'the account\'s once the hand has closed').toBe(true);
      expect(shows(core, FIRST_CARD), 'gone with the hand').toBe(false);
    });
  }
});
