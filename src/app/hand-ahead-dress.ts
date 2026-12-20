// THE FILE THE PAGE LAYS AHEAD OF A HAND, WHOLE (row O2086; src/app/game.ts `handAhead` composes what this
// gives; src/app/hand-ahead.ts says WHEN it is made and holds the rule of the sample numbers, `aheadFile`).
// What a hand takes as made is a word of the same letters, size, weight and ink (src/ui/paint.ts `wordLabel`);
// so what is laid ahead must be dressed as the hand dresses it, or the hand makes it anew in its first picture,
// the one picture the plan's stall line judges (game-plan/BALANCE-feel.md l.412).
//
// MEASURED Dec 11, 2026 on the built page (tests/doorways/hand-paint-check.mjs, its line 20 textures): the first
// hand made 24, 21, 21, 19 (wide, iPad, upright, sideways) where the stored row held 20, 18, 20, 18. TWO THINGS
// HAD COME SINCE, each laid by the hand and neither laid ahead:
//  (A) THE STATE TAG ON THE KIT'S RIBBON (src/ui/binders/level_up.ts, level_up.131): on the computer and the iPad
//      the hand lays `New` and `Mutation` in the ribbon's dark ink; ahead they were the file's gold stand-ins, so
//      both were made anew (2 on the wide window);
//  (B) THE FIRST HAND'S LESSONS (src/ui/binders/first-hand-lesson.ts, row O1054): the plates' words were in no
//      file laid ahead (2 on the wide window, 1 on each phone).
// Pure: no Pixi, no page, no clock. tests/app/hand-ahead-dress.test.ts rides it against the first hand.
import { dressRoundToolCountsAhead, ribbonTags, type ToolCharges } from '../ui/binders/level_up';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS, factsOf, platesOf, screens as LESSON_SCREENS, show } from '../ui/binders/teach_captions';
import type { GivenFacts, LessonNow } from '../ui/binders/teach_captions';
import { takesPress } from '../ui/compose';
import type { RunUi } from '../ui/flow';
import { RANK_WORDS } from '../ui/hand-moment';
import handInputs from '../ui/lay-hand.inputs.json';
import type { LayoutElement, LayoutFile } from '../ui/layouts';
import type { RunUiFacts } from '../ui/run-moments';
import { unitsPerPt } from '../ui/window-rule';
import { aheadFile } from './hand-ahead';

/** The screen whose files carry the lessons' plates (src/ui/binders/teach_captions.ts). */
export const LESSONS = LESSON_SCREENS[0];

/**
 * THE LESSON THE NEXT FIRST HAND OF THIS ACCOUNT LAYS, or null: the first card's with the tools' beside it until
 * the account has seen them, the tools' alone after the first card's was seen (the hand's branch of
 * src/ui/binders/teach_captions.ts `lessonNow`, as src/ui/binders/first-hand-lesson.ts `firstHandLesson` asks
 * it: the tools' is named beside the first card's whatever the files hold). With no lesson facts of the app no
 * lesson stands on a hand, and none is laid ahead.
 * PICK (the making is ahead of the hand, so the hand's number is not known): what the account has not seen is
 * taken as due. A word made for a lesson the hand then does not lay (its plate meets a card) is kept unused
 * until the ride ends, as a sample name no hand deals is.
 */
export function lessonAhead(ui: RunUi): LessonNow | null {
  if ((ui as RunUi & GivenFacts).lesson === undefined) return null;
  const { seen } = factsOf([], ui);
  const card = !seen.includes(FIRST_CARD);
  const tools = !seen.includes(CARD_TOOLS);
  if (card) return { moment: HAND_MOMENTS.first, keys: tools ? [FIRST_CARD, CARD_TOOLS] : [FIRST_CARD] };
  return tools ? { moment: HAND_MOMENTS.second, keys: [CARD_TOOLS] } : null;
}

/**
 * The plates of a lessons' file that a lesson names, each a copy at its file's own place with the words of the
 * lesson shown and every other hidden: what the hand's binder lays (`layFirstHandLesson`: "each a copy of the
 * lessons' own element at its file's own place"). Only a plate of the file's own list, as there.
 */
function lessonPlates(due: LessonNow, lesson: LayoutFile): LayoutElement[] {
  const own = platesOf(lesson.elements).filter((p) => lesson.elements.includes(p.plate) && p.plate.box !== undefined);
  const named: LayoutElement[] = [];
  for (const key of due.keys) {
    const found = own.find((p) => p.lines.some((line) => line.text_key === key));
    if (found === undefined) break;
    if (!named.includes(found.plate)) named.push(found.plate);
  }
  const laid = named.map((plate) => structuredClone(plate));
  show(laid, due);
  return laid;
}

// As in level_up's bindToolKeys and roundTools: a missing row keeps the carried key, an empty row has
// no cap. A one-line word's cache label needs the figure size, not the live cap's width or position.
function dressToolCapsAhead(file: LayoutFile, ui: RunUiFacts): void {
  if (file.shape !== 'computer') return;
  const size = handInputs.tools.figure_pt * unitsPerPt(file.shape);
  for (const row of handInputs.tools.order) {
    const tool = file.elements.find((el) => el.kind === 'tool' && el.name === `tool ${row}`);
    const cap = tool?.children?.find((kid) => kid.name.startsWith(`${tool.name} cap `));
    if (!cap) continue;
    const slots = ui.toolKeys?.[row];
    if (slots !== undefined) {
      const key = slots.find((slot) => slot !== null);
      if (key === undefined) { cap.hidden = true; continue; }
      cap.text = key;
    }
    cap.size = size;
    cap.scales = false;
  }
}

/**
 * The hand's file as it is laid ahead. `ui` is the app's word of the run at the making; `lessons` gives the
 * lessons' file of a moment for this window and Text size, or null where the page does not hold it (then no
 * plate is laid ahead and the hand makes its words as before).
 * WHAT THE PAGE NAMES AS KEPT (src/app/hand-ahead.ts `aheadFile`, PICK (2)): a control's own word and a card's
 * rank words stay though they hang on a number.
 * The file given is not touched: the hand is laid from it as carried.
 */
export function handAheadFile(file: LayoutFile, ui: RunUi, lessons: (moment: string) => LayoutFile | null, charges: ToolCharges): LayoutFile {
  const ahead = ribbonTags(aheadFile(file, (el) => takesPress(el) || RANK_WORDS.test(el.name)));
  dressRoundToolCountsAhead(ahead, charges);
  dressToolCapsAhead(ahead, ui);
  const due = lessonAhead(ui);
  const lesson = due === null ? null : lessons(due.moment);
  if (due === null || lesson === null) return ahead;
  return { ...ahead, elements: [...ahead.elements, ...lessonPlates(due, lesson)] };
}
