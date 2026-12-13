// ON A HAND A SCRIPT HAS LAID THE LESSON STANDS IN THE HINT'S PLACE (the lead's sa153 of Dec 13, 2026, 6:26 AM MT,
// ruling (ii), points (1) to (4); the keeper's row O3640, the named gap of the door's head). A FAILING TEST ALONE:
// no file of src.
//
// THE PLAN: kit/addenda/037-level-up-is-a-moment.md l.141, rule 15: "The hint and the first hand's teaching
// caption share one place and never stand together: the lesson, when one is due, stands there."
// kit/addenda/038-level-up-keeps-one-margin.md l.21, the row of `run.card.hint_read_all`: "It never stands with the
// first hand's teaching caption: the lesson, when one is due, stands in its place (addendum 037, rule 15)."
// game-plan/SCREENS-run.md, Screen 15, l.883 on: the first hand's lessons.
// THE RULING (sa153): on a laid hand the lesson stands in the HINT'S place, in the hint's look and size; ONE lesson
// a hand: the first card's on the first hand, the tools' on the next, the hint after; a lesson that does not fit
// there is not laid and is named with its figure.
//
// WHAT STANDS (src/ui/binders/first-hand-lesson.ts `planOn`, the gap's line): where the hand holds a laid face no
// lesson is laid at all, so on the phone held on its side a new player is told nothing on the first hand.
//
// WHAT IS ASKED, on a first ride, in every window whose hand is laid, at every Text size:
//  1. on the FIRST hand the first card's lesson is said once on the page, in the hint's place of the file the
//     page serves, at the hint's size; the tools' lesson and the hint's own words are said nowhere;
//  2. on the SECOND hand the tools' lesson stands so, and the first card's and the hint's words nowhere.
// Which windows are laid is READ off the folder of the laid files, never typed; a window whose hand is carried
// is not asked here (tests/app/first-hand-lesson-windows.test.ts holds it).
// NOT ASKED HERE:
//  - a lesson that does not fit the hint's place (the ruling's "not laid and named with its figure"): held file by
//    file in tests/ui/hand-hint-lesson.test.ts, each cell that does not fit named there with its figure;
//  - the hint's own turn after the two lessons, and with it the hint's weight and colour on the lessons. MEASURED
//    Dec 13, 2026: a ride where the knight stands still ends in Defeat before a third hand opens (phoneSideways,
//    "the screen is defeat/defeat_standard"), so the hint's turn is not reached by this ride.
import '../ui/fit/limit-loop';
import { readdirSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { Core } from '../../src/app/core';
import type { HandOverlay } from '../../src/sim/contract/index';
import { HAND_SCREEN } from '../../src/ui/binders/first-hand-lesson';
import { handTools } from '../../src/ui/binders/hand-parts';
import { CARD_TOOLS, FIRST, FIRST_CARD } from '../../src/ui/binders/teach_captions';
import { pctOf } from '../../src/ui/chest-extras';
import type { LayoutElement } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { textScales } from '../../src/ui/window-rule';
import type { Rect } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { WINDOW_NAMES as NAMED, composed, handLimit, layoutFile, makeCore, servedLaid } from './helpers';

/** The windows the showcase holds. */
const WINDOW_NAMES = NAMED.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The files a script has laid for the hand (src/ui/lay-hand.mjs writes them). */
const LAID = readdirSync(new URL(`../../src/ui/laid/${HAND_SCREEN}/`, import.meta.url));
/** The Ride button of the title, and the first card of a hand. */
const RIDE = 'menu.title.ride';
const PICK = 'card:0';
/** The name of the hint in a hand's file (src/ui/lay-hand.mjs). */
const HINT = 'hint';
/** Less than this of a file's unit is the rounding of the page's sums. Not a value of the game. */
const HAIR = 1 / 2;
const [X, Y, W, H] = [0, 1, 2, 3] as const;
/** What each hand of a first ride says in the hint's place, from the first on: one lesson a hand. */
const TURNS: readonly string[] = [FIRST_CARD, CARD_TOOLS];

/** The end of a file's name for a family at a Text size, as the files are named. */
const ending = (family: string, scale: number): string => `_${family}${scale === textScales()[0] ? '' : `_t${pctOf(scale)}`}.json`;
/** Whether the hand of a window is laid at a Text size: a laid file of that family and size stands in the folder. */
function laidAt(window: string, scale: number): boolean {
  const tail = ending(makeCore(window).layout().family, scale);
  return LAID.some((name) => name.endsWith(tail));
}

function handOf(core: Core): HandOverlay | null {
  const overlay = core.state()?.run.overlay ?? null;
  return overlay !== null && overlay.kind === 'hand' ? overlay : null;
}
function until(core: Core, done: () => boolean, what: string): void {
  for (let n = 0; n < handLimit(); n += 1) { if (done()) return; core.step(); }
  throw new Error(`${what}: not in ${handLimit()} steps; the screen is ${JSON.stringify(core.screen())}`);
}
function takesPress(core: Core, hand: HandOverlay): boolean {
  const moment = core.ui().handMoment ?? null;
  return core.state()!.run.gateTick >= hand.inputFrom && (moment === null || moment.name === 'rest');
}
function toHand(core: Core, after: number): HandOverlay {
  until(core, () => { const hand = handOf(core); return hand !== null && hand.handNo > after && takesPress(core, hand); }, `a hand after hand ${after} takes a press`);
  return handOf(core)!;
}
function close(core: Core): void {
  const no = handOf(core)!.handNo;
  expect(core.act(PICK), `the press of the first card of hand ${no}`).toBe('input');
  until(core, () => handOf(core)?.handNo !== no, `hand ${no} is gone`);
}

/** A line of words the page says: where, what, and its look. */
interface Said { rect: Rect; text: string; sizePx: number }
/** One look at a hand of the page: every line it says, the hint's place on it, and the size the hint is drawn at. */
interface Look { hand: number; laid: boolean; said: Said[]; place: Rect | null; sizePx: number | null; hintKey: string | null }
function look(core: Core): Look {
  const page = composed(core);
  const said = page.items.flatMap((item) => (item.kind === 'text' && item.alpha > 0 ? [{ rect: item.rect, text: item.text.replace(/\s+/g, ' ').trim(), sizePx: item.sizePx }] : []));
  const screen = core.screen();
  const scale = textScales().find((s) => pctOf(s) === core.store.textSizePct()) ?? textScales()[0]!;
  const file = layoutFile(screen.id, screen.moment ?? screen.id, core.layout().family, scale);
  // The page's unit and where the file's own corner lies on it: from a tool of the hand's file, which no binder moves.
  const tool = handTools(file.elements).find((el: LayoutElement) => page.controls.some((control) => control.name === el.name));
  const hint = file.elements.find((el) => el.name === HINT);
  const hand = handOf(core)!.handNo;
  if (tool?.box === undefined || hint?.box === undefined || hint.size === undefined) return { hand, laid: servedLaid(core), said, place: null, sizePx: null, hintKey: hint?.text_key ?? null };
  const drawn = page.controls.find((control) => control.name === tool.name)!.drawn;
  const unit = drawn.width / tool.box[W]!;
  const [left, top] = [drawn.x - tool.box[X]! * unit, drawn.y - tool.box[Y]! * unit];
  const place = { x: left + hint.box[X]! * unit, y: top + hint.box[Y]! * unit, width: hint.box[W]! * unit, height: hint.box[H]! * unit };
  return { hand, laid: servedLaid(core), said, place, sizePx: hint.size * (hint.scales === false ? 1 : file.text_scale) * unit, hintKey: hint.text_key ?? null };
}
/** Whether a line's middle lies in a place, to the hair. */
const within = (line: Rect, place: Rect): boolean => {
  const [mx, my] = [line.x + line.width / 2, line.y + line.height / 2];
  return mx >= place.x - HAIR && mx <= place.x + place.width + HAIR && my >= place.y - HAIR && my <= place.y + place.height + HAIR;
};

/** The first hands of a first ride in a window at a Text size, one look each, as many as `TURNS` names. */
function tell(window: string, scale: number): Look[] {
  const core = makeCore(window);
  core.setTextSize(pctOf(scale));
  core.act(RIDE);
  const looks: Look[] = [];
  let after = FIRST - 1;
  TURNS.forEach(() => {
    const hand = toHand(core, after);
    looks.push(look(core));
    after = hand.handNo;
    close(core);
  });
  return looks;
}
const rides = new Map<string, Look[]>();
function told(window: string, scale: number): Look[] {
  const key = `${window} ${scale}`;
  if (!rides.has(key)) rides.set(key, tell(window, scale));
  return rides.get(key)!;
}

const cells = WINDOW_NAMES.flatMap((window) => textScales().filter((scale) => laidAt(window, scale)).map((scale) => ({ window, scale })));

describe('on a laid hand the lesson stands in the hint\'s place, one lesson a hand (sa153 (ii); 037 l.141, rule 15)', () => {
  // The table of widths has come, as on a page that has stood a breath (src/ui/own-words.ts `widths`: "A test
  // awaits it before it measures"): whether a lesson fits the hint's place is measured by it.
  beforeAll(() => widths());

  it('some window\'s hand is laid, at every Text size of it', () => {
    expect(cells).not.toEqual([]);
    for (const window of new Set(cells.map((cell) => cell.window))) expect(cells.filter((cell) => cell.window === window).map((cell) => cell.scale)).toEqual(textScales());
  });

  for (const { window, scale } of cells) {
    const at = `${window} at Text ${pctOf(scale)}`;
    TURNS.forEach((key, n) => {
      it(`${at}, hand ${n + FIRST}: "${words(key)}" stands once, in the hint's place, at the hint's size, and nothing else of the three`, () => {
        const here = told(window, scale)[n]!;
        expect(here.laid, 'the page serves a laid hand').toBe(true);
        expect(here.place, 'the served file lays a hint and a tool the page draws').not.toBeNull();
        const lines = here.said.filter((line) => line.text === words(key));
        expect(lines.length, `the lines of the page that say "${words(key)}"`).toBe(FIRST);
        expect(within(lines[0]!.rect, here.place!), `the lesson's middle (${JSON.stringify(lines[0]!.rect)}) in the hint's place (${JSON.stringify(here.place)})`).toBe(true);
        expect(Math.abs(lines[0]!.sizePx - here.sizePx!), `the lesson is drawn at ${lines[0]!.sizePx}, the hint at ${here.sizePx}`).toBeLessThanOrEqual(HAIR);
        const others = [...TURNS.filter((other) => other !== key), ...(here.hintKey === null ? [] : [here.hintKey])];
        expect(here.said.filter((line) => others.some((other) => line.text === words(other))).map((line) => line.text), 'one lesson a hand, and never the hint beside it').toEqual([]);
      }, RIDES_LOOP_MS);
    });
  }
});
