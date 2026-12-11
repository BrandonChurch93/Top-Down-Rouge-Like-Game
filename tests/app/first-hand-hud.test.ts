// THE HUD THAT THE PLAN'S OWN FILE OF THE FIRST HAND CARRIES STANDS ON THE PAGE UNDER THAT HAND, AND UNDER THE
// SECOND (row O3084 of the keeper's list; the keeper's order of Dec 11, 2026, 5:32 AM MT: "READ the plan for
// what the HUD owes under an open hand at Text 150 (file and line), and if it is owed, the failing test alone
// (a new file under tests, no file of src), run on main").
//
// THE PLAN:
//  - game-plan/rulings/LR487.md l.155: "The experience bar and the level row (level, health, clock, gold) stay
//    above the dim at full strength (point 35), the Pause box under it. ... (P2C-134 (c): but for a hand that
//    takes the last step of LR493 (P2C-56 (e)).)"
//  - game-plan/LEAD-RULINGS.md l.652, LR493 (5): "What a hand gives up is decided by its arrival alone ...
//    Upright phone, in order: the pictures to 48 pt; the padding to 8 pt; the air to its least; the strip; then
//    the panel rises to the design box's top (52 pt) and the HUD is not drawn for that hand (P2C-56 (e))."
//    The HUD is given up PER HAND, last of all, by a hand that holds no other way.
//  - LR493 (7): at the Text sizes of "one lesson a hand" there stands "the first plate alone on the first hand,
//    the tools' plate alone on the second, over the tools. The first plate is never held back. ... On a phone's
//    first hand the strip and the tool captions are not drawn."
//  - THE PLAN'S OWN PICTURE OF THOSE TWO HANDS, the lessons' files (src/ui/layouts/teach_captions/
//    teach_first_hand_<family>[_t125|_t150].json and teach_second_hand_...): in all twelve pairs of a family and
//    a Text size each carries the HUD's parts over its hand. On the upright phone at Text 150 too
//    (teach_first_hand_upright_phone_t150.json: Pause, the experience bar, the health bar, the level's plate and
//    seal, the gold's plate and coin, the panel at 128.5 of the files' unit, NOT risen), where the standard
//    hand's file (src/ui/layouts/level_up/hand_standard_upright_phone_t150.json) carries none of them and its
//    panel stands risen at 76.5: by the lessons' files the first two hands do not take the last step.
//
// WHAT IS HELD HERE, on the app's core at each window of the showcase and each Text size, a first ride from the
// Title ridden to its first hand and its second, the page read as it is composed (`composed(core)`):
//  1. EVERY KIT PART OF THE HUD THAT THE LESSONS' FILE OF THE HAND CARRIES IS DRAWN ON THE PAGE while that hand
//     takes a press: each part as often as the file carries it, at some strength (not at none).
//  2. PAUSE IS A CONTROL OF THE PAGE under the hand where the lessons' file of the hand carries it.
// WHICH PARTS ARE THE HUD'S: the elements of the lessons' file that the HUD's own file of that family and Text
// size names too (hud/hud_wave, the plain HUD's moment: src/ui/hud-top.ts l.38) and that carry a kit part, but
// for the build's slots (src/ui/hud-top.ts `HUD_OVER_PARTS`). No part's name, no box and no list of windows is
// typed; no number of the game is typed here.
// NOT HELD HERE: where on the page a part stands (the window rule pins the HUD); the HUD's words (the level,
// the health, the clock, the gold); the build, as the HUD's slots or as the hand's strip (LR493 (7): no strip
// on a phone's first hand; READ on this file's first run, Dec 11, 2026, before the slots were left out: on the
// computer and the iPad at Text 100 the lessons' file of the first hand carries the HUD's twelve slots and the
// page draws none of their kit part under that hand, where the hand's own file lays the build as its strip;
// not judged here); the lessons' plates (tests/app/first-hand-lesson-windows.test.ts, row O2673, whose clause 1 holds the upright
// phone at Text 150 as an expected fail: the first card's plate is not laid there).
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { Core } from '../../src/app/core';
import type { HandOverlay } from '../../src/sim/contract/index';
import { FIRST, HAND_MOMENTS, screens } from '../../src/ui/binders/teach_captions';
import { pctOf } from '../../src/ui/chest-extras';
import { LIVE_SCREENS } from '../../src/ui/flow';
import { HUD_OVER_PARTS } from '../../src/ui/hud-top';
import { hasLayout } from '../../src/ui/layouts';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { textScales } from '../../src/ui/window-rule';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { WINDOW_NAMES as NAMED, composed, handLimit, layoutFile, makeCore } from './helpers';

/** The windows of the showcase (its list holds a note beside them). */
const WINDOW_NAMES = NAMED.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The screen whose files carry the lessons' plates. */
const LESSONS = screens[0];
/** The HUD's own screen, and the moment of the plain HUD (src/ui/flow.ts l.347; src/ui/hud-top.ts l.38). */
const HUD = LIVE_SCREENS[0]!;
const PLAIN = `${HUD}_wave`;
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

/** Whether an element is a slot of the build (the HUD's own names of them). */
const slot = (el: LayoutElement): boolean => Object.values(HUD_OVER_PARTS).some((name) => name.test(el.name));
/** The HUD's own elements that a file of the lessons carries: those the plain HUD's file names too, shown, with a kit part; not the build's slots. */
function hudOf(lessons: LayoutFile, hud: LayoutFile): LayoutElement[] {
  const named = new Set(hud.elements.map((el) => el.name));
  return lessons.elements.filter((el) => named.has(el.name) && el.hidden !== true && el.part !== undefined && !slot(el));
}

/** What the page shows of the HUD under a hand, beside what the lessons' file of that hand carries. */
interface Look {
  hand: number;
  /** The screen and the moment the page lays for the hand. */
  laid: string;
  /** Each kit part of the HUD in the lessons' file: how often the file carries it, how often the page draws it. */
  parts: { part: string; names: string[]; file: number; page: number }[];
  /** Whether the lessons' file carries Pause, and whether the page holds a control of that name. */
  pause: { file: boolean; page: boolean };
}
function look(core: Core, moment: string, scale: number): Look {
  const family = core.layout().family;
  expect(hasLayout(LESSONS, moment, family, pctOf(scale)), `the build holds the lessons' file ${moment} of ${family} at ${pctOf(scale)}`).toBe(true);
  const carried = hudOf(layoutFile(LESSONS, moment, family, scale), layoutFile(HUD, PLAIN, family, scale));
  const page = composed(core);
  const drawn = (part: string): number => page.items.filter((item) => item.kind === 'rect' && item.piece?.part === part && item.alpha > 0).length;
  const parts = [...new Set(carried.map((el) => el.part!))].map((part) => {
    const of = carried.filter((el) => el.part === part);
    return { part, names: of.map((el) => el.name), file: of.length, page: drawn(part) };
  });
  const pauses = carried.filter((el) => el.role === 'pause');
  const screen = core.screen();
  return { hand: handOf(core)!.handNo, laid: `${screen.id}/${screen.moment ?? screen.id}`, parts, pause: { file: pauses.length > 0, page: pauses.some((el) => page.controls.some((control) => control.name === el.name)) } };
}

/** What a first ride told of its first two hands. */
interface Told { first: Look; second: Look }
function tell(window: string, scale: number): Told {
  const core = makeCore(window);
  core.setTextSize(pctOf(scale));
  core.act(RIDE);
  const opened = toHand(core, FIRST - 1);
  expect(opened.handNo, 'the first hand of the run').toBe(FIRST);
  const first = look(core, HAND_MOMENTS.first, scale);
  close(core);
  toHand(core, opened.handNo);
  return { first, second: look(core, HAND_MOMENTS.second, scale) };
}
/** Each ride is ridden once and read by every test of its window and Text size. */
const rides = new Map<string, Told>();
function told(window: string, scale: number): Told {
  const name = `${window} ${scale}`;
  if (!rides.has(name)) rides.set(name, tell(window, scale));
  return rides.get(name)!;
}
/** The parts of a look that the page draws less often than the lessons' file carries them. */
const short = (at: Look): string[] => at.parts.filter((p) => p.page < p.file).map((p) => `${p.part} (${p.names.join(', ')}): the file ${p.file}, the page ${p.page}`);

describe('the HUD of the lessons\' own files stands under the first hand and the second of a first ride (O3084; LR487.md l.155; LR493 (5), (7))', () => {
  for (const window of WINDOW_NAMES) for (const scale of textScales()) {
    describe(`${window} at ${scale}`, () => {
      for (const which of ['first', 'second'] as const) {
        it(`1. every kit part of the HUD in the lessons' file of the ${which} hand is drawn on the page under that hand`, () => {
          const at = told(window, scale)[which];
          expect(at.parts.length, `the lessons' file of the ${which} hand carries parts of the HUD in this window at this Text size`).toBeGreaterThan(0);
          expect(short(at), `under hand ${at.hand}, laid as ${at.laid}: the HUD's parts of the lessons' file that the page does not draw`).toEqual([]);
        }, RIDES_LOOP_MS);

        it(`2. Pause is a control of the page under the ${which} hand where the lessons' file of that hand carries it`, () => {
          const at = told(window, scale)[which];
          expect(at.pause.page, `under hand ${at.hand}, laid as ${at.laid}: Pause on the page (the lessons' file ${at.pause.file ? 'carries' : 'does not carry'} it)`).toBe(at.pause.file);
        }, RIDES_LOOP_MS);
      }
    });
  }

  it('3. the table: one row a window and a Text size, what the lessons\' files carry of the HUD and what the page draws', () => {
    const rows = WINDOW_NAMES.flatMap((window) => textScales().map((scale) => {
      const { first, second } = told(window, scale);
      const row = (at: Look): string => `hand ${at.hand} ${at.laid}: ${at.parts.filter((p) => p.page >= p.file).length} of ${at.parts.length} parts drawn, Pause ${at.pause.file ? 'carried' : 'not carried'} and ${at.pause.page ? 'on the page' : 'not on the page'}`;
      return `${window} ${scale}: ${row(first)}; ${row(second)}`;
    }));
    console.log(['THE HUD UNDER THE FIRST TWO HANDS (O3084):', ...rows].join('\n'));
    expect(rows.length).toBe(WINDOW_NAMES.length * textScales().length);
  }, RIDES_LOOP_MS * WINDOW_NAMES.length);
});
