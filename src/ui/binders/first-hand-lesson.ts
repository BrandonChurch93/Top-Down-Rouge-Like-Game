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
//
// THE HAND UNDER A LESSON STARTS LOWER (row O2673 of the keeper's list; research/round7/compose/KNOWN-ITEMS.md
// l.89: "The Level up's hand starts its first card lower when a lesson stands over it, so that the badges begin
// no nearer to the plate than at 100% ...; the lesson's plate does not move or shrink"; the lead's ruling of
// Dec 10, 2026, 11:08 AM MT: "the shift alone is built now, as far as the air over the tools gives it; the plate
// neither moves nor shrinks and no picture is made smaller for it; where the two plates cannot both keep their
// room of Text 100 the owner picks and writes the pick"). `handLessonPlan` says, from the carried files alone,
// how far the hand is moved and which plates stand on it; the hand's binder moves the cards by it
// (`lowerHandForLesson`) and lays those plates (`layFirstHandLesson`), and the app marks them (`handLessonLaid`).
// WHAT IS READ, and no number typed: the room at Text 100 from the lessons' file of the same hand and family at
// the first Text size (the room between the foot of the plate over its cards and where its cards begin); the
// air from the hand's file (from its last card's foot to the highest tool under its cards); where a plate lies,
// over the cards or under them, from the lessons' own hand in the plate's file.
// WHY A SHIFT AND NO MORE (MEASURED on the carried files, Dec 10, 2026): the Level up's writer takes its room
// "from the pictures before the air over the tools" by composing each hand anew; the build binds a hand into
// the fixed slots of its file, where a card's picture stands beside its head's words and the words end lower,
// so a smaller picture shortens no card. The cards are moved as one and keep their size.
// THE OWNER'S PICKS (the screens and app builder, Dec 10, 2026, 11:09 AM MT), each with its undo:
// PICK H4 ("where both plates cannot keep their room, THE FIRST CARD'S PLATE STANDS and the tools' goes to the
// next hand that holds it (l.907)"): the plates are tried together, then the first named alone. To undo: the
// loop of `handLessonPlan` over `count`.
// PICK H5 ("\"meets\" COUNTS THE TAGS that stand over a card's edge: a plate a tag laps is not laid until the
// shift clears it"): everything shown that lies on an element that takes a press is the element's (`pressed`).
// To undo: `pressed` gives the element's own box alone.
// PICK H6 ("the page holds teach_first_hand_* and teach_second_hand_* of Text 100 beside its own size's";
// src/app/forms.ts `roomForms`, which reads `HAND_ROOM_FORMS` here): where the file of Text 100 is not on hand,
// no plate that lies over the cards is laid (PICK H2: a file that is not held lays no plate and marks none).
// PICK H7 ("the hand goes UP only where the lessons' own file's hand begins higher ..., else down"): a plate
// that lies under the cards and meets their foot is cleared by moving the hand up, no higher than the lessons'
// own hand begins in the plate's file and no nearer the plate over it than at Text 100. To undo: `shiftFor`
// gives null where the cards end under the room.
// PICK H8 (the lead's "as far as the air over the tools gives it"; mine, by rule 24, the reading easiest to
// undo): the hand moves no further than the room asks. Where the air is less than the room asks, the first
// named plate alone is tried with the whole air: it stands where that clears it of the cards and their tags,
// nearer to them than at Text 100 (the keeper's row names those windows); where it does not, nothing moves and
// no plate is laid. Where no tool lies under the cards (the sideways phone, whose tools stand beside them)
// there is no air and nothing moves. To undo: the second pass of `handLessonPlan` (`whole` false).
// PICK H9 (mine, by rule 24): what stands exactly as high as the hand, from its first card's top to its last
// card's foot, is the hand's own (the pane beside the rows of a hand laid in rows) and moves with the cards;
// and a moved hand may meet nothing of its file that it did not meet as carried. To undo: `spanOf` `moved`.
// THE BUILD STRIP UNDER A LESSON'S PLATE IS NOT DRAWN (row O2750 of the keeper's list: on a new save's first ride
// the first card's plate lay over the build strip of the first hand; the lessons' own files lay their hands with
// no build strip, and the hand's files have since been given one where the plate stands).
// PICK H10 (the owner's, the screens and app builder, Dec 10, 2026, 12:00 PM MT: "THE PLATE DOES NOT MOVE (the
// ruling stands); on a hand where a lesson's plate is laid and would meet the build strip, THE STRIP IS NOT DRAWN
// on that hand, as the lessons' own files hold none; it stands again on the next hand that lays no plate over
// it"): `underLesson` says, of the plates laid on a frame, which element of the hand's own list is the strip or
// holds it and is met by one; the hand's binder, which knows its strip, does not draw it on that frame
// (src/ui/binders/level_up.ts). Nothing else is moved or freed by it: the plan of the shift reads the files as
// carried, the strip among them. To undo: the binder's two lines after `layFirstHandLesson`.
// PICK H11 (mine, by rule 24): THE STRIP'S OWN FRAME GOES WITH IT. Where the file lays the strip in a frame of
// its own (the computer and the iPad at Text 100: a panel that holds the strip and nothing else), the element
// of the file's own list is what is not drawn: an empty frame under the plate would be met by it still. To
// undo: `underLesson` gives `part` itself.
// KNOWN (the same frames as the line under this): through a choice no plate is laid, so the strip stands there.
// PICK H12 (the owner's, the screens and app builder, Dec 10, 2026, 12:59 PM MT; row O2751): THE CARDS GOING OUT
// STAND WHERE THEIR HAND STOOD. "The frame's facts carry it": the app says what was due on the hand the going
// cards come from (`RunFacts.handLessonBefore`, src/app/core.ts `handShows`) while the cards before are laid,
// and `lowerHandForLesson` reads that on a frame that draws them, the state's on every other
// (`lessonOfCardsDrawn`). Before it, a pick in a chain drew the going cards by the plan of the hand that
// follows: they leapt on the frame of the press. To undo: the fact out, the binder reads the state as before.
// UNDER THE BANISH PROMPT THE HAND STANDS WHERE IT STOOD (the screens and app builder, Dec 10, 2026; the test
// that held it red: tests/app/prompt-shade-whole.test.ts, "each card of a hand stands under the shade of Banish
// as it stood before, part for part"): the prompt's own file lays the hand again under its dim, and the hand
// bound from it is moved by the plan of that hand as that file lays it, so the cards do not leap when the
// prompt opens or is taken back. PICK H3 stands for the plate alone: no plate is laid under the prompt.
// PICK H13 (the owner's bound, the screens and app builder, Dec 10, 2026, 6:10 PM MT; the rule,
// research/round7/compose/look/level_up/RULES.md l.90, 13 (b): "on a first hand, while a pick step is open, the
// caption stands in the lesson plate's room and the plate is not drawn for that step"): IN A PICK STEP THE
// PLATE'S OWN ELEMENTS ALONE ARE NOT DRAWN. While the hand waits for the card of Hold or of Banish
// (`inPickStep`) `layFirstHandLesson` lays no plate in the list and `handLessonLaid` names none, so a lesson
// that no frame drew is not marked. Nothing else of the step moves: the cards are moved by the same plan
// (`lowerHandForLesson` is as it was), and the binder is still given the plates of that plan, so what it does
// not draw under a plate (PICK H10) stays as the step had it. Before, the plate was drawn on the step: on both
// phones the caption and the lesson's sentence stood in one room, words on words on the sideways phone (the
// test that held it red: tests/app/first-hand-pick-step-caption.test.ts). His PICK: on every shape; 13 (b)
// names none. To undo: `inPickStep` out of the two functions.
import { cardTold } from '../../sim/cards/told';
import type { State } from '../../sim/contract/types';
import type { Binder } from '../bind';
import { bodyLines, partnerLine } from '../card-lines';
import { pctOf } from '../chest-extras';
import { takesPress } from '../compose';
import { HAND_STANDARD, type RunUi } from '../flow';
import { LiveLesson, type RunUiFacts } from '../run-moments';
import { heldLayout, layoutPath } from '../layouts';
import type { LayoutElement, LayoutFile } from '../layouts';
import { linesTold } from '../line-break';
import { LINE_HEIGHT, lineMeasure, needOf, saidBy, widestPiece, wordWidth } from '../own-words';
import { sizeAt } from '../text-size';
import { blockRect, designBox, referenceSize, textScales } from '../window-rule';
import type { Family } from '../window-rule';
import { nameOf } from '../words';
import { handCards, handTools, laysNew } from './hand-parts';
import { CARD_TOOLS, FIRST, FIRST_CARD, HAND_MOMENTS, factsOf, lessonNow, platesOf, screens as LESSON_SCREENS, show } from './teach_captions';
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

/** The Text size the room is read at: the first of the plan's (Text 100), as the layouts are named. */
const firstPct = (): number => pctOf(textScales()[0]!);
/**
 * PICK H6: the files the page holds beside those of its own Text size, each as [screen, moment], at the Text
 * size `firstPct`: the lessons' files of the two hands, for the room they hold at Text 100.
 */
export const HAND_ROOM_FORMS: readonly (readonly [string, string])[] = Object.values(HAND_MOMENTS).map((moment) => [LESSONS, moment] as const);
export const handRoomPct = firstPct;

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
const footOf = (box: readonly number[]): number => box[Y]! + box[H]!;
/** The place of an element's own list in its file: the element's box moved by `within`, the place of the list that holds it. */
const placeOf = (el: LayoutElement, within?: readonly number[]): readonly number[] | undefined =>
  el.box === undefined ? within : within === undefined ? [el.box[X]!, el.box[Y]!] : [within[X]! + el.box[X]!, within[Y]! + el.box[Y]!];
/** The boxes of an element and of everything shown that lies on it, each where it stands in the file. */
function* boxesOf(el: LayoutElement, within?: readonly number[]): Generator<number[]> {
  if (el.hidden === true) return;
  const at = placeOf(el, within);
  if (el.box !== undefined && at !== undefined) yield [at[X]!, at[Y]!, el.box[W]!, el.box[H]!];
  for (const kid of el.children ?? []) yield* boxesOf(kid, at);
}
/**
 * The boxes of the elements of a file that take a press and are not hidden, each where it stands in the file,
 * with everything shown that lies on it (PICK H5: a card's tags stand over its edge and are the card's).
 */
function* pressed(elements: readonly LayoutElement[], within?: readonly number[]): Generator<number[]> {
  for (const el of elements) {
    if (el.hidden === true) continue;
    if (el.box !== undefined && takesPress(el)) yield* boxesOf(el, within);
    else if (el.children !== undefined) yield* pressed(el.children, placeOf(el, within));
  }
}
/** Whether two boxes meet: they share some room. Boxes that only touch share none. */
const meets = (a: readonly number[], b: readonly number[]): boolean => a[X]! < b[X]! + b[W]! && b[X]! < a[X]! + a[W]! && a[Y]! < b[Y]! + b[H]! && b[Y]! < a[Y]! + a[H]!;
/** A box moved down by `by`. */
const lowered = (box: readonly number[], by: number): number[] => box.map((v, i) => (i === Y ? v + by : v));

/**
 * The hand of a file: where its cards begin (their highest part, their tags among them) and end, the floor
 * under them (the highest part of a tool that lies under the cards, with what stands by it; the cards' own end
 * where none does: PICK H8), and what moves when the hand does (PICK H9: the cards of the file's own list, and
 * what stands exactly as high as they do together). Null for a list that lays no card.
 */
interface HandSpan { begin: number; end: number; floor: number; moved: LayoutElement[] }
function spanOf(elements: readonly LayoutElement[]): HandSpan | null {
  const cards = handCards(elements).filter((el) => elements.includes(el) && el.box !== undefined);
  if (cards.length === 0) return null;
  const top = Math.min(...cards.map((card) => card.box![Y]!));
  const end = Math.max(...cards.map((card) => footOf(card.box!)));
  const begin = Math.min(...cards.flatMap((card) => [...boxesOf(card)].map((box) => box[Y]!)));
  const under = handTools(elements).filter((el) => elements.includes(el) && el.box !== undefined && el.box[Y]! >= end);
  const floor = Math.min(...under.flatMap((tool) => [...boxesOf(tool)].map((box) => box[Y]!)));
  const moved = elements.filter((el) => cards.includes(el) || (el.hidden !== true && el.box !== undefined && el.box[Y]! === top && footOf(el.box) === end));
  return { begin, end, floor: under.length === 0 ? end : floor, moved };
}
/** The plates of a lessons' file that lie in its own list (their box is their place). */
const ownPlates = (lesson: Pick<LayoutFile, 'elements'>): LessonPlate[] => platesOf(lesson.elements).filter((p) => lesson.elements.includes(p.plate) && p.plate.box !== undefined);
/**
 * The room a lessons' file holds between the foot of the plate that lies over its own hand's cards and where
 * those cards begin; null where it lays no hand or no plate over one.
 */
export function handRoom(lesson: Pick<LayoutFile, 'elements'>): number | null {
  const span = spanOf(lesson.elements);
  if (span === null) return null;
  const over = ownPlates(lesson).filter((p) => p.plate.box![Y]! < span.begin);
  return over.length === 0 ? null : span.begin - Math.max(...over.map((p) => footOf(p.plate.box!)));
}

/**
 * The plates of a lesson that stand clear on a hand's file, in the order the lesson names its keys: the plates
 * of the lessons' file that lie in its own list (their box is their place) and hold a lesson that is due, each
 * where it meets nothing of the hand's file that takes a press (PICK H1), nor what lies on it (PICK H5); the
 * hand's own parts taken `by` lower than the file carries them (`spanOf`; not moved where `by` is not given).
 * A lesson is laid beside the one named before it or not at all (PICK H1 (b)): the first lesson with no plate,
 * or with a plate that meets a card or a button, ends the list. No file, no plate.
 */
export function handLessonPlates(due: LessonNow | null, hand: Pick<LayoutFile, 'elements'> | null, lesson: Pick<LayoutFile, 'elements'> | null, by = 0): LessonPlate[] {
  if (due === null || hand === null || lesson === null) return [];
  const own = ownPlates(lesson);
  const moved = by === 0 ? [] : spanOf(hand.elements)?.moved ?? [];
  const taken = hand.elements.flatMap((el) => [...pressed([el])].map((box) => (moved.includes(el) ? lowered(box, by) : box)));
  const laid: LessonPlate[] = [];
  for (const key of due.keys) {
    const plate = own.find((p) => p.lines.some((line) => line.text_key === key));
    if (plate === undefined || taken.some((box) => meets(plate.plate.box!, box))) break;
    if (!laid.includes(plate)) laid.push(plate);
  }
  return laid;
}
/** The plates a lesson names, in its order, each once, up to the first lesson with no plate in the file (PICK H1 (b)). */
function namedPlates(due: LessonNow, lesson: Pick<LayoutFile, 'elements'>): LessonPlate[] {
  const own = ownPlates(lesson);
  const named: LessonPlate[] = [];
  for (const key of due.keys) {
    const plate = own.find((p) => p.lines.some((line) => line.text_key === key));
    if (plate === undefined) break;
    if (!named.includes(plate)) named.push(plate);
  }
  return named;
}
/**
 * How far a hand is moved for a list of plates, down (more than nothing) or up (less); null where it cannot be.
 * `mark` is where the lessons' own hand begins in the plates' file: a plate that begins over it lies over the
 * cards, any other under them. Over the cards the hand keeps the `room` of Text 100 under the plate's foot;
 * under them it ends at the plate's top or over it, and over the floor. `whole`: the room is kept whole or the
 * answer is null; not `whole` (PICK H8): where the air is less than the room asks, the whole air.
 */
function shiftFor(plates: readonly LessonPlate[], span: HandSpan, mark: number | null, room: number | null, whole: boolean): number | null {
  const over = plates.filter((p) => p.plate.box![Y]! < (mark ?? span.begin));
  const under = plates.filter((p) => !over.includes(p));
  const least = over.length === 0 ? -Infinity : Math.max(...over.map((p) => footOf(p.plate.box!))) + (room ?? 0);
  const most = Math.min(span.floor, ...under.map((p) => p.plate.box![Y]!));
  if (span.begin >= least && span.end <= most) return 0;
  const air = most - span.end;
  if (span.begin < least) {
    const asked = least - span.begin;
    if (asked <= air) return asked;
    return whole || air < 0 ? null : air;
  }
  // PICK H7: the cards end under the room. Up, no higher than the lessons' own hand begins, no nearer the plate over it.
  return whole && mark !== null && span.begin + air >= Math.max(least, mark) ? air : null;
}
/** Whether a hand moved `by` meets something of its file that it did not meet as carried (PICK H9). */
function meetsAnew(hand: Pick<LayoutFile, 'elements'>, span: HandSpan, by: number, rows?: LayoutElement[]): boolean {
  if (by === 0 && !rows) return false;
  const own = span.moved.flatMap((el) => [...boxesOf(el)]);
  const after = rows ? rows.flatMap(el => [...boxesOf(el)]) : own.map((box) => lowered(box, by));
  return hand.elements.some((el) => {
    if (span.moved.includes(el)) return false;
    const boxes = [...boxesOf(el)];
    const met = (mine: readonly number[][]): boolean => mine.some((box) => boxes.some((other) => meets(box, other)));
    return met(after) && !met(own);
  });
}

/** What the lessons due come to on a hand's file: how far the hand's own parts are moved (down: more than nothing), and the plates laid. */
export interface HandLessonPlan { by: number; plates: LessonPlate[] }
const NO_PLAN: HandLessonPlan = { by: 0, plates: [] };
/**
 * THE PLAN OF A HAND UNDER ITS LESSONS, from the carried files alone: `hand` the hand's file, `lesson` the
 * lessons' file of this hand for its family and Text size, `atFirst` the lessons' file of the same hand and
 * family at the first Text size (the room of Text 100 is read from it; at Text 100 it is `lesson`).
 * The plates named are tried together, then the first alone (PICK H4), each with its room kept whole; then the
 * first alone with the whole air (PICK H8). A list of plates stands where the hand can be moved for it
 * (`shiftFor`), every plate of it then stands clear (`handLessonPlates`: PICK H1, H5) and the moved hand meets
 * nothing anew (PICK H9). Nothing stands: nothing is moved and no plate laid. A file that lays no card is not
 * moved, and its plates are the ones that stand clear. No file, no plate; no file of Text 100, no plate over
 * the cards (PICK H6).
 */
export function handLessonPlan(due: LessonNow | null, hand: Pick<LayoutFile, 'elements'> | null, lesson: Pick<LayoutFile, 'elements'> | null, atFirst: Pick<LayoutFile, 'elements'> | null): HandLessonPlan {
  if (due === null || hand === null || lesson === null) return NO_PLAN;
  const span = spanOf(hand.elements);
  if (span === null) return { by: 0, plates: handLessonPlates(due, hand, lesson) };
  const named = namedPlates(due, lesson);
  const mark = spanOf(lesson.elements)?.begin ?? null;
  const room = atFirst === null ? null : handRoom(atFirst);
  for (const whole of [true, false]) {
    for (let count = whole ? named.length : Math.min(named.length, 1); count > 0; count -= 1) {
      const plates = named.slice(0, count);
      // PICK H6: the room cannot be read, so no plate that lies over the cards is laid.
      if (atFirst === null && plates.some((p) => p.plate.box![Y]! < (mark ?? span.begin))) continue;
      const by = shiftFor(plates, span, mark, room, whole);
      if (by === null || meetsAnew(hand, span, by)) continue;
      const clear = handLessonPlates(due, hand, lesson, by);
      if (plates.every((p) => clear.some((stands) => stands.plate === p.plate))) return { by, plates };
    }
  }
  return NO_PLAN;
}
/** The lessons of a list of plates that are due: the keys the app marks when the hand is gone. */
const keysOf = (plates: readonly LessonPlate[], due: LessonNow): string[] => due.keys.filter((key) => plates.some((p) => p.lines.some((line) => line.text_key === key)));

/**
 * A pick step is open: the hand waits for the card of Hold or of Banish (src/ui/flow.ts `RunUi.handMode`, whose
 * words these are; `runScreen` lays the step's own file for each). PICK H13.
 */
const inPickStep = (ui: RunUi): boolean => ui.handMode === 'hold' || ui.handMode === 'banish';

/**
 * The lessons whose plates are laid on the hand that stands, for the app, which draws nothing: the same answer
 * as the binder's (`layFirstHandLesson`), read from the same two carried files. `screen` is the run's own
 * (src/ui/flow.ts `runScreen`), `family` and `textPct` the window's. None where no hand's own screen stands
 * (PICK H3: the Banish prompt), where no lesson is due, where a file is not on hand (PICK H2), or while a pick
 * step is open (PICK H13: no plate is drawn there).
 */
export function handLessonLaid(state: State, ui: RunUi, screen: { id: string; moment: string | null }, family: Family, textPct: number): string[] {
  const due = firstHandLesson(state, ui);
  if (due === null || screen.id !== HAND_SCREEN || screen.moment === null || inPickStep(ui)) return [];
  return keysOf(planOn(due, fileOf(HAND_SCREEN, screen.moment, family, textPct), family, textPct, state, ui).plates, due);
}

// O2673: use only the upright lesson's row geometry. Keep the hand's own
// labels, widths, art, ranks and tag samples. bindCard replaces the body
// slots with the offer's lines; spare stat samples share the body origin.
const bodySlot = (k: LayoutElement): boolean => / (stat \d+|description)$/.test(k.name);
function uprightRows(hand: LayoutFile, lesson: LayoutFile): LayoutElement[] | null {
  const rows = structuredClone(handCards(hand.elements)), models = handCards(lesson.elements);
  if (models.length !== rows.length) return null;
  for (const [i, row] of rows.entries()) {
    const model = models[i]!;
    if (!row.box || !model.box || !row.children || !model.children || !lesson.elements.includes(model)
        || row.box[X] !== model.box[X] || row.box[W] !== model.box[W]) return null;
    row.box = [...model.box];
    const prefix = row.name.slice('card '.length), target = model.name.slice('card '.length);
    const origin = model.children.find(bodySlot);
    for (const child of row.children) {
      if (!child.box || child.hidden || !child.box.every(Number.isFinite)) return null;
      if (child.name.startsWith('badge ')) continue;
      const suffix = child.name.slice(prefix.length);
      const slot = model.children.find(k => k.name === target + suffix) ?? (bodySlot(child) ? origin : undefined);
      if (!slot?.box || !child.name.startsWith(prefix) || !slot.box.every(Number.isFinite)) return null;
      child.box[Y] = slot.box[Y]!;
      if (suffix === ' column rule') child.box[H] = slot.box[H]!;
    }
    // Include the tags above the rim, not just the three press rectangles.
    const ceiling = i === 0 ? -Infinity : footOf(rows[i - 1]!.box!);
    if ([...boxesOf(row)].some(b => !b.every(Number.isFinite) || b[Y]! < ceiling || footOf(b) > footOf(row.box!))) return null;
  }
  return rows;
}

// At full rise the body and feet must fit between the first line and the
// filed last foot. Count actual words at full size. The shared line steps,
// the rule's least gap and the spaces beside pictures are the file's, as
// in level_up.formOf. No guess from character count while widths are cold.
function holdsOffers(rows: LayoutElement[], file: LayoutFile, state: State, tablet?: { end: number; step: number }): boolean {
  const deal = state.run.overlay;
  if (deal?.kind !== 'hand' || rows.length !== deal.cards.length) return false;
  const parts = rows.flatMap(row => row.children!);
  const stat = parts.find(k => / stat \d+$/.test(k.name));
  const stage = parts.find(k => k.text_key === 'run.card.mutation_line');
  const partner = (k: LayoutElement) => k.text_key?.startsWith('run.card.partner_');
  const footStep = Math.min(...parts.filter(partner).map(k => k.box![H]!));
  if (!stat?.box || !stage?.box || !Number.isFinite(footStep)) return false;
  const stageFoot = rows.find(r => r.children!.includes(stage))!.children!.find(partner);
  if (!stageFoot?.box) return false;
  const stageGap = stageFoot.box[Y]! - footOf(stage.box);
  let ruleGap = Infinity;
  for (const row of rows) {
    const rule = row.children!.find(k => k.name.endsWith(' foot rule'));
    const lines = row.children!.filter(bodySlot);
    if (!rule?.box || !lines.length) return false;
    ruleGap = Math.min(ruleGap, rule.box[Y]! - Math.max(...lines.map(k => footOf(k.box!))));
  }
  if (stageGap < 0 || ruleGap < 0) return false;
  const height = (el: LayoutElement, width: number, step: number): number => {
    const measured = { ...el, box: [0, 0, width, step] };
    const need = needOf(measured, file), widest = widestPiece(measured, file);
    if (!need || widest === null || widest > width) return Infinity;
    return Math.max(need.height, step * need.lines);
  };
  return rows.every((row, i) => {
    const offer = deal.cards[i]!, kids = row.children!;
    const body = kids.find(bodySlot);
    const rule = kids.find(k => k.name.endsWith(' foot rule'));
    const foot = kids.find(partner), pictures = kids.filter(k => / foot \d+ picture \d+$/.test(k.name));
    const name = kids.find(k => k.name.endsWith(' name'));
    if (!offer.item || !body?.box || !rule?.box || !foot?.box || !pictures.length || !name?.box
        || !kids.some(k => k.name.endsWith(' art') && k.picture) || !kids.some(k => k.name.startsWith('badge '))
        || !kids.some(k => k.name.endsWith(' rank words')) || !kids.some(k => k.name.endsWith(' rank') && k.children?.length)) return false;
    const lines = bodyLines(offer.kind, offer.item, offer.rank, state.meta.level.land);
    const last = partnerLine(offer.kind, offer.item);
    if (!lines.length || !last) return false;
    const mount = cardTold(state, offer).mount;
    const first = kids.includes(stage) ? stage : foot;
    // Same-height columns share the smallest bottom pad. Their pictures
    // are centred in the sample; only two adjacent pictures tell the step.
    const room = (tablet?.end ?? footOf(foot.box)) - body.box[Y]! - ruleGap - (first.box![Y]! - rule.box[Y]!);
    let used = 0;
    for (const line of lines) used += height({ ...body, text_key: line.key, vars: line.vars }, body.box[W]!, stat.box![H]!);
    if (mount) {
      const width = rule.box[W]! - (stage.icon_h ?? 0) - (stage.gap ?? 0);
      used += height({ ...stage, vars: { stage: nameOf(mount.id) } }, width, footStep) + stageGap;
    }
    const step = tablet?.step ?? foot.box[X]! - pictures[pictures.length - 1]!.box![X]!;
    const width = rule.box[W]! - step * Object.keys(last.vars).length;
    const text = { ...foot, text_key: last.key, vars: last.vars };
    const wide = wordWidth(text, file);
    if (wide === null || width <= 0) return false;
    const takes = Math.max(1, Math.ceil(wide / width));
    return takes <= (foot.lines ?? 1) && height(text, width, footStep) <= footStep * takes && used + footStep * takes <= room;
  });
}

// H15. A plain first deal, not a frame of the tablet presenters (even
// their rest has a moment). The two native plates stay fixed. Give the
// lower one the same clearance above as it has below, out of spare card
// height only. The hand's wells, badges and tools stay put.
function tabletFirst(due: LessonNow, hand: LayoutFile, lesson: LayoutFile, state: State, ui: RunUiFacts) {
  const deal = state.run.overlay, chain = ui.handChain;
  if (due.moment !== HAND_MOMENTS.first || due.keys.length !== 2 || due.keys[0] !== FIRST_CARD || due.keys[1] !== CARD_TOOLS
      || deal?.kind !== 'hand' || deal.handNo !== FIRST || deal.op !== 1 || deal.banishAsk !== null
      || deal.cards.length !== 3 || deal.cards.some(c => c.held || !c.item) || state.xp.handQueue.length
      || state.run.pause !== null || state.run.end !== null || state.run.frozen || state.run.gateTick < deal.inputFrom
      || ui.handMode !== 'pick' || ui.controllerLost || ui.handMoment != null || ui.handOpen != null
      || ui.handLessonBefore || ui.handDetail != null || ui.handFocus != null || ui.lesson?.device !== 'touch'
      || (chain && (chain.from !== FIRST || chain.to !== FIRST))
      || hand.screen_id !== HAND_SCREEN || !hand.screen.endsWith(', ' + HAND_STANDARD.moment)
      || lesson.screen_id !== LESSONS || !lesson.screen.endsWith(', ' + due.moment)
      || [hand, lesson].some(f => 'lessonLane' in f || f.shape !== 'ipad' || f.text_scale !== textScales()[0])) return null;
  const live = LiveLesson.geometry(ui.lesson, state, ui), ref = referenceSize('ipad');
  if (!live?.window.touch || live.textPct !== firstPct() || live.layout.family !== 'ipad'
      || live.layout.scale !== 1 || live.layout.pxPerUnit !== ref.pxPerPt || live.window.deviceScale !== ref.pxPerPt
      || live.window.width !== ref.width * ref.pxPerPt || live.window.height !== ref.height * ref.pxPerPt) return null;
  const safe = blockRect(live.layout, designBox('ipad')), actual = live.layout.safe;
  if (safe.x !== actual.x || safe.y !== actual.y || safe.width !== actual.width || safe.height !== actual.height) return null;

  const stock = fileOf(HAND_SCREEN, HAND_STANDARD.moment, 'ipad', firstPct());
  if (!stock || stock.screen !== hand.screen) return null;
  // lowerHandForLesson sees a working copy after HUD binding. Compare
  // the actual slots rather than demanding the carried object's identity.
  const slots = (file: LayoutFile) => [...handCards(file.elements), ...handTools(file.elements)]
    .map(el => [el.name, el.role, ...boxesOf(el)]);
  if (stock !== hand && JSON.stringify(slots(stock)) !== JSON.stringify(slots(hand))) return null;
  const span = spanOf(hand.elements), cards = handCards(hand.elements), room = handRoom(lesson);
  const [upper, lower] = namedPlates(due, lesson);
  if (!span || room === null || !upper?.plate.box || !lower?.plate.box || span.begin - footOf(upper.plate.box) < room
      || cards.length !== deal.cards.length || span.moved.length !== cards.length || !span.moved.every((el, i) => el === cards[i])
      || handTools(hand.elements).filter(el => el.kind === 'tool').length !== 4) return null;
  const air = span.floor - footOf(lower.plate.box), bottom = lower.plate.box[Y]! - air;
  const cut = span.end - bottom;
  if (!(air > 0 && cut > 0 && Number.isFinite(cut))) return null;
  for (const [i, plate] of [upper, lower].entries()) {
    const [line] = plate.lines, frame = plate.plate.box!;
    if (plate.lines.length !== 1 || !line?.box || line.text_key !== due.keys[i] || !plate.plate.children?.includes(line)
        || !frame.every(Number.isFinite) || !line.box.every(Number.isFinite) || line.box[X]! < 0 || line.box[Y]! < 0
        || plate.plate.children.filter(k => !k.hidden && k.part === 'plate.lesson.stud').length !== 2
        || line.pad !== undefined || line.valign === 'top' || line.valign === 'bottom'
        || frame[X]! * 2 + frame[W]! !== ref.width || line.box[X]! * 2 + line.box[W]! !== frame[W]!
        || line.box[Y]! * 2 + line.box[H]! !== frame[H]!) return null;
    const width = wordWidth(line, lesson), need = needOf(line, lesson);
    if (!width || width > line.box[W]! || need?.lines !== 1 || need.height > line.box[H]!) return null;
  }

  const rows = structuredClone(cards);
  // A relic in the pill-free column can use the lesson's higher divider
  // if needed, but only if the fully wrapped head still clears it.
  let spare: { divider: number[]; top: number; lines: LayoutElement[] } | undefined;
  let step = 0, end = 0;
  for (const [i, row] of rows.entries()) {
    const offer = deal.cards[i]!, kids = row.children;
    if (!row.box || !kids || footOf(row.box) !== span.end || row.box[Y] !== rows[0]!.box![Y]
        || kids.some(k => !k.box || k.hidden || !k.box.every(Number.isFinite))) return null;
    const name = kids.find(k => k.name.endsWith(' name'));
    const body = kids.filter(bodySlot), rule = kids.find(k => k.name.endsWith(' foot rule'));
    if (!name?.box || !rule?.box || !body.length) return null;
    const title = nameOf(offer.item!), need = needOf(name, hand, title), wide = widestPiece(name, hand, title);
    if (!title || !need || need.lines > (name.lines ?? 1) || wide === null || wide > name.box[W]!) return null;
    // capsOnPlates lowers a wrapped name by its ink (five pixels here).
    // Open the same extra gap in every sample so layPill still adds or
    // removes the same spread. Keep a rule's thickness for the badge rim;
    // take the rest of the rule-to-body air between name and next line.
    const divider = (k: LayoutElement) => k.name.endsWith(' rule') && !k.name.endsWith(' foot rule');
    const head = kids.find(divider)?.box, pill = kids.find(k => k.name.endsWith(' kind'))?.box;
    const rank = kids.find(k => k.name.endsWith(' rank words'))?.box, pips = kids.find(k => k.name.endsWith(' rank'))?.box;
    if (!head || !rank || !pips) return null;
    const drop = body[0]!.box![Y]! - footOf(head), rim = head[H]!;
    if (!(drop > rim && rim > 0)) return null;
    if (offer.kind === 'relic' && !pill) {
      // Take that gap above the name instead, preserving the higher divider.
      name.box[Y] = name.box[Y]! - (drop - rim);
      const well = kids.find(k => k.name.endsWith(' well'))?.box;
      const model = handCards(lesson.elements)[i], guide = model?.children?.find(divider)?.box;
      if (well && guide && model?.box?.[W] === row.box[W] && guide[Y]! < head[Y]!
          && Math.max(footOf(well), footOf(pips) + (need.height - name.box[H]!) / 2) < guide[Y]!)
        spare = { divider: head, top: guide[Y]!, lines: body };
    } else {
      name.box[Y] = name.box[Y]! + rim;
      for (const box of [pill, rank, pips]) if (box) box[Y] = box[Y]! + drop;
    }
    row.box[H] = row.box[H]! - cut;
    // Preserve the sample's rule gap. bindCard replaces the body samples
    // with the measured offer; spare samples may share the final origin.
    const last = Math.max(footOf(body[0]!.box!), Math.max(...body.map(k => footOf(k.box!))) - cut);
    for (const sample of body.slice(1)) sample.box![Y] = Math.min(sample.box![Y]!, last - sample.box![H]!);
    for (const part of kids.filter(k => / foot (rule|\d+)/.test(k.name))) {
      part.box![Y] = part.box![Y]! - cut;
      end = Math.max(end, footOf(part.box!));
    }
    const pictures = kids.filter(k => / foot \d+ picture \d+$/.test(k.name));
    if (pictures.length === 2) step = pictures[1]!.box![X]! - pictures[0]!.box![X]!;
    if ([...boxesOf(row)].some(b => !b.every(Number.isFinite) || b[Y]! < span.begin || footOf(b) > bottom)) return null;
  }
  if (!(step > 0 && end < rows[0]!.box![H]!)) return null;
  if (!holdsOffers(rows, hand, state, { end, step })) {
    if (!spare) return null;
    const rise = spare.divider[Y]! - spare.top;
    spare.divider[Y] = spare.top;
    for (const line of spare.lines) line.box![Y] = line.box![Y]! - rise;
    if (!holdsOffers(rows, hand, state, { end, step })) return null;
  }
  if (meetsAnew(hand, span, 0, rows)) return null;
  const elements = hand.elements.map(el => rows[cards.indexOf(el)] ?? el);
  const plates = handLessonPlates(due, { elements }, lesson);
  return plates.length === 2 ? { by: 0, rows, plates } : null;
}

/** PICK H14: only after the shift fails, try the native second hand at rest without a moment.
 * Undo by returning the shift alone. The same trial serves the app, the rows and the plate. */
function planOn(due: LessonNow, hand: LayoutFile | null, family: Family, textPct: number, state: State, ui: RunUi): HandLessonPlan & { rows?: LayoutElement[] } {
  const lesson = fileOf(LESSONS, due.moment, family, textPct);
  const shift = handLessonPlan(due, hand, lesson, fileOf(LESSONS, due.moment, family, firstPct()));
  if (family === 'ipad' && textPct === firstPct() && hand && lesson && shift.by === 0 && shift.plates.length === 1)
    return tabletFirst(due, hand, lesson, state, ui) ?? shift;
  if (shift.plates.length || family !== 'upright_phone' || textPct !== firstPct() || due.moment !== HAND_MOMENTS.second
      || due.keys.length !== 1 || due.keys[0] !== CARD_TOOLS
      || !hand || !lesson || hand.screen_id !== HAND_SCREEN || !hand.screen.endsWith(', ' + HAND_STANDARD.moment)
      || lesson.screen_id !== LESSONS || !lesson.screen.endsWith(', ' + due.moment)
      || [hand, lesson].some(f => 'lessonLane' in f || f.shape !== family || f.text_scale !== textScales()[0])) return shift;
  const deal = state.run.overlay, { handMoment, handChain, handOpen, handLessonBefore, controllerLost } = ui as RunUiFacts;
  if (deal?.kind !== 'hand' || deal.handNo !== FIRST + 1 || deal.op !== 1 || deal.banishAsk !== null
      || controllerLost || state.run.pause !== null || state.run.end !== null || state.run.frozen
      || deal.cards.length !== 3 || deal.cards.some(c => c.held) || ui.handMode !== 'pick' || handMoment || handOpen != null
      || handLessonBefore || state.xp.handQueue.length || (handChain && (handChain.from !== FIRST || handChain.to !== FIRST))) return shift;
  const span = spanOf(hand.elements), cards = handCards(hand.elements);
  if (!span || cards.length !== deal.cards.length || span.moved.length !== cards.length || !span.moved.every((el, i) => el === cards[i])) return shift;
  const rows = uprightRows(hand, lesson);
  if (!rows || meetsAnew(hand, span, 0, rows) || !holdsOffers(rows, hand, state)) return shift;
  const elements = hand.elements.map(el => rows[cards.indexOf(el)] ?? el);
  const plates = handLessonPlates(due, { elements }, lesson);
  if (plates.length !== 1) return shift;
  // Keep the words' midpoint and give the composer just their full lines.
  // Its optical centring moves the box too; spare height belongs to the plate.
  const copy = structuredClone(plates[0]!);
  const [words] = copy.lines, frame = copy.plate.box!;
  if (copy.lines.length !== 1 || !words?.box || !copy.plate.children?.includes(words)
      || words.valign === 'top' || words.valign === 'bottom' || words.pad !== undefined
      || words.lines === undefined || !Number.isInteger(words.lines) || words.lines < 2) return shift;
  const box = words.box, size = sizeAt(words, lesson);
  const tall = size * Math.max(1, words.line_height ?? LINE_HEIGHT) * words.lines;
  if (!Number.isFinite(tall) || !(tall > 0 && tall <= box[H]!) || !box.every(Number.isFinite) || !frame.every(Number.isFinite)
      || !(box[Y]! >= 0 && footOf(box) <= frame[H]! && box[X]! >= 0 && box[X]! + box[W]! <= frame[W]!)) return shift;
  const said = saidBy(words), before = linesTold(words, lesson, said);
  box[Y] = box[Y]! + (box[H]! - tall) / 2;
  box[H] = tall;
  const after = linesTold(words, lesson, said), measure = lineMeasure(words.style, undefined, words.tracking_em);
  if (!measure || before?.length !== words.lines || after?.length !== words.lines || !after.every((line, i) =>
    line === before[i] && measure(line, size) <= box[W]!)) return shift;
  return { by: 0, plates: [copy], rows };
}

/**
 * THE LESSON BY WHICH THE CARDS OF THIS FRAME ARE MOVED (row O2751; PICK H12, the owner's, the screens and app
 * builder, Dec 10, 2026, 12:59 PM MT: "the frame's facts carry it ... `lowerHandForLesson` reads THAT on a
 * frame that draws the cards before, and the state's on every other"). A frame of a choice or of a swap's first
 * half draws the cards BEFORE it (src/ui/binders/hand-parts.ts `laysNew`; src/ui/hand-moment.ts
 * `HandMomentNow.before`); in a chain the rules hold the next hand by then, and its lesson would move the going
 * cards on the frame of the press. Where the app says what was due on the hand those cards come from
 * (`RunFacts.handLessonBefore`) they are moved by that, so they go out where they stood. Where it does not (a
 * core that counts no moment, a state bound by hand) and on every other frame: the lesson of the hand the state
 * holds. To undo: `lowerHandForLesson` asks `firstHandLesson` again.
 */
function lessonOfCardsDrawn(state: State, ui: RunUi): LessonNow | null {
  const said = ui as RunUi & GivenFacts & Pick<RunUiFacts, 'handMoment' | 'handLessonBefore'>;
  const moment = said.handMoment ?? null;
  const before = moment !== null && moment.before !== null && !laysNew(moment.parts);
  if (before && said.lesson !== undefined && said.handLessonBefore !== undefined) return said.handLessonBefore;
  return firstHandLesson(state, ui);
}

/**
 * Move the hand as it is bound by what the lesson due on it asks (`handLessonPlan`): the cards of the list and
 * what stands as high as they do (PICK H9), each as one piece, its size kept except for H14's rows and H15's columns. Called by the hand's binder on
 * every frame of a hand, BEFORE a card is bound: `elements` is the list as the file lays it, `file` the hand's
 * file as carried, or the Banish prompt's, whose hand is `elements`. Returns how far the hand was moved (down:
 * more than nothing): nothing where no lesson is due, or where the plan moves nothing.
 */
export function lowerHandForLesson(elements: LayoutElement[], file: LayoutFile, state: State, ui: RunUi): number {
  const due = lessonOfCardsDrawn(state, ui);
  if (due === null) return 0;
  // On a file of another screen (the Banish prompt's) the hand is the list handed in, as that file lays it.
  const { by, rows } = planOn(due, file.screen_id === HAND_SCREEN ? file : { ...file, elements }, file.shape, pctOf(file.text_scale), state, ui);
  if (rows) for (const [i, card] of handCards(elements).entries()) {
    card.box = rows[i]!.box!;
    card.children = rows[i]!.children!;
  }
  if (by !== 0) for (const el of spanOf(elements)?.moved ?? []) el.box = lowered(el.box!, by);
  return by;
}

/**
 * Lay the plates of the lesson due on the hand as it is bound: each a copy of the lessons' own element, at its
 * own place, after everything the list holds, with the words of the lessons due and no other (`show`). Called
 * by the hand's binder: `file` is the hand's file AS CARRIED (`BindContext.carried`, not the copy being bound), and the
 * lessons' file is the one of its family and Text size. Returns the plates laid, those of `handLessonPlan`:
 * none on a file of another screen (PICK H3: the Banish prompt's), where no lesson is due, where the lessons'
 * file is not on hand or where a plate would meet a card, its tags or a button of the hand as the plan moves
 * it (PICK H1, H5). No part is drawn that the lessons' file does not carry.
 * IN A PICK STEP (PICK H13) the plates of the plan are returned and none is put in the list: nothing of a plate
 * is drawn, and the caller still knows what the plates lie over.
 * THE PLAN'S TWO HALVES GO TOGETHER: the plates of a plan that moves the hand stand clear only over a hand that
 * `lowerHandForLesson` has moved; a binder that calls this calls that first, on the same list.
 */
export function layFirstHandLesson(elements: LayoutElement[], file: LayoutFile, state: State, ui: RunUi): LayoutElement[] {
  if (file.screen_id !== HAND_SCREEN) return [];
  const due = firstHandLesson(state, ui);
  if (due === null) return [];
  const laid = planOn(due, file, file.shape, pctOf(file.text_scale), state, ui).plates.map((p) => structuredClone(p.plate));
  show(laid, due);
  // PICK H13: in a pick step the plates are not drawn; the binder is given them still, for what lies under them.
  if (!inPickStep(ui)) elements.push(...laid);
  return laid;
}

/**
 * THE PART OF A HAND THAT A LAID PLATE LIES OVER (PICK H10, H11): the element of the hand's own list that is
 * `part` or holds it, where a plate of `laid` (the plates laid on this frame, `layFirstHandLesson`) meets
 * something shown of it, as the list stands; null where no plate is laid, where the list holds no such part,
 * where it is not shown, or where no plate meets it. "Meets" is the boxes' own (PICK H1). Nothing is changed
 * here: the binder that knows the part says what becomes of it.
 */
export function underLesson(elements: readonly LayoutElement[], laid: readonly LayoutElement[], part: LayoutElement | undefined): LayoutElement | null {
  if (part === undefined || laid.length === 0) return null;
  const holds = (el: LayoutElement): boolean => el === part || (el.children ?? []).some(holds);
  const own = elements.find(holds);
  if (own === undefined) return null;
  const boxes = [...boxesOf(own)];
  return laid.some((plate) => plate.box !== undefined && boxes.some((box) => meets(plate.box!, box))) ? own : null;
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
