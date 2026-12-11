// THE FILE THE PAGE LAYS AHEAD OF A HAND, WHOLE (row O2086; src/app/game.ts `handAhead` composes what this
// gives; src/app/hand-ahead.ts says WHEN it is made and holds the rule of the sample numbers, `aheadFile`).
// What a hand takes as made is a word of the same letters, size, weight and ink (src/ui/paint.ts `wordLabel`);
// so what is laid ahead must be dressed as the hand dresses it, or the hand makes it anew in its first picture,
// the one picture the plan's stall line judges (game-plan/BALANCE-feel.md l.412).
// Pure: no Pixi, no page, no clock. tests/app/hand-ahead-dress.test.ts rides it against the first hand.
import { screens as LESSON_SCREENS } from '../ui/binders/teach_captions';
import type { LessonNow } from '../ui/binders/teach_captions';
import { takesPress } from '../ui/compose';
import type { RunUi } from '../ui/flow';
import { RANK_WORDS } from '../ui/hand-moment';
import type { LayoutFile } from '../ui/layouts';
import { aheadFile } from './hand-ahead';

/** The screen whose files carry the lessons' plates (src/ui/binders/teach_captions.ts). */
export const LESSONS = LESSON_SCREENS[0];

/** The lesson the next first hand lays, as far as it is laid ahead: none is, as the page stands. */
export function lessonAhead(_ui: RunUi): LessonNow | null {
  return null;
}

/**
 * The hand's file as it is laid ahead. `ui` is the app's word of the run at the making; `lessons` gives the
 * lessons' file of a moment for this window and Text size, or null where the page does not hold it.
 * WHAT THE PAGE NAMES AS KEPT (src/app/hand-ahead.ts `aheadFile`, PICK (2)): a control's own word and a card's
 * rank words stay though they hang on a number.
 */
export function handAheadFile(file: LayoutFile, _ui: RunUi, _lessons: (moment: string) => LayoutFile | null): LayoutFile {
  return aheadFile(file, (el) => takesPress(el) || RANK_WORDS.test(el.name));
}
