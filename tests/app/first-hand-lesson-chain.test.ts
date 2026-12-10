// THROUGH A PICK IN A CHAIN THE CARDS OF THE HAND BEFORE STAND WHERE THEY STOOD (row O2751 of the keeper's
// list: "through a choice in a chain the cards of the hand before are drawn by the plan of the hand that
// follows, so a moved hand can jump"; found beside row O2673, marked for the first ten minutes by the keeper,
// rev 255; its owner the screens and app builder. A failing test alone: no file of src is touched).
//
// THE PLAN: game-plan/SCREENS-run.md, Screen 15 (2), l.889, the first card's lesson stands "on the first
// level-up hand", the tools' beside it or on the next (l.907); research/round7/compose/KNOWN-ITEMS.md l.89, "the
// hand under a caption starts lower", which the hand's binder does by moving the cards as one
// (src/ui/binders/first-hand-lesson.ts `lowerHandForLesson`, row O2673; the move may be up where the lessons'
// file lays its hand higher than the hand's own). kit/addenda/037, the Level Up moment: through a swap's first
// half the cards laid are the cards BEFORE it, going out; from its half on the new hand's, coming in
// (src/ui/binders/hand-parts.ts `laysNew`); src/ui/hand-moment.ts `HandMomentNow.before`: "in a chain the
// rules hold the next hand already, and these are the hand the pick was made from".
//
// THE FAULT (MEASURED Dec 10, 2026, on the O2750 head 4435a925): the binder moves the hand by the lesson due
// on the hand THE RULES HOLD. On the frame of a pick in a chain the rules hold the next hand and the first
// hand's lessons are the account's, so the cards of the hand before, still drawn going out, are drawn at once
// where the NEXT hand's plan puts them: the whole hand jumps on the frame of the press, by as much as the two
// plans differ.
//
// HOW IT IS MEASURED, and no place is typed: on a frame, how far each card of the hand's own list stands from
// where the same frame lays it with no lesson facts of the app (`firstHandLesson`: "with no lesson facts of
// the app no lesson stands on a hand", so nothing is moved), down the file. Whatever else a frame does to a
// card (its fall, its pulse, its rise) it does to both alike, so what is left is the lesson's move alone.
//
// A CHAIN BY THE TEST'S HAND: a ride that earns two levels on one step leaves one hand owed behind the open one
// (src/sim/cards/index.ts `gainXp` queues one a level). 40 seeds of a first ride on the computer with a rider that
// stands still met none on their first three hands (MEASURED the same day), so the test owes one itself: one entry more in
// the rules' own queue, at the level after the open hand's and at the open hand's own cost, laid on the step
// the hand takes a press. The pick, the swap and the next hand are the rules' and the app's from there.
//
// WHAT IS HELD HERE, on the app's core as the live page makes it (it counts the Level Up moment), at each window
// of the showcase and each Text size, on a first ride from the Title:
//  1. THROUGH A PICK IN A CHAIN, from the first hand and from the second: on every frame that draws the cards
//     of the hand before, they stand as far from their plain place as they stood on the step that hand took
//     the press; on every frame that lays the new hand's cards, as far as that hand stands at rest.
//  2. THROUGH A PICK WITH NO HAND BEHIND (a guard, green today): on every frame of the choice the cards stand
//     as far from their plain place as on the step the hand took the press.
//  3. THE TABLE: one row a window and a Text size.
// NOT HELD HERE: where a plate stands and how far a hand is moved (tests/app/first-hand-lesson-windows.test.ts);
// a Skip, a Reroll and a Banish; what the account has seen (tests/app/first-hand-lesson.test.ts).
// No box, no name of a part and no list of windows is typed; no number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import type { HandOverlay } from '../../src/sim/contract/index';
import { handCards, laysNew } from '../../src/ui/binders/hand-parts';
import { FIRST } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { pctOf } from '../../src/ui/chest-extras';
import type { RunUi } from '../../src/ui/flow';
import type { LayoutFile } from '../../src/ui/layouts';
import { textScales } from '../../src/ui/window-rule';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { WINDOW_NAMES as NAMED, SEED, handLimit, layoutFile, windowOf } from './helpers';

/** The windows of the showcase (its list holds a note beside them). */
const WINDOW_NAMES = NAMED.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const RIDE = 'menu.title.ride';
/** The first card of a hand, as the page names its press. */
const PICK = 'card:0';
/** The hands a chain is picked from here: the first, which lays the first card's lesson, and the one after it, the tools'. */
const HANDS_PICKED = 2;
/** A move is told to this share of a file's unit: the rounding of the sums. Not a value of the game. */
const DUST = 100;
const Y = 1;

/** A page that counts the Level Up moment, as the live page does (src/app/core.ts `handMoment`), on a first ride. */
function page(window: string, scale: number): Core {
  const core = createCore({ window: windowOf(window), seed: SEED, handMoment: true });
  core.setTextSize(pctOf(scale));
  core.act(RIDE);
  return core;
}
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
/** Whether the frame that stands is a hand at rest that takes a press. */
function atRest(core: Core): boolean {
  const hand = handOf(core);
  return hand !== null && core.state()!.run.gateTick >= hand.inputFrom && core.ui().handMoment?.name === 'rest';
}
/** To a hand later than `after`, on the step it takes a press. */
function toHand(core: Core, after: number): HandOverlay {
  until(core, () => atRest(core) && handOf(core)!.handNo > after, `a hand after hand ${after} takes a press`);
  return handOf(core)!;
}
/** Whether this frame draws the cards of the hand before it (the binder's own rule, src/ui/binders/level_up.ts `bindHand`). */
function drawsBefore(core: Core): boolean {
  const moment = core.ui().handMoment ?? null;
  return moment !== null && moment.before !== null && !laysNew(moment.parts);
}

/** Where each card of the hand's own list stands on this frame, down the file (`lessons` false: with no lesson facts of the app). */
function cardsAt(core: Core, lessons: boolean): number[] {
  const lay = core.layout();
  const scale = textScales().find((s) => pctOf(s) === core.store.textSizePct()) ?? textScales()[0]!;
  const screen = core.screen();
  const file = layoutFile(screen.id, screen.moment ?? screen.id, lay.family, scale);
  const sibling = (moment: string): LayoutFile | null => { try { return layoutFile(screen.id, moment, lay.family, scale); } catch { return null; } };
  const said: RunUi & { lesson?: unknown } = { ...core.ui() };
  if (!lessons) delete said.lesson;
  const list = bound(screen.id, file, core.state(), said, true, sibling, core.view());
  return handCards(list.elements).filter((el) => list.elements.includes(el) && el.box !== undefined).map((el) => el.box![Y]!);
}
/**
 * HOW FAR THE LESSONS MOVE THE HAND ON THIS FRAME: each card's place under the lessons less its place without
 * them, the different answers in the cards' order (one where the hand is moved as one; none moved: nothing).
 */
function moved(core: Core): number[] {
  const under = cardsAt(core, true);
  const plain = cardsAt(core, false);
  expect(under.length, 'the frame lays as many cards under the lessons as without them').toBe(plain.length);
  expect(under.length, 'the frame lays a card').toBeGreaterThan(0);
  return [...new Set(under.map((y, n) => Math.round((y - plain[n]!) * DUST) / DUST))];
}

/** One frame through a pick: the part of the moment, whether it draws the cards before, and the lessons' move on it. */
interface Frame { part: string; before: boolean; moved: number[] }
/** A pick of a hand, frame by frame, to the frame the page comes to rest (the next hand's, or the field's). */
interface Picked { hand: number; rest: number[]; frames: Frame[]; next: number[] | null }
function pick(core: Core, chained: boolean): Picked {
  const hand = handOf(core)!;
  const rest = moved(core);
  // THE CHAIN, BY THE TEST'S HAND: one hand more is owed behind this one, as two levels earned on one step leave it.
  if (chained) core.state()!.xp.handQueue.push({ level: hand.level + 1, cost: hand.cost });
  expect(core.act(PICK), `the press of the first card of hand ${hand.handNo}`).toBe('input');
  // The press is played from the page's next step on: until it the frame is still the hand at rest.
  expect(core.step(), 'the page steps on after the press').toBe(true);
  const frames: Frame[] = [];
  until(core, () => {
    const open = handOf(core);
    if (open === null || atRest(core)) return true;
    frames.push({ part: core.ui().handMoment?.name ?? 'none', before: drawsBefore(core), moved: moved(core) });
    return false;
  }, `the pick of hand ${hand.handNo} is played out`);
  const open = handOf(core);
  if (chained) expect(open?.handNo, `a chain: the hand after hand ${hand.handNo} stands at rest`).toBe(hand.handNo + 1);
  else expect(open, `no hand stands behind hand ${hand.handNo}`).toBeNull();
  return { hand: hand.handNo, rest, frames, next: open === null ? null : moved(core) };
}

/** What a first ride told, for a window at a Text size. */
interface Told { chain: Picked[]; plain: Picked }
function tell(window: string, scale: number): Told {
  const chained = page(window, scale);
  expect(toHand(chained, FIRST - 1).handNo, 'the first hand of the run').toBe(FIRST);
  const chain: Picked[] = [];
  for (let n = 0; n < HANDS_PICKED; n += 1) chain.push(pick(chained, true));
  const alone = page(window, scale);
  toHand(alone, FIRST - 1);
  expect(alone.state()!.xp.handQueue.length, 'the first hand of this ride has none behind it').toBe(0);
  return { chain, plain: pick(alone, false) };
}
/** Each pair of rides is ridden once and read by every test of its window and Text size. */
const rides = new Map<string, Told>();
function told(window: string, scale: number): Told {
  const name = `${window} ${scale}`;
  if (!rides.has(name)) rides.set(name, tell(window, scale));
  return rides.get(name)!;
}
/** The frames of a pick whose cards do not stand as far from their plain place as `rest`, as "part frame: move". */
const off = (frames: readonly Frame[], rest: readonly number[]): string[] => frames.flatMap((frame, n) => (JSON.stringify(frame.moved) === JSON.stringify(rest) ? [] : [`${frame.part} ${n}: ${frame.moved.join(', ')}`]));

describe('through a pick in a chain the cards of the hand before stand where they stood (O2751; Screen 15 (2); KNOWN-ITEMS l.89)', () => {
  for (const window of WINDOW_NAMES) for (const scale of textScales()) {
    describe(`${window} at ${scale}`, () => {
      it('1. a pick in a chain, from the first hand and from the second: the cards of the hand before stand as that hand stood at rest, the new hand\'s as it stands at rest', () => {
        const { chain } = told(window, scale);
        for (const picked of chain) {
          expect(picked.frames.some((frame) => frame.before), `hand ${picked.hand}: the pick plays frames that draw the cards before it`).toBe(true);
          expect(picked.frames.some((frame) => !frame.before), `hand ${picked.hand}: the pick plays frames that lay the new hand`).toBe(true);
        }
        // Each pick: the frames that draw its cards going out, where the lessons move them otherwise than at its
        // rest; and the frames that lay the next hand, where the lessons move it otherwise than at its rest.
        const faults = chain.map((picked) => ({
          hand: picked.hand,
          rest: picked.rest,
          goingOut: off(picked.frames.filter((frame) => frame.before), picked.rest),
          next: picked.next,
          comingIn: off(picked.frames.filter((frame) => !frame.before), picked.next!),
        }));
        expect(faults, 'the frames of each pick on which the lessons move the cards drawn otherwise than at their own hand\'s rest').toEqual(faults.map((fault) => ({ ...fault, goingOut: [], comingIn: [] })));
      }, RIDES_LOOP_MS);

      it('2. a pick with no hand behind: the cards stand through the choice as the hand stood at rest', () => {
        const { plain } = told(window, scale);
        expect(plain.frames.length, 'the choice plays frames').toBeGreaterThan(0);
        expect(plain.frames.every((frame) => frame.before), 'every frame of the choice draws the cards of the hand picked from').toBe(true);
        expect({ rest: plain.rest, off: off(plain.frames, plain.rest) }, 'the frames of the choice where the lessons move the cards otherwise than at the hand\'s rest').toEqual({ rest: plain.rest, off: [] });
      }, RIDES_LOOP_MS);
    });
  }

  it('3. the table: one row a window and a Text size', () => {
    for (const window of WINDOW_NAMES) for (const scale of textScales()) {
      const { chain, plain } = told(window, scale);
      const row = chain.map((picked) => {
        const out = picked.frames.filter((frame) => frame.before);
        return `hand ${picked.hand} at rest moved ${picked.rest.join(', ')}; going out (${out.length} frames) moved ${[...new Set(out.map((frame) => frame.moved.join(', ')))].join(' / ')}; hand ${picked.hand + 1} at rest moved ${picked.next!.join(', ')}`;
      });
      console.log(`ROW ${window} ${scale} | ${row.join(' | ')} | no chain: the choice's ${plain.frames.length} frames moved ${[...new Set(plain.frames.map((frame) => frame.moved.join(', ')))].join(' / ')}`);
    }
    expect(rides.size, 'a pair of rides for each window at each Text size').toBe(WINDOW_NAMES.length * textScales().length);
  }, RIDES_LOOP_MS);
});
