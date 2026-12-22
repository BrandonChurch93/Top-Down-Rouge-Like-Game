// THE FIRST HAND'S LESSONS ON A REAL RIDE (row O1054 of the keeper's list, the half that stands: "the first
// hand's lesson not answered over level_up"; the yes of its owner, the screens app builder, Dec 10, 2026,
// 5:49 AM MT: "tests alone, ONE new file red first ... no file of src ... through the bound screen of level_up
// as the page composes it (tests/app/helpers.ts `composed(core)`), so the red sees a cure wherever it is laid,
// binder or core").
//
// THE PLAN (game-plan/SCREENS-run.md, Screen 15):
//  - l.889, (2): the first card's lesson is shown "on the first level-up hand";
//  - l.898: its words are `run.teach.first_card`, the tools' `run.teach.first_card_tools`;
//  - l.907: "The first-card and first-chest captions stay until that first hand or chest closes and do not
//    repeat once shown. The tools' lesson (`run.teach.first_card_tools`) stands on the first hand only where
//    the shape at that Text size holds both lessons ...; elsewhere it stands on the second hand. A hand that
//    does not hold the tools' plate is drawn without it, the lesson is not marked as shown, and it stands on
//    the next hand that holds it (LR497)."
//
//  - l.908: "On shapes with less room the caption stands on a plate in the nearest free band and covers no
//    card or button."
//
// HOW IT IS BUILT (the cure of the row, in the same head as this file's narrowing): no screen answers the
// lesson over a hand (src/ui/flow.ts, `lessonStands`); the hand's binder lays the plates of the lesson due, each
// a copy of the lessons' own element (src/ui/layouts/teach_captions/teach_first_hand_*, teach_second_hand_*) at
// its file's own place, and the app marks them when the hand is gone (src/ui/binders/first-hand-lesson.ts;
// src/ui/binders/level_up.ts; src/app/core.ts, `handLessonStep`). The chest's half is tests/app/chest-lesson.test.ts.
//
// WHAT THIS FILE HELD WHEN IT WAS RED (1bf65932) AND HOW IT IS NARROWED (PICK H1, the yes of the row's owner,
// Dec 10, 2026, 6:12 AM MT: "the plate at its file's own place only where it meets no card and no button of
// the hand's file as carried; else the hand without it and the lesson NOT marked (l.907); your red narrowed in
// the same head as you say, no list of shapes typed ... where the first card's and the tools' are one plate,
// they are marked together or not at all"): the lessons' files were composed over a hand that the hand's own
// files have since moved from, so in some windows at some Text sizes a plate at its own place would lie on a
// card. Where it held "the words stand wherever the file holds the plate", it now holds "the words stand
// exactly where the plate is laid", and what is laid is asked of the one rule that says it (`handLessonLaid`:
// the same answer the binder draws by and the app marks by; tests/ui/binders/first-hand-lesson.test.ts holds
// that rule against the files, box by box).
//
// WHAT IS HELD HERE, on the app's core at each window of the showcase and each Text size, a first ride from
// the Title ridden to its first hand and its second:
//  - THE WORDS STAND WHERE THE PLATE IS LAID, AND ONLY THERE: the first card's words are on the page as it is
//    composed while the first hand stands, from the step it takes a press and through it; the tools' words
//    stand beside them, never without them, and only where the window's file of the first hand holds both;
//  - THE PLATE COVERS NO CARD AND NO BUTTON (l.908): on the page as composed, every lesson plate that stands
//    meets the drawn box of no control, and the words that stand are on a plate;
//  - NOT MARKED WHILE IT STANDS, MARKED WHEN IT WAS DRAWN: no lesson is the account's while its hand stands
//    (`lessonsSeen`); on the step the hand is gone the lessons that were drawn on it are, and no other;
//  - THE SECOND HAND: the first card's words do not come again; the tools' stand there where they were not
//    drawn on the first hand and this hand's plate is laid; that hand closed, the lesson is the account's
//    where it was drawn on either hand;
//  - THE PAGE'S OWN WAY: a core that counts the Level Up moment as the page does (`handMoment: true`) shows
//    the first card's words on the step its gate opens, and marks it when the hand is gone;
//  - THE CURE IS NOT EMPTY: in one window at least the first card's lesson was drawn and marked, and the
//    tools' on one hand or the other.
// CONTROLS, which stood before the cure and stand after it: an account that has seen both lessons and a ride
// played back from its own record show no lesson on a hand and mark none, and the ride played back ends in the
// state of the ride that was ridden (the rules are not told of a lesson).
//
// The page is asked where the player reads it: the words of the screen showing, composed (`composed(core)`),
// whatever screen or binder lays them. What a file holds is read from the file (`holdsLesson`); no list of
// shapes is typed. No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { firstRideStart, stepHz } from '../../src/sim/index';
import type { HandOverlay } from '../../src/sim/contract/index';
import { handLessonLaid } from '../../src/ui/binders/first-hand-lesson';
import { CARD_TOOLS, FIRST, FIRST_CARD, HAND_MOMENTS, holdsLesson, platesOf, screens } from '../../src/ui/binders/teach_captions';
import { pctOf } from '../../src/ui/chest-extras';
import { hasLayout } from '../../src/ui/layouts';
import { FAMILIES, textScales } from '../../src/ui/window-rule';
import type { Rect } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { SEED, WINDOW_NAMES as NAMED, composed, handLimit, layoutFile, makeCore, presentHand, windowOf } from './helpers';
import { oweHand } from './next-hand';

/** The windows of the showcase (its list holds a note beside them). */
const WINDOW_NAMES = NAMED.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The screen whose files carry the lessons' plates. */
const LESSONS = screens[0];
const RIDE = 'menu.title.ride';
/** The first card of a hand, as the page names its press. */
const PICK = 'card:0';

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
/** Whether the hand that stands takes a press: the rules' gate is open, and the app's where it counts the Level Up moment (the hand at rest; tests/app/hand-wiring.test.ts). */
function takesPress(core: Core, hand: HandOverlay): boolean {
  const moment = core.ui().handMoment ?? null;
  return core.state()!.run.gateTick >= hand.inputFrom && (moment === null || moment.name === 'rest');
}
/** To a hand later than `after`, on the step it takes a press. */
function toHand(core: Core, after: number): HandOverlay {
  until(core, () => { const hand = handOf(core); return hand !== null && hand.handNo > after && takesPress(core, hand); }, `a hand after hand ${after} takes a press`);
  return handOf(core)!;
}
/** On to the step this hand stands no longer: by a press of its first card on a ride that is ridden, by the ride's own stored press on one played back. */
function close(core: Core, ridden: boolean): void {
  const no = handOf(core)!.handNo;
  if (ridden) expect(core.act(PICK), `the press of the first card of hand ${no}`).toBe('input');
  until(core, () => handOf(core)?.handNo !== no, `hand ${no} is gone`);
}

/** The words of the screen showing that a player can read, as the page composes them, each with its spaces made one. */
const read = (core: Core): string[] => composed(core).items.flatMap((item) => (item.kind === 'text' && item.alpha > 0 ? [item.text.replace(/\s+/g, ' ').trim()] : []));
/** Whether a lesson's words stand on the page now. */
const stands = (core: Core, key: string): boolean => read(core).includes(words(key));
/** Whether a lesson is the account's. */
const seen = (core: Core, key: string): boolean => (core.ui().lessonsSeen ?? []).includes(key);
/** Whether the window's file of a moment of the lessons, at the Text size the store holds, holds the plate of a lesson. */
function holds(core: Core, moment: string, key: string): boolean {
  const family = core.layout().family;
  if (!hasLayout(LESSONS, moment, family, core.store.textSizePct())) return false;
  const scale = textScales().find((s) => pctOf(s) === core.store.textSizePct()) ?? textScales()[0]!;
  return holdsLesson(layoutFile(LESSONS, moment, family, scale).elements, key);
}

/** The kit's part a lesson plate is drawn with, read from a file of the lessons (no name of it is typed here). */
const PLATE = platesOf(layoutFile(LESSONS, HAND_MOMENTS.first, FAMILIES[0], textScales()[0]!).elements)[0]!.plate.part!;
/** Whether two boxes of the page share some room. */
const laps = (a: Rect, b: Rect): boolean => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
/** The lesson plates the page shows now, and whether one of them meets the drawn box of a control (a card, a tool, any button). */
function plates(core: Core): { count: number; covers: boolean } {
  const page = composed(core);
  const shown = page.items.flatMap((item) => (item.kind === 'rect' && item.piece?.part === PLATE && item.alpha > 0 ? [item.rect] : []));
  return { count: shown.length, covers: shown.some((plate) => page.controls.some((control) => laps(plate, control.drawn))) };
}
/** The lessons whose plates the rule lays on the hand that stands (src/ui/binders/first-hand-lesson.ts): what the binder draws by and the app marks by. */
function laidOn(core: Core): string[] {
  const state = core.state() ?? null;
  return state === null ? [] : handLessonLaid(state, core.ui(), core.screen(), core.layout().family, core.store.textSizePct());
}

/**
 * One look at the page: the hand that stands, the lessons whose words stand, the lessons that are the account's,
 * the lessons whose plates the rule lays, how many lesson plates the page shows and whether one covers a control.
 */
interface Look { hand: number | null; card: boolean; tools: boolean; seenCard: boolean; seenTools: boolean; laid: string[]; plates: number; covers: boolean }
function look(core: Core): Look {
  const { count, covers } = plates(core);
  return {
    hand: handOf(core)?.handNo ?? null, card: stands(core, FIRST_CARD), tools: stands(core, CARD_TOOLS), seenCard: seen(core, FIRST_CARD), seenTools: seen(core, CARD_TOOLS),
    laid: laidOn(core), plates: count, covers,
  };
}

/** What a ride told from its start to the step its second hand is gone. */
interface Told {
  /** What the window's files hold: the first card's plate and the tools' on the first hand's file, the tools' on the second's. */
  files: { card: boolean; toolsFirst: boolean; toolsSecond: boolean };
  /** The first hand on the step it takes a press; a second of steps on; the step it is gone. */
  open: Look; on: Look; shut: Look;
  /** The second hand on the step it takes a press; the step it is gone. */
  next: Look; last: Look;
  /** The state's hash on that last step, and the ride's own record of itself there (its start, its presses, its steps). */
  hash: string | null;
  file: NonNullable<ReturnType<Core['replay']>>;
}
/** A ride that stands is taken through its first two hands: the first card pressed on each where it is ridden, its stored presses where it is played back. */
function tell(core: Core, ridden = true, present?: typeof presentHand): Told {
  const files = { card: holds(core, HAND_MOMENTS.first, FIRST_CARD), toolsFirst: holds(core, HAND_MOMENTS.first, CARD_TOOLS), toolsSecond: holds(core, HAND_MOMENTS.second, CARD_TOOLS) };
  const first = toHand(core, FIRST - 1);
  present?.(core);
  const open = look(core);
  for (let n = 0; n < stepHz(); n += 1) core.step();
  expect(handOf(core)?.handNo, 'the hand stands until a card is pressed').toBe(first.handNo);
  present?.(core);
  const on = look(core);
  close(core, ridden);
  const shut = look(core);
  // The second hand is owed by the test's hand, not waited for from the fight (./next-hand.ts; lb257, row O3780).
  oweHand(core);
  toHand(core, first.handNo);
  present?.(core);
  const next = look(core);
  close(core, ridden);
  return { files, open, on, shut, next, last: look(core), hash: core.stateHash(), file: core.replay()! };
}

/** A first ride from the Title at a window and a Text size, no step taken. */
function ride(window: string, scale: number): Core {
  const core = makeCore(window);
  core.setTextSize(pctOf(scale));
  core.act(RIDE);
  return core;
}
/** Each live ride is ridden once and read by every test of its window and Text size. */
const rides = new Map<string, Told>();
function told(window: string, scale: number): Told {
  const name = `${window} ${scale}`;
  if (!rides.has(name)) rides.set(name, tell(ride(window, scale), true, presentHand));
  return rides.get(name)!;
}

/** Every look of a ride, in its order. */
const looks = (ride: Told): Look[] => [ride.open, ride.on, ride.shut, ride.next, ride.last];

describe('the first hand\'s lessons stand on the page of a first ride (Screen 15 (2), l.907, l.908)', () => {
  for (const window of WINDOW_NAMES) for (const scale of textScales()) {
    describe(`${window} at ${scale}`, () => {
      it('the first card\'s words stand on the first hand where its plate is laid, from the step it takes a press and through it, and only there', () => {
        const { files, open, on } = told(window, scale);
        expect(open.hand, 'the first hand of the run').toBe(FIRST);
        expect(files.card, 'the window\'s file of the first hand holds the first card\'s plate').toBe(true);
        expect(open.card, `"${words(FIRST_CARD)}" on the page on the step the first hand takes a press, where its plate is laid`).toBe(open.laid.includes(FIRST_CARD));
        expect(on.card, `"${words(FIRST_CARD)}" on the page a second later, the hand still open`).toBe(open.card);
        expect(on.laid, 'what is laid does not change while the hand stands').toEqual(open.laid);
      });

      it('the tools\' words stand beside them where their plate is laid, never without them, and only where the first hand\'s file holds both plates', () => {
        const { files, open, on } = told(window, scale);
        expect(open.tools, `"${words(CARD_TOOLS)}" on the page on the step the first hand takes a press, where its plate is laid`).toBe(open.laid.includes(CARD_TOOLS));
        expect(on.tools, `"${words(CARD_TOOLS)}" on the page a second later`).toBe(open.tools);
        if (open.tools) expect([files.toolsFirst, open.card], 'the tools\' words stand only on a file that holds both plates, beside the first card\'s').toEqual([true, true]);
      });

      it('the plate covers no card and no button: every lesson plate on the page meets the drawn box of no control, and the words that stand are on a plate (l.908)', () => {
        for (const at of looks(told(window, scale))) {
          expect(at.covers, `a lesson plate meets a control on hand ${at.hand}`).toBe(false);
          expect(at.plates > 0, `a lesson plate stands on hand ${at.hand} where a lesson's words do, and nowhere else`).toBe(at.card || at.tools);
        }
      });

      it('no lesson is the account\'s while the first hand stands; on the step it is gone the lessons drawn on it are, and no other', () => {
        const { open, on, shut } = told(window, scale);
        expect([open.seenCard, open.seenTools, on.seenCard, on.seenTools], 'marked while the hand stands').toEqual([false, false, false, false]);
        expect(shut.hand, 'the first hand is gone').not.toBe(FIRST);
        expect(shut.card, 'the first card\'s words stay no longer than the first hand').toBe(false);
        expect(shut.seenCard, `${FIRST_CARD} is the account's on the step the first hand is gone where it was drawn, and only there`).toBe(open.card);
        expect(shut.seenTools, `${CARD_TOOLS} is the account's only where the first hand drew it`).toBe(open.tools);
      });

      it('the second hand: the first card\'s words do not come again; the tools\' stand where the first hand did not draw them and this hand\'s plate is laid; that hand gone, the lesson is the account\'s where it was drawn', () => {
        const { files, open, shut, next, last } = told(window, scale);
        expect(next.hand, 'a later hand').toBeGreaterThan(FIRST);
        expect(next.card, 'the first card\'s words on a later hand').toBe(false);
        // The tools' plate is held by one of the two hands' files in every window at every Text size.
        expect(files.toolsFirst || files.toolsSecond, 'the tools\' plate is held by the first hand\'s file or the second\'s').toBe(true);
        expect(next.tools, `"${words(CARD_TOOLS)}" on the page on the step the second hand takes a press, where its plate is laid`).toBe(next.laid.includes(CARD_TOOLS));
        if (next.tools) expect([open.tools, files.toolsSecond], 'the tools\' words stand on the second hand only where the first did not draw them and this hand\'s file holds their plate').toEqual([false, true]);
        expect(next.seenTools, `${CARD_TOOLS} is the account's by the second hand only where the first hand drew it, and is not marked while it stands`).toBe(open.tools);
        expect(last.tools, 'the tools\' words stay no longer than their hand').toBe(false);
        expect(last.seenCard, `${FIRST_CARD} stays as the first hand left it`).toBe(shut.seenCard);
        expect(last.seenTools, `${CARD_TOOLS} is the account's on the step its hand is gone, where it was drawn on either hand`).toBe(open.tools || next.tools);
      });
    });
  }

  it('the cure is not empty: in one window at least the first card\'s lesson was drawn and marked, and the tools\' on one hand or the other', () => {
    const all = WINDOW_NAMES.flatMap((window) => textScales().map((scale) => told(window, scale)));
    expect(all.some((ride) => ride.open.card && ride.shut.seenCard), 'the first card\'s lesson, drawn on a first hand and the account\'s after it').toBe(true);
    expect(all.some((ride) => (ride.open.tools || ride.next.tools) && ride.last.seenTools), 'the tools\' lesson, drawn on a hand and the account\'s after it').toBe(true);
  });
});

describe('the page\'s own way: a core that counts the Level Up moment (src/app/core.ts, `handMoment: true`)', () => {
  /** A first ride on such a core, to the step its first hand takes a press and to the step that hand is gone: each ridden once. */
  const ways = new Map<string, { first: number; open: Look; shut: Look }>();
  function way(window: string): { first: number; open: Look; shut: Look } {
    if (!ways.has(window)) {
      const core = createCore({ window: windowOf(window), seed: SEED, handMoment: true });
      core.act(RIDE);
      const first = toHand(core, FIRST - 1).handNo;
      presentHand(core);
      const open = look(core);
      close(core, true);
      ways.set(window, { first, open, shut: look(core) });
    }
    return ways.get(window)!;
  }
  for (const window of WINDOW_NAMES) {
    it(`${window}: the first card's words stand on the step the gate of the first hand opens, where its plate is laid, on no card and no button, and the lesson is the account's when that hand is gone`, () => {
      const { first, open, shut } = way(window);
      expect(first).toBe(FIRST);
      expect(open.card, `"${words(FIRST_CARD)}" on the page on the step the first hand takes a press, where its plate is laid`).toBe(open.laid.includes(FIRST_CARD));
      expect(open.covers, 'a lesson plate meets a control').toBe(false);
      expect(open.seenCard, 'marked while the hand stands').toBe(false);
      expect(shut.seenCard, `${FIRST_CARD} is the account's on the step the first hand is gone where it was drawn, and only there`).toBe(open.card);
    });
  }
  it('in one window at least the first card\'s lesson was drawn so and marked', () => {
    expect(WINDOW_NAMES.some((window) => way(window).open.card && way(window).shut.seenCard)).toBe(true);
  });
});

describe('CONTROLS: no lesson where none is due, and the rules are not told of one', () => {
  /** No lesson's words on any look, and none marked that was not. */
  const none = (told: Told, marked: boolean): void => {
    for (const at of [told.open, told.on, told.shut, told.next, told.last]) {
      expect([at.card, at.tools], `hand ${at.hand}`).toEqual([false, false]);
      expect([at.seenCard, at.seenTools], `hand ${at.hand}`).toEqual([marked, marked]);
    }
  };

  for (const window of WINDOW_NAMES) {
    it(`${window}: the ride played back from its own record shows no lesson on its hands and marks none, and ends in the state of the ride that was ridden`, () => {
      const scale = textScales()[0]!;
      const live = told(window, scale);
      const again = makeCore(window);
      again.setTextSize(pctOf(scale));
      again.setPlayback(true);
      again.startRun(live.file.start, live.file.seed, live.file.capRow);
      again.queueInputs(live.file.inputs);
      const played = tell(again, false);
      none(played, false);
      expect(played.file.steps, 'the steps of the rules').toBe(live.file.steps);
      expect(played.hash).not.toBeNull();
      expect(played.hash, 'the same presses on the same steps: one state').toBe(live.hash);
    });

    it(`${window}: an account that has seen both lessons is shown none on the hands of its ride`, async () => {
      const saves = createSaves({ door: memoryDoor(new Map<string, string>()) });
      await saves.open();
      await saves.changeAccount((draft) => { draft.first_ride.push(FIRST_CARD, CARD_TOOLS); });
      const core = createCore({ window: windowOf(window), seed: SEED, saves });
      core.startRun(firstRideStart(), SEED, core.capRow());
      expect([seen(core, FIRST_CARD), seen(core, CARD_TOOLS)]).toEqual([true, true]);
      none(tell(core), true);
    });
  }
});

import { widths } from '../../src/ui/own-words';
import { handPicture } from './helpers';
import { RIDES_LOOP_MS } from '../ui/fit/patience';

// O2673 / H14: ordinary carried hand, no animation clock. The hand is
// owed by the same fixture as above. The surface models the synchronous
// return from a draw, not a GPU; preparation and credit are the core's.
describe('upright 100: the tools lesson belongs only to the submitted second hand', () => {
  for (const mode of ['visible', 'prepared only', 'covered during draw', 'stale'] as const) {
    it(mode + ': the account changes only when the hand closes', async () => {
      await widths();
      const store = new Map<string, string>();
      const saves = createSaves({ door: memoryDoor(store) });
      expect(await saves.open()).toMatchObject({ status: 'saved', local: 'new' });
      const core = createCore({ window: windowOf('phoneUpright'), seed: SEED, saves });
      const keys = (list: readonly string[]) => list.filter(k => k === FIRST_CARD || k === CARD_TOOLS);
      const account = (expected: string[]) => {
        expect(keys(core.ui().lessonsSeen ?? [])).toEqual(expected);
        expect(keys(saves.account().first_ride)).toEqual(expected);
      };
      core.setTextSize(100);
      core.act(RIDE);
      expect(toHand(core, FIRST - 1).handNo).toBe(FIRST);
      expect(laidOn(core)).toEqual([FIRST_CARD]);
      presentHand(core);
      account([]);
      close(core, true);
      account([FIRST_CARD]);

      expect(oweHand(core)).toBe(true);
      const hand = toHand(core, FIRST);
      expect([core.layout().family, core.store.textSizePct(), core.ui().handMoment ?? null,
        hand.handNo, hand.op, hand.cards.length, hand.cards.some(c => c.held)])
        .toEqual(['upright_phone', 100, null, FIRST + 1, 1, 3, false]);
      expect(laidOn(core)).toEqual([CARD_TOOLS]);
      const { page, frame } = handPicture(core);
      expect(frame).not.toBeNull();
      const host = page.items.filter(i => i.kind === 'rect' && i.piece?.part === PLATE && i.alpha > 0);
      expect(host).toHaveLength(1);
      const inside = (a: Rect, b: Rect) => a.width > 0 && a.height > 0 && a.x >= b.x && a.y >= b.y
        && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
      const plate = host[0]!.rect;
      expect(inside(plate, core.layout().safe)).toBe(true);
      expect(page.controls.some(c => laps(c.drawn, plate) || laps(c.hit, plate))).toBe(false);
      const clean = (v: string) => v.replace(/\s+/g, ' ').trim();
      const labels = page.items.flatMap(i => i.kind === 'text' && i.alpha > 0
        && clean(i.text) === words(CARD_TOOLS) ? [i] : []);
      expect(labels).toHaveLength(1);
      const label = labels[0]!;
      expect(label.color.alpha > 0 && label.sizePx > 0 && !label.ends && !label.fade
        && !label.clip && (label.fit ?? 1) === 1 && inside(label.rect, plate)).toBe(true);
      expect(clean((label.told ?? [label.text]).join(' '))).toBe(words(CARD_TOOLS));
      const ranges = page.depths?.filter(d => d.name === 'carried hand lesson/0/' + CARD_TOOLS) ?? [];
      expect(ranges).toHaveLength(1);
      const { from, to } = ranges[0]!;
      expect(page.items.slice(from, to).filter(i => i.kind === 'text')).toEqual([label]);
      expect(page.items.slice(to).some(i => i.alpha > 0 && laps(i.rect, label.rect))).toBe(false);
      account([FIRST_CARD]);

      // Return to the identical Text size, but never to this receipt's epoch.
      if (mode === 'stale') {
        core.setTextSize(125);
        expect(core.store.textSizePct()).toBe(125);
        core.setTextSize(100);
        expect(core.store.textSizePct()).toBe(100);
      }
      if (mode !== 'prepared only') {
        let visible = true, draws = 0;
        frame!.submit(page, {
          visible: () => visible,
          render(picture) {
            expect(picture).toBe(page);
            draws++;
            if (mode === 'covered during draw') visible = false;
            return picture;
          },
        });
        expect(draws).toBe(1);
      }
      expect(handOf(core)).toBe(hand);
      account([FIRST_CARD]);
      close(core, true);
      const expected = mode === 'visible' ? [FIRST_CARD, CARD_TOOLS] : [FIRST_CARD];
      account(expected);
      expect((await saves.retry()).saved).toBe(true);
      const reopened = createSaves({ door: memoryDoor(new Map(store)) });
      expect(await reopened.open()).toMatchObject({ status: 'saved', local: 'loaded' });
      expect(keys(reopened.account().first_ride)).toEqual(expected);
    }, RIDES_LOOP_MS);
  }
});

// Ordinary carried touch hand. The core seals the composed page and receives
// the surface's synchronous return. Neither preparing nor closing is a draw.
describe('iPad 100: both lessons on the first offered hand', () => {
  for (const mode of ['visible', 'prepared only', 'other picture', 'covered during draw', 'stale'] as const) {
    it(mode + ': only the exact visible return earns both at close', async () => {
      await widths();
      const core = makeCore('ipad');
      core.setTextSize(100);
      core.act(RIDE);
      const hand = toHand(core, FIRST - 1);
      expect([core.layout().family, core.window().touch, core.ui().lesson?.device,
        core.store.textSizePct(), core.ui().handMoment ?? null, hand.handNo, hand.op,
        hand.cards.length, hand.cards.some(c => c.held)]).toEqual(['ipad', true, 'touch', 100, null, FIRST, 1, 3, false]);
      const pair = [FIRST_CARD, CARD_TOOLS];
      const earned = () => (core.ui().lessonsSeen ?? []).filter(key => pair.includes(key));
      expect(earned()).toEqual([]);
      const { page, frame } = handPicture(core);
      expect(frame).not.toBeNull();
      const clean = (s: string) => s.replace(/\s+/g, ' ').trim();
      for (const [index, key] of pair.entries()) {
        const labels = page.items.flatMap(i => i.kind === 'text' && i.alpha > 0
          && clean(i.text) === words(key) ? [i] : []);
        expect(labels, key).toHaveLength(1);
        const label = labels[0]!;
        expect(label.color.alpha > 0 && label.sizePx > 0 && !label.ends && !label.fade).toBe(true);
        expect(clean((label.told ?? [label.text]).join(' '))).toBe(words(key));
        const ranges = page.depths?.filter(d => d.name === 'carried hand lesson/' + index + '/' + key) ?? [];
        expect(ranges).toHaveLength(1);
        const { from, to } = ranges[0]!;
        expect(page.items.slice(from, to).filter(i => i.kind === 'text')).toEqual([label]);
        expect(page.items.slice(to).some(i => i.alpha > 0 && laps(i.rect, label.rect))).toBe(false);
      }
      expect(core.handSubmittedPair()).toBe(false);
      if (mode === 'stale') {
        core.setTextSize(125);
        expect(core.store.textSizePct()).toBe(125);
        core.setTextSize(100);
        expect(core.store.textSizePct()).toBe(100);
      }
      if (mode !== 'prepared only') {
        const other = mode === 'other picture' ? composed(core) : null;
        if (other) expect(other).not.toBe(page);
        let visible = true, draws = 0;
        frame!.submit(page, {
          visible: () => visible,
          render(picture) {
            expect(picture).toBe(page);
            draws++;
            if (mode === 'covered during draw') visible = false;
            return other ?? picture;
          },
        });
        expect(draws).toBe(1);
      }
      expect(handOf(core)).toBe(hand);
      expect(core.handSubmittedPair()).toBe(mode === 'visible');
      expect(earned()).toEqual([]);
      close(core, true);
      expect(earned()).toEqual(mode === 'visible' ? pair : []);
      if (mode === 'visible') {
        expect(oweHand(core)).toBe(true);
        expect(toHand(core, FIRST).handNo).toBe(FIRST + 1);
        expect(core.handSubmittedPair()).toBe(false);
        expect([stands(core, FIRST_CARD), stands(core, CARD_TOOLS)]).toEqual([false, false]);
        expect(earned()).toEqual(pair);
      }
    }, RIDES_LOOP_MS);
  }
});

// The stock carried path, not the animated page. Inspect the sealed picture
// itself before asking the surface to return it; no keys go into submission.
describe('iPad 100: first-hand submission boundaries', () => {
  const pair = [FIRST_CARD, CARD_TOOLS];
  const earned = (core: Core) => (core.ui().lessonsSeen ?? []).filter(k => pair.includes(k));
  function first() {
    const core = makeCore('ipad');
    core.setTextSize(100);
    core.act(RIDE);
    until(core, () => handOf(core) !== null, 'first offer');
    expect([handOf(core)!.handNo, core.ui().lesson?.device, core.ui().handMoment ?? null,
      core.store.textSizePct(), core.layout().family]).toEqual([FIRST, 'touch', null, 100, 'ipad']);
    expect(earned(core)).toEqual([]);
    return core;
  }
  function picture(core: Core, expected: string[]) {
    const { page, frame } = handPicture(core);
    expect(frame).not.toBeNull();
    const clean = (s: string) => s.replace(/\s+/g, ' ').trim();
    for (const key of pair) {
      const labels = page.items.flatMap(i => i.kind === 'text' && i.alpha > 0
        && clean(i.text) === words(key) ? [i] : []);
      expect(labels, key).toHaveLength(expected.includes(key) ? 1 : 0);
      for (const t of labels) {
        expect(t.color.alpha > 0 && t.sizePx > 0 && !t.ends && !t.fade).toBe(true);
        expect(clean((t.told ?? [t.text]).join(' '))).toBe(words(key));
        expect(page.items.slice(page.items.indexOf(t) + 1).some(i => i.alpha > 0 && laps(i.rect, t.rect))).toBe(false);
      }
    }
    expect(laidOn(core)).toEqual(expected);
    return { page, frame: frame! };
  }
  function show({ page, frame }: ReturnType<typeof picture>) {
    let draws = 0;
    frame.submit(page, { visible: () => true, render(p) {
      expect(p).toBe(page);
      draws++;
      return p;
    } });
    expect(draws).toBe(1);
  }
  function finish(core: Core, expected: string[]) {
    expect(earned(core)).toEqual([]);
    expect(core.handSubmittedPair()).toBe(expected.length === 2);
    close(core, true);
    expect(earned(core)).toEqual(expected);
  }

  it('before the gate only the visible first advice earns; preparing both at the gate earns nothing more', async () => {
    await widths();
    const core = first(), hand = handOf(core)!;
    expect(core.state()!.run.gateTick).toBeLessThan(hand.inputFrom);
    show(picture(core, [FIRST_CARD]));
    expect(earned(core)).toEqual([]);
    expect(toHand(core, FIRST - 1)).toBe(hand);
    picture(core, pair);
    finish(core, [FIRST_CARD]);
  }, RIDES_LOOP_MS);

  for (const back of [false, true]) {
    it(back ? 'touch again: a fresh visible pair earns both' : 'keys: visible first advice alone earns', async () => {
      await widths();
      const core = first(), hand = toHand(core, FIRST - 1);
      const touch = picture(core, pair);
      core.setRideDevice('keys');
      expect(core.ui().lesson?.device).toBe('keys');
      show(picture(core, [FIRST_CARD]));
      expect(core.handSubmittedPair()).toBe(false);
      expect(earned(core)).toEqual([]);
      if (back) {
        core.handFocus(touch.page.controls.find(c => c.id === PICK)!);
        expect(core.ui().handFocus).toEqual({ card: 0 });
        expect(laidOn(core)).toEqual([FIRST_CARD]);
        core.handFocus(null);
        core.setRideDevice('touch');
        expect(core.ui().lesson?.device).toBe('touch');
        show(picture(core, pair));
      }
      expect(handOf(core)).toBe(hand);
      finish(core, back ? pair : [FIRST_CARD]);
    }, RIDES_LOOP_MS);
  }

  // Defensive surface probes, not claims about what the live renderer returns.
  for (const mode of ['hidden before draw', 'null return', 'wrong request'] as const) {
    it(mode + ': no first-hand credit', async () => {
      await widths();
      const core = first(), hand = toHand(core, FIRST - 1);
      const { page, frame } = picture(core, pair);
      const request = mode === 'wrong request' ? picture(core, pair).page : page;
      if (mode === 'wrong request') expect(request).not.toBe(page);
      let draws = 0, visible = mode !== 'hidden before draw';
      frame.submit(request, {
        visible: () => visible,
        render(p) {
          expect(p).toBe(request);
          draws++;
          visible = true;
          return mode === 'null return' ? null : page;
        },
      });
      expect(draws).toBe(1);
      expect(handOf(core)).toBe(hand);
      finish(core, []);
    }, RIDES_LOOP_MS);
  }

  it('the unsubmitted first offer returned on the next hand cannot earn either lesson', async () => {
    await widths();
    const core = first();
    toHand(core, FIRST - 1);
    const old = picture(core, pair);
    finish(core, []);
    expect(oweHand(core)).toBe(true);
    expect(toHand(core, FIRST).handNo).toBe(FIRST + 1);
    show(old);
    finish(core, []);
  }, RIDES_LOOP_MS);
});

import { settingNumber } from '../../src/data/index';

// H16: inspect the ordinary carried picture that the surface will actually return.
const sidewaysPair = [FIRST_CARD, CARD_TOOLS];
const sidewaysSeen = (core: Core) => (core.ui().lessonsSeen ?? []).filter(k => sidewaysPair.includes(k));

async function sidewaysOffer() {
  await widths();
  const core = makeCore('phoneSideways', showcase.seed);
  core.setTextSize(125);
  core.act(RIDE);
  const hand = toHand(core, FIRST - 1), ui = core.ui();
  expect([core.layout().family, core.window().touch, core.store.textSizePct(), ui.lesson?.device,
    ui.handMoment ?? null, ui.handMode, ui.handOpen, hand.handNo, hand.op, hand.cards.length, hand.cards.some(c => c.held)])
    .toEqual(['sideways_phone', true, 125, 'touch', null, 'pick', 0, FIRST, 1, 3, false]);
  const { page, frame } = handPicture(core);
  expect(frame).not.toBeNull();
  expect(laidOn(core)).toEqual(sidewaysPair);
  const hosts = page.items.filter(i => i.kind === 'rect' && i.piece?.part === PLATE && i.alpha > 0);
  expect(hosts).toHaveLength(1);
  const plate = hosts[0]!.rect, unit = core.layout().pxPerUnit;
  expect([plate.width, plate.height]).toEqual([566 * unit, 64 * unit]);
  expect(page.controls.some(c => laps(c.drawn, plate) || laps(c.hit, plate))).toBe(false);
  const clean = (s: string) => s.replace(/\s+/g, ' ').trim();
  for (const [index, key] of sidewaysPair.entries()) {
    const labels = page.items.flatMap(i => i.kind === 'text' && i.alpha > 0 && clean(i.text) === words(key) ? [i] : []);
    expect(labels, key).toHaveLength(1);
    const t = labels[0]!, r = t.rect;
    expect(t.color.alpha > 0 && t.sizePx > 0 && !t.ends && !t.fade && !t.clip && (t.fit ?? 1) === 1).toBe(true);
    expect(clean((t.told ?? [t.text]).join(' '))).toBe(words(key));
    expect(r.width > 0 && r.height > 0 && r.x >= plate.x && r.y >= plate.y
      && r.x + r.width <= plate.x + plate.width && r.y + r.height <= plate.y + plate.height).toBe(true);
    const ranges = page.depths?.filter(d => d.name === 'carried hand lesson/' + index + '/' + key) ?? [];
    expect(ranges).toHaveLength(1);
    const { from, to } = ranges[0]!;
    expect(page.items.slice(from, to).filter(i => i.kind === 'text')).toEqual([t]);
    expect(page.items.slice(to).some(i => i.alpha > 0 && laps(i.rect, r))).toBe(false);
  }
  expect(core.handSubmittedPair()).toBe(false);
  expect(sidewaysSeen(core)).toEqual([]);
  function submit(render = (p: typeof page) => p, visible = () => true) {
    let draws = 0;
    frame!.submit(page, { visible, render(p) {
      expect(p).toBe(page);
      draws++;
      return render(p);
    } });
    expect(draws).toBe(1);
  }
  function finish(expected: string[]) {
    expect(handOf(core)).toBe(hand);
    expect(core.handSubmittedPair()).toBe(expected.length === 2);
    expect(sidewaysSeen(core)).toEqual([]);
    close(core, true);
    expect(sidewaysSeen(core)).toEqual(expected);
  }
  return { core, page, submit, finish };
}

it('H16 sideways 125: visible returns earn both once at close and neither repeats on the next hand', async () => {
  const { core, submit, finish } = await sidewaysOffer();
  submit();
  expect(core.handSubmittedPair()).toBe(true);
  expect(sidewaysSeen(core)).toEqual([]);
  presentHand(core);
  finish(sidewaysPair);
  expect(oweHand(core)).toBe(true);
  expect(toHand(core, FIRST).handNo).toBe(FIRST + 1);
  expect(core.handSubmittedPair()).toBe(false);
  expect(look(core)).toMatchObject({ card: false, tools: false, plates: 0, laid: [] });
  expect(sidewaysSeen(core)).toEqual(sidewaysPair);
}, RIDES_LOOP_MS);

it('H16 sideways 125: preparing the shared plate earns neither lesson', async () => {
  const { finish } = await sidewaysOffer();
  finish([]);
}, RIDES_LOOP_MS);

it('H16 sideways 125: a plate hidden during the draw earns neither lesson', async () => {
  const { submit, finish } = await sidewaysOffer();
  let visible = true;
  submit(p => { visible = false; return p; }, () => visible);
  finish([]);
}, RIDES_LOOP_MS);

it('H16 sideways 125: returning another composition of the same hand earns neither lesson', async () => {
  const { core, page, submit, finish } = await sidewaysOffer();
  const other = composed(core);
  expect(other).not.toBe(page);
  submit(() => other);
  finish([]);
}, RIDES_LOOP_MS);

it('H16 sideways 125: restoring the Text size cannot revive a stale return', async () => {
  const { core, submit, finish } = await sidewaysOffer();
  core.setTextSize(100);
  expect(core.store.textSizePct()).toBe(100);
  core.setTextSize(125);
  expect(core.store.textSizePct()).toBe(125);
  submit();
  finish([]);
}, RIDES_LOOP_MS);

it('H16 sideways 125: holding a row to read neither picks a card nor earns a lesson', async () => {
  const { core, page, finish } = await sidewaysOffer();
  const row = page.controls.find(c => c.id === 'card:1')!;
  const inputs = JSON.stringify(core.replay()!.inputs);
  expect(core.handRest(row)).toBe(true);
  core.handRested(settingNumber('level_up_long_press_s'));
  expect(core.ui().handDetail).toEqual({ card: 1 });
  expect(look(core)).toMatchObject({ card: false, tools: false, plates: 0, laid: [] });
  const held = presentHand(core);
  expect(held.controls.find(c => c.id === row.id)?.hit).toEqual(row.hit);
  expect(core.handSubmittedPair()).toBe(false);
  expect(sidewaysSeen(core)).toEqual([]);
  expect(core.handLift()).toBe('read');
  expect(core.ui().handDetail).toBeNull();
  expect(core.ui().handOpen).toBe(0);
  expect(JSON.stringify(core.replay()!.inputs)).toBe(inputs);
  expect(laidOn(core)).toEqual(sidewaysPair);
  finish([]);
}, RIDES_LOOP_MS);
