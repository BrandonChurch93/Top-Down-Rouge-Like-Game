// The first hand's lessons on the hand (game-plan/SCREENS-run.md, Screen 15: l.889, (2) "on the first level-up
// hand"; l.898, the words; l.907, "stay until that first hand ... closes and do not repeat once shown ... A hand
// that does not hold the tools' plate is drawn without it, the lesson is not marked as shown, and it stands on
// the next hand that holds it (LR497)"; l.908, the plate "covers no card or button"). Row O1054 of the keeper's
// list; the order of its owner, the screens and app builder, Dec 10, 2026, 6:06 AM MT: "a NEW
// src/ui/binders/first-hand-lesson.ts (which lesson stands on a hand, whether the bound file holds its plate,
// and the plate laid from the file's own element; no part drawn that the file does not carry, no number typed)
// and a NEW test of it"; his yes of 6:12 AM MT to PICK H1 and H2 (the helper's head).
//   1. WHICH LESSON IS DUE on the hand that stands: the first card's with the tools' beside it on the run's
//      first hand, the tools' alone on any hand once the first card's is the account's, none once both are;
//      none with no lesson facts of the app (a ride played back, a file bound by hand), none with no hand.
//   2. WHICH PLATES ARE LAID, on files made here from the carried ones: a plate is laid where its box meets no
//      element of the hand's file that takes a press, at any depth of the file, hidden ones apart; boxes that
//      only touch do not meet; the tools' plate is laid only beside the first card's; two lessons on one plate
//      are laid together or not at all; no file, no plate.
//   3. ON EVERY CARRIED FILE OF THE HAND, in the four families at the three Text sizes, for each lesson that
//      can be due: the hand's own elements stand as carried or, the cards and what stands as high as they do,
//      all as far lower or higher and as large as they were (row O2673); nothing is moved where no plate is
//      laid, and a moved card meets nothing it did not meet as carried; what the binder's door lays is a copy
//      of the lessons' own elements, each at its own place, after the hand's own elements; every plate laid
//      meets no element of the hand as moved that takes a press, nor what lies on one (measured here by this
//      test's own walk of the file); every lesson due that is not laid has no plate in the lessons' file, or
//      its plate meets one, or the first card's plate stands nearer the cards than at Text 100, or the lesson
//      named before it is not laid; and the app's door names the same lessons as the binder's lays.
//   3b. HOW FAR THE HAND IS MOVED (row O2673; KNOWN-ITEMS l.89; the lead's ruling of Dec 10, 2026, 11:08 AM
//      MT; the owner's PICKS of 11:09 AM MT), on files made here of carried pieces: down by what the room of
//      Text 100 asks and no further; the tags over a card's edge counted; not at all where the room is kept;
//      with less air than the room asks, by the whole air where that clears the plate, else not at all and no
//      plate; no air where no tool lies under the cards; the first card's plate before the tools'; up only
//      where the lessons' own hand begins higher; no plate over the cards without the file of Text 100; what
//      stands as high as the hand moves with it, and a moved hand meets nothing anew.
//   3c. THE PART OF A HAND THAT A LAID PLATE LIES OVER (row O2750; the owner's PICK H10 of Dec 10, 2026, 12:00
//      PM MT: "on a hand where a lesson's plate is laid and would meet the build strip, THE STRIP IS NOT DRAWN
//      on that hand"; PICK H11), on parts made here at a carried plate's place: the element of the hand's own
//      list that is the part or holds it, where a laid plate meets something shown of it; none where the part
//      only touches the plate, is hidden, is not of the list, or no plate is laid; and nothing is changed by
//      the asking. (That the hand's binder does not draw it: tests/app/first-hand-lesson-strip.test.ts.)
//   3d. THE LESSON BY WHICH THE CARDS OF A FRAME ARE MOVED (row O2751; the owner's PICK H12 of Dec 10, 2026,
//      12:59 PM MT: "the frame's facts carry it"), on every carried hand: on a frame that draws the cards
//      before (a choice, a swap's first half) the hand is moved by the lesson the app says was due on the hand
//      those cards come from, and not at all where it says none was; on a frame that lays the new cards, with
//      no moment, with no such word of the app and with no lesson facts, by the lesson of the hand the state
//      holds. (That the app says it in a chain: tests/app/first-hand-lesson-chain.test.ts.)
//   4. THE BANISH PROMPT: nothing is laid on its files, and the app's door names nothing on its screen.
//   5. WHAT THE ACCOUNT HAS SEEN WHEN A HAND IS GONE: the lessons laid on any step of that hand, on the step it
//      stands no longer (the hand closed, or the next hand of a chain in its place), never while it stands,
//      never where the ride ended under it, and none where none was laid.
//   6. THE LESSONS' FILES ARE AS THE HELPER READS THEM: every plate of a hand's lesson lies in its file's own
//      list with a box of its own and no pin, and holds the first card's lesson or the tools' and no other;
//      the hands' screen is the flow's.
//   7. THE HELPER IS NOT EMPTY: on some carried hand the first card's plate is laid, on some the tools'.
// No number of the game, no box and no list of shapes is typed: every box is a carried file's own.
// A HAND A SCRIPT HAS LAID, A NAMED GAP (the keeper's row O3640; the lead's sa153 (5) of Dec 13, 2026, 6:26 AM
// MT; turned by the screens app builder on the writer's yes of 6:40 AM MT, under the lead's pr238). Where the
// page's door gives a laid file under a carried hand's path (src/ui/layouts.ts `laidLayout`; today the phone
// held on its side, the lead's cm260) clause 2 holds THE FILE THE PAGE SERVES in the carried one's place, and
// on it the three doors are held to nothing: the hand is not moved, no plate is laid, the app's door names
// none; the lessons stay due, and stand in the hint's place by the next head (sa153 (1) to (4)). Which hands
// are laid is read (`laidLayout`), never typed. Before: clause 2 held the carried file of every hand, and the
// app's door read the same file. THE CARRIED FILES OF THE SIDEWAYS PHONE'S HAND ARE NO LONGER HELD BY CLAUSE 2:
// no page serves them. The other clauses still hand them to the helpers as carried hands, which they are.
import '../fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { takesPress } from '../../../src/ui/compose';
import { HAND_SCREEN, firstHandLesson, handLessonLaid, handLessonPlan, handLessonPlates, handLessonsAfter, handRoom, layFirstHandLesson, lowerHandForLesson, underLesson } from '../../../src/ui/binders/first-hand-lesson';
import type { HandLessons } from '../../../src/ui/binders/first-hand-lesson';
import { handCards, handTools } from '../../../src/ui/binders/hand-parts';
import { CARD_TOOLS, FIRST, FIRST_CARD, HAND_MOMENTS, lessonsOf, platesOf, screens as LESSON_SCREENS } from '../../../src/ui/binders/teach_captions';
import type { LessonNow } from '../../../src/ui/binders/teach_captions';
import { pctOf } from '../../../src/ui/chest-extras';
import { HAND_STANDARD, freshRunUi } from '../../../src/ui/flow';
import type { RunUi } from '../../../src/ui/flow';
import { laidLayout, layoutPath } from '../../../src/ui/layouts';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import type { RunUiFacts } from '../../../src/ui/run-moments';
import { textScales } from '../../../src/ui/window-rule';
import type { State } from '../../../src/sim/index';
import { runState } from './boss_helpers';
import { carried } from './g2-kit';
import type { Carried } from './g2-kit';

const LESSONS = LESSON_SCREENS[0];
const BANISH = 'banish_confirm';
const [X, Y, W, H] = [0, 1, 2, 3] as const;

/** The carried files: the hand's, the lessons' of the two hands, the Banish prompt's. */
const HANDS = carried(HAND_SCREEN);
const TAUGHT = carried(LESSONS).filter((c) => c.moment === HAND_MOMENTS.first || c.moment === HAND_MOMENTS.second);
const PROMPTS = carried(BANISH);
/** The file a script has laid that the page serves under a carried hand's path; null where the carried one is served. */
const servedLaid = (of: Carried): LayoutFile | null => laidLayout(layoutPath(HAND_SCREEN, of.moment, of.file.shape, pctOf(of.file.text_scale)));
/** The named gap's words, for a line that fails on a laid hand. */
const GAP = 'the keeper\'s row O3640, the lead\'s sa153 (5): no lesson is laid on a hand a script has laid';
/** The lessons' file of a moment for the family and Text size of another carried file. */
const lessonFor = (of: Carried, moment: string): Carried | undefined => TAUGHT.find((c) => c.moment === moment && c.family === of.family && c.size === of.size);

/** What the app gives on a ride beside the rules' state: the lessons' facts and what the save has seen. */
type Given = RunUi & { lesson?: unknown; lessonsSeen?: readonly string[] } & Pick<RunUiFacts, 'handMoment' | 'handLessonBefore'>;
const FACTS = { device: 'touch', paletteDefault: true } as const;
const given = (seen: readonly string[] = [], more: Partial<Given> = {}): Given => ({ ...freshRunUi(), lesson: FACTS, lessonsSeen: seen, ...more });
/** A ride played back, a file bound by hand: no lesson facts. */
const bare = (): RunUi => freshRunUi();

/** A run with a hand open: the rule reads its kind and its number alone. */
const BASE = runState();
function hand(handNo: number): State {
  const state = structuredClone(BASE);
  state.run.pause = null;
  state.run.end = null;
  state.run.overlay = { kind: 'hand', handNo } as State['run']['overlay'];
  return state;
}
/** The same run with no hand. */
function field(): State {
  const state = hand(FIRST);
  state.run.overlay = null;
  return state;
}
/** The lessons that can be due on a hand, each with a state and what the account has seen that make it due. */
const BOTH: LessonNow = { moment: HAND_MOMENTS.first, keys: [FIRST_CARD, CARD_TOOLS] };
const TOOLS: LessonNow = { moment: HAND_MOMENTS.second, keys: [CARD_TOOLS] };
const DUE: readonly { due: LessonNow; state: () => State; seen: readonly string[] }[] = [
  { due: BOTH, state: () => hand(FIRST), seen: [] },
  { due: TOOLS, state: () => hand(FIRST + FIRST), seen: [] },
];

/** This test's own walk of a file: the boxes of the elements that take a press and are not hidden, each moved by every box it lies in. */
function pressBoxes(elements: readonly LayoutElement[], left?: number, top?: number): number[][] {
  return elements.flatMap((el) => {
    if (el.hidden === true) return [];
    const x = el.box === undefined ? left : left === undefined ? el.box[X]! : left + el.box[X]!;
    const y = el.box === undefined ? top : top === undefined ? el.box[Y]! : top + el.box[Y]!;
    const own = el.box !== undefined && takesPress(el) ? [[x!, y!, el.box[W]!, el.box[H]!]] : [];
    return [...own, ...pressBoxes(el.children ?? [], x, y)];
  });
}
const meet = (a: readonly number[], b: readonly number[]): boolean => a[X]! < b[X]! + b[W]! && b[X]! < a[X]! + a[W]! && a[Y]! < b[Y]! + b[H]! && b[Y]! < a[Y]! + a[H]!;
/** Whether a box meets an element of a file that takes a press. */
const covers = (box: readonly number[], file: Pick<LayoutFile, 'elements'>): boolean => pressBoxes(file.elements).some((b) => meet(box, b));
/** The boxes of an element and of everything shown in it, each where it stands in the file. */
function allBoxes(el: LayoutElement, left = 0, top = 0): number[][] {
  if (el.hidden === true) return [];
  const [x, y] = el.box === undefined ? [left, top] : [left + el.box[X]!, top + el.box[Y]!];
  return [...(el.box === undefined ? [] : [[x, y, el.box[W]!, el.box[H]!]]), ...(el.children ?? []).flatMap((kid) => allBoxes(kid, x, y))];
}
/** This test's own walk, the tags counted: an element of a file's own list that takes a press, with everything shown that lies on it. */
const takenBoxes = (elements: readonly LayoutElement[]): number[][] => elements.filter((el) => el.hidden !== true && el.box !== undefined && takesPress(el)).flatMap((el) => allBoxes(el));
/** Whether a box meets an element of a list that takes a press, or what lies on one. */
const laps = (box: readonly number[], elements: readonly LayoutElement[]): boolean => [...pressBoxes(elements), ...takenBoxes(elements)].some((b) => meet(box, b));
/** Where the cards of a list begin: the highest part of a card, its tags among them. */
const beginOf = (elements: readonly LayoutElement[]): number => Math.min(...handCards(elements).flatMap((card) => allBoxes(card).map((b) => b[Y]!)));
/** The room between the foot of the plates given that lie over the cards of a list and where those cards begin; null with no such plate. */
function roomOver(plates: readonly LayoutElement[], elements: readonly LayoutElement[]): number | null {
  const over = plates.filter((plate) => plate.box![Y]! < beginOf(elements));
  return over.length === 0 ? null : beginOf(elements) - Math.max(...over.map((plate) => plate.box![Y]! + plate.box![H]!));
}
/** The lessons' file of a moment for the family of another carried file at the first Text size. */
const lessonAtFirst = (of: Carried, moment: string): Carried | undefined => TAUGHT.find((c) => c.moment === moment && c.family === of.family && c.file.text_scale === textScales()[0]);
/** An element with every mark of hiding taken off, at every depth: what the file carries of it. */
function carriedOf(el: LayoutElement): LayoutElement {
  const copy = structuredClone(el);
  const bare = (e: LayoutElement): void => { delete e.hidden; for (const kid of e.children ?? []) bare(kid); };
  bare(copy);
  return copy;
}
/** The lessons whose words a list of plates shows. */
const shown = (plates: readonly LayoutElement[]): string[] => platesOf([...plates]).filter((p) => p.plate.hidden !== true).flatMap((p) => p.lines.filter((l) => l.hidden !== true).map((l) => l.text_key!));

/** A carried file of the first hand's lessons with a plate for each lesson (two plates), and one with both lessons on one plate. */
const twoPlates = (): Carried => TAUGHT.find((c) => c.moment === HAND_MOMENTS.first && platesOf(c.file.elements).length > FIRST)!;
const onePlate = (): Carried => TAUGHT.find((c) => platesOf(c.file.elements).some((p) => p.lines.length > FIRST))!;
/** The plate of a lesson in a lessons' file. */
const plateOf = (file: LayoutFile, key: string): LayoutElement => platesOf(file.elements).find((p) => p.lines.some((l) => l.text_key === key))!.plate;
/** An element that takes a press, taken from a carried hand (a card or a tool), with the box given and nothing in it. */
function button(box: readonly number[]): LayoutElement {
  const model = HANDS[0]!.file.elements.find((el) => takesPress(el))!;
  const { children: _none, ...flat } = structuredClone(model);
  return { ...flat, box: [...box] };
}
/** A hand's file made here of the elements given. */
const handOf = (...elements: LayoutElement[]): Pick<LayoutFile, 'elements'> => ({ elements });

describe('the first hand\'s lessons: which lesson is due on the hand that stands (l.889, l.907)', () => {
  it('on the run\'s first hand of an account that has seen neither: the first card\'s, the tools\' named beside it', () => {
    expect(firstHandLesson(hand(FIRST), given())).toEqual(BOTH);
  });
  it('on a later hand, and on a first hand once the first card\'s is the account\'s: the tools\' alone, on the second hand\'s moment', () => {
    expect(firstHandLesson(hand(FIRST + FIRST), given())).toEqual(TOOLS);
    expect(firstHandLesson(hand(FIRST), given([FIRST_CARD]))).toEqual(TOOLS);
  });
  it('the tools\' is the account\'s and the first card\'s is not: the first card\'s alone on the first hand, none on a later one', () => {
    expect(firstHandLesson(hand(FIRST), given([CARD_TOOLS]))).toEqual({ moment: HAND_MOMENTS.first, keys: [FIRST_CARD] });
    expect(firstHandLesson(hand(FIRST + FIRST), given([CARD_TOOLS]))).toBeNull();
  });
  it('none once both are the account\'s, none with no lesson facts of the app, none with no hand', () => {
    expect(firstHandLesson(hand(FIRST), given([FIRST_CARD, CARD_TOOLS]))).toBeNull();
    expect(firstHandLesson(hand(FIRST), bare())).toBeNull();
    expect(firstHandLesson(field(), given())).toBeNull();
  });
});

describe('the first hand\'s lessons: which plates are laid on a hand\'s file (PICK H1)', () => {
  it('the files this test is made of: one of the first hand\'s lessons with a plate for each, one with both on one plate', () => {
    expect(lessonsOf(twoPlates().file.elements)).toEqual(BOTH.keys);
    expect(lessonsOf(onePlate().file.elements)).toEqual(BOTH.keys);
    expect(platesOf(onePlate().file.elements)).toHaveLength(FIRST);
  });

  it('a hand with nothing that takes a press: each lesson\'s own plate, in the lessons\' order', () => {
    const { file } = twoPlates();
    expect(handLessonPlates(BOTH, handOf(), file).map((p) => p.plate)).toEqual([plateOf(file, FIRST_CARD), plateOf(file, CARD_TOOLS)]);
    expect(handLessonPlates({ ...BOTH, keys: [FIRST_CARD] }, handOf(), file).map((p) => p.plate)).toEqual([plateOf(file, FIRST_CARD)]);
  });

  it('a button in the first card\'s place: no plate at all, the tools\' is not laid without the first card\'s', () => {
    const { file } = twoPlates();
    expect(covers(plateOf(file, CARD_TOOLS).box!, handOf(button(plateOf(file, FIRST_CARD).box!))), 'the two plates stand apart').toBe(false);
    expect(handLessonPlates(BOTH, handOf(button(plateOf(file, FIRST_CARD).box!)), file)).toEqual([]);
  });

  it('a button in the tools\' place: the first card\'s plate alone', () => {
    const { file } = twoPlates();
    expect(handLessonPlates(BOTH, handOf(button(plateOf(file, CARD_TOOLS).box!)), file).map((p) => p.plate)).toEqual([plateOf(file, FIRST_CARD)]);
  });

  it('a button that only touches the plate, one plate\'s width beside it or one height under it, does not meet it; one hidden in its place does not; one inside a box that moves it into its place does', () => {
    const { file } = twoPlates();
    const at = plateOf(file, FIRST_CARD).box!;
    const beside = [at[X]! + at[W]!, at[Y]!, at[W]!, at[H]!];
    const under = [at[X]!, at[Y]! + at[H]!, at[W]!, at[H]!];
    const one: LessonNow = { ...BOTH, keys: [FIRST_CARD] };
    expect(handLessonPlates(one, handOf(button(beside), button(under)), file)).toHaveLength(FIRST);
    expect(handLessonPlates(one, handOf({ ...button(at), hidden: true }), file)).toHaveLength(FIRST);
    // A group that stands at the plate's place holds a button whose own box is the group's corner: on the page it is in the plate's place.
    const corner = [at[X]! - at[X]!, at[Y]! - at[Y]!, at[W]!, at[H]!];
    const group: LayoutElement = { name: 'a group', box: [...at], children: [button(corner)] };
    expect(takesPress(group), 'the group itself takes no press').toBe(false);
    expect(handLessonPlates(one, handOf(group), file)).toEqual([]);
    // The same button in a group that stands beside the plate is beside it.
    expect(handLessonPlates(one, handOf({ ...group, box: beside }), file)).toHaveLength(FIRST);
    // A hidden group hides what it holds.
    expect(handLessonPlates(one, handOf({ ...group, hidden: true }), file)).toHaveLength(FIRST);
  });

  it('two lessons on one plate are laid together or not at all', () => {
    const { file } = onePlate();
    const plate = plateOf(file, FIRST_CARD);
    expect(plateOf(file, CARD_TOOLS)).toBe(plate);
    expect(handLessonPlates(BOTH, handOf(), file).map((p) => p.plate)).toEqual([plate]);
    expect(handLessonPlates(BOTH, handOf(button(plate.box!)), file)).toEqual([]);
  });

  it('no lesson due, no file of the hand or none of the lessons: no plate; a lesson the lessons\' file does not hold: no plate', () => {
    const { file } = twoPlates();
    expect(handLessonPlates(null, handOf(), file)).toEqual([]);
    expect(handLessonPlates(BOTH, null, file)).toEqual([]);
    expect(handLessonPlates(BOTH, handOf(), null)).toEqual([]);
    expect(handLessonPlates(BOTH, handOf(), { elements: [] })).toEqual([]);
  });
});

describe('the first hand\'s lessons on every carried file of the hand (l.907, l.908)', () => {
  it('the carried files are on hand: the hand\'s in every family at every Text size, and the lessons\' file of each hand for each of them', () => {
    expect(HANDS.length).toBeGreaterThan(TAUGHT.length);
    for (const of of HANDS) for (const moment of Object.values(HAND_MOMENTS)) expect(lessonFor(of, moment), `${moment} for ${of.name}`).toBeDefined();
  });

  for (const { due, state, seen } of DUE) {
    it(`${due.keys.join(' and ')} due: the hand is moved as one or not at all; what is laid is the lessons' own, at its own place, on no card, no tag and no button; what is not laid has no plate, would lie on one or would leave the first card's plate short of its room; the app's door names what the binder's lays`, () => {
      for (const of of HANDS) {
        // The hand the page serves under this name: the laid file where a script has laid one, else the carried.
        const served = servedLaid(of);
        const file = served ?? of.file;
        const lesson = lessonFor(of, due.moment)!.file;
        const elements = structuredClone(file.elements);
        const by = lowerHandForLesson(elements, file, state(), given(seen));
        const hand = structuredClone(elements);
        const laid = layFirstHandLesson(elements, file, state(), given(seen));
        const what = `${of.name}, ${due.moment}`;
        // A laid hand: not moved, and no plate laid (the app's door, below, then names none).
        if (served !== null) {
          expect(by, `${what}: ${GAP}: it is not moved`).toBe(0);
          expect(laid, `${what}: ${GAP}`).toEqual([]);
        }
        // The hand's own elements stand as they were or `by` lower, as large and with all that is in them; the plates are laid after them.
        const carriedHand = file.elements;
        const moved = hand.filter((el, i) => el.box !== undefined && el.box[Y] !== carriedHand[i]!.box![Y]);
        hand.forEach((el, i) => {
          const was = carriedHand[i]!;
          expect(el, `${what}: "${was.name}"`).toEqual(moved.includes(el) ? { ...was, box: was.box!.map((v, at) => (at === Y ? v + by : v)) } : was);
        });
        // Every card of the file's own list is moved, or none; nothing is moved where no plate is laid.
        const cards = handCards(hand);
        expect(cards.every((card) => moved.includes(card)), `${what}: moved by ${by}, every card with it`).toBe(by !== 0);
        if (laid.length === 0) expect(by, `${what}: nothing is laid, nothing is moved`).toBe(0);
        // A moved card meets nothing of the hand that it did not meet as carried: no tool, no panel.
        for (const [i, el] of hand.entries()) {
          if (moved.includes(el)) continue;
          const meetsNow = moved.some((m) => allBoxes(m).some((a) => allBoxes(el).some((b) => meet(a, b))));
          const metBefore = moved.some((m) => allBoxes(carriedHand[hand.indexOf(m)]!).some((a) => allBoxes(carriedHand[i]!).some((b) => meet(a, b))));
          expect(meetsNow && !metBefore, `${what}: the moved hand meets "${el.name}" anew`).toBe(false);
        }
        expect(elements.slice(0, carriedHand.length), what).toEqual(hand);
        expect(elements.slice(carriedHand.length), what).toEqual(laid);
        // Each plate laid is a copy of an element of the lessons' own list: no part drawn that the file does not carry, and its box is the file's.
        const own = lesson.elements.map(carriedOf);
        for (const plate of laid) {
          expect(lesson.elements.includes(plate), `${what}: the plate laid is a copy, the file's own is not handed out`).toBe(false);
          expect(own, `${what}: "${plate.name}" is an element of the lessons' file`).toContainEqual(carriedOf(plate));
          expect(laps(plate.box!, hand), `${what}: "${plate.name}" meets a card, a tag or a button of the hand as moved`).toBe(false);
        }
        // The words shown are the lessons due and laid, in their order; a lesson not laid has no plate, or its
        // plate would lie on a card, a tag or a button, or the first card's plate stands nearer the cards than
        // at Text 100 (the tools' plate is laid only where both keep their room), or the lesson before it is not laid.
        const keys = shown(laid);
        expect(due.keys.slice(0, keys.length), what).toEqual(keys);
        const next = due.keys[keys.length];
        if (next !== undefined) {
          const plate = platesOf(lesson.elements).find((p) => p.lines.some((l) => l.text_key === next));
          const [room, least] = [roomOver(laid, hand), handRoom(lessonAtFirst(of, due.moment)!.file)];
          const short = room !== null && least !== null && room < least;
          // A fourth reason, for a laid hand alone: the named gap (O3640).
          const gap = served !== null;
          expect(plate === undefined || laps(plate.plate.box!, hand) || short || gap, `${what}: ${next} is not laid though its plate stands clear and the room is kept`).toBe(true);
        }
        // The app's door: the same lessons, read from the same files.
        expect(handLessonLaid(state(), given(seen), { id: HAND_SCREEN, moment: of.moment }, of.file.shape, pctOf(of.file.text_scale)), `${what}: the app's door`).toEqual(keys);
        // The carried files are not changed by the moving or the laying.
        expect(shown(lesson.elements.filter((el) => platesOf([el]).length > 0)), `${what}: the lessons' file stands as carried`).toEqual(lessonsOf(lesson.elements));
      }
    });
  }

  it('the room is the files\' own: the lessons\' file of each hand at the first Text size holds a room over its cards or no plate over them, and a hand under a plate laid with a whole plan begins no nearer than that room', () => {
    let held = 0;
    for (const of of HANDS) for (const { due, state, seen } of DUE) {
      const least = handRoom(lessonAtFirst(of, due.moment)!.file);
      const elements = structuredClone(of.file.elements);
      const by = lowerHandForLesson(elements, of.file, state(), given(seen));
      const hand = structuredClone(elements);
      const room = roomOver(layFirstHandLesson(elements, of.file, state(), given(seen)), hand);
      if (room === null || least === null) continue;
      // Nearer than at Text 100 only where the whole air is used: the cards' foot stands on the highest tool under them.
      // (No tool under the cards: no air, and the hand stands where it is carried.)
      const carriedEnd = Math.max(...handCards(of.file.elements).map((card) => card.box![Y]! + card.box![H]!));
      const under = handTools(hand).filter((tool) => hand.includes(tool) && tool.box![Y]! >= carriedEnd);
      const end = Math.max(...handCards(hand).map((card) => card.box![Y]! + card.box![H]!));
      if (room >= least) held += 1;
      else if (under.length === 0) expect(by, `${of.name}, ${due.moment}: the room is ${room} where Text 100 holds ${least}; no tool lies under the cards`).toBe(0);
      else expect(end, `${of.name}, ${due.moment}: the room is ${room} where Text 100 holds ${least}, and the hand, moved by ${by}, stands on the tools`).toBe(Math.min(...under.flatMap((tool) => allBoxes(tool).map((b) => b[Y]!))));
    }
    expect(held, 'the room of Text 100 is kept on some carried hand').toBeGreaterThan(0);
  });

  it('the helper is not empty: on some carried hand the first card\'s plate is laid, on some the tools\' beside it, on some the tools\' alone', () => {
    const laidOn = (at: (typeof DUE)[number]): string[][] => HANDS.map((of) => { const elements = structuredClone(of.file.elements); lowerHandForLesson(elements, of.file, at.state(), given(at.seen)); return shown(layFirstHandLesson(elements, of.file, at.state(), given(at.seen))); });
    expect(laidOn(DUE[0]!).some((keys) => keys.includes(FIRST_CARD))).toBe(true);
    expect(laidOn(DUE[0]!).some((keys) => keys.includes(CARD_TOOLS))).toBe(true);
    expect(laidOn(DUE[1]!).some((keys) => keys.includes(CARD_TOOLS))).toBe(true);
  });

  it('no lesson facts of the app, or both lessons the account\'s: nothing is laid on any carried hand, and the app\'s door names nothing', () => {
    for (const of of HANDS) for (const ui of [bare(), given([FIRST_CARD, CARD_TOOLS])]) {
      const elements = structuredClone(of.file.elements);
      expect(lowerHandForLesson(elements, of.file, hand(FIRST), ui), of.name).toBe(0);
      expect(layFirstHandLesson(elements, of.file, hand(FIRST), ui), of.name).toEqual([]);
      expect(elements, of.name).toEqual(of.file.elements);
      expect(handLessonLaid(hand(FIRST), ui, { id: HAND_SCREEN, moment: of.moment }, of.file.shape, pctOf(of.file.text_scale)), of.name).toEqual([]);
    }
  });

  it('the Banish prompt (PICK H3, the plate alone): no plate is laid on a file of its screen and the app\'s door names nothing on it; the hand under its dim is moved as a hand of its shape and Text size is', () => {
    // The cards must not leap when the prompt opens (tests/app/prompt-shade-whole.test.ts holds it on the app's
    // own road, part for part): the hand the prompt's file lays again is moved by the plan of that hand.
    expect(PROMPTS.length).toBeGreaterThan(FIRST);
    let moved = [].length;
    for (const of of PROMPTS) {
      const elements = structuredClone(of.file.elements);
      // The hand of the prompt's file is what lies before its last dim (src/ui/binders/level_up.ts `bindBanish`).
      const under = elements.map((el) => { const dim = (el as LayoutElement & { dim?: unknown }).dim; return dim !== undefined && dim !== false && dim !== null; }).lastIndexOf(true);
      expect(under, `${of.name}: the prompt's dim lies after a hand`).toBeGreaterThan([].length);
      const by = lowerHandForLesson(elements.slice([].length, under), of.file, hand(FIRST), given());
      const hands = HANDS.filter((h) => h.file.shape === of.file.shape && h.file.text_scale === of.file.text_scale).map((h) => lowerHandForLesson(structuredClone(h.file.elements), h.file, hand(FIRST), given()));
      expect(hands, `${of.name}: its hand is moved by ${by}, as some hand of its shape and Text size is`).toContain(by);
      if (by !== [].length) moved += 1;
      // The prompt itself is not moved, and no plate is laid.
      expect(elements.slice(under), of.name).toEqual(of.file.elements.slice(under));
      const before = structuredClone(elements);
      expect(layFirstHandLesson(elements, of.file, hand(FIRST), given()), of.name).toEqual([]);
      expect(elements, of.name).toEqual(before);
      expect(handLessonLaid(hand(FIRST), given(), { id: BANISH, moment: of.moment }, of.file.shape, pctOf(of.file.text_scale)), of.name).toEqual([]);
    }
    expect(moved, 'the hand under some carried prompt is moved for a lesson').toBeGreaterThan([].length);
    // No moment, no file: nothing.
    expect(handLessonLaid(hand(FIRST), given(), { id: HAND_SCREEN, moment: null }, HANDS[0]!.file.shape, pctOf(HANDS[0]!.file.text_scale))).toEqual([]);
  });
});

describe('the first hand\'s lessons: how far the hand is moved for them (O2673; KNOWN-ITEMS l.89)', () => {
  // The pieces are carried ones: the two plates of a lessons' file, a card, a tag of a card and a tool of a hand.
  // The lengths are the first card's plate's own: `u` is its height, and every place here is counted from its foot.
  const taught = twoPlates().file;
  const [first, tools] = [plateOf(taught, FIRST_CARD), plateOf(taught, CARD_TOOLS)];
  const u = first.box![H]!;
  const foot = first.box![Y]! + u;
  const HALF = FIRST / (FIRST + FIRST);
  const cardModel = handCards(HANDS[0]!.file.elements)[0]!;
  const tagModel = (function find(els: readonly LayoutElement[]): LayoutElement { return els.find((el) => el.box !== undefined && !takesPress(el)) ?? find(els.flatMap((el) => el.children ?? [])); })(cardModel.children ?? []);
  const toolModel = handTools(HANDS[0]!.file.elements)[0]!;
  const flat = (model: LayoutElement, box: number[], children: LayoutElement[] = []): LayoutElement => { const { children: _none, ...rest } = structuredClone(model); return { ...rest, box, ...(children.length > 0 ? { children } : {}) }; };
  /** A card as wide as the plate and three plates high, its top `gap` under the plate's foot; with a tag `tag` over its edge where given. */
  const card = (gap: number, tag = 0): LayoutElement => flat(cardModel, [first.box![X]!, foot + gap, first.box![W]!, u + u + u], tag > 0 ? [flat(tagModel, [0, -tag, u, u])] : []);
  const cardFoot = (el: LayoutElement): number => el.box![Y]! + el.box![H]!;
  /** A tool `air` under a card's foot; `beside`: at the card's side, not under it. */
  const tool = (of: LayoutElement, air: number, beside = false): LayoutElement => flat(toolModel, beside ? [of.box![X]! + of.box![W]! + u, of.box![Y]!, u, u] : [of.box![X]!, cardFoot(of) + air, of.box![W]!, u]);
  /** The lessons' file: the first card's plate over a hand that begins `room` under its foot; `under`: the tools' plate, its top `under` over that card's foot. */
  function lessons(room: number, under?: number): Pick<LayoutFile, 'elements'> {
    const own = card(room);
    const plates = [structuredClone(first), ...(under === undefined ? [] : [{ ...structuredClone(tools), box: [first.box![X]!, cardFoot(own) - under, first.box![W]!, u] }])];
    return { elements: [...plates, own] };
  }
  const ONE: LessonNow = { ...BOTH, keys: [FIRST_CARD] };
  const plan = (due: LessonNow, hand: LayoutElement[], lesson: Pick<LayoutFile, 'elements'>, atFirst: Pick<LayoutFile, 'elements'> | null = lesson): { by: number; keys: string[] } => {
    const { by, plates } = handLessonPlan(due, handOf(...hand), lesson, atFirst);
    return { by, keys: shown(plates.map((p) => p.plate)) };
  };

  it('the pieces: the room of a lessons\' file is read from its plate\'s foot to where its cards begin', () => {
    expect(u).toBeGreaterThan(0);
    expect(handRoom(lessons(u))).toBe(u);
    expect(handRoom(lessons(u, 0))).toBe(u);
    expect(handRoom({ elements: [card(u)] }), 'no plate over the cards').toBeNull();
    expect(handRoom({ elements: [structuredClone(first)] }), 'no hand').toBeNull();
  });

  it('a hand that keeps the room is not moved; one nearer is moved down by what the room asks and no further; the tags over a card\'s edge are the card\'s', () => {
    const far = card(u + u);
    expect(plan(ONE, [far, tool(far, u)], lessons(u))).toEqual({ by: 0, keys: [FIRST_CARD] });
    const near = card(0);
    expect(plan(ONE, [near, tool(near, u + u)], lessons(u))).toEqual({ by: u, keys: [FIRST_CARD] });
    const half = card(u * HALF);
    expect(plan(ONE, [half, tool(half, u + u)], lessons(u))).toEqual({ by: u * HALF, keys: [FIRST_CARD] });
    // A tag half a plate over the card's edge: the hand begins at the tag.
    const tagged = card(u, u * HALF);
    expect(plan(ONE, [tagged, tool(tagged, u + u)], lessons(u))).toEqual({ by: u * HALF, keys: [FIRST_CARD] });
    // The air just as large as the room asks: the cards' foot comes to stand on the tool.
    expect(plan(ONE, [near, tool(near, u)], lessons(u))).toEqual({ by: u, keys: [FIRST_CARD] });
  });

  it('less air than the room asks: the whole air where that clears the plate of the cards and their tags; else nothing moves and no plate is laid', () => {
    const near = card(0);
    expect(plan(ONE, [near, tool(near, u * HALF)], lessons(u))).toEqual({ by: u * HALF, keys: [FIRST_CARD] });
    // The card's tag laps the plate by half a plate and the air is a quarter: no shift clears it.
    const lapped = card(0, u * HALF);
    expect(plan(ONE, [lapped, tool(lapped, u * HALF * HALF)], lessons(u))).toEqual({ by: 0, keys: [] });
    // The air is as large as the lap: the tag comes to touch the plate and the plate stands, nearer than at Text 100.
    expect(plan(ONE, [lapped, tool(lapped, u * HALF)], lessons(u))).toEqual({ by: u * HALF, keys: [FIRST_CARD] });
  });

  it('no tool under the cards: no air, nothing moves; the plate stands where it is clear as carried', () => {
    const near = card(0);
    expect(plan(ONE, [near, tool(near, 0, true)], lessons(u))).toEqual({ by: 0, keys: [FIRST_CARD] });
    const lapped = card(0, u * HALF);
    expect(plan(ONE, [lapped, tool(lapped, 0, true)], lessons(u))).toEqual({ by: 0, keys: [] });
    expect(plan(ONE, [near], lessons(u))).toEqual({ by: 0, keys: [FIRST_CARD] });
  });

  it('the two plates together where both keep their room; else the first card\'s alone (the owner\'s PICK), the hand moved for it alone', () => {
    // The tools' plate lies a plate under the foot of the lessons' own hand, which begins a plate under the first card's.
    const lesson = lessons(u, -u);
    const fits = card(u);
    expect(plan(BOTH, [fits, tool(fits, u + u + u)], lesson)).toEqual({ by: 0, keys: [FIRST_CARD, CARD_TOOLS] });
    const near = card(0);
    expect(plan(BOTH, [near, tool(near, u + u + u + u)], lesson)).toEqual({ by: u, keys: [FIRST_CARD, CARD_TOOLS] });
    // A hand as near and a plate and a half longer: moved by the room, its foot would lie in the tools' plate. The first card's alone.
    const long = flat(cardModel, [near.box![X]!, near.box![Y]!, near.box![W]!, near.box![H]! + u + u * HALF]);
    expect(plan(BOTH, [long, tool(long, u + u + u + u)], lesson)).toEqual({ by: u, keys: [FIRST_CARD] });
  });

  it('up only where the lessons\' own hand begins higher, no higher than it begins and no nearer the plate over it than at Text 100', () => {
    // The lessons' own hand begins a plate under the first card's plate; the tools' plate touches its foot.
    const lesson = lessons(u, 0);
    // A hand that begins half a plate lower and is as long: its foot lies half a plate in the tools' plate. Up by the half.
    const low = card(u + u * HALF);
    expect(plan(BOTH, [low, tool(low, u + u)], lesson)).toEqual({ by: -u * HALF, keys: [FIRST_CARD, CARD_TOOLS] });
    // A hand that begins where the lessons' own does and is half a plate longer: up would begin higher than the lessons' own hand. The first card's alone, nothing moved.
    const long = flat(cardModel, [first.box![X]!, foot + u, first.box![W]!, u + u + u + u * HALF]);
    expect(plan(BOTH, [long, tool(long, u + u)], lesson)).toEqual({ by: 0, keys: [FIRST_CARD] });
    // The tools' plate alone (the second hand's lesson), over a hand whose foot lies in it: up, to where the lessons' own hand begins and no higher.
    const second = { elements: [{ ...structuredClone(tools), box: [first.box![X]!, cardFoot(card(u)), first.box![W]!, u] }, card(u)] };
    expect(plan(TOOLS, [low, tool(low, u + u)], second, null)).toEqual({ by: -u * HALF, keys: [CARD_TOOLS] });
    const lower = card(u + u + u);
    expect(plan(TOOLS, [lower, tool(lower, u + u)], second, null), 'a hand two plates lower comes up two plates, to where the lessons\' own begins').toEqual({ by: -(u + u), keys: [CARD_TOOLS] });
    expect(plan(TOOLS, [long, tool(long, u + u)], second, null), 'a hand that begins where the lessons\' own does and is longer goes no higher: no plate').toEqual({ by: 0, keys: [] });
  });

  it('no file of Text 100 (the built page that does not hold it): no plate over the cards is laid and nothing moves', () => {
    const near = card(0);
    expect(plan(ONE, [near, tool(near, u + u)], lessons(u), null)).toEqual({ by: 0, keys: [] });
    const far = card(u + u);
    expect(plan(ONE, [far, tool(far, u)], lessons(u), null)).toEqual({ by: 0, keys: [] });
  });

  it('what stands as high as the hand moves with it; a moved hand meets nothing of its file anew', () => {
    const near = card(0);
    // A pane as high as the card, beside it: the hand's own, it bounds nothing.
    const pane = flat(tagModel, [near.box![X]! + near.box![W]! + u, near.box![Y]!, u, near.box![H]!]);
    expect(plan(ONE, [near, pane, tool(near, u + u)], lessons(u))).toEqual({ by: u, keys: [FIRST_CARD] });
    // Something that takes no press, half a plate under the card: the hand would come to lie on it. Nothing moves; the plate stands as carried (it is clear), nearer than at Text 100.
    const panel = flat(tagModel, [near.box![X]!, cardFoot(near) + u * HALF, u, u * HALF]);
    expect(plan(ONE, [near, panel, tool(near, u + u)], lessons(u))).toEqual({ by: 0, keys: [] });
  });

  it('no lesson, no file: nothing; a file with no card is not moved and its plates are those that stand clear', () => {
    expect(handLessonPlan(null, handOf(card(0)), lessons(u), lessons(u))).toEqual({ by: 0, plates: [] });
    expect(handLessonPlan(ONE, null, lessons(u), lessons(u))).toEqual({ by: 0, plates: [] });
    expect(handLessonPlan(ONE, handOf(card(0)), null, null)).toEqual({ by: 0, plates: [] });
    expect(plan(BOTH, [], taught)).toEqual({ by: 0, keys: BOTH.keys });
  });
});

describe('the first hand\'s lessons: the part of a hand that a laid plate lies over (O2750; PICK H10, H11)', () => {
  // The plate is a carried one; a part is made here at its place, of its own lengths, and takes no press.
  const plate = structuredClone(plateOf(twoPlates().file, FIRST_CARD));
  const at = plate.box!;
  const part = (box: readonly number[], children: LayoutElement[] = []): LayoutElement => ({ name: 'a part made here', box: [...box], ...(children.length > 0 ? { children } : {}) });
  const under = [at[X]!, at[Y]! + at[H]!, at[W]!, at[H]!];
  const corner = [at[X]! - at[X]!, at[Y]! - at[Y]!, at[W]!, at[H]!];

  it('a part of the list in the plate\'s place is the part itself; one that only touches the plate is not met', () => {
    const [met, clear] = [part(at), part(under)];
    expect(takesPress(met), 'the part takes no press').toBe(false);
    expect(underLesson([clear, met], [plate], met)).toBe(met);
    expect(underLesson([clear, met], [plate], clear)).toBeNull();
  });

  it('a part laid in a frame of the list: the frame is what a plate lies over (PICK H11), where the plate meets the part or the frame alone', () => {
    const inner = part(corner);
    const frame = part(at, [inner]);
    expect(underLesson([part(under), frame], [plate], inner)).toBe(frame);
    // The part itself lies one height under the plate, in a frame the plate meets: an empty frame under the plate is met still.
    const low = part([corner[X]!, corner[Y]! + at[H]!, at[W]!, at[H]!]);
    const tall = part([at[X]!, at[Y]!, at[W]!, at[H]! + at[H]!], [low]);
    expect(underLesson([tall], [plate], low)).toBe(tall);
    // A frame that stands under the plate with its part: neither is met.
    const away = part(corner);
    expect(underLesson([part(under, [away])], [plate], away)).toBeNull();
  });

  it('none where the part is hidden or its frame is, where it is not of the list, where the hand names none, or where no plate is laid', () => {
    const hidden: LayoutElement = { ...part(at), hidden: true };
    expect(underLesson([hidden], [plate], hidden)).toBeNull();
    const inner = part(corner);
    expect(underLesson([{ ...part(at, [inner]), hidden: true }], [plate], inner)).toBeNull();
    const met = part(at);
    expect(underLesson([part(under)], [plate], met)).toBeNull();
    expect(underLesson([met], [plate], undefined)).toBeNull();
    expect(underLesson([met], [], met)).toBeNull();
  });

  it('any plate of those laid counts, and the asking changes nothing', () => {
    const met = part(at);
    const list = [part(under), met];
    const before = structuredClone(list);
    const other: LayoutElement = { ...structuredClone(plate), box: [at[X]!, at[Y]! - at[H]! - at[H]!, at[W]!, at[H]!] };
    expect(underLesson(list, [other, plate], met)).toBe(met);
    expect(underLesson(list, [other], met)).toBeNull();
    expect(list).toEqual(before);
  });
});

describe('the first hand\'s lessons: the lesson by which the cards of a frame are moved (O2751; PICK H12)', () => {
  const NONE = FIRST - FIRST;
  /** A frame of a swap: `share` of it done (none: the cards before are drawn; whole: the new ones are laid). */
  const swapAt = (share: number): Given['handMoment'] => ({ name: 'swap', before: [], parts: { swap: share } }) as unknown as Given['handMoment'];
  /** A frame of a choice: no swap, the cards before drawn. */
  const choice = { name: 'choice', before: [], parts: { swap: null } } as unknown as Given['handMoment'];
  /** How far a carried hand is moved on a state and what the app gives; the elements after it. */
  const moved = (of: Carried, state: State, ui: RunUi): { by: number; elements: LayoutElement[] } => { const elements = structuredClone(of.file.elements); return { by: lowerHandForLesson(elements, of.file, state, ui), elements }; };
  const seenAll = [FIRST_CARD, CARD_TOOLS];
  /** A hand after the lessons': the state holds no lesson. */
  const later = (): State => hand(FIRST + FIRST + FIRST);

  it('the state of a later hand with every lesson seen moves no carried hand, and the first hand\'s lessons move some', () => {
    for (const of of HANDS) expect(moved(of, later(), given(seenAll)).by, of.name).toBe(NONE);
    for (const { state, seen } of DUE) expect(HANDS.some((of) => moved(of, state(), given(seen)).by !== NONE)).toBe(true);
  });

  for (const { due, state, seen } of DUE) {
    it(`${due.keys.join(' and ')} was due on the hand the cards come from: on a frame that draws the cards before, every carried hand stands as that hand stood, whatever the state holds`, () => {
      for (const of of HANDS) for (const moment of [swapAt(NONE), choice]) {
        const stood = moved(of, state(), given(seen));
        // The rules hold a later hand and the account has seen the lessons: the app's word moves the going cards.
        expect(moved(of, later(), given(seenAll, { handMoment: moment, handLessonBefore: due })), of.name).toEqual(stood);
        // The same on the hand's own state.
        expect(moved(of, state(), given(seen, { handMoment: moment, handLessonBefore: due })), of.name).toEqual(stood);
      }
    });

    it(`${due.keys.join(' and ')} due on the hand the state holds, none on the hand the cards come from: on a frame that draws the cards before no carried hand is moved`, () => {
      for (const of of HANDS) for (const moment of [swapAt(NONE), choice]) {
        expect(moved(of, state(), given(seen, { handMoment: moment, handLessonBefore: null })), of.name).toEqual({ by: NONE, elements: of.file.elements });
      }
    });

    it(`${due.keys.join(' and ')} due on the hand the state holds: on a frame that lays the new cards, at rest, with no moment, with no word of the app and with no lesson facts the state is read`, () => {
      const rest = { name: 'rest', before: null, parts: { swap: null } } as unknown as Given['handMoment'];
      for (const of of HANDS) {
        const stood = moved(of, state(), given(seen));
        // The new cards are laid: the word of the hand before is not read.
        expect(moved(of, state(), given(seen, { handMoment: swapAt(FIRST), handLessonBefore: null })), of.name).toEqual(stood);
        expect(moved(of, later(), given(seenAll, { handMoment: swapAt(FIRST), handLessonBefore: due })).by, of.name).toBe(NONE);
        // At rest and with no moment.
        expect(moved(of, state(), given(seen, { handMoment: rest, handLessonBefore: null })), of.name).toEqual(stood);
        expect(moved(of, state(), given(seen, { handLessonBefore: null })), of.name).toEqual(stood);
        // The cards before are drawn and the app says nothing of their hand (a core that counts no lesson of it).
        expect(moved(of, state(), given(seen, { handMoment: swapAt(NONE) })), of.name).toEqual(stood);
        // No lesson facts (a ride played back): nothing is moved, whatever is said.
        expect(moved(of, state(), { ...bare(), handMoment: swapAt(NONE), handLessonBefore: due } as RunUi).by, of.name).toBe(NONE);
      }
    });
  }
});

describe('the first hand\'s lessons: what the account has seen when a hand is gone (l.907)', () => {
  const second = FIRST + FIRST;
  it('while the hand stands nothing is over; what is laid on any of its steps is kept, each once', () => {
    const one = handLessonsAfter(null, hand(FIRST), [FIRST_CARD]);
    expect(one).toEqual({ over: [], now: { handNo: FIRST, keys: [FIRST_CARD] } });
    // A step on which nothing is laid (the Banish prompt over the hand): what was laid is the hand's still.
    const two = handLessonsAfter(one.now, hand(FIRST), []);
    expect(two).toEqual({ over: [], now: { handNo: FIRST, keys: [FIRST_CARD] } });
    const three = handLessonsAfter(two.now, hand(FIRST), [FIRST_CARD, CARD_TOOLS]);
    expect(three).toEqual({ over: [], now: { handNo: FIRST, keys: [FIRST_CARD, CARD_TOOLS] } });
  });
  it('the hand closed: the lessons laid on it are over on that step, and nothing is kept', () => {
    const before: HandLessons = { handNo: FIRST, keys: [FIRST_CARD, CARD_TOOLS] };
    expect(handLessonsAfter(before, field(), [])).toEqual({ over: [FIRST_CARD, CARD_TOOLS], now: null });
  });
  it('the next hand of a chain in its place: the first hand\'s are over on that step, and the next hand\'s are kept from it', () => {
    const before: HandLessons = { handNo: FIRST, keys: [FIRST_CARD] };
    expect(handLessonsAfter(before, hand(second), [CARD_TOOLS])).toEqual({ over: [FIRST_CARD], now: { handNo: second, keys: [CARD_TOOLS] } });
  });
  it('a hand on which nothing was laid marks nothing; no hand before and none now: nothing', () => {
    expect(handLessonsAfter({ handNo: FIRST, keys: [] }, field(), [])).toEqual({ over: [], now: null });
    expect(handLessonsAfter(null, field(), [])).toEqual({ over: [], now: null });
  });
  it('the ride ended under the hand: nothing is marked', () => {
    const ended = field();
    // The rule reads that the ride has ended, and nothing of how.
    ended.run.end = { route: 'death' } as Partial<NonNullable<State['run']['end']>> as State['run']['end'];
    expect(handLessonsAfter({ handNo: FIRST, keys: [FIRST_CARD] }, ended, [])).toEqual({ over: [], now: null });
  });
});

describe('the lessons\' files are as the helper reads them', () => {
  it('the hands\' screen is the flow\'s, and every carried file of it says so', () => {
    expect(HAND_SCREEN).toBe(HAND_STANDARD.id);
    for (const of of HANDS) expect(of.file.screen_id, of.name).toBe(HAND_SCREEN);
    for (const of of PROMPTS) expect(of.file.screen_id, of.name).not.toBe(HAND_SCREEN);
  });
  it('every plate of a hand\'s lesson lies in its file\'s own list, with a box of its own and no pin, and holds the first card\'s lesson or the tools\' and no other', () => {
    expect(TAUGHT.length).toBeGreaterThan(FIRST);
    for (const of of TAUGHT) {
      for (const { plate, lines } of platesOf(of.file.elements)) {
        expect(of.file.elements.includes(plate), `${of.name}: "${plate.name}" in the file's own list`).toBe(true);
        expect(plate.box, `${of.name}: "${plate.name}" has a box`).toBeDefined();
        expect(plate.pin, `${of.name}: "${plate.name}" is not pinned`).toBeUndefined();
        for (const line of lines) expect(BOTH.keys, `${of.name}: "${plate.name}"`).toContain(line.text_key);
      }
    }
  });
});
