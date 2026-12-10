// The first hand's lessons on the hand (game-plan/SCREENS-run.md, Screen 15: l.889, (2) the first card's lesson
// is shown "on the first level-up hand"; l.898, its words are `run.teach.first_card`, the tools'
// `run.teach.first_card_tools`; l.907, "The first-card and first-chest captions stay until that first hand or
// chest closes and do not repeat once shown. The tools' lesson ... stands on the first hand only where the shape
// at that Text size holds both lessons ...; elsewhere it stands on the second hand. A hand that does not hold
// the tools' plate is drawn without it, the lesson is not marked as shown, and it stands on the next hand that
// holds it (LR497)"; l.908, the plate covers no card and no button). Row O1054 of the keeper's list, the half
// that stood: "the first hand's lesson not answered over level_up"; the order of its owner, the screens and app
// builder, Dec 10, 2026, 6:06 AM MT: "which lesson stands on a hand, whether the bound file holds its plate, and
// the plate laid from the file's own element; no part drawn that the file does not carry, no number typed".
// The model is the first chest's half (src/ui/binders/g2/first-chest-lesson.ts).
//
// WHAT IS SAID HERE, for the binder of the hand and for the app:
//  - which lesson is due on the hand that stands (`firstHandLesson`): the rule is the lessons' own (`lessonNow`,
//    src/ui/binders/teach_captions.ts), asked with what the app gives of the account;
//  - which of its plates are laid on a hand's file (`handLessonPlates`): the plates of the lessons' own file
//    of the hand's family and Text size (src/ui/layouts/teach_captions/teach_first_hand_*, teach_second_hand_*),
//    each at its own place there, and no other;
//  - the plates laid on the hand as it is bound (`layFirstHandLesson`, for src/ui/binders/level_up.ts), and the
//    same answer for the app, which draws nothing (`handLessonLaid`, for src/app/core.ts);
//  - what the account has seen when a hand is gone (`handLessonsAfter`): the lessons whose plates were laid on
//    it. The app marks them (src/app/core.ts `keepLessons`), on the step the hand is gone, not while it stands.
//
// PICK H1 (the owner's yes of Dec 10, 2026, 6:12 AM MT: "the plate at its file's own place only where it meets
// no card and no button of the hand's file as carried; else the hand without it and the lesson NOT marked
// (l.907) ... where the first card's and the tools' are one plate, they are marked together or not at all"):
// the lessons' files were composed over a hand that the hand's own files have since moved from (MEASURED on
// the carried files, Dec 10, 2026: the first card's plate stands clear of the standard hand in 8 of the 12
// pairs of a family and a Text size, the tools' in 2). A plate is laid at its file's own place where its box
// meets the box of no element of the hand's file, as carried, that takes a press (`takesPress`: the cards and
// the tools are such, and Pause); where it meets one, the hand is drawn without it and the lesson is not
// marked, and it is due again on the next hand the rule names. "Meets" is the boxes' own: no room is added and
// none forgiven.
// PICK H1 (b) (l.907, "the tools' lesson ... stands on the first hand only where the shape at that Text size
// holds both lessons"): a lesson is laid beside the one named before it or not at all. On the first hand the
// tools' plate is laid only where the first card's is; two lessons on one plate share its box and so are laid
// together or not at all.
// PICK H2 (the same yes): the lessons' files and the hand's are read as src/ui/hud-top.ts reads the bars: all
// of them on hand under Node and in the dev page (`WHOLE`), and in the built page where the page holds them
// (src/ui/layouts.ts `heldLayout`; the page holds every file of the ride's screens of its family at its Text
// size, src/app/forms.ts). A file that is not held lays no plate and marks none.
// PICK H3 (l.889 names the hand; the Banish prompt is a screen of its own over it, src/ui/flow.ts): under the
// Banish prompt no plate is laid. The hand stands under the prompt, so a lesson laid before it is still marked
// when the hand is gone, and the plate is laid again where the prompt is taken back.
import type { State } from '../../sim/contract/types';
import type { Binder } from '../bind';
import { pctOf } from '../chest-extras';
import { takesPress } from '../compose';
import type { RunUi } from '../flow';
import { heldLayout, layoutPath } from '../layouts';
import type { LayoutElement, LayoutFile } from '../layouts';
import type { Family } from '../window-rule';
import { factsOf, lessonNow, platesOf, screens as LESSON_SCREENS, show } from './teach_captions';
import type { GivenFacts, LessonNow, LessonPlate } from './teach_captions';

/**
 * This file binds no screen. Every file of src/ui/binders/ is taken as a binder by being there (src/ui/bound.ts),
 * so it says so in a binder's own words: no screen, and nothing bound.
 */
export const screens = [] as const;
export const bind: Binder = () => {};

/** The screen of the hands, as its folder of carried files is named (src/ui/flow.ts `HAND_STANDARD.id`). */
export const HAND_SCREEN = 'level_up';
/** The screen whose files carry the lessons' plates. */
const LESSONS = LESSON_SCREENS[0];

/**
 * PICK H2: every file is on hand under Node and in the dev page. In the built page none is: the two words of
 * Vite are set when the page is built, and the lines of the files leave the built page with them.
 */
const WHOLE: boolean = import.meta.env.SSR || import.meta.env.DEV;
/** The lessons' files of the two hands. */
const lessonFiles: Record<string, LayoutFile> = WHOLE ? import.meta.glob<LayoutFile>('../layouts/teach_captions/teach_*_hand_*.json', { import: 'default', eager: true }) : {};
/** The hand's own files. */
const handFiles: Record<string, LayoutFile> = WHOLE ? import.meta.glob<LayoutFile>('../layouts/level_up/hand_*.json', { import: 'default', eager: true }) : {};
/** A path of `layoutPath` begins at src/ui; the same file's name from this folder is one step further up. */
const fromHere = (path: string): string => `.${path}`;
/** The carried file of a moment of a screen for a family at a Text size: here from the first (`WHOLE`), or held by the page; null where neither. */
function fileOf(id: string, moment: string, family: Family, textPct: number): LayoutFile | null {
  const path = layoutPath(id, moment, family, textPct);
  return lessonFiles[fromHere(path)] ?? handFiles[fromHere(path)] ?? heldLayout(path);
}

/**
 * The lesson due on the hand that stands, or null: the first card's on the run's first hand, the tools' beside
 * it or on a later hand, each until the account has seen it (`lessonNow`, the hand's branch). The tools' is
 * named beside the first card's here whatever the files hold: which plates are laid is the files' answer
 * (`handLessonPlates`), and a lesson that is not laid is not marked and is due again.
 * As the first chest's (src/ui/binders/g2/first-chest-lesson.ts, PICK L2): with no lesson facts of the app no
 * lesson stands on a hand: a ride played back, a file bound by hand.
 */
export function firstHandLesson(state: State, ui: RunUi): LessonNow | null {
  const given = ui as RunUi & GivenFacts;
  const overlay = state.run.overlay;
  if (overlay === null || overlay.kind !== 'hand' || given.lesson === undefined) return null;
  return lessonNow(state, { ...factsOf([], ui), firstHandHoldsTools: true });
}

const [X, Y, W, H] = [0, 1, 2, 3] as const;
/**
 * The boxes of the elements of a file that take a press and are not hidden, each where it stands in the file:
 * its own box, moved by the place of every box it lies in (`within`: the place of the element that holds the
 * list; none for the file's own list).
 */
function* pressed(elements: readonly LayoutElement[], within?: readonly number[]): Generator<number[]> {
  for (const el of elements) {
    if (el.hidden === true) continue;
    const box = el.box;
    const at = box === undefined ? within : within === undefined ? [box[X]!, box[Y]!] : [within[X]! + box[X]!, within[Y]! + box[Y]!];
    if (box !== undefined && at !== undefined && takesPress(el)) yield [at[X]!, at[Y]!, box[W]!, box[H]!];
    if (el.children !== undefined) yield* pressed(el.children, at);
  }
}
/** Whether two boxes meet: they share some room. Boxes that only touch share none. */
const meets = (a: readonly number[], b: readonly number[]): boolean => a[X]! < b[X]! + b[W]! && b[X]! < a[X]! + a[W]! && a[Y]! < b[Y]! + b[H]! && b[Y]! < a[Y]! + a[H]!;

/**
 * The plates of a lesson that are laid on a hand's file, in the order the lesson names its keys: the plates of
 * the lessons' file that lie in its own list (their box is their place) and hold a lesson that is due, each
 * where it meets nothing of the hand's file, as carried, that takes a press (PICK H1). A lesson is laid beside
 * the one named before it or not at all (PICK H1 (b)): the first lesson with no plate, or with a plate that
 * meets a card or a button, ends the list. No file, no plate.
 */
export function handLessonPlates(due: LessonNow | null, hand: Pick<LayoutFile, 'elements'> | null, lesson: Pick<LayoutFile, 'elements'> | null): LessonPlate[] {
  if (due === null || hand === null || lesson === null) return [];
  const own = platesOf(lesson.elements).filter((p) => lesson.elements.includes(p.plate) && p.plate.box !== undefined);
  const taken = [...pressed(hand.elements)];
  const laid: LessonPlate[] = [];
  for (const key of due.keys) {
    const plate = own.find((p) => p.lines.some((line) => line.text_key === key));
    if (plate === undefined || taken.some((box) => meets(plate.plate.box!, box))) break;
    if (!laid.includes(plate)) laid.push(plate);
  }
  return laid;
}
/** The lessons of a list of plates that are due: the keys the app marks when the hand is gone. */
const keysOf = (plates: readonly LessonPlate[], due: LessonNow): string[] => due.keys.filter((key) => plates.some((p) => p.lines.some((line) => line.text_key === key)));

/**
 * The lessons whose plates are laid on the hand that stands, for the app, which draws nothing: the same answer
 * as the binder's (`layFirstHandLesson`), read from the same two carried files. `screen` is the run's own
 * (src/ui/flow.ts `runScreen`), `family` and `textPct` the window's. None where no hand's own screen stands
 * (PICK H3: the Banish prompt), where no lesson is due, or where a file is not on hand (PICK H2).
 */
export function handLessonLaid(state: State, ui: RunUi, screen: { id: string; moment: string | null }, family: Family, textPct: number): string[] {
  const due = firstHandLesson(state, ui);
  if (due === null || screen.id !== HAND_SCREEN || screen.moment === null) return [];
  return keysOf(handLessonPlates(due, fileOf(HAND_SCREEN, screen.moment, family, textPct), fileOf(LESSONS, due.moment, family, textPct)), due);
}

/**
 * Lay the plates of the lesson due on the hand as it is bound: each a copy of the lessons' own element, at its
 * own place, after everything the list holds, with the words of the lessons due and no other (`show`). Called
 * by the hand's binder: `file` is the hand's file as carried (the binder's own, `BindContext.file`), and the
 * lessons' file is the one of its family and Text size. Returns the plates laid: none on a file of another
 * screen (PICK H3: the Banish prompt's), where no lesson is due, where the lessons' file is not on hand or
 * where a plate would meet a card or a button (PICK H1). No part is drawn that the lessons' file does not carry.
 */
export function layFirstHandLesson(elements: LayoutElement[], file: LayoutFile, state: State, ui: RunUi): LayoutElement[] {
  if (file.screen_id !== HAND_SCREEN) return [];
  const due = firstHandLesson(state, ui);
  if (due === null) return [];
  const laid = handLessonPlates(due, file, fileOf(LESSONS, due.moment, file.shape, pctOf(file.text_scale))).map((p) => structuredClone(p.plate));
  show(laid, due);
  elements.push(...laid);
  return laid;
}

/** The lessons whose plates have been laid on a hand while it stood: the hand's number in its run and their keys. */
export interface HandLessons { handNo: number; keys: string[] }
/**
 * After a step: what the hands' lessons come to. `before` is what the step before left (null at a run's start),
 * `laid` the lessons whose plates are laid on this step (`handLessonLaid`). Gives `over`, the lessons to mark
 * as the account's: those laid on a hand that stands no longer (l.907, "stay until that first hand ... closes
 * and do not repeat once shown"; a lesson is marked when its showing is over, not while it stands), and `now`,
 * to keep for the next step. A lesson laid on any step of its hand was shown: a plate that the Banish prompt
 * or Pause stood over for a while is the hand's still.
 * PICK (as the first chest's, src/app/core.ts `chestLessonStep`: l.907 names no ride that ends under a lesson):
 * a hand cut short by the ride's end marks nothing.
 */
export function handLessonsAfter(before: HandLessons | null, state: State, laid: readonly string[]): { over: string[]; now: HandLessons | null } {
  const overlay = state.run.overlay;
  const handNo = overlay !== null && overlay.kind === 'hand' ? overlay.handNo : null;
  const stands = before !== null && before.handNo === handNo;
  const over = before === null || stands || state.run.end !== null ? [] : before.keys;
  if (handNo === null) return { over, now: null };
  const kept = stands ? before.keys : [];
  return { over, now: { handNo, keys: [...kept, ...laid.filter((key) => !kept.includes(key))] } };
}
