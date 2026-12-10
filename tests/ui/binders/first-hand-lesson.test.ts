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
//      can be due: what the binder's door lays is a copy of the lessons' own elements, each at its own place,
//      after the hand's own elements, which it leaves as they were; every plate laid meets no element of the
//      hand's file that takes a press (measured here by this test's own walk of the file); every lesson due
//      that is not laid has no plate in the lessons' file, or its plate meets one, or the lesson named before
//      it is not laid; and the app's door names the same lessons as the binder's lays.
//   4. THE BANISH PROMPT: nothing is laid on its files, and the app's door names nothing on its screen.
//   5. WHAT THE ACCOUNT HAS SEEN WHEN A HAND IS GONE: the lessons laid on any step of that hand, on the step it
//      stands no longer (the hand closed, or the next hand of a chain in its place), never while it stands,
//      never where the ride ended under it, and none where none was laid.
//   6. THE LESSONS' FILES ARE AS THE HELPER READS THEM: every plate of a hand's lesson lies in its file's own
//      list with a box of its own and no pin, and holds the first card's lesson or the tools' and no other;
//      the hands' screen is the flow's.
//   7. THE HELPER IS NOT EMPTY: on some carried hand the first card's plate is laid, on some the tools'.
// No number of the game, no box and no list of shapes is typed: every box is a carried file's own.
import '../fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { takesPress } from '../../../src/ui/compose';
import { HAND_SCREEN, firstHandLesson, handLessonLaid, handLessonPlates, handLessonsAfter, layFirstHandLesson } from '../../../src/ui/binders/first-hand-lesson';
import type { HandLessons } from '../../../src/ui/binders/first-hand-lesson';
import { CARD_TOOLS, FIRST, FIRST_CARD, HAND_MOMENTS, lessonsOf, platesOf, screens as LESSON_SCREENS } from '../../../src/ui/binders/teach_captions';
import type { LessonNow } from '../../../src/ui/binders/teach_captions';
import { pctOf } from '../../../src/ui/chest-extras';
import { HAND_STANDARD, freshRunUi } from '../../../src/ui/flow';
import type { RunUi } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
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
/** The lessons' file of a moment for the family and Text size of another carried file. */
const lessonFor = (of: Carried, moment: string): Carried | undefined => TAUGHT.find((c) => c.moment === moment && c.family === of.family && c.size === of.size);

/** What the app gives on a ride beside the rules' state: the lessons' facts and what the save has seen. */
type Given = RunUi & { lesson?: unknown; lessonsSeen?: readonly string[] };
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
    it(`${due.keys.join(' and ')} due: what is laid is the lessons' own, at its own place, on no card and no button; what is not laid has no plate or would lie on one; the app's door names what the binder's lays`, () => {
      for (const of of HANDS) {
        const lesson = lessonFor(of, due.moment)!.file;
        const elements = structuredClone(of.file.elements);
        const laid = layFirstHandLesson(elements, of.file, state(), given(seen));
        const what = `${of.name}, ${due.moment}`;
        // The hand's own elements stand as they were, and the plates are laid after them.
        expect(elements.slice(0, of.file.elements.length), what).toEqual(of.file.elements);
        expect(elements.slice(of.file.elements.length), what).toEqual(laid);
        // Each plate laid is a copy of an element of the lessons' own list: no part drawn that the file does not carry, and its box is the file's.
        const own = lesson.elements.map(carriedOf);
        for (const plate of laid) {
          expect(lesson.elements.includes(plate), `${what}: the plate laid is a copy, the file's own is not handed out`).toBe(false);
          expect(own, `${what}: "${plate.name}" is an element of the lessons' file`).toContainEqual(carriedOf(plate));
          expect(covers(plate.box!, of.file), `${what}: "${plate.name}" meets a card or a button`).toBe(false);
        }
        // The words shown are the lessons due and laid, in their order; a lesson not laid has no plate, or its plate would lie on a card or a button, or the lesson before it is not laid.
        const keys = shown(laid);
        expect(due.keys.slice(0, keys.length), what).toEqual(keys);
        const next = due.keys[keys.length];
        if (next !== undefined) {
          const plate = platesOf(lesson.elements).find((p) => p.lines.some((l) => l.text_key === next));
          expect(plate === undefined || covers(plate.plate.box!, of.file), `${what}: ${next} is not laid though its plate stands clear`).toBe(true);
        }
        // The app's door: the same lessons, read from the same files.
        expect(handLessonLaid(state(), given(seen), { id: HAND_SCREEN, moment: of.moment }, of.file.shape, pctOf(of.file.text_scale)), `${what}: the app's door`).toEqual(keys);
        // The carried files are not changed by the laying.
        expect(shown(lesson.elements.filter((el) => platesOf([el]).length > 0)), `${what}: the lessons' file stands as carried`).toEqual(lessonsOf(lesson.elements));
      }
    });
  }

  it('the helper is not empty: on some carried hand the first card\'s plate is laid, on some the tools\' beside it, on some the tools\' alone', () => {
    const laidOn = (at: (typeof DUE)[number]): string[][] => HANDS.map((of) => shown(layFirstHandLesson(structuredClone(of.file.elements), of.file, at.state(), given(at.seen))));
    expect(laidOn(DUE[0]!).some((keys) => keys.includes(FIRST_CARD))).toBe(true);
    expect(laidOn(DUE[0]!).some((keys) => keys.includes(CARD_TOOLS))).toBe(true);
    expect(laidOn(DUE[1]!).some((keys) => keys.includes(CARD_TOOLS))).toBe(true);
  });

  it('no lesson facts of the app, or both lessons the account\'s: nothing is laid on any carried hand, and the app\'s door names nothing', () => {
    for (const of of HANDS) for (const ui of [bare(), given([FIRST_CARD, CARD_TOOLS])]) {
      const elements = structuredClone(of.file.elements);
      expect(layFirstHandLesson(elements, of.file, hand(FIRST), ui), of.name).toEqual([]);
      expect(elements, of.name).toEqual(of.file.elements);
      expect(handLessonLaid(hand(FIRST), ui, { id: HAND_SCREEN, moment: of.moment }, of.file.shape, pctOf(of.file.text_scale)), of.name).toEqual([]);
    }
  });

  it('the Banish prompt (PICK H3): nothing is laid on a file of its screen, and the app\'s door names nothing on it', () => {
    expect(PROMPTS.length).toBeGreaterThan(FIRST);
    for (const of of PROMPTS) {
      const elements = structuredClone(of.file.elements);
      expect(layFirstHandLesson(elements, of.file, hand(FIRST), given()), of.name).toEqual([]);
      expect(elements, of.name).toEqual(of.file.elements);
      expect(handLessonLaid(hand(FIRST), given(), { id: BANISH, moment: of.moment }, of.file.shape, pctOf(of.file.text_scale)), of.name).toEqual([]);
    }
    // No moment, no file: nothing.
    expect(handLessonLaid(hand(FIRST), given(), { id: HAND_SCREEN, moment: null }, HANDS[0]!.file.shape, pctOf(HANDS[0]!.file.text_scale))).toEqual([]);
  });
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
