// A LESSON'S PLATE LIES OVER NO PART OF THE HAND BUT ITS GROUND (row O2750 of the keeper's list: "at the first
// Level Up hand the first card's lesson plate lies over the build strip", found on a new save's first ride at
// the computer at Text 100; the lead's order of Dec 10, 2026, 11:56 AM MT, as its owner, the screens and app
// builder, gives it at 12:00 PM MT: "a fault of the first minute of play ... failing test first ..., the cure
// as its own commit. THE RED, a commit alone: on a first ride, every window at every Text size, no laid
// lesson's plate meets the drawn box of the build strip (or of any drawn part of the hand's file that is no
// card and no control: say which parts you count)").
//
// THE PLAN (game-plan/SCREENS-run.md, Screen 15): l.889, (2) the first card's lesson stands "on the first
// level-up hand"; l.908, the plate "covers no card or button" (tests/app/first-hand-lesson-windows.test.ts
// holds that clause, and that the plate stands at its file's own place: the plate "does not move or shrink",
// research/round7/compose/KNOWN-ITEMS.md l.89). The lessons' own files (src/ui/layouts/teach_captions/
// teach_first_hand_*, teach_second_hand_*) lay their hands with no build strip: the hand's files have since
// been given one, at the place where the lessons' plate stands (MEASURED on the carried files, Dec 10, 2026:
// on the two phones the plate's box begins where the strip's does and is as wide).
//
// WHICH PARTS ARE COUNTED, and no name of one is typed here: every element of the hand's own list as the
// hand's binder lays it for the page (src/ui/bound.ts `bound` on the hand's carried file, with what the app
// says), each composed alone as the page composes it, and of it everything drawn that is seen (an item of the
// page that is not clear). NOT COUNTED:
//  - the plates of the lessons themselves;
//  - an element that takes a press or holds a control: the cards with their tags, the tools, Pause (l.908;
//    clause 3 of tests/app/first-hand-lesson-windows.test.ts);
//  - THE PLATE'S OWN GROUND: an element named as one that the lessons' own file of that hand, in that window
//    at that Text size, lays under its plate (the field's stand-in, the layer that dims it, the upright phone's
//    panel behind the whole hand). The lessons' file is the plan's own picture of the hand under its lesson:
//    what the plate lies on there, it may lie on here.
// "Meets" is the drawn boxes sharing room, by more than the rounding of the page's sums.
//
// WHAT IS HELD HERE, on the app's core at each window of the showcase and each Text size, a first ride from the
// Title ridden to its first hand and its second, each read on the step it takes a press:
//  1. NO LESSON PLATE MEETS A COUNTED PART, on the first hand and on the second.
//  2. WHAT A LESSON TAKES FROM A HAND, IT TAKES FOR ITS PLATE ALONE: a part that the hand draws without its
//     lessons (the same step, bound with no lesson facts of the app: src/ui/binders/first-hand-lesson.ts
//     `firstHandLesson`, "with no lesson facts of the app no lesson stands on a hand") and does not draw under
//     them is a part a laid plate would meet, and no other. So a part that leaves a hand for a plate stands
//     again on the next hand that lays no plate over it (the owner's PICK of the cure, 12:00 PM MT: "on a hand
//     where a lesson's plate is laid and would meet the build strip, THE STRIP IS NOT DRAWN on that hand ...;
//     it stands again on the next hand that lays no plate over it"). A guard of the cure: it holds today, when
//     nothing leaves.
//  3. THE TABLE: one row a window and a Text size, the red's and the cure's alike.
// NOT HELD HERE: where a plate stands and whether it stands (tests/app/first-hand-lesson-windows.test.ts); what
// the account has seen (tests/app/first-hand-lesson.test.ts); a hand under the Banish prompt and the frames
// through a choice, where no plate is laid (src/ui/binders/first-hand-lesson.ts, PICK H3).
// No box, no name of a part and no list of windows is typed; no number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { Core } from '../../src/app/core';
import type { HandOverlay } from '../../src/sim/contract/index';
import { FIRST, HAND_MOMENTS, platesOf, screens } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { pctOf } from '../../src/ui/chest-extras';
import { compose, takesPress as pressable } from '../../src/ui/compose';
import type { Composed } from '../../src/ui/compose';
import type { RunUi } from '../../src/ui/flow';
import { hasLayout } from '../../src/ui/layouts';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { textScales } from '../../src/ui/window-rule';
import type { Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { WINDOW_NAMES as NAMED, handLimit, layoutFile, makeCore } from './helpers';
import { oweHand } from './next-hand';

/** The windows of the showcase (its list holds a note beside them). */
const WINDOW_NAMES = NAMED.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The screen whose files carry the lessons' plates. */
const LESSONS = screens[0];
const RIDE = 'menu.title.ride';
/** The first card of a hand, as the page names its press. */
const PICK = 'card:0';
/** Less than this of a file's unit is the rounding of the page's sums, not a plate over a part. Not a value of the game. */
const HAIR = 1 / 2;
const [X, Y, W, H] = [0, 1, 2, 3] as const;
/** A slot of the HUD's build rows and a piece that goes with it, as every file names them (src/ui/bind.ts `bindHud`). */
const ROW = /^(weapon|relic) slot \d+( .*)?$/;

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
/** Whether the hand that stands takes a press (the rules' gate is open, and the app's where it counts the Level Up moment). */
function takesPress(core: Core, hand: HandOverlay): boolean {
  const moment = core.ui().handMoment ?? null;
  return core.state()!.run.gateTick >= hand.inputFrom && (moment === null || moment.name === 'rest');
}
/** To a hand later than `after`, on the step it takes a press. */
function toHand(core: Core, after: number): HandOverlay {
  until(core, () => { const hand = handOf(core); return hand !== null && hand.handNo > after && takesPress(core, hand); }, `a hand after hand ${after} takes a press`);
  return handOf(core)!;
}
/** On to the step this hand stands no longer, by a press of its first card. */
function close(core: Core): void {
  const no = handOf(core)!.handNo;
  expect(core.act(PICK), `the press of the first card of hand ${no}`).toBe('input');
  until(core, () => handOf(core)?.handNo !== no, `hand ${no} is gone`);
}

/** The Text size the store holds, as the files name it. */
const scaleOf = (core: Core): number => textScales().find((s) => pctOf(s) === core.store.textSizePct()) ?? textScales()[0]!;
const meets = (a: readonly number[], b: readonly number[]): boolean => a[X]! < b[X]! + b[W]! && b[X]! < a[X]! + a[W]! && a[Y]! < b[Y]! + b[H]! && b[Y]! < a[Y]! + a[H]!;
/** Whether two drawn boxes share room, by more than `hair` of the page's pixels each way. */
const laps = (a: Rect, b: Rect, hair: number): boolean => Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x) > hair && Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y) > hair;

/**
 * THE PLATE'S OWN GROUND: the names of the elements that the lessons' file of a hand's moment, for this window
 * at this Text size, lays under a plate of its own (their boxes meet in the file's own list); none where the
 * build holds no such file.
 */
function groundOf(core: Core, moment: string): string[] {
  const family = core.layout().family;
  const scale = scaleOf(core);
  if (!hasLayout(LESSONS, moment, family, pctOf(scale))) return [];
  const file = layoutFile(LESSONS, moment, family, scale);
  const plates = platesOf(file.elements).map((p) => p.plate).filter((plate) => file.elements.includes(plate) && plate.box !== undefined);
  return file.elements.filter((el) => !plates.includes(el) && el.hidden !== true && el.box !== undefined && plates.some((plate) => meets(plate.box!, el.box!))).map((el) => el.name);
}

/** A part of the hand as laid for the page: an element of the hand's own list, and what the page draws of it, seen. */
interface Part { name: string; el: LayoutElement; rects: Rect[]; pressed: boolean }
/** The hand that stands, as its binder lays it for the page with what the app says (`lessons` false: with no lesson facts), each element of its own list composed alone. */
function laid(core: Core, lessons: boolean): { parts: Part[]; plates: Part[]; unit: number } {
  const lay = core.layout();
  const scale = scaleOf(core);
  const screen = core.screen();
  const file = layoutFile(screen.id, screen.moment ?? screen.id, lay.family, scale);
  const sibling = (moment: string): LayoutFile | null => { try { return layoutFile(screen.id, moment, lay.family, scale); } catch { return null; } };
  const said: RunUi & { lesson?: unknown } = { ...core.ui() };
  if (!lessons) delete said.lesson;
  const list = bound(screen.id, file, core.state(), said, true, sibling, core.view());
  const alone = (el: LayoutElement): Composed => compose({ ...list, elements: [el] }, lay, { overScene: true, words, nameOf, deviceScale: core.window().deviceScale, shut: core.shut });
  const own = platesOf(list.elements).map((p) => p.plate).filter((plate) => list.elements.includes(plate));
  const parts = list.elements.map((el): Part => {
    const page = el.hidden === true ? null : alone(el);
    return { name: el.name, el, rects: page === null ? [] : page.items.filter((item) => item.alpha > 0).map((item) => item.rect), pressed: pressable(el) || (page !== null && page.controls.length > 0) };
  });
  const plates = parts.filter((part) => own.includes(part.el));
  // The page's unit: how many of its pixels a unit of the files is, read from a plate as drawn where one is.
  const first = plates.find((plate) => plate.rects.length > 0 && plate.el.box !== undefined);
  const unit = first === undefined ? core.window().deviceScale : Math.max(...first.rects.map((rect) => rect.width)) / first.el.box![W]!;
  return { parts: parts.filter((part) => !own.includes(part.el)), plates, unit };
}

/** One look at a hand of the page. */
interface Look {
  hand: number;
  /** How many lesson plates the hand lays. */
  plates: number;
  /** The counted parts a lesson plate meets, by name. */
  met: string[];
  /** The parts the hand draws without its lessons and not under them, by name; and those of them that no laid plate would meet. */
  taken: string[]; takenForNothing: string[];
}
function look(core: Core, moment: string): Look {
  const ground = groundOf(core, moment);
  const under = laid(core, true);
  const without = laid(core, false);
  const hair = HAIR * under.unit;
  const plateRects = under.plates.flatMap((plate) => plate.rects);
  const over = (part: Part): boolean => part.rects.some((rect) => plateRects.some((plate) => laps(plate, rect, hair)));
  const counted = (part: Part): boolean => !part.pressed && !ground.includes(part.name);
  const met = under.parts.filter((part) => counted(part) && over(part)).map((part) => part.name);
  // The hand without its lessons lays the same list in the same order, the plates aside, and aside the rows of
  // the build a hand lays under its lessons where it draws no strip (addendum 037, rule 6; row O3449,
  // src/ui/binders/first-hand-rows.ts): they are counted among the parts no plate may meet (`met`, above).
  const rows = under.parts.filter((part) => ROW.test(part.name) && !without.parts.some((other) => other.name === part.name));
  const listed = under.parts.filter((part) => !rows.includes(part));
  expect(listed.map((part) => part.name), 'the hand under its lessons lays the list of the hand without them, and its plates and the rows of its build after it').toEqual(without.parts.map((part) => part.name));
  const gone = without.parts.filter((part, n) => part.rects.length > 0 && listed[n]!.rects.length === 0);
  return { hand: handOf(core)!.handNo, plates: under.plates.length, met, taken: gone.map((part) => part.name), takenForNothing: gone.filter((part) => !over(part)).map((part) => part.name) };
}

/** What a first ride told of its first two hands. */
interface Told { first: Look; second: Look }
function tell(window: string, scale: number): Told {
  const core = makeCore(window);
  core.setTextSize(pctOf(scale));
  core.act(RIDE);
  const opened = toHand(core, FIRST - 1);
  expect(opened.handNo, 'the first hand of the run').toBe(FIRST);
  const first = look(core, HAND_MOMENTS.first);
  close(core);
  // The second hand is owed by the test's hand, not waited for from the fight (./next-hand.ts; lb257, and lb295 (4) for row O3901).
  oweHand(core);
  toHand(core, opened.handNo);
  return { first, second: look(core, HAND_MOMENTS.second) };
}
/** Each ride is ridden once and read by every test of its window and Text size. */
const rides = new Map<string, Told>();
function told(window: string, scale: number): Told {
  const name = `${window} ${scale}`;
  if (!rides.has(name)) rides.set(name, tell(window, scale));
  return rides.get(name)!;
}
const named = (names: readonly string[]): string => (names.length === 0 ? 'nothing' : names.join(', '));

describe('a lesson\'s plate lies over no part of the hand but its ground (O2750; Screen 15 (2), l.908)', () => {
  for (const window of WINDOW_NAMES) for (const scale of textScales()) {
    describe(`${window} at ${scale}`, () => {
      it('1. no lesson plate of the first hand or the second meets a drawn part of the hand that is no card, no control and not the plate\'s own ground', () => {
        const { first, second } = told(window, scale);
        expect({ first: first.met, second: second.met }, 'the parts a lesson plate lies over, on the first hand and on the second').toEqual({ first: [], second: [] });
      }, RIDES_LOOP_MS);

      it('2. what a lesson takes from a hand it takes for its plate alone: a part not drawn under the lessons is one a laid plate would meet', () => {
        const { first, second } = told(window, scale);
        expect({ first: first.takenForNothing, second: second.takenForNothing }, 'the parts the hand draws without its lessons, does not draw under them, and no laid plate would meet').toEqual({ first: [], second: [] });
      }, RIDES_LOOP_MS);
    });
  }

  it('3. the table: one row a window and a Text size', () => {
    for (const window of WINDOW_NAMES) for (const scale of textScales()) {
      const { first, second } = told(window, scale);
      const row = [[first, 'first'], [second, 'second']].map(([at, name]) => `the ${name as string} hand: ${(at as Look).plates} plate(s), over ${named((at as Look).met)}; not drawn for a plate: ${named((at as Look).taken)}`);
      console.log(`ROW ${window} ${scale} | ${row.join(' | ')}`);
    }
    expect(rides.size, 'a ride for each window at each Text size').toBe(WINDOW_NAMES.length * textScales().length);
  }, RIDES_LOOP_MS);
});
