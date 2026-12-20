// A LESSON OF THE HAND IS SHOWN FOR THE WHOLE OF ITS HAND AND MARKED, OR NOT SHOWN AT ALL (rows O2673 and
// O2747 of the keeper's list; the keeper's order of Dec 12, 2026, 8:01 AM MT, his pick 1229 (c): "the tools'
// words at Text 100 on the upright phone, shown in the entrance only, never at rest and never marked seen
// (rows O2673 and O2747): a failing test, one head over main e6621f0f, tests alone, in tests/app, a new file
// of yours; read first tests/app/first-hand-lesson-windows.test.ts and first-hand-lesson-strip.test.ts on
// main, so that it says what they do not").
//
// WHAT WAS SEEN (floor reader 3, LOT XT, ride 15, Dec 12, 2026, on the built page of main e6621f0f, a new
// save, Level 1, the upright phone of the showcase at Text 100): on the second hand of the ride and again on
// the third, the tools' lesson ("Reroll, Banish and Hold use charges. Skip is free.") stood on its plate
// through the first steps of the hand's entrance, was gone before the cards had come and was not there when
// the hand took a press; the account held it as seen after neither hand. So it comes again, for a part of a
// second, on every hand of the ride.
//
// THE PLAN (game-plan/SCREENS-run.md, Screen 15), l.907: "The first-card and first-chest captions stay until
// that first hand or chest closes and do not repeat once shown. The tools' lesson
// (`run.teach.first_card_tools`) stands on the first hand only where the shape at that Text size holds both
// lessons ...; elsewhere it stands on the second hand. A hand that does not hold the tools' plate is drawn
// without it, the lesson is not marked as shown, and it stands on the next hand that holds it (LR497)."
//
// WHAT THE FILES OF MAIN HOLD AND THIS ONE DOES NOT HOLD AGAIN: each of them reads a hand ON THE STEP IT TAKES
// A PRESS, and from there on.
//  - tests/app/first-hand-lesson-windows.test.ts (O2673): where the plates stand at rest, on no card and no
//    button, the room over the cards; its clause 2 names the upright phone at Text 100 an expected fail ("on
//    the second hand, short by 46": no plate at rest). "Nothing in this file reads `lessonsSeen`."
//  - tests/app/first-hand-lesson-strip.test.ts (O2750): the plate over no part of the hand but its ground,
//    "each read on the step it takes a press".
//  - tests/app/first-hand-lesson.test.ts (O1054): the words where the plate is laid, and marked when the hand
//    is gone, "from the step it takes a press and through it"; its part on the core that counts the Level Up
//    moment reads the first hand alone, on the step its gate opens.
//  - tests/app/first-hand-lesson-chain.test.ts (O2751): the cards through a pick.
// None of them reads a step of a hand's ENTRANCE. This file reads every one.
//
// WHAT IS HELD HERE, on a core that counts the Level Up moment as the page does (src/app/core.ts,
// `handMoment: true`), at each window of the showcase and each Text size, a first ride from the Title ridden
// through its first hand and its second, the page read as it is composed (`composed(core)`) ON EVERY STEP OF
// EACH HAND from the first step it stands to the step it takes a press and a second of steps on:
//  1. ONCE ON THE PAGE, A LESSON STAYS UNTIL ITS HAND TAKES A PRESS, AND THROUGH IT (l.907, "stay until that
//     first hand ... closes"): for the first card's lesson and for the tools', no step of a hand on which its
//     words are read is followed by a step of the same hand on which they are not. A hand "drawn without it"
//     shows it on no step; a hand that shows it shows it from the step it first stands. When in a hand's
//     entrance a lesson comes is not held: the cure's to say.
//  2. WHAT WAS SHOWN IS MARKED, WHAT WAS NOT IS NOT (l.907, "do not repeat once shown"; "drawn without it, the
//     lesson is not marked as shown"): on the step a hand is gone, a lesson is the account's exactly where its
//     words were read on a step of that hand or of the one before it.
//  3. THE TABLE: one row a window and a Text size, the red's and the cure's alike: for each hand and each
//     lesson the steps of the hand on which its words were read, and what the account held when it was gone.
//  4. NOT EMPTY: in one window at least a lesson stood on every step of a hand and was marked after it.
// The choice's frames after the press are not read: through a choice the hand BEFORE it is drawn, "and its
// lesson went with it" (src/ui/binders/level_up.ts, at `layFirstHandLesson`).
//
// A READING OF WHERE IT COMES FROM, not held here and its owner's to judge (the screens and app builder's): the
// hand's binder asks for the plates on the list AS IT IS BOUND FOR THE FRAME (src/ui/bound.ts hands the binder
// `file: copy` with `copy.elements`; src/ui/binders/level_up.ts lays the frame's parts into that list, then
// calls `layFirstHandLesson(elements, file, state, ui)`), where a card that the entrance has not yet lit takes
// no press and so meets no plate; the app asks the hand's file as carried (`handLessonLaid`), where it does.
//
// The page is asked where the player reads it: the words of the screen showing, composed, whatever lays them.
// No box, no step of the entrance and no list of windows is typed; no number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { stepHz } from '../../src/sim/index';
import type { HandOverlay } from '../../src/sim/contract/index';
import { CARD_TOOLS, FIRST, FIRST_CARD } from '../../src/ui/binders/teach_captions';
import { pctOf } from '../../src/ui/chest-extras';
import { textScales } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { SEED, WINDOW_NAMES as NAMED, presentHand, handLimit, windowOf } from './helpers';
import { oweHand } from './next-hand';

/** The windows of the showcase (its list holds a note beside them). */
const WINDOW_NAMES = NAMED.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const RIDE = 'menu.title.ride';
/** The first card of a hand, as the page names its press. */
const PICK = 'card:0';
/** The two lessons of the hand, in the order the plan names them, each with the name the messages give it. */
const LESSONS = [[FIRST_CARD, 'the first card\'s lesson'], [CARD_TOOLS, 'the tools\' lesson']] as const;
/** The hands of a first ride that are read: its first and the one after it. */
const HANDS = ['first', 'second'] as const;

/** The hand that stands open, or null. */
function handOf(core: Core): HandOverlay | null {
  const overlay = core.state()?.run.overlay ?? null;
  return overlay !== null && overlay.kind === 'hand' ? overlay : null;
}
/** Steps until `done` says so; throws past the limit. */
function until(core: Core, done: () => boolean, what: string): void {
  for (let n = 0; n < handLimit(); n += 1) { if (done()) return; core.step(); }
  throw new Error(`${what}: not in ${handLimit()} steps; the screen is ${JSON.stringify(core.screen())}`);
}
/** Whether the hand that stands takes a press: the rules' gate is open and the app's moment is the hand at rest (tests/app/hand-wiring.test.ts). */
function takesPress(core: Core, hand: HandOverlay): boolean {
  const moment = core.ui().handMoment ?? null;
  return core.state()!.run.gateTick >= hand.inputFrom && moment !== null && moment.name === 'rest';
}
/** The words of the screen showing that a player can read, as the page composes them, each with its spaces made one. */
const read = (core: Core): string[] => presentHand(core).items.flatMap((item) => (item.kind === 'text' && item.alpha > 0 ? [item.text.replace(/\s+/g, ' ').trim()] : []));
/** Whether a lesson is the account's. */
const seen = (core: Core, key: string): boolean => (core.ui().lessonsSeen ?? []).includes(key);

/** One step of a hand: the part of the Level Up moment that stood, and the lessons whose words were read on the page. */
interface Step { part: string; shown: string[] }
/** One hand of a ride. */
interface Hand {
  no: number;
  /** Every step from the first it stood to the step it took a press, and a second of steps on. */
  steps: Step[];
  /** Which of `steps` is the step it took a press. */
  rest: number;
  /** The lessons that were the account's on the step the hand was gone. */
  marked: string[];
}
/** The hand that stands is read on every step to its rest and a second on, then closed by a press of its first card. */
function readHand(core: Core): Hand {
  const no = handOf(core)!.handNo;
  const steps: Step[] = [];
  const now = (): void => {
    const said = read(core);
    steps.push({ part: core.ui().handMoment?.name ?? 'none', shown: LESSONS.map(([key]) => key).filter((key) => said.includes(words(key))) });
  };
  for (let n = 0; ; n += 1) {
    expect(handOf(core)?.handNo, `hand ${no} stands until a card is pressed`).toBe(no);
    now();
    if (takesPress(core, handOf(core)!)) break;
    if (n >= handLimit()) throw new Error(`hand ${no} takes no press in ${handLimit()} steps; the screen is ${JSON.stringify(core.screen())}`);
    core.step();
  }
  const rest = steps.length - 1;
  for (let n = 0; n < stepHz(); n += 1) { core.step(); expect(handOf(core)?.handNo, `hand ${no} stands until a card is pressed`).toBe(no); now(); }
  expect(core.act(PICK), `the press of the first card of hand ${no}`).toBe('input');
  until(core, () => handOf(core)?.handNo !== no, `hand ${no} is gone`);
  return { no, steps, rest, marked: LESSONS.map(([key]) => key).filter((key) => seen(core, key)) };
}
/** A first ride from the Title at a window and a Text size, on a core that counts the Level Up moment: its first hand and its second. */
function tell(window: string, scale: number): Hand[] {
  const core = createCore({ window: windowOf(window), seed: SEED, handMoment: true });
  core.setTextSize(pctOf(scale));
  core.act(RIDE);
  const hands: Hand[] = [];
  for (const name of HANDS) {
    const after = hands.length === 0 ? FIRST - 1 : hands[hands.length - 1]!.no;
    // The second hand is owed by the test's hand, not waited for from the fight (./next-hand.ts; lb257, row O3780).
    if (hands.length !== 0) oweHand(core);
    until(core, () => { const hand = handOf(core); return hand !== null && hand.handNo > after; }, `the ${name} hand of the ride stands`);
    hands.push(readHand(core));
  }
  expect(hands[0]!.no, 'the first hand of the run').toBe(FIRST);
  return hands;
}
/** Each ride is ridden once and read by every test of its window and Text size. */
const rides = new Map<string, Hand[]>();
function told(window: string, scale: number): Hand[] {
  const name = `${window} ${scale}`;
  if (!rides.has(name)) rides.set(name, tell(window, scale));
  return rides.get(name)!;
}

/** The steps of a hand on which a lesson's words were read, by their place in the hand (its first step is step 1). */
const shownOn = (hand: Hand, key: string): number[] => hand.steps.flatMap((step, i) => (step.shown.includes(key) ? [i + 1] : []));
/** A list of steps said short: `1-34`, `1-29, 45-109`, `none`. */
function runs(steps: readonly number[]): string {
  const out: string[] = [];
  for (let i = 0; i < steps.length; i += 1) {
    const from = steps[i]!;
    while (i + 1 < steps.length && steps[i + 1] === steps[i]! + 1) i += 1;
    out.push(from === steps[i] ? String(from) : `${from}-${steps[i]}`);
  }
  return out.length === 0 ? 'none' : out.join(', ');
}
/** What a hand's steps come to for a message and the table: how many, which takes the press, and the steps a lesson's words were read on. */
const said = (hand: Hand, key: string): string => `steps ${runs(shownOn(hand, key))} of ${hand.steps.length} (the press is taken on step ${hand.rest + 1})`;

describe('a lesson of the hand is shown for the whole of its hand and marked, or not shown at all (O2673, O2747; Screen 15 (2), l.907)', () => {
  for (const window of WINDOW_NAMES) for (const scale of textScales()) {
    describe(`${window} at ${scale}`, () => {
      it('1. once on the page a lesson stays until its hand takes a press, and through it: no step with its words is followed by a step of the same hand without them', () => {
        const hands = told(window, scale);
        hands.forEach((hand, h) => {
          for (const [key, name] of LESSONS) {
            const on = shownOn(hand, key);
            if (on.length === 0) continue;
            const left = hand.steps.findIndex((step, i) => i + 1 > on[0]! && !step.shown.includes(key));
            expect(left === -1 ? null : `gone on step ${left + 1} (the part "${hand.steps[left]!.part}")`, `${name} ("${words(key)}") on the ${HANDS[h]} hand: read on ${said(hand, key)}`).toBeNull();
          }
        });
      });

      it('2. what was shown is marked and what was not is not: on the step a hand is gone a lesson is the account\'s exactly where its words were read on a step of that hand or of the one before', () => {
        const hands = told(window, scale);
        hands.forEach((hand, h) => {
          for (const [key, name] of LESSONS) {
            const shown = hands.slice(0, h + 1).some((before) => shownOn(before, key).length > 0);
            expect(hand.marked.includes(key), `${name} (${key}) is the account's on the step the ${HANDS[h]} hand is gone; its words were read on ${hands.slice(0, h + 1).map((before, i) => `the ${HANDS[i]} hand's ${said(before, key)}`).join(' and on ')}`).toBe(shown);
          }
        });
      });
    });
  }

  it('3. the table: one row a window and a Text size', () => {
    for (const window of WINDOW_NAMES) for (const scale of textScales()) {
      const hands = told(window, scale);
      const row = hands.flatMap((hand, h) => LESSONS.map(([key, name]) => `the ${HANDS[h]} hand, ${name}: ${said(hand, key)}, ${hand.marked.includes(key) ? 'MARKED' : 'not marked'} when the hand is gone`));
      console.log(`ROW ${window} ${scale} | ${row.join(' | ')}`);
    }
    expect(rides.size, 'a ride for each window at each Text size').toBe(WINDOW_NAMES.length * textScales().length);
  }, RIDES_LOOP_MS);

  it('4. not empty: in one window at least a lesson stood on every step of a hand and was the account\'s after it', () => {
    const all = WINDOW_NAMES.flatMap((window) => textScales().map((scale) => told(window, scale)));
    expect(all.some((hands) => hands.some((hand) => LESSONS.some(([key]) => shownOn(hand, key).length === hand.steps.length && hand.marked.includes(key))))).toBe(true);
  }, RIDES_LOOP_MS);
});
