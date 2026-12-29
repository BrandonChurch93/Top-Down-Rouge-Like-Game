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
import type { HandCard } from '../../sim/contract/index';
import type { State } from '../../sim/contract/types';
import { factsOf as weaponFacts } from '../../sim/weapons/recipes';
import { bossStands, type Binder } from '../bind';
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
import { referenceGrid } from '../transept-reference';
import { blockRect, designBox, layoutWindow, referenceSize, textScales } from '../window-rule';
import type { Family } from '../window-rule';
import { nameOf } from '../words';
import { PANE } from './hand-detail';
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
/** Read the same first-size clearance in both the held page and the development binder. */
export const handRoomFile = (moment: string, family: Family) => fileOf(LESSONS, moment, family, firstPct());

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
function holdsOffers(rows: LayoutElement[], file: LayoutFile, state: State, tablet?: { end: number; step: number }, pane?: LayoutElement): boolean {
  const deal = state.run.overlay;
  if (deal?.kind !== 'hand' || rows.length !== deal.cards.length) return false;
  return holdsBodies(rows, deal.cards, file, state, tablet, pane);
}

// A one-open hand has exactly one body. Closed rows still need their
// complete head, art, pips and badges; they have no stat or foot samples.
function holdsBodies(rows: LayoutElement[], offers: readonly HandCard[], file: LayoutFile, state: State, tablet?: { end: number; step: number }, pane?: LayoutElement): boolean {
  if (rows.length !== offers.length) return false;
  // In a one-open hand every row borrows the same body and feet, in turn.
  const samples = pane ? [pane] : rows;
  const parts = samples.flatMap(row => row.children!);
  const stat = parts.find(k => / stat \d+$/.test(k.name));
  const stage = parts.find(k => k.text_key === 'run.card.mutation_line');
  const partner = (k: LayoutElement) => k.text_key?.startsWith('run.card.partner_');
  const footStep = Math.min(...parts.filter(partner).map(k => k.box![H]!));
  if (!stat?.box || !stage?.box || !Number.isFinite(footStep)) return false;
  const stageFoot = samples.find(r => r.children!.includes(stage))!.children!.find(partner);
  if (!stageFoot?.box) return false;
  const stageGap = stageFoot.box[Y]! - footOf(stage.box);
  let ruleGap = Infinity;
  for (const row of samples) {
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
    const offer = offers[i]!, kids = row.children!;
    const lower = pane?.children ?? kids;
    const body = lower.find(bodySlot);
    const rule = lower.find(k => k.name.endsWith(' foot rule'));
    const foot = lower.find(partner), pictures = lower.filter(k => / foot \d+ picture \d+$/.test(k.name));
    const name = kids.find(k => k.name.endsWith(' name'));
    if (!offer.item || !body?.box || !rule?.box || !foot?.box || !pictures.length || !name?.box
        || !kids.some(k => k.name.endsWith(' art') && k.picture) || !kids.some(k => k.name.startsWith('badge '))
        || !kids.some(k => k.name.endsWith(' rank words')) || !kids.some(k => k.name.endsWith(' rank') && k.children?.length)) return false;
    const lines = bodyLines(offer.kind, offer.item, offer.rank, state.meta.level.land);
    const last = partnerLine(offer.kind, offer.item, state.build);
    if (!lines.length || !last) return false;
    const mount = cardTold(state, offer).mount;
    const first = lower.includes(stage) ? stage : foot;
    // Same-height columns share the smallest bottom pad. Their pictures
    // are centred in the sample; only two adjacent pictures tell the step.
    // handPane takes its pad from the highest child, not the sample's foot.
    const end = pane ? pane.box![H]! - Math.min(...lower.map(k => k.box![Y]!)) : tablet?.end ?? footOf(foot.box);
    const room = end - body.box[Y]! - ruleGap - (first.box![Y]! - rule.box[Y]!);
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

// At middle Text the tablet already pays the Text 100 clearance;
// the computer needs a further drop. The largest computer hand keeps
// its key under the well and also accepts rank changes. All three use
// single-line foot steps; bindCard lays each actual line and picture.
function fitColumns(rows: LayoutElement[], hand: LayoutFile, state: State, by: number, bottom: number,
    mode: 'tabletMiddle' | 'computerMiddle' | 'computerLarge'): boolean {
  const besideTitle = mode === 'computerMiddle', wideLarge = mode === 'computerLarge';
  const deal = state.run.overlay;
  if (deal?.kind !== 'hand') return false;
  let end = 0, step = 0;
  for (const [i, row] of rows.entries()) {
    const kids = row.children, offer = deal.cards[i]!;
    if (!row.box || !kids || !offer.item || (!wideLarge && !offer.isNew) || offer.held
        || kids.some(k => !k.box || k.hidden || !k.box.every(Number.isFinite))) return false;
    const part = (suffix: string) => kids.find(k => k.name.endsWith(' ' + suffix));
    const name = part('name'), pill = part('kind'), rank = part('rank words'), pips = part('rank')?.box;
    const art = part('art')?.box, well = part('well')?.box;
    const head = kids.find(k => k.name.endsWith(' rule') && !k.name.endsWith(' foot rule'))?.box;
    const body = kids.filter(bodySlot), rule = part('foot rule')?.box;
    const stage = kids.find(k => k.text_key === 'run.card.mutation_line');
    const foot = kids.find(k => k.text_key?.startsWith('run.card.partner_'));
    const pictures = kids.filter(k => / foot \d+ picture \d+$/.test(k.name));
    if (!name?.box || !rank?.box || !pips || !art || !well || !head || !body[0]?.box || !rule || !foot?.box
        || offer.kind !== (pill ? 'weapon' : 'relic') || foot.lines !== 2 || (stage && stage.lines !== foot.lines)) return false;
    const title = nameOf(offer.item), need = needOf(name, hand, title), wide = widestPiece(name, hand, title);
    if (!title || !need || need.lines > (name.lines ?? 1) || wide === null || wide > name.box[W]!) return false;
    const rim = head[H]!, gap = body[0].box[Y]! - footOf(head), lead = (stage ?? foot).box![Y]! - rule[Y]!;
    const top = Math.max(...kids.filter(k => k.name.startsWith('badge ')).map(k => footOf(k.box!))) + rim;
    if (!(gap > rim && rim > 0 && lead > 0 && Number.isFinite(top))) return false;
    const base = row.box[Y]!, pad = row.box[H]! - footOf(foot.box);
    row.box[Y] = base + by;
    row.box[H] = bottom - row.box[Y]!;
    if (i === 0) end = row.box[H]! - pad;
    if (!(pad > 0 && end > 0 && end < row.box[H]!) || row.box[Y] !== rows[0]!.box![Y]) return false;

    art[Y] = top + (art[Y]! - well[Y]!);
    well[Y] = top;
    name.box[Y] = top;
    name.box[H] = need.height;
    if (need.lines > 1) name.valign = 'top';
    const next = footOf(name.box) + gap;
    rank.box[Y] = next;
    if (besideTitle) {
      // Keep the whole well. The keyboard cap gets its own space beside
      // the title, not on the picture. Below, the actual element, New
      // and all five pips share one line. Give layPill the measured
      // element as its sample and rankRow the same New width throughout.
      const cap = kids.find(k => k.part === 'key.square')?.box;
      const width = wordWidth(name, hand, title);
      const label = wordWidth({ ...rank, text_key: 'run.card.rank_new', vars: {} }, hand);
      if (!cap || !width || !label || need.lines !== 1 || cap[H]! > need.height) return false;
      const across = name.box[W]!;
      name.box[W] = across - cap[W]! - gap;
      if (width > name.box[W]!) return false;
      cap[X] = name.box[X]! + across - cap[W]!;
      cap[Y] = top + (need.height - cap[H]!) / 2;
      let band = rank.box[H]!, leadIn = 0;
      if (pill?.box) {
        const element = weaponFacts(offer.item)?.element;
        if (!element) return false;
        const key = 'card.element.' + element.toLowerCase();
        const was = wordWidth(pill, hand), now = wordWidth({ ...pill, text_key: key }, hand);
        if (!was || !now) return false;
        pill.text_key = key;
        pill.box[W] = Math.max(pill.box[W]!, Math.ceil(pill.box[W]! - was + now));
        band = pill.box[H]!;
        leadIn = pill.box[W]! + gap;
      }
      rank.text_key = 'run.card.rank_new';
      delete rank.vars;
      rank.box[W] = Math.ceil(label);
      const air = across - leadIn - rank.box[W]! - gap - pips[W]!;
      if (air < 0 || band < Math.max(rank.box[H]!, pips[H]!)) return false;
      const x = name.box[X]! + air / 2;
      if (pill?.box) { pill.box[X] = x; pill.box[Y] = next; }
      rank.box[X] = x + leadIn;
      rank.box[Y] = next + (band - rank.box[H]!) / 2;
      pips[X] = rank.box[X]! + rank.box[W]! + gap;
      pips[Y] = next + (band - pips[H]!) / 2;
    } else if (pill?.box) {
      const half = name.box[W]! / 2;
      pill.box[X] = name.box[X]! + (half - pill.box[W]!) / 2;
      pill.box[Y] = next;
      rank.box[X] = name.box[X]! + half;
      rank.box[W] = half;
      rank.box[Y] = next + (pill.box[H]! - rank.box[H]!) / 2;
    }
    const label = needOf(offer.isNew ? { ...rank, text_key: 'run.card.rank_new', vars: {} }
      : { ...rank, text_key: 'run.card.rank_change', vars: { from: offer.rank - 1, to: offer.rank } }, hand);
    if (label?.lines !== 1 || label.height > rank.box[H]!) return false;
    if (besideTitle) head[Y] = Math.max(footOf(well), footOf(pips), footOf(pill?.box ?? rank.box)) + rim;
    else {
      pips[Y] = footOf(pill?.box ?? rank.box) + rim;
      head[Y] = Math.max(footOf(well), footOf(pips)) + rim;
    }
    if (wideLarge) {
      // Keep the numeric key in the picture lane, clear of the picture.
      const cap = kids.find(k => k.name.startsWith('key cap '))?.box;
      if (!cap || cap[W]! > well[W]!) return false;
      cap[X] = well[X]! + (well[W]! - cap[W]!) / 2;
      cap[Y] = footOf(well) + gap;
      head[Y] = Math.max(head[Y]!, footOf(cap) + rim);
    }

    // Middle computer samples include both a single step and a rounded pair.
    // Bind at the full single-picture step and keep the native mount gap.
    const line = besideTitle ? (pictures[0]?.box?.[H] ?? 0) : foot.box[H]! / foot.lines;
    if (besideTitle) foot.valign = 'top';
    const mountGap = besideTitle && stage?.box ? foot.box[Y]! - footOf(stage.box) : gap;
    if (!(mountGap > 0)) return false;
    if (pictures.some(k => k.box![H] !== line) || !(line > 0)) return false;
    if (pictures.length === 2) step = pictures[1]!.box![X]! - pictures[0]!.box![X]!;
    foot.box[H] = line;
    foot.box[Y] = end - line;
    for (const picture of pictures) picture.box![Y] = foot.box[Y]!;
    if (stage?.box) {
      stage.box[H] = line;
      stage.box[Y] = foot.box[Y]! - mountGap - line;
    }
    rule[Y] = (stage ?? foot).box![Y]! - lead;
    // The form reads the smallest body-to-rule gap and the lowest foot
    // across all samples. Keep the first origin and stack the remaining
    // templates against that rule. The binder replaces them with the
    // offer's own lines. Top-set blocks keep their measured line boxes
    // beside other text instead of re-centring over the next stat.
    const start = footOf(head) + gap;
    const spare = rule[Y]! - start - body.reduce((h, slot) => h + slot.box![H]!, 0);
    if (spare < rim && !wideLarge) return false;
    let y = start;
    for (const [n, slot] of body.entries()) {
      if (n === 1) y += Math.max(0, spare - (besideTitle ? rim : gap));
      // Only the first origin and last edge survive binding. As in columnFirst,
      // let surplus stat templates share the last slot, never the live lines.
      slot.box![Y] = wideLarge && n ? Math.min(y, rule[Y]! - gap - slot.box![H]!) : y;
      if (wideLarge && (slot.box![Y]! < start || footOf(slot.box!) + rim > rule[Y]!)) return false;
      slot.valign = 'top';
      y = footOf(slot.box!);
    }
    if ([...boxesOf(row)].some(b => !b.every(Number.isFinite) || footOf(b) > bottom)) return false;
  }
  return step > 0 && holdsOffers(rows, hand, state, { end, step });
}

// The large tablet's pane repeats the selected row, including its hit.
// Keep the three actual wells. A third ribbon needs the full shoulder;
// two tags leave room to centre the well alongside them. The divider's
// thickness clears consecutive hits, including each next row's overhang.
function tabletSplit(hand: LayoutFile, lesson: LayoutFile, due: LessonNow, state: State, span: HandSpan,
    cards: LayoutElement[], top: number) {
  const deal = state.run.overlay, rows = structuredClone(span.moved);
  const pane = rows[cards.length], sample = cards.find(c => c.children?.some(k => k.text_key === 'run.card.rank_new'));
  const label = sample?.children?.find(k => k.text_key === 'run.card.rank_new');
  const dots = sample?.children?.find(k => k.name.endsWith(' rank'))?.box;
  const title = sample?.children?.find(k => k.name.endsWith(' name'))?.box;
  if (deal?.kind !== 'hand' || rows.length !== cards.length + 1 || !cards.every((c, i) => c === span.moved[i])
      || !pane?.box || !pane.children || !pane.state || pane.state !== cards[0]!.state || pane.role !== cards[0]!.role
      || !label?.box || !dots || !title || !cards[0]!.box || pane.box[X]! < cards[0]!.box[X]! + cards[0]!.box[W]!
      || rows.some(row => !row.box || !row.children || row.children.some(k => !k.box || k.hidden || !k.box.every(Number.isFinite)))) return null;
  const edge = (b: number[]) => b[X]! + b[W]!;
  const head = pane.children.find(k => k.name.endsWith(' rule') && !k.name.endsWith(' foot rule'))?.box;
  const pill = pane.children.find(k => k.name.endsWith(' kind'));
  const name = pane.children.find(k => k.name.endsWith(' name'));
  const words = pane.children.find(k => k.name.endsWith(' rank words'));
  const pips = pane.children.find(k => k.name.endsWith(' rank'));
  const width = pill && wordWidth(pill, hand), rank = needOf(label, hand);
  if (!head || !pill?.box || !name?.box || !words?.box || !pips?.box || !width || rank?.lines !== 1
      || rank.height > label.box[H]! || !(head[H]! > 0)) return null;
  const rim = head[H]!, first = top + cards[0]!.box[Y]! - span.begin;
  let y = first, widest = pill.box[W]!;
  for (const [i, offer] of deal.cards.entries()) {
    const row = rows[i]!, kids = row.children!, box = row.box!;
    const own = kids.find(k => k.name.endsWith(' name')), kind = kids.find(k => k.name.endsWith(' kind'));
    const well = kids.find(k => k.name.endsWith(' well'))?.box, art = kids.find(k => k.name.endsWith(' art'))?.box;
    const tag = kids.find(k => k.name.startsWith('badge '))?.box;
    const change = kids.find(k => k.name.endsWith(' rank words')), marks = kids.find(k => k.name.endsWith(' rank'));
    if (!offer.isNew || !offer.item || offer.item === state.meta.start.loan || !own?.box || !well || !art || !tag
        || !change || !marks || offer.kind !== (kind ? 'weapon' : 'relic') || kids.some(bodySlot)) return null;
    const told = cardTold(state, offer), inset = art[Y]! - well[Y]!;
    if (!(inset > 0) || told.ready || tag[Y]! >= 0 || edge(well) >= title[X]!) return null;
    box[Y] = y;
    well[Y] = told.mount ? footOf(tag) : inset;
    art[Y] = well[Y]! + inset;
    box[H] = footOf(well) + (told.mount ? rim : inset);
    own.box = [...title];
    own.box[Y] = footOf(tag) + rim;
    const text = nameOf(offer.item);
    for (const part of [own, name]) {
      const need = needOf(part, hand, text), wide = wordWidth(part, hand, text);
      if (!wide || wide > part.box![W]! || need?.lines !== 1 || need.height > part.box![H]!) return null;
    }
    change.box = [...label.box];
    change.text_key = label.text_key!;
    delete change.vars;
    marks.box = [...dots];
    const next = footOf(own.box) + rim, band = kind?.box?.[H] ?? change.box[H]!;
    for (const b of [change.box, marks.box]) b[Y] = next + (band - b[H]!) / 2;
    if (kind) {
      const element = weaponFacts(offer.item)?.element, was = wordWidth(kind, hand);
      if (!kind.box || !element || !was) return null;
      kind.text_key = 'card.element.' + element.toLowerCase();
      const now = wordWidth(kind, hand);
      if (!now || sizeAt(kind, hand) * (kind.line_height ?? LINE_HEIGHT) > band) return null;
      widest = Math.max(widest, Math.ceil(pill.box[W]! - width + now));
      const w = Math.max(kind.box[W]!, Math.ceil(kind.box[W]! - was + now));
      kind.box = [edge(title) - w, next, w, band];
      if (kind.box[X]! <= edge(marks.box)) return null;
    }
    const ceiling = i ? footOf(rows[i - 1]!.box!) + rim : top;
    if ([...boxesOf(row)].some(b => b[Y]! < ceiling || footOf(b) > footOf(box))) return null;
    y = footOf(box) + rim - tag[Y]!;
  }
  // Put New and the diamonds together in the pane too. The divider,
  // body and feet come up as one; no line step or illustration changes.
  const bottom = footOf(rows[cards.length - 1]!.box!), height = bottom - first;
  const cut = pane.box[H]! - height;
  if (!(bottom < span.floor && cut > 0)) return null;
  pane.box[Y] = first;
  pane.box[H] = height;
  pill.box[X] = name.box[X]! + (name.box[W]! - widest) / 2;
  pill.box[W] = widest;
  if (widest > name.box[W]!) return null;
  const offset = (name.box[W]! - (edge(dots) - label.box[X]!)) / 2;
  words.box = [name.box[X]! + offset, words.box[Y]!, label.box[W]!, label.box[H]!];
  pips.box = [words.box[X]! + dots[X]! - label.box[X]!, words.box[Y]! + (label.box[H]! - dots[H]!) / 2, dots[W]!, dots[H]!];
  head[Y] = head[Y]! - cut;
  if (offset < 0 || footOf(words.box) >= head[Y]!) return null;
  for (const k of pane.children) {
    if (bodySlot(k)) k.valign = 'top';
    if (bodySlot(k) || / foot (rule|\d+)/.test(k.name)) k.box![Y] = k.box![Y]! - cut;
  }
  const foot = pane.children.find(k => k.text_key?.startsWith('run.card.partner_'))?.box;
  const icon = pane.children.find(k => / foot \d+ picture \d+$/.test(k.name))?.box;
  if (!foot || !icon || [...boxesOf(pane)].some(b => b[Y]! < top || footOf(b) > bottom)) return null;
  // Expose the filed picture stride to layLower before it centres the group.
  icon[X] = head[X]!;
  const step = foot[X]! - icon[X]!;
  if (step <= icon[W]! || !deal.cards.every(c => holdsBodies([pane], [c], hand, state, { end: footOf(foot), step }))
      || meetsAnew(hand, span, 0, rows)) return null;
  const elements = hand.elements.map(el => rows[span.moved.indexOf(el)] ?? el);
  const plates = handLessonPlates(due, { elements }, lesson);
  return plates.length === 1 ? { by: 0, rows, plates } : null;
}

// A plain first deal, not a presenter frame (even rest has a moment).
// Keep the native plates and tools fixed. Only the large tablet has
// an open pane; on two-plate hands balance the air around the lower one.
function columnFirst(due: LessonNow, hand: LayoutFile, lesson: LayoutFile, state: State, ui: RunUiFacts,
    shift?: { by: number; base: LayoutFile; mode: 'tabletMiddle' | 'computerMiddle' | 'tabletSplit' }, tabletPresenter = false) {
  const computer = shift?.mode === 'computerMiddle', split = shift?.mode === 'tabletSplit';
  const family = computer ? 'computer' : 'ipad';
  const scale = textScales()[split ? 2 : shift ? 1 : 0]!;
  const deal = state.run.overlay, chain = ui.handChain;
  if (due.moment !== HAND_MOMENTS.first || due.keys.length !== 2 || due.keys[0] !== FIRST_CARD || due.keys[1] !== CARD_TOOLS
      || deal?.kind !== 'hand' || deal.handNo !== FIRST || (!tabletPresenter && deal.op !== 1) || deal.banishAsk !== null
      || deal.cards.length !== 3 || deal.cards.some(c => c.held || !c.item) || state.xp.handQueue.length
      || state.run.pause !== null || state.run.end !== null || state.run.frozen || state.run.gateTick < deal.inputFrom
      || ui.handMode !== 'pick' || ui.controllerLost || ui.handMoment != null
      || (split ? ui.handOpen == null || !Number.isInteger(ui.handOpen) || !deal.cards[ui.handOpen] : ui.handOpen != null)
      || ui.handLessonBefore || !ui.lesson
      // Reading or switching to keys does not change the space a fitted
      // first deal needs. Only the ordinary tablet presenter has this path:
      // keep the stock lesson/seal and animated selector guards intact.
      || (!tabletPresenter && (ui.handDetail != null || ui.handFocus != null || ui.lesson.device !== (computer ? 'keys' : 'touch')))
      || (computer && (state.xp.handsShown !== FIRST || state.xp.level !== deal.level
        || deal.cards.some(c => c.rank !== FIRST || c.item === state.meta.start.loan)))
      || (chain && (chain.from !== FIRST || chain.to !== FIRST))
      || hand.screen_id !== HAND_SCREEN || !hand.screen.endsWith(', ' + HAND_STANDARD.moment)
      || lesson.screen_id !== LESSONS || !lesson.screen.endsWith(', ' + due.moment)
      || [hand, lesson].some(f => 'lessonLane' in f || f.shape !== family || f.text_scale !== scale)) return null;
  const live = LiveLesson.geometry(ui.lesson, state, ui), ref = referenceSize(family);
  const unit = computer ? 1 : ref.pxPerPt;
  if (!live || (computer ? live.window.touch : !live.window.touch) || live.textPct !== pctOf(scale) || live.layout.family !== family
      || live.layout.scale !== 1 || live.layout.pxPerUnit !== unit || live.window.deviceScale !== unit
      || live.window.width !== ref.width * unit || live.window.height !== ref.height * unit) return null;
  const safe = blockRect(live.layout, designBox(family)), actual = live.layout.safe;
  if (safe.x !== actual.x || safe.y !== actual.y || safe.width !== actual.width || safe.height !== actual.height) return null;

  const stock = fileOf(HAND_SCREEN, HAND_STANDARD.moment, family, pctOf(scale));
  if (!stock || stock.screen !== hand.screen) return null;
  // lowerHandForLesson sees a working copy after HUD binding. Compare
  // the actual slots rather than demanding the carried object's identity.
  const slots = (file: LayoutFile) => [...(split ? spanOf(file.elements)?.moved ?? [] : handCards(file.elements)), ...handTools(file.elements)]
    .map(el => [el.name, el.role, ...boxesOf(el)]);
  if (stock !== hand && JSON.stringify(slots(stock)) !== JSON.stringify(slots(hand))) return null;
  const span = spanOf(hand.elements), cards = handCards(hand.elements), room = handRoom(shift?.base ?? lesson);
  const [upper, lower] = namedPlates(due, lesson);
  if (split && shift) {
    const frame = upper?.plate.box, line = upper?.lines[0];
    if (!span || !room || !frame || !line?.box || !upper || upper.lines.length !== 1 || lower || ownPlates(lesson).length !== 1
        || line.text_key !== FIRST_CARD || !upper.plate.children?.includes(line) || line.hidden || upper.plate.hidden
        || upper.plate.children.filter(k => !k.hidden && k.part === 'plate.lesson.stud').length !== 2
        || !frame.every(Number.isFinite) || !line.box.every(Number.isFinite) || frame[X]! * 2 + frame[W]! !== ref.width
        || line.box[X]! * 2 + line.box[W]! !== frame[W]! || line.box[Y]! * 2 + line.box[H]! !== frame[H]!
        || shift.base.screen_id !== LESSONS || shift.base.shape !== hand.shape || shift.base.text_scale !== textScales()[0]
        || !shift.base.screen.endsWith(', ' + due.moment) || 'lessonLane' in shift.base
        || cards.length !== deal.cards.length || handTools(hand.elements).filter(el => el.kind === 'tool').length !== 4
        || span.begin + shift.by >= footOf(frame) + room) return null;
    const width = wordWidth(line, lesson), need = needOf(line, lesson);
    if (!width || width > line.box[W]! || need?.lines !== 1 || need.height > line.box[H]!) return null;
    return tabletSplit(hand, lesson, due, state, span, cards, footOf(frame) + room);
  }
  if (!span || room === null || !upper?.plate.box || !lower?.plate.box
      || (!computer && span.begin + (shift?.by ?? 0) - footOf(upper.plate.box) < room)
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
  if (shift) {
    // The computer shift exhausted the available air. Recover the
    // missing Text 100 room inside the columns, not from either plate.
    const by = computer ? footOf(upper.plate.box) + room - span.begin : shift.by;
    if ((computer && by <= shift.by) || !fitColumns(rows, hand, state, by, bottom, computer ? 'computerMiddle' : 'tabletMiddle')
        || meetsAnew(hand, span, 0, rows)) return null;
    const elements = hand.elements.map(el => rows[cards.indexOf(el)] ?? el);
    const plates = handLessonPlates(due, { elements }, lesson);
    return plates.length === 2 ? { by: 0, rows, plates } : null;
  }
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

// H17. The second sample reserves a wrapped title. On a new deal give
// every title the whole line instead, with the element beside New and its
// pips. layPill centres it in this lower slot; reserve its full bound.
// Only the working rows move. Keep the stock bottom and equal gutters.
// H18. Only the second native lesson needs the tighter row. Reserve
// half the name-to-pill gap below each badge gutter and inside each foot.
// Rank changes use their own full word and pip samples, never New's.
function sidewaysLarge(rows: LayoutElement[], cards: LayoutElement[], pane: LayoutElement, hand: LayoutFile, state: State, drop: number, second: boolean) {
  const deal = state.run.overlay;
  if (deal?.kind !== 'hand' || (!second && deal.cards.some(c => !c.isNew))) return false;
  const head = cards[0]!.children!, fresh = cards.find(c => c.children!.some(k => k.text_key === 'run.card.rank_new'))?.children;
  const title = head.find(k => k.name.endsWith(' name'))?.box, pill = head.find(k => k.name.endsWith(' kind'));
  const rank = head.find(k => k.name.endsWith(' rank words'))?.box;
  const label = fresh?.find(k => k.text_key === 'run.card.rank_new')?.box, dots = fresh?.find(k => k.name.endsWith(' rank'))?.box;
  if (!title || !pill?.box || !rank || !label || !dots || !pane.box || !pane.children) return false;
  const right = (b: number[]) => b[X]! + b[W]!;
  const edge = right(pill.box), gap = pill.box[X]! - right(title), start = right(dots) + gap;
  const inset = gap / 2, badge = head.find(k => k.name.startsWith('badge '))?.box;
  const rise = head.find(k => k.name.endsWith(' rank'))?.box;
  if (second && (!badge || !rise)) return false;
  const height = second ? Math.floor((pane.box[H]! - (inset - badge![Y]!) * (cards.length - 1)) / cards.length)
    : Math.ceil((cards.reduce((sum, c) => sum + c.box![H]!, 0) - drop) / cards.length);
  // On both hands the element shares the rank line. Its taller title-line
  // plate would consume the first hand's clearance under the rank words.
  const band = rank[H]!, top = second ? height - inset - band : rank[Y]!;
  const step = (pane.box[H]! - height) / (cards.length - 1);
  if (gap <= 0 || top <= footOf(title) || (!second && height < footOf(rank) + gap)) return false;
  for (const [i, offer] of deal.cards.entries()) {
    const row = rows[i]!, kids = row.children!, box = row.box!;
    const name = kids.find(k => k.name.endsWith(' name')), own = kids.find(k => k.name.endsWith(' kind'));
    const words = kids.find(k => k.name.endsWith(' rank words')), pips = kids.find(k => k.name.endsWith(' rank'));
    if (!name?.box || !words || !pips || !offer.item || name.box[X] !== title[X]) return false;
    box[Y] = pane.box[Y]! + i * step;
    box[H] = height;
    name.box = [...title];
    name.box[W] = edge - title[X]!;
    const middle = top + band / 2;
    words.box = [...(offer.isNew ? label : rank)];
    pips.box = [...(offer.isNew ? dots : rise!)];
    if (second) {
      // formOf indexes the samples by key before binding the real ranks.
      words.text_key = offer.isNew ? 'run.card.rank_new' : 'run.card.rank_change';
      if (offer.isNew) delete words.vars;
      else words.vars = { from: offer.rank - 1, to: offer.rank };
      const width = wordWidth(words, hand);
      if (!width || width > words.box[W]!) return false;
    }
    for (const b of [words.box, pips.box]) b[Y] = middle - b[H]! / 2;
    if (offer.kind === 'weapon') {
      const kind = own ?? structuredClone(pill), b = kind.box!;
      const element = weaponFacts(offer.item)?.element, sample = wordWidth(kind, hand);
      const ask = element && wordWidth({ ...kind, text_key: 'card.element.' + element.toLowerCase() }, hand);
      if (!ask || !sample) return false;
      const bound = Math.max(pill.box[W]!, b[W]! + Math.ceil(ask - sample));
      const wide = !offer.isNew && wordWidth(name, hand, nameOf(offer.item));
      if (wide && wide + gap + bound <= name.box[W]!) {
        // A short upgrade title can keep its element at its side.
        b[X] = edge - b[W]!;
        b[Y] = pill.box[Y]!;
        name.box[W] = b[X]! - gap - title[X]!;
      } else {
        if (!offer.isNew) {
          // With one centred badge only, the pips fit on the free
          // shoulder inside the frame, leaving the whole title line.
          const told = cardTold(state, offer);
          const tag = head.find(k => k.text_key === 'run.card.badge_weapon')?.box;
          const tags = kids.filter(k => k.name.startsWith('badge '));
          if (!tag || !tags.length || told.mount || told.ready) return false;
          const centre = (tags[0]!.box![X]! + right(tags[tags.length - 1]!.box!)) / 2;
          pips.box[X] = edge - pips.box[W]!;
          pips.box[Y] = inset;
          if (centre + tag[W]! / 2 + gap > pips.box[X]! || footOf(pips.box) >= title[Y]!) return false;
        }
        if (bound > edge - start || sizeAt(kind, hand) * (kind.line_height ?? LINE_HEIGHT) > band) return false;
        b[X] = (start + edge - b[W]!) / 2;
        b[Y] = top;
        b[H] = band;
        if (footOf(b) + (second ? inset : gap) > height) return false;
      }
      if (!own) { kind.name = row.name.slice('card '.length) + ' kind'; kids.push(kind); }
    } else if (own) kids.splice(kids.indexOf(own), 1);
  }
  // The pane carries two-line feet. bindCard multiplies the sample height
  // by the measured line count, so supply one full line, not two per line.
  const stage = pane.children.find(k => k.text_key === 'run.card.mutation_line');
  const foot = pane.children.find(k => k.text_key?.startsWith('run.card.partner_'));
  const icon = pane.children.find(k => k.picture)?.box;
  if (!stage?.box || !foot?.box || !icon) return false;
  const air = foot.box[Y]! - footOf(stage.box);
  for (const line of [stage, foot]) {
    if (line.lines !== 2 || line.box![H]! !== line.lines * icon[H]!
        || sizeAt(line, hand) * (line.line_height ?? LINE_HEIGHT) > icon[H]!) return false;
    line.box![H] = icon[H]!;
  }
  foot.box[Y] = icon[Y] = footOf(stage.box) + air;
  return true;
}

function mismatchedLessonFiles(due: LessonNow, hand: LayoutFile, lesson: LayoutFile, base: LayoutFile, family: Family, scale: number): boolean {
  return hand.screen_id !== HAND_SCREEN || !hand.screen.endsWith(', ' + HAND_STANDARD.moment)
    || [lesson, base].some(f => f.screen_id !== LESSONS || !f.screen.endsWith(', ' + due.moment))
    || [hand, lesson, base].some(f => 'lessonLane' in f || f.shape !== family || f.text_scale !== (f === base ? textScales()[0] : scale));
}

// H16. Ordinary touch only, never a moment or a presenter. The shared plate
// stays filed. Take the missing headroom evenly from the two inter-row gaps;
// the pane loses that much empty height, not a line or a point of type.
function sidewaysFirst(due: LessonNow, hand: LayoutFile, lesson: LayoutFile, base: LayoutFile, state: State, ui: RunUiFacts) {
  const family = 'sideways_phone', single = hand.text_scale === textScales()[2], scale = textScales()[single ? 2 : 1]!;
  const deal = state.run.overlay, chain = ui.handChain;
  const second = single && due.moment === HAND_MOMENTS.second;
  if ((second ? due.keys.length !== 1 || due.keys[0] !== CARD_TOOLS
      : due.moment !== HAND_MOMENTS.first || due.keys.length !== 2 || due.keys[0] !== FIRST_CARD || due.keys[1] !== CARD_TOOLS)
      || deal?.kind !== 'hand' || deal.handNo !== (second ? FIRST + 1 : FIRST) || deal.op !== 1 || deal.banishAsk !== null
      || deal.cards.length !== 3 || deal.cards.some(c => c.held || !c.item) || state.xp.handQueue.length
      || state.run.pause !== null || state.run.end !== null || state.run.frozen || state.run.gateTick < deal.inputFrom
      || ui.handMode !== 'pick' || ui.controllerLost || ui.handMoment != null || ui.handLessonBefore
      || ui.lesson?.device !== 'touch'
      || ui.handOpen == null || !Number.isInteger(ui.handOpen) || !deal.cards[ui.handOpen]
      || (chain && (chain.from !== FIRST || chain.to !== FIRST))
      || mismatchedLessonFiles(due, hand, lesson, base, family, scale)) return null;
  const live = LiveLesson.geometry(ui.lesson, state, ui);
  if (!live?.window.touch || live.textPct !== pctOf(scale) || !referenceGrid(live.layout)
      || live.window.deviceScale !== live.layout.pxPerUnit) return null;

  const stock = fileOf(HAND_SCREEN, HAND_STANDARD.moment, family, live.textPct);
  const span = spanOf(hand.elements), cards = handCards(hand.elements), room = handRoom(base);
  const slots = (f: LayoutFile) => [...handCards(f.elements), ...f.elements.filter(k => k.name === PANE), ...handTools(f.elements)]
    .map(el => [el.name, el.role, ...boxesOf(el)]);
  if (!stock || stock.screen !== hand.screen || (hand !== stock && JSON.stringify(slots(hand)) !== JSON.stringify(slots(stock)))
      || !span || room === null || cards.length !== deal.cards.length || span.moved.length !== cards.length + 1
      || !cards.every((card, i) => span.moved[i] === card) || handTools(hand.elements).filter(k => k.kind === 'tool').length !== 4) return null;
  const [shared] = namedPlates(due, lesson), frame = shared?.plate.box;
  if (!shared || !frame || !frame.every(Number.isFinite) || shared.lines.length !== (single ? 1 : due.keys.length)
      || (single && ownPlates(lesson).length !== 1)
      || shared.plate.children?.filter(k => !k.hidden && k.part === 'plate.lesson.stud').length !== 2) return null;
  for (const [i, line] of shared.lines.entries()) {
    const width = wordWidth(line, lesson), need = needOf(line, lesson);
    if (!line.box || !line.box.every(Number.isFinite) || line.hidden || line.text_key !== due.keys[i] || !shared.plate.children.includes(line)
        || !width || (second ? line.lines !== 2 : width > line.box[W]! || need?.lines !== 1 || need.height > line.box[H]!)
        || line.box[X]! < 0 || line.box[X]! + line.box[W]! > frame[W]! || line.box[Y]! < 0 || footOf(line.box) > frame[H]!
        || shared.plate.children.some(k => k !== line && k.box && meets(k.box, line.box!))) return null;
  }
  const drop = footOf(frame) + room - span.begin;
  const rows = structuredClone(span.moved), pane = rows[cards.length]!;
  if (!(drop > 0) || pane.name !== PANE || !pane.box || pane.role || !pane.children || !pane.state || pane.state !== cards[0]!.state
      || rows.some(r => !r.box || !r.children || r.children.some(k => !k.box || k.hidden))) return null;
  pane.box[Y] = pane.box[Y]! + drop;
  pane.box[H] = pane.box[H]! - drop;
  if (single && !sidewaysLarge(rows, cards, pane, hand, state, drop, second)) return null;
  const paneName = pane.children.find(k => k.name.endsWith(' name'));
  const pill = cards[0]!.children!.find(k => k.name.endsWith(' kind'));
  const sampleName = cards[0]!.children!.find(k => k.name.endsWith(' name'));
  if (!paneName?.box || !pill?.box || !sampleName?.box) return null;
  const right = (b: number[]) => b[X]! + b[W]!;
  const gap = pill.box[X]! - right(sampleName.box);
  for (const [i, offer] of deal.cards.entries()) {
    const row = rows[i]!, kids = row.children!, box = row.box!;
    if (!single) box[Y] = box[Y]! + drop * (cards.length - 1 - i) / (cards.length - 1);
    const name = kids.find(k => k.name.endsWith(' name')), own = kids.find(k => k.name.endsWith(' kind'));
    const well = kids.find(k => k.name.endsWith(' well')), art = kids.find(k => k.name.endsWith(' art'));
    const tags = kids.filter(k => k.name.startsWith('badge '));
    if (!name?.box || !well?.box || !art?.box || !tags.length) return null;
    if (single) {
      const align = second ? box[H]! - gap / 2 - footOf(well.box) : sampleName.box[Y]! - well.box[Y]!;
      const lower = Math.max(align, ...tags.map(k => footOf(k.box!) - well.box![Y]!));
      for (const b of [well.box, art.box]) b[Y] = b[Y]! + lower;
    } else {
      // Keep the stock well and its foot. Centre the badge samples over
      // the text column so even a third badge clears the well beside it.
      const centre = (sampleName.box[X]! + right(pill.box)) / 2;
      const by = centre - (tags[0]!.box![X]! + right(tags[tags.length - 1]!.box!)) / 2;
      for (const tag of tags) tag.box![X] = tag.box![X]! + by;
    }
    const top = i ? footOf(rows[i - 1]!.box!) : footOf(frame) + room;
    if ([...boxesOf(row)].some(b => !b.every(Number.isFinite) || b[Y]! < top || footOf(b) > footOf(box))) return null;
    // Bound the width of the element pill by the first sample's
    // spare width. layPill uses the least spare width across samples.
    let width = single ? name.box[W]! : right(own?.box ?? name.box) - name.box[X]!;
    if (!single && offer.kind === 'weapon') {
      const element = weaponFacts(offer.item!)?.element, sample = wordWidth(pill, hand);
      const ask = element && wordWidth({ ...pill, text_key: 'card.element.' + element.toLowerCase() }, hand);
      if (!ask || !sample) return null;
      width -= gap + pill.box[W]! + Math.max(0, Math.ceil(ask - sample));
    }
    const title = nameOf(offer.item!), wide = wordWidth(name, hand, title);
    if (!wide || wide > Math.min(width, paneName.box[W]!) || sizeAt(name, hand) > name.box[H]!
        || sizeAt(paneName, hand) > paneName.box[H]!) return null;
  }
  if ([...boxesOf(pane)].some(b => !b.every(Number.isFinite) || b[Y]! < pane.box![Y]! || footOf(b) > span.end)
      || meetsAnew(hand, span, 0, rows) || !holdsOffers(rows.slice(0, cards.length), hand, state, undefined, pane)) return null;
  const elements = hand.elements.map(el => rows[span.moved.indexOf(el)] ?? el);
  const plates = handLessonPlates(due, { elements }, lesson);
  if (plates.length !== 1 || plates[0]!.plate !== shared.plate) return null;
  if (second) {
    const copy = wrappedLesson(shared, lesson);
    if (!copy) return null;
    plates[0] = copy;
  }
  // Never move a target under a resting finger. Keep this same geometry
  // behind a read, without proposing a lesson the read could cover.
  return { by: 0, rows, plates: ui.handDetail || ui.handFocus ? [] : plates };
}

// Portrait 125 has no second plate. Its first lesson carries BOTH native
// plates and a one-open hand. Keep that stack's gaps, but keep the live
// hand's larger pictures, full stat step and row controls. The native
// phone's animated deal still belongs to nave125, not this fit.
function portraitPair(due: LessonNow, hand: LayoutFile, lesson: LayoutFile, state: State, ui: RunUiFacts) {
  const family = 'upright_phone', scale = textScales()[1], deal = state.run.overlay;
  const chain = ui.handChain;
  if (!scale || due.moment !== HAND_MOMENTS.first || due.keys.length !== 2
      || due.keys[0] !== FIRST_CARD || due.keys[1] !== CARD_TOOLS
      || hand.screen_id !== HAND_SCREEN || !hand.screen.endsWith(', ' + HAND_STANDARD.moment)
      || lesson.screen_id !== LESSONS || !lesson.screen.endsWith(', ' + due.moment)
      || [hand, lesson].some(f => 'lessonLane' in f || f.shape !== family || f.text_scale !== scale)
      || deal?.kind !== 'hand' || deal.handNo !== FIRST || deal.op !== 1 || deal.banishAsk !== null
      || state.xp.handsShown !== FIRST || state.xp.level !== deal.level || state.xp.handQueue.length || state.run.gateTick < deal.inputFrom
      || state.run.pause !== null || state.run.end !== null || state.run.frozen || ui.controllerLost
      || ui.handMode !== 'pick' || ui.handOpen !== 0 || ui.handFocus != null || ui.handDetail != null
      || ui.handLessonBefore || ui.lesson?.device !== 'touch' || (chain && (chain.from !== FIRST || chain.to !== FIRST))
      || deal.cards.length !== 3 || deal.cards.some((c, i) => c.held || !c.isNew || !c.item || c.rank !== FIRST
        || c.item === state.meta.start.loan || c.kind !== (i === 2 ? 'relic' : 'weapon'))) return null;
  const live = LiveLesson.geometry(ui.lesson, state, ui), ref = referenceSize(family);
  if (!live?.window.touch || live.layout.family !== family || live.textPct !== pctOf(scale)) return null;
  const moment = ui.handMoment;
  if (moment) {
    // The turned tablet uses the upright file but not the phone's fitted
    // presenter. Wait for the same settled, one-open deal as uprightGear.
    const { window, layout } = live, tablet = referenceSize('ipad'), parts = moment.parts;
    if (state.meta.capRow.name !== 'ipad' || !state.meta.start.firstRun || state.meta.start.modelWay
        || !chain || deal.level !== FIRST + 1 || bossStands(state) || ui.toolKeys !== undefined
        || moment.name !== 'rest' || moment.before || moment.chosen !== null || moment.stage.centre !== 0
        || parts.swap !== null || parts.flight != null || parts.slotLit || parts.tools !== 1
        || parts.cards.length !== deal.cards.length || parts.cards.some(c => c.light !== 1 || c.rise !== 1 || c.fall || c.pulse !== null)
        || window.name !== null || window.deviceScale !== 1 || window.width !== tablet.height || window.height !== tablet.width
        || layout.scale <= 1 || layout.pxPerUnit !== layout.scale || layout.widthPx !== window.width || layout.heightPx !== window.height
        || Object.values(window.insets).some(n => n !== 0) || Object.values(layout.insetsPx).some(n => n !== 0)) return null;
    const rule = layoutWindow(window);
    if (rule.family !== family || rule.scale !== layout.scale
        || (['x', 'y', 'width', 'height'] as const).some(k => layout.block[k] !== rule.block[k] || layout.safe[k] !== rule.safe[k])) return null;
  } else if (live.layout.scale !== 1 || live.layout.pxPerUnit !== ref.pxPerPt || live.window.deviceScale !== ref.pxPerPt
      || live.window.width !== ref.width * ref.pxPerPt || live.window.height !== ref.height * ref.pxPerPt) return null;
  const stock = fileOf(HAND_SCREEN, HAND_STANDARD.moment, family, live.textPct);
  const base = fileOf(LESSONS, due.moment, family, firstPct());
  const room = base && handRoom(base), span = spanOf(hand.elements), model = spanOf(lesson.elements);
  const cards = handCards(hand.elements), guides = handCards(lesson.elements);
  const slots = (f: LayoutFile) => [...handCards(f.elements), ...handTools(f.elements)]
    .map(el => [el.name, el.role, ...boxesOf(el)]);
  if (!stock || stock.screen !== hand.screen || (hand !== stock && JSON.stringify(slots(stock)) !== JSON.stringify(slots(hand)))
      || !room || room <= 0 || !span || !model || cards.length !== 3 || guides.length !== 3
      || span.moved.length !== cards.length || !span.moved.every((el, i) => el === cards[i])
      || handTools(hand.elements).filter(el => el.kind === 'tool').length !== 4) return null;
  const [upper, lower] = namedPlates(due, lesson);
  if (!upper?.plate.box || !lower?.plate.box || footOf(lower.plate.box) >= span.floor) return null;
  const drop = footOf(upper.plate.box) + room - model.begin;
  const rows = structuredClone(cards);
  const sample = rows[2]!.children, open = rows[0]!.children, pattern = guides[0]!.children;
  const plain = sample?.find(k => k.name.endsWith(' name'))?.box;
  const rank = sample?.find(k => k.text_key === 'run.card.rank_new');
  const pips = sample?.find(k => k.name.endsWith(' rank'))?.box;
  const body = pattern?.find(bodySlot)?.box, stat = open?.find(bodySlot)?.box;
  const badges = pattern?.filter(k => k.name.startsWith('badge '));
  if (!plain || !rank?.box || !pips || !body || !stat || !badges || badges.length !== 3
      || !badges.every(k => k.box && !k.hidden) || drop < 0) return null;
  // Two separate stat steps round up a half-unit more than one two-line
  // description. Carry that difference through the divider and both feet.
  const extra = 2 * stat[H]! - body[H]!, rise = stat[Y]! - body[Y]!;
  const right = (b: number[]) => b[X]! + b[W]!;
  const inset = right(plain) - right(badges[2]!.box!);
  if (!(extra >= 0 && rise >= 0 && inset > 0)) return null;
  for (const [i, row] of rows.entries()) {
    const guide = guides[i]!, kids = row.children, offer = deal.cards[i]!;
    if (!guide.box || !lesson.elements.includes(guide) || !row.box || !kids
        || row.box[X] !== guide.box[X] || row.box[W] !== guide.box[W]
        || kids.some(k => !k.box || k.hidden || !k.box.every(Number.isFinite))) return null;
    row.box = [...guide.box];
    row.box[Y] = row.box[Y]! + drop + (i ? extra : 0);
    if (!i) row.box[H] = row.box[H]! + extra;
    const name = kids.find(k => k.name.endsWith(' name')), pill = kids.find(k => k.name.endsWith(' kind'));
    const words = kids.find(k => k.name.endsWith(' rank words')), dots = kids.find(k => k.name.endsWith(' rank'));
    const well = kids.find(k => k.name.endsWith(' well'))?.box, art = kids.find(k => k.name.endsWith(' art'));
    if (!name?.box || !well || !art?.picture || !art.box || !words?.box || !dots?.children?.length
        || !offer.item || (i > 0 && kids.some(bodySlot))) return null;
    // Keep a full-width name. New and its five pips leave the far end
    // of their line for the element pill. layPill centres it on this slot.
    name.box = [...plain];
    const title = nameOf(offer.item), width = wordWidth(name, hand, title);
    const need = needOf(name, hand, title);
    if (!title || !width || width > plain[W]! || need?.lines !== 1 || need.height > plain[H]!) return null;
    name.box[H] = need.height;
    words.box = [...rank.box];
    words.text_key = 'run.card.rank_new';
    delete words.vars;
    dots.box = [...pips];
    const change = cardTold(state, offer);
    if (change.ready) return null;
    if (offer.kind === 'weapon') {
      const element = weaponFacts(offer.item)?.element;
      if (!element || !pill?.box || !change.mount) return null;
      const key = 'card.element.' + element.toLowerCase();
      const was = wordWidth(pill, hand), now = wordWidth({ ...pill, text_key: key }, hand);
      if (!was || !now) return null;
      const w = Math.max(pill.box[W]!, Math.ceil(pill.box[W]! - was + now));
      pill.text_key = key;
      pill.box = [right(plain) - w, footOf(plain) + (pips[X]! - right(rank.box)) / 2, w, pill.box[H]!];
      if (i && !closedRankPill(pill, words.box, hand)) return null;
      if (pill.box[X]! <= right(pips) || footOf(pill.box) >= row.box[H]!) return null;
      // Both live weapons wear all three tags. Keep their gap and centre
      // the row clear of the well, including on the closed choice.
      const tags = structuredClone(badges);
      for (const tag of tags) tag.box![X] = tag.box![X]! + inset;
      if (tags[0]!.box![X]! <= right(well)) return null;
      row.children = [...kids.filter(k => !k.name.startsWith('badge ')), ...tags];
    } else if (pill || change.mount) return null;
    const shift = i ? (row.box[H]! - well[H]!) / 2 - well[Y]! : -rise;
    well[Y] = well[Y]! + shift;
    art.box[Y] = art.box[Y]! + shift;
    if (!i) {
      const parts = kids.filter(bodySlot), head = kids.find(k => k.name.endsWith(' rule') && !k.name.endsWith(' foot rule'));
      if (!head?.box || parts.length < 2) return null;
      head.box[Y] = head.box[Y]! - rise;
      if (head.box[Y]! <= Math.max(footOf(well), footOf(pill!.box!))) return null;
      for (const [j, part] of parts.entries()) part.box![Y] = body[Y]! + (j ? stat[H]! : 0);
      for (const part of kids.filter(k => / foot (rule|\d+)/.test(k.name))) {
        const slot = pattern?.find(k => k.name.endsWith(part.name.slice(part.name.indexOf(' foot '))));
        if (!slot?.box) return null;
        part.box![Y] = slot.box[Y]! + extra;
      }
    }
    const ceiling = i ? footOf(rows[i - 1]!.box!) : footOf(upper.plate.box) + room;
    if ([...boxesOf(row)].some(b => !b.every(Number.isFinite) || b[Y]! < ceiling || footOf(b) > footOf(row.box!))) return null;
  }
  if (footOf(rows[2]!.box!) + room > lower.plate.box[Y]! || meetsAnew(hand, span, 0, rows)
      || !holdsBodies([rows[0]!], [deal.cards[0]!], hand, state)) return null;
  const elements = hand.elements.map(el => rows[cards.indexOf(el)] ?? el);
  const plates = structuredClone(handLessonPlates(due, { elements }, lesson));
  if (plates.length !== 2) return null;
  const fitted = portraitCaptions(due, lesson, rows, plates);
  if (!fitted || !moment) return fitted;
  // The pinned gear leaves less room between the heading and the tools
  // than the teaching file. Keep the full measured lines and the file's
  // badge clearance. Take only spare plate padding, never card height.
  const gap = model.begin - footOf(upper.plate.box);
  if (!(gap > 0 && gap <= room)) return null;
  for (const [i, { plate, lines }] of plates.entries()) {
    // The two-line caption shifts down to centre its capitals. Give it
    // the first-size clearance split across both ends of its line box.
    const box = plate.box!, height = lines[0]!.box![H]! + (i ? room : 2 * gap);
    if (height > box[H]!) return null;
    box[H] = height;
    box[Y] = i ? footOf(rows[2]!.box!) + gap : model.begin + drop - gap - height;
    for (const child of plate.children!) {
      if (!child.box || child.box[H]! > height) return null;
      child.box[Y] = (height - child.box[H]!) / 2;
    }
  }
  return fitted;
}

// A closed row has no body to yield space at the foot. Beside the rank,
// use its full line box, not the taller plate from beside the title.
// The slot stands even when the live rim already says New.
function closedRankPill(pill: LayoutElement, rank: number[], hand: LayoutFile) {
  if (!pill.box || sizeAt(pill, hand) * (pill.line_height ?? LINE_HEIGHT) > rank[H]!) return false;
  pill.box[Y] = rank[Y]!;
  pill.box[H] = rank[H]!;
  return true;
}

// Portrait 150 carries just one plate per hand. The standard
// panel starts higher than the lessons' panel. Keep its head, tool rail,
// pictures and type; price the open body against the actual offer.
function portraitLarge(due: LessonNow, hand: LayoutFile, lesson: LayoutFile, base: LayoutFile, state: State, ui: RunUiFacts) {
  const at = ui.handOpen;
  if (at !== 0 && (due.moment !== HAND_MOMENTS.first || (at !== 1 && at !== 2))) return null;
  const rest = portraitFit(due, hand, lesson, base, state, ui, 0);
  if (!rest || at === 0) return rest;
  return portraitFit(due, hand, lesson, base, state, ui, at, rest.rows);
}

// A later opening still needs the original deal to qualify at rest. The
// binder takes forms in file order, then layOneOpen moves the entire first
// form (not just its body) before formOf and bindCard read the live rows.
function portraitFit(due: LessonNow, hand: LayoutFile, lesson: LayoutFile, base: LayoutFile, state: State,
    ui: RunUiFacts, at: 0 | 1 | 2, rest?: LayoutElement[]) {
  const family = 'upright_phone', scale = textScales()[2], deal = state.run.overlay;
  const second = due.moment === HAND_MOMENTS.second, chain = ui.handChain;
  if (!scale || (second ? due.keys.length !== 1 || due.keys[0] !== CARD_TOOLS
      : due.moment !== HAND_MOMENTS.first || due.keys.length !== 2 || due.keys[0] !== FIRST_CARD || due.keys[1] !== CARD_TOOLS)
      || deal?.kind !== 'hand' || deal.handNo !== (second ? FIRST + 1 : FIRST) || deal.op !== 1 || deal.banishAsk !== null
      || deal.cards.length !== 3 || deal.cards.some(c => c.held || !c.item || c.item === state.meta.start.loan
        || (c.kind !== 'weapon' && c.kind !== 'relic') || (!second && !c.isNew))
      || state.xp.handsShown !== deal.handNo || state.xp.handQueue.length || state.run.gateTick < deal.inputFrom
      || state.run.pause !== null || state.run.end !== null || state.run.frozen || ui.controllerLost
      || ui.handMode !== 'pick' || ui.handFocus != null || ui.handDetail != null
      || ui.handLessonBefore || ui.lesson?.device !== 'touch'
      || (chain && (chain.from !== FIRST || chain.to !== FIRST))
      || mismatchedLessonFiles(due, hand, lesson, base, family, scale)) return null;
  const live = LiveLesson.geometry(ui.lesson, state, ui), ref = referenceSize(family);
  const m = ui.handMoment, unit = m ? 1 : ref.pxPerPt;
  if (!live?.window.touch || live.layout.family !== family || live.textPct !== pctOf(scale)
      || live.layout.scale !== 1 || live.layout.pxPerUnit !== unit || live.window.deviceScale !== unit
      || live.window.width !== ref.width * unit || live.window.height !== ref.height * unit) return null;
  // The moment-free reference keeps its own grid. Only the ordinary,
  // fully risen live hand can share these forms with uprightGear at 1x.
  if (m) {
    const { window, layout } = live, rule = layoutWindow(window), p = m.parts;
    if (!chain || deal.level !== deal.handNo + 1 || state.xp.level !== deal.level || bossStands(state)
        || m.name !== 'rest' || m.before !== null || m.chosen !== null || m.stage.centre !== 0
        || p.rays !== 'turning' || p.swap !== null || p.flight != null || p.slotLit || p.tools !== 1
        || p.cards.length !== deal.cards.length || p.cards.some(c => c.light !== 1 || c.rise !== 1 || c.fall !== 0 || c.pulse !== null)
        || window.name !== null || rule.family !== family || layout.widthPx !== window.width || layout.heightPx !== window.height
        || (['top', 'right', 'bottom', 'left'] as const).some(k => window.insets[k] !== 0 || layout.insetsPx[k] !== 0)
        || (['x', 'y', 'width', 'height'] as const).some(k => layout.block[k] !== rule.block[k] || layout.safe[k] !== rule.safe[k])) return null;
  }
  const stock = fileOf(HAND_SCREEN, HAND_STANDARD.moment, family, live.textPct);
  const slots = (f: LayoutFile) => [...handCards(f.elements), ...handTools(f.elements)]
    .map(el => [el.name, el.role, ...boxesOf(el)]);
  const cards = handCards(hand.elements), span = spanOf(hand.elements), guides = handCards(lesson.elements);
  const [plate] = namedPlates(due, lesson), frame = plate?.plate.box;
  if (!stock || stock.screen !== hand.screen || (hand !== stock && JSON.stringify(slots(stock)) !== JSON.stringify(slots(hand)))
      || !span || cards.length !== deal.cards.length || guides.length !== cards.length
      || span.moved.length !== cards.length || !span.moved.every((el, i) => el === cards[i])
      || handTools(hand.elements).filter(k => k.kind === 'tool').length !== 4
      || !plate || !frame || ownPlates(lesson).length !== 1 || !frame.every(Number.isFinite)
      || frame[H]! <= 0 || footOf(frame) >= span.floor) return null;
  const room = handRoom(base);
  if (second ? room !== null || frame[Y]! <= span.begin : !room || room <= 0 || footOf(frame) <= span.begin) return null;

  const rows = structuredClone(cards), open = cards[0]!.children, closed = cards[2]!.children;
  const plain = closed?.find(k => k.name.endsWith(' name'))?.box;
  const fresh = closed?.find(k => k.text_key === 'run.card.rank_new')?.box;
  const dots = closed?.find(k => k.name.endsWith(' rank'))?.box;
  const rise = open?.find(k => k.text_key === 'run.card.rank_change')?.box;
  const rank = open?.find(k => k.name.endsWith(' rank'))?.box;
  const sample = open?.find(k => k.name.endsWith(' kind'));
  const badges = guides[0]!.children?.filter(k => k.name.startsWith('badge '));
  const description = guides[0]!.children?.find(bodySlot);
  const compact = cards[2]!.box, start = cards[0]!.box;
  if (!plain || !fresh || !dots || !rise || !rank || !sample?.box || !compact || !start
      || !badges || badges.length !== 3 || !badges.every(k => k.box && !k.hidden && k.box.every(Number.isFinite))
      || !description?.box || !description.lines || !closed) return null;
  const right = (b: number[]) => b[X]! + b[W]!;
  const gap = dots[X]! - right(fresh), rim = Math.max(...badges.map(k => footOf(k.box!)));
  const crest = second ? span.begin : footOf(frame) + room!;
  const order = rows.slice(1);
  order.splice(at, 0, rows[0]!);
  // Recover a third full stat step without shrinking the pictures or
  // labels. Keep the clearance between the title and the New line also
  // above the title, below the pill and on both sides of the divider.
  const air = fresh[Y]! - footOf(plain), lift = at ? plain[Y]! - rim - air : 0;
  const depth = fresh[Y]! - lift + sample.box[H]! + air;
  if (at && (!rest || air <= 0 || lift <= 0 || depth > compact[H]!
      || new Set(deal.cards.map(c => c.item)).size !== deal.cards.length)) return null;
  let top = crest + start[Y]! - span.begin;
  for (const [i, row] of rows.entries()) {
    const offer = deal.cards[order.indexOf(row)]!, kids = row.children, box = row.box;
    if (!box || !kids || !offer.item || kids.some(k => !k.box || k.hidden || !k.box.every(Number.isFinite))
        || box[X] !== compact[X] || box[W] !== compact[W] || gap <= 0) return null;
    if (i) top += cards[i]!.box![Y]! - footOf(cards[i - 1]!.box!);
    box[Y] = top;
    const stats = kids.filter(bodySlot);
    if (i) {
      if (stats.length) return null;
      box[H] = at ? depth : compact[H]!;
    } else {
      // Exchange only the unused stat slots. The lower plate leaves
      // room for the description's full line count; above the cards
      // use its filed depth rounded up to whole standard stat steps.
      const step = stats[0]?.box?.[H];
      if (!step) return null;
      const count = second || at ? description.lines : Math.ceil(description.box[H]! / step);
      if (!Number.isInteger(count) || count > stats.length || count < 1) return null;
      const saved = (stats.length - count) * step;
      for (const part of stats.slice(count)) kids.splice(kids.indexOf(part), 1);
      for (const part of kids.filter(k => / foot (rule|\d+)/.test(k.name))) part.box![Y] = part.box![Y]! - saved;
      box[H] = box[H]! - saved;
      if (at) {
        const divider = kids.find(k => k.name.endsWith(' rule') && !k.name.endsWith(' foot rule'))?.box;
        const mate = kids.find(k => k.text_key?.startsWith('run.card.partner_'))?.box;
        if (!divider || !mate) return null;
        divider[Y] = depth;
        const up = stats[0]!.box![Y]! - footOf(divider) - air;
        for (const part of kids.filter(k => bodySlot(k) || / foot (rule|\d+)/.test(k.name)))
          part.box![Y] = part.box![Y]! - up;
        box[H] = footOf(mate) + gap / 2 + divider[H]!;
      }
    }
    const title = kids.find(k => k.name.endsWith(' name')), own = kids.find(k => k.name.endsWith(' kind'));
    const words = kids.find(k => k.name.endsWith(' rank words')), pips = kids.find(k => k.name.endsWith(' rank'));
    const well = kids.find(k => k.name.endsWith(' well'))?.box, art = kids.find(k => k.name.endsWith(' art'));
    if (!title || !words || !pips?.children?.length || !well || !art?.box || !art.picture) return null;
    const lower = rim - well[Y]!;
    well[Y] = rim;
    art.box[Y] = art.box[Y]! + lower;
    title.box = [...plain];
    words.box = [...fresh];
    pips.box = [...dots];
    if (at) {
      for (const b of [title.box, words.box, pips.box]) b[Y] = b[Y]! - lift;
      if (footOf(well) > depth || footOf(words.box) > depth || footOf(pips.box) > depth) return null;
    }
    words.text_key = offer.isNew ? 'run.card.rank_new' : 'run.card.rank_change';
    if (offer.isNew) delete words.vars;
    else {
      words.vars = { from: offer.rank - 1, to: offer.rank };
      words.box[W] = rise[W]!;
      pips.box[X] = rank[X]!;
    }
    const width = wordWidth(words, hand);
    if (!width || width > words.box[W]!) return null;
    const tags = offer.kind === 'weapon' ? badges : closed.filter(k => k.name.startsWith('badge '));
    if (!tags.length || cardTold(state, offer).ready) return null;
    row.children = [...kids.filter(k => !k.name.startsWith('badge ') && k !== own), ...structuredClone(tags)];
    if (offer.kind === 'weapon') {
      const pill = structuredClone(sample), element = weaponFacts(offer.item)?.element;
      if (!element) return null;
      pill.name = row.name.slice('card '.length) + ' kind';
      pill.text_key = 'card.element.' + element.toLowerCase();
      const was = wordWidth(sample, hand), now = wordWidth(pill, hand);
      if (!was || !now) return null;
      const w = sample.box[W]! + Math.max(0, Math.ceil(now - was));
      pill.box = [right(plain) - w, fresh[Y]! - lift, w, sample.box[H]!];
      // For a rank rise the pips need the whole line. A long name
      // can instead leave the shoulder beside its lone weapon badge.
      if (!offer.isNew) {
        const wide = wordWidth(title, hand, nameOf(offer.item));
        if (wide && wide + gap + w <= plain[W]!) {
          title.box[W] = plain[W]! - w - gap;
          pill.box[Y] = plain[Y]!;
        } else {
          const told = cardTold(state, offer);
          if (told.mount || told.ready) return null;
          pips.box[X] = right(plain) - dots[W]!;
          pips.box[Y] = gap / 2;
          const centre = (badges[0]!.box![X]! + right(badges[2]!.box!)) / 2;
          if (centre + badges[0]!.box![W]! / 2 + gap > pips.box[X]! || footOf(pips.box) >= title.box[Y]!) return null;
        }
      }
      if (i && pill.box[Y] === words.box[Y] && !closedRankPill(pill, words.box, hand)) return null;
      if (meets(pill.box, words.box) || meets(pill.box, pips.box) || meets(pill.box, title.box)) return null;
      row.children.push(pill);
    }
    const label = nameOf(offer.item), need = needOf(title, hand, label), wide = wordWidth(title, hand, label);
    if (!wide || wide > title.box[W]! || need?.lines !== 1 || need.height > title.box[H]!) return null;
    title.box[H] = need.height;
    const ceiling = i ? footOf(rows[i - 1]!.box!) : crest;
    if ([...boxesOf(row)].some(b => !b.every(Number.isFinite) || b[Y]! < ceiling || footOf(b) > footOf(box))) return null;
    top = footOf(box);
  }
  // Price the open form against the offer it will actually carry. Check
  // the exact stack after layOneOpen, but return unpermuted rows so each
  // set of children stays with its own named form through that move.
  const shown = at ? structuredClone(order) : rows;
  if (at) {
    let end = rows[0]!.box![Y]!;
    for (const [i, row] of shown.entries()) {
      const box = row.box!;
      box[Y] = end + (i ? rows[i]!.box![Y]! - footOf(rows[i - 1]!.box!) : 0);
      const ceiling = i ? end : crest;
      end = footOf(box);
      if ([...boxesOf(row)].some(b => b[Y]! < ceiling || footOf(b) > end
          || b[X]! < box[X]! || right(b) > right(box))) return null;
    }
    const was = rest?.[at]?.box, now = shown[at]!.box!;
    if (!was || now[X]! > was[X]! || right(now) < right(was) || now[Y]! > was[Y]!
        || footOf(now) < footOf(was) || end !== top) return null;
  }
  // The tools plate sits BELOW the second deal. Preserve its native gap
  // to the last card instead of anchoring the stack at the standard
  // hand's top: otherwise uprightGear cannot centre it below the HUD.
  if (m && second) {
    const last = guides.at(-1)?.box;
    if (!last || !last.every(Number.isFinite) || footOf(last) < top || footOf(last) >= frame[Y]!) return null;
    const down = footOf(last) - top;
    for (const row of rows) row.box = lowered(row.box!, down);
    top += down;
  }
  if (top >= (second ? frame[Y]! : span.floor) || meetsAnew(hand, span, 0, shown)
      || !holdsBodies([shown[at]!], [deal.cards[at]!], hand, state)) return null;
  const elements = hand.elements.map(el => shown[cards.indexOf(el)] ?? el);
  const plates = structuredClone(handLessonPlates(due, { elements }, lesson));
  if (plates.length !== 1) return null;
  return portraitCaptions(due, lesson, rows, plates);
}

function portraitCaptions(due: LessonNow, lesson: LayoutFile, rows: LayoutElement[], plates: LessonPlate[]) {
  for (const [i, p] of plates.entries()) {
    const [line] = p.lines, frame = p.plate.box!;
    if (p.lines.length !== 1 || !line?.box || line.text_key !== due.keys[i] || line.hidden || p.plate.hidden
        || !p.plate.children?.includes(line) || p.plate.children.filter(k => !k.hidden && k.part === 'plate.lesson.stud').length !== 2
        || line.pad !== undefined || line.valign === 'top' || line.valign === 'bottom'
        || line.box[X]! * 2 + line.box[W]! !== frame[W]! || line.box[Y]! * 2 + line.box[H]! !== frame[H]!) return null;
    const size = sizeAt(line, lesson), count = line.lines ?? 1, measure = lineMeasure(line.style, undefined, line.tracking_em);
    const tall = size * (line.line_height ?? LINE_HEIGHT) * count;
    if (!measure || !(tall > 0 && tall <= line.box[H]!)) return null;
    line.box[Y] = (frame[H]! - tall) / 2;
    line.box[H] = tall;
    const lines = linesTold(line, lesson, saidBy(line));
    if (lines?.length !== count || lines.some(s => measure(s, size) > line.box![W]!)) return null;
  }
  return { by: 0, rows, plates };
}

// The largest computer file splits the two lessons. Take each column's
// foot from that lesson's own hand; keep the standard equipment clear on
// the second and pay the entire first-size badge gap on the first.
// A presenter (including rest), a controller and a cold file stay stock.
function fitWideLarge(due: LessonNow, hand: LayoutFile, lesson: LayoutFile, base: LayoutFile, state: State, ui: RunUiFacts) {
  const family = 'computer', scale = textScales()[2]!, second = due.moment === HAND_MOMENTS.second;
  const deal = state.run.overlay, chain = ui.handChain;
  if ((second ? due.keys.length !== 1 || due.keys[0] !== CARD_TOOLS
      : due.moment !== HAND_MOMENTS.first || due.keys.length !== 2 || due.keys[0] !== FIRST_CARD || due.keys[1] !== CARD_TOOLS)
      || deal?.kind !== 'hand' || deal.handNo !== (second ? FIRST + 1 : FIRST) || deal.op !== 1 || deal.banishAsk !== null
      || deal.cards.length !== 3 || deal.cards.some(c => c.held || !c.item) || state.xp.handQueue.length
      || state.run.pause !== null || state.run.end !== null || state.run.frozen || state.run.gateTick < deal.inputFrom
      || ui.handMode !== 'pick' || ui.controllerLost || ui.handMoment != null || ui.handLessonBefore
      || ui.handOpen != null || ui.handFocus != null || ui.handDetail != null || ui.lesson?.device !== 'keys'
      || (chain && (chain.from !== FIRST || chain.to !== FIRST))
      || mismatchedLessonFiles(due, hand, lesson, base, family, scale)) return null;
  const live = LiveLesson.geometry(ui.lesson, state, ui), ref = referenceSize(family);
  if (!live || live.window.touch || live.textPct !== pctOf(scale) || live.layout.family !== family
      || live.layout.scale !== 1 || live.layout.pxPerUnit !== 1
      || [live.layout.safe, live.layout.block].some(b => b.x || b.y || b.width !== ref.width || b.height !== ref.height)) return null;
  const stock = fileOf(HAND_SCREEN, HAND_STANDARD.moment, family, live.textPct);
  const slots = (f: LayoutFile) => [...handCards(f.elements), ...handTools(f.elements)];
  if (!stock || stock.screen !== hand.screen || (stock !== hand && JSON.stringify(slots(stock)) !== JSON.stringify(slots(hand)))) return null;
  const span = spanOf(hand.elements), model = spanOf(lesson.elements), cards = handCards(hand.elements);
  const guides = handCards(lesson.elements), room = handRoom(base);
  if (!span || !model || cards.length !== deal.cards.length || guides.length !== cards.length
      || span.moved.length !== cards.length || !cards.every((card, i) => span.moved[i] === card)
      || handTools(hand.elements).filter(k => k.kind === 'tool').length !== 4 || model.floor !== span.floor
      || !guides.every((g, i) => g.box && footOf(g.box) === model.end && g.box[X] === cards[i]!.box![X] && g.box[W] === cards[i]!.box![W])) return null;
  const [tip] = namedPlates(due, lesson), frame = tip?.plate.box, line = tip?.lines[0];
  if (!tip || !frame || !frame.every(Number.isFinite) || ownPlates(lesson).length !== 1 || tip.lines.length !== 1
      || !line?.box || line.hidden || line.text_key !== due.keys[0] || !tip.plate.children?.includes(line)
      || tip.plate.children.filter(k => !k.hidden && k.part === 'plate.lesson.stud').length !== 2
      || frame[X]! * 2 + frame[W]! !== ref.width || !line.box.every(Number.isFinite)
      || line.box[X]! < 0 || line.box[Y]! < 0 || line.box[X]! + line.box[W]! > frame[W]! || footOf(line.box) > frame[H]!) return null;
  const width = wordWidth(line, lesson), need = needOf(line, lesson);
  if (!width || width > line.box[W]! || need?.lines !== 1 || need.height > line.box[H]!) return null;
  const by = second ? 0 : footOf(frame) + (room ?? 0) - span.begin;
  if (!(model.end < span.floor && (second ? model.end < frame[Y]! && footOf(frame) < span.floor
      : room !== null && by > 0 && footOf(frame) < model.begin))) return null;

  // Match the sample pill to the actual offer before sharing the compact
  // head and measured, single-line foot steps with the tablet columns.
  const rows = structuredClone(cards);
  const kind = (k: LayoutElement) => k.name.endsWith(' kind');
  const pattern = cards.flatMap(c => c.children ?? []).find(kind);
  if (!pattern?.box) return null;
  for (const [i, row] of rows.entries()) {
    const kids = row.children, offer = deal.cards[i]!;
    if (!kids) return null;
    if (offer.kind === 'relic') row.children = kids.filter(k => !kind(k));
    else if (offer.kind === 'weapon' && !kids.some(kind)) kids.push(structuredClone(pattern));
  }
  if (!fitColumns(rows, hand, state, by, model.end, 'computerLarge') || meetsAnew(hand, span, 0, rows)) return null;
  const elements = hand.elements.map(el => rows[cards.indexOf(el)] ?? el);
  const plates = handLessonPlates(due, { elements }, lesson);
  return plates.length === 1 ? { by: 0, rows, plates } : null;
}

// Live upright H2: the native plate below the cards would sit in the steering
// zone. Use the first hand's upper gutter and tag clearance instead. Keep
// the same homes throughout the rise; uprightGear centres the whole group.
function returnGutter(hand: LayoutFile, state: State, ui: RunUiFacts, rows: LayoutElement[], copy: LessonPlate): boolean {
  const deal = state.run.overlay, m = ui.handMoment, family = 'upright_phone';
  if (!m || !ui.handChain || ui.handDetail || ui.handFocus || ui.lesson?.device !== 'touch'
      || deal?.kind !== 'hand' || deal.level !== deal.handNo + 1 || state.xp.level !== deal.level
      || state.xp.handsShown !== deal.handNo || bossStands(state)
      || m.before || m.chosen !== null || m.by !== null || m.parts.swap !== null || m.parts.flight || m.parts.slotLit
      || m.parts.cards.length !== rows.length || m.parts.cards.some(c => c.fall || c.pulse !== null)
      || (m.name !== 'entrance' && (m.name !== 'rest' || state.run.gateTick < deal.inputFrom
        || m.stage.centre !== 0 || m.parts.tools !== 1 || m.parts.cards.some(c => c.light !== 1 || c.rise !== 1)))) return false;
  const live = LiveLesson.geometry(ui.lesson, state, ui), ref = referenceSize(family);
  if (!live || live.textPct !== firstPct()) return false;
  const { window, layout } = live, rule = layoutWindow(window);
  if (!window.touch || window.name !== null || window.deviceScale !== 1 || window.width !== ref.width || window.height !== ref.height
      || layout.family !== family || layout.scale !== 1 || layout.pxPerUnit !== 1 || rule.family !== family
      || layout.widthPx !== window.width || layout.heightPx !== window.height
      || (['top', 'right', 'bottom', 'left'] as const).some(k => window.insets[k] !== 0 || layout.insetsPx[k] !== 0)
      || (['x', 'y', 'width', 'height'] as const).some(k => layout.block[k] !== rule.block[k] || layout.safe[k] !== rule.safe[k])) return false;

  const first = handRoomFile(HAND_MOMENTS.first, family);
  if (!first) return false;
  const upper = ownPlates(first).find(p => p.lines.some(l => l.text_key === FIRST_CARD))?.plate.box;
  const room = handRoom(first), span = spanOf(rows), frame = copy.plate.box!;
  if (!upper || !span || room === null || !(room > 0) || upper[X] !== frame[X] || upper[W] !== frame[W]) return false;
  frame[Y] = upper[Y]!;
  const drop = footOf(frame) + room - span.begin;
  const floor = spanOf(hand.elements)?.floor;
  if (!Number.isFinite(drop) || floor === undefined || span.end + drop >= floor) return false;
  for (const row of rows) row.box = lowered(row.box!, drop);
  return true;
}

/** PICK H14: only after the shift fails, try the native second hand.
 * Undo by returning the shift alone. The same trial serves the app, the rows and the plate. */
function planOn(due: LessonNow, hand: LayoutFile | null, family: Family, textPct: number, state: State, ui: RunUi, tabletPresenter = false): HandLessonPlan & { rows?: LayoutElement[] } {
  const lesson = fileOf(LESSONS, due.moment, family, textPct);
  const base = fileOf(LESSONS, due.moment, family, firstPct());
  const shift = handLessonPlan(due, hand, lesson, base);
  if (family === 'computer' && textPct === pctOf(textScales()[2]!) && hand && lesson && base && !shift.plates.length)
    return fitWideLarge(due, hand, lesson, base, state, ui) ?? shift;
  if (family === 'sideways_phone' && (textPct === pctOf(textScales()[1]!) || textPct === pctOf(textScales()[2]!))
      && hand && lesson && base && !shift.plates.length)
    return sidewaysFirst(due, hand, lesson, base, state, ui) ?? shift;
  if (family === 'ipad' && textPct === pctOf(textScales()[2]!) && hand && lesson && base && shift.by > 0 && shift.plates.length === 1)
    return columnFirst(due, hand, lesson, state, ui, { by: shift.by, base, mode: 'tabletSplit' }) ?? shift;
  if ((family === 'ipad' || family === 'computer') && textPct === pctOf(textScales()[1]!) && hand && lesson && base
      && shift.by > 0 && shift.plates.length === 1)
    return columnFirst(due, hand, lesson, state, ui, {
      by: shift.by, base, mode: family === 'computer' ? 'computerMiddle' : 'tabletMiddle'
    }) ?? shift;
  if (family === 'upright_phone' && textPct === pctOf(textScales()[2]!) && hand && lesson && base && !shift.plates.length)
    return portraitLarge(due, hand, lesson, base, state, ui) ?? shift;
  if (family === 'upright_phone' && textPct === pctOf(textScales()[1]!) && hand && lesson
      && shift.plates.length === 1 && due.moment === HAND_MOMENTS.first)
    return portraitPair(due, hand, lesson, state, ui) ?? shift;
  if (family === 'ipad' && textPct === firstPct() && hand && lesson && shift.by === 0 && shift.plates.length === 1)
    return columnFirst(due, hand, lesson, state, ui, undefined, tabletPresenter) ?? shift;
  if (shift.plates.length || family !== 'upright_phone' || textPct !== firstPct() || due.moment !== HAND_MOMENTS.second
      || due.keys.length !== 1 || due.keys[0] !== CARD_TOOLS
      || !hand || !lesson || hand.screen_id !== HAND_SCREEN || !hand.screen.endsWith(', ' + HAND_STANDARD.moment)
      || lesson.screen_id !== LESSONS || !lesson.screen.endsWith(', ' + due.moment)
      || [hand, lesson].some(f => 'lessonLane' in f || f.shape !== family || f.text_scale !== textScales()[0])) return shift;
  const deal = state.run.overlay, { handMoment, handChain, handOpen, handLessonBefore, controllerLost } = ui as RunUiFacts;
  if (deal?.kind !== 'hand' || deal.handNo !== FIRST + 1 || deal.op !== 1 || deal.banishAsk !== null
      || controllerLost || state.run.pause !== null || state.run.end !== null || state.run.frozen
      || deal.cards.length !== 3 || deal.cards.some(c => c.held) || ui.handMode !== 'pick' || handOpen != null
      || handLessonBefore || state.xp.handQueue.length || (handChain && (handChain.from !== FIRST || handChain.to !== FIRST))) return shift;
  const span = spanOf(hand.elements), cards = handCards(hand.elements);
  if (!span || cards.length !== deal.cards.length || span.moved.length !== cards.length || !span.moved.every((el, i) => el === cards[i])) return shift;
  const rows = uprightRows(hand, lesson);
  if (!rows || meetsAnew(hand, span, 0, rows) || !holdsOffers(rows, hand, state)) return shift;
  const elements = hand.elements.map(el => rows[cards.indexOf(el)] ?? el);
  const plates = handLessonPlates(due, { elements }, lesson);
  if (plates.length !== 1) return shift;
  const copy = wrappedLesson(plates[0]!, lesson);
  if (!copy) return shift;
  if (handMoment && (!returnGutter(hand, state, ui as RunUiFacts, rows, copy)
      || meetsAnew(hand, span, 0, rows)
      || !handLessonPlates(due, { elements }, { elements: [copy.plate] }).length)) return shift;
  return { by: 0, plates: [copy], rows };
}

function wrappedLesson(plate: LessonPlate, lesson: LayoutFile): LessonPlate | null {
  // Keep the words' midpoint and give the composer just their full lines.
  // Its optical centring moves the box too; spare height belongs to the plate.
  const copy = structuredClone(plate);
  const [words] = copy.lines, frame = copy.plate.box!;
  if (copy.lines.length !== 1 || !words?.box || !copy.plate.children?.includes(words)
      || words.valign === 'top' || words.valign === 'bottom' || words.pad !== undefined
      || words.lines === undefined || !Number.isInteger(words.lines) || words.lines < 2) return null;
  const box = words.box, size = sizeAt(words, lesson);
  const tall = size * Math.max(1, words.line_height ?? LINE_HEIGHT) * words.lines;
  if (!Number.isFinite(tall) || !(tall > 0 && tall <= box[H]!) || !box.every(Number.isFinite) || !frame.every(Number.isFinite)
      || !(box[Y]! >= 0 && footOf(box) <= frame[H]! && box[X]! >= 0 && box[X]! + box[W]! <= frame[W]!)) return null;
  const said = saidBy(words), before = linesTold(words, lesson, said);
  box[Y] = box[Y]! + (box[H]! - tall) / 2;
  box[H] = tall;
  const after = linesTold(words, lesson, said), measure = lineMeasure(words.style, undefined, words.tracking_em);
  if (!measure || before?.length !== words.lines || after?.length !== words.lines || !after.every((line, i) =>
    line === before[i] && measure(line, size) <= box[W]!)) return null;
  return copy;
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
 * what stands as high as they do (PICK H9), each as one piece. The exceptions are fitted rows, columns
 * and the one-open portrait or landscape hand. Called by the hand's binder on
 * every frame of a hand, BEFORE a card is bound: `elements` is the list as the file lays it, `file` the hand's
 * file as carried, or the Banish prompt's, whose hand is `elements`. Returns how far the hand was moved (down:
 * more than nothing): nothing where no lesson is due, or where the plan moves nothing.
 */
export function lowerHandForLesson(elements: LayoutElement[], file: LayoutFile, state: State, ui: RunUi, tabletPresenter = false): number {
  const due = lessonOfCardsDrawn(state, ui);
  if (due === null) return 0;
  // On a file of another screen (the Banish prompt's) the hand is the list handed in, as that file lays it.
  const { by, rows } = planOn(due, file.screen_id === HAND_SCREEN ? file : { ...file, elements }, file.shape, pctOf(file.text_scale), state, ui, tabletPresenter);
  // Copy the pane too on split hands, so the second press uses its adjusted box.
  const split = file.shape === 'sideways_phone' || (file.shape === 'ipad' && file.text_scale === textScales()[2]);
  if (rows) for (const [i, card] of (split ? spanOf(elements)!.moved : handCards(elements)).entries()) {
    card.box = rows[i]!.box!;
    card.children = rows[i]!.children!;
  }
  if (by !== 0) for (const el of spanOf(elements)?.moved ?? []) el.box = lowered(el.box!, by);
  return by;
}

// After bindCard has reserved the real mount and partner bands.
// An inline icon leaves wrapping to the painter when its width isn't known
// at compose time. For a wrapped gain, use the same picture lane as the
// partner below: the native horseshoe and regular text now have independent
// boxes in the original band. Neither requires an inline width callback.
function mountBands(elements: LayoutElement[], file: LayoutFile): void {
  const split = file.shape === 'ipad' && file.text_scale === textScales()[2];
  for (const card of split ? elements.filter(e => e.name === PANE) : handCards(elements)) {
    const kids = card.children;
    const gain = kids?.find(k => !k.hidden && k.text_key === 'run.card.mutation_line');
    const picture = kids?.find(k => !k.hidden && / foot \d+ picture \d+$/.test(k.name));
    if (!kids || !gain?.box || !gain.icon || !gain.icon_h || !gain.gap || !picture?.box
        || (gain.icon_side && gain.icon_side !== 'left') || gain.pad !== undefined || gain.children?.length || gain.clip) continue;
    const box = gain.box, side = picture.box[W]!, lead = side + gain.gap;
    const size = sizeAt(gain, file), line = size * (gain.line_height ?? LINE_HEIGHT);
    if (!(line > 0 && box[H]! >= 2 * line && side === picture.box[H] && side >= gain.icon_h
        && side <= box[H]! && lead < box[W]!)) continue;
    const label: LayoutElement = { ...gain, align: 'left', valign: 'top',
      box: [box[X]! + lead, box[Y]!, box[W]! - lead, box[H]!] };
    delete label.icon;
    delete label.icon_h;
    delete label.gap;
    const said = saidBy(label), lines = linesTold(label, file, said);
    const measure = lineMeasure(label.style, undefined, label.tracking_em);
    if (!measure || !lines?.length || lines.length > (label.lines ?? 1) || lines.length * line > box[H]!
        || lines.some(s => measure(s, size) > label.box![W]!)) continue;
    const mark: LayoutElement = { name: gain.name + ' horseshoe', icon: gain.icon, icon_h: gain.icon_h,
      box: [box[X]!, box[Y]! + (box[H]! - side) / 2, side, side] };
    if (gain.icon_color !== undefined) mark.icon_color = gain.icon_color;
    kids.splice(kids.indexOf(gain), 1, mark, label);
  }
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
export function layFirstHandLesson(elements: LayoutElement[], file: LayoutFile, state: State, ui: RunUi, tabletPresenter = false): LayoutElement[] {
  if (file.screen_id !== HAND_SCREEN) return [];
  const due = firstHandLesson(state, ui);
  if (due === null) return [];
  const pct = pctOf(file.text_scale), plan = planOn(due, file, file.shape, pct, state, ui, tabletPresenter);
  if (plan.rows && (file.shape === 'ipad' || file.shape === 'computer')
      && ((pct === pctOf(textScales()[1]!) && plan.plates.length === 2)
        || (pct === pctOf(textScales()[2]!) && plan.plates.length === 1)))
    mountBands(elements, file);
  const deal = state.run.overlay;
  // Tablet columns only. layLower gives a relic's description exactly its measured
  // lines when a stat follows. capsOnPlates then lowers the whole wrapped
  // box into that stat. Borrow the air above it, keeping a divider's rim
  // clear. Read the bound lines, not the compressed samples: a relic can
  // also stand in a column whose sample has only stats.
  if (plan.rows && file.shape === 'ipad' && deal?.kind === 'hand') {
    for (const [i, card] of handCards(elements).entries()) {
      if (deal.cards[i]?.kind !== 'relic') continue;
      const [description, stat] = card.children?.filter(k => k.name.startsWith(card.name + ' line ')) ?? [];
      const rule = card.children?.find(k => k.name.endsWith(' rule') && !k.name.endsWith(' foot rule'))?.box;
      if (rule && stat && description?.box && (description.lines ?? 1) > 1)
        description.box[Y] = footOf(rule) + rule[H]!;
    }
  }
  const laid = plan.plates.map((p) => structuredClone(p.plate));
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
