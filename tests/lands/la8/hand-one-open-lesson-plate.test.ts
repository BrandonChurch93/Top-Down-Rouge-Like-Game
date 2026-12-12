// ONE OPEN ON THE UPRIGHT PHONE, UNDER A LESSON'S PLATE: A GUARD (the lead's fr3r181 and fr3r182 of Dec 10,
// 2026, 8:51 PM and 9:01 PM MT: "one test file of your own, tests alone, that the lesson plate meets no part
// of any choice when a choice past the first is told open, at the sizes where a plate is laid"; row O2925;
// research/round7/compose/look/level_up/RULES.md l.87, ruling 10, and l.88, ruling 11: "A choice that
// opens covers the place where its closed form stood"; game-plan/SCREENS-run.md l.908: the caption "covers
// no card or button").
//
// WHY IT IS ASKED: of the carried files that are one open on the upright phone at the larger Text sizes,
// four are the lessons' own (src/ui/layouts/teach_captions/teach_first_hand_*, teach_second_hand_*). READ,
// Dec 10, 2026: the hand in those four is never drawn on a ride. Over a hand the screen is the Level up's
// (src/ui/flow.ts); the lesson's plate alone is copied out of the lessons' file and laid on the Level up's
// own list (src/ui/binders/first-hand-lesson.ts `layFirstHandLesson`), over a hand that the binder first
// moves for the plate (`lowerHandForLesson`) and then lays with the choice told open
// (src/ui/binders/level_up.ts `layOneOpen`). The plan of the plate reads the files AS CARRIED, the first
// choice open; no test asked what the plate meets once another choice is told open.
//
// A GUARD, GREEN AT ITS MAKING on 51e8c0c2 (the binder's half): no fault is found by it. It holds what a
// later change of the laying could lose.
//
// HELD HERE, on the upright phone at each Text size past the first, on the first hand of a first ride and on
// its second, for each choice past the first told open:
//  - the plates laid are the same plates, at the same place, with the same words, as with nothing told: none
//    comes where none stood, and none goes;
//  - a plate meets no part of any choice: no row, and nothing shown that lies on a row (its tags among them);
//  - the hand begins and ends where it did: its highest part and its last row's foot do not move.
// CONTROLS: told nothing, the plates the page lays hold the lessons the rule names (`handLessonLaid`) and no
// other, and meet no part of any choice; and THE GUARD IS NOT EMPTY: at one Text size at least a plate is
// laid on a hand whose file is one open, so the lines above are asked of a plate that stands.
//
// THE FACT is the app's (`handOpen`, the core math builder's): it is told here by the test's hand, as in
// tests/lands/la8/hand-one-open-lay.test.ts. THE APP'S HALF IS NOT MEASURED HERE: what a TAP lays under a
// plate is measured when the app builder's head and the core math builder's stand joined.
// No number of the game is typed: every measure is the carried file's or the binder's own.
import { beforeAll, describe, expect, it } from 'vitest';
import { createCore } from '../../../src/app/core';
import type { Core } from '../../../src/app/core';
import type { HandOverlay } from '../../../src/sim/contract/index';
import { bound } from '../../../src/ui/bound';
import { handLessonLaid } from '../../../src/ui/binders/first-hand-lesson';
import { platesOf } from '../../../src/ui/binders/teach_captions';
import { pctOf } from '../../../src/ui/chest-extras';
import type { RunUi } from '../../../src/ui/flow';
import type { LayoutElement } from '../../../src/ui/layouts';
import { widths } from '../../../src/ui/own-words';
import { textScales } from '../../../src/ui/window-rule';
import { SEED, handLimit, layoutFile, windowOf } from '../../app/helpers';
import { READS_FILES_MS, RIDES_LOOP_MS } from '../../ui/fit/patience';

const RIDE = 'menu.title.ride';
const WINDOW = 'phoneUpright';
/** The first card of a hand, as the page names its press. */
const FIRST_CARD_PRESS = 'card:0';
const [X, Y, W, H] = [0, 1, 2, 3] as const;
const isChoice = (el: LayoutElement): boolean => el.role === 'row' && el.name.startsWith('card ');
/** A line of an open choice under its head, by the names the composing and the binder give them. */
const LINE = / (stat|line|foot) \d+$| description$/;
const lines = (el: LayoutElement): LayoutElement[] => (el.children ?? []).filter((c) => LINE.test(c.name) && c.hidden !== true);
const [, ...LARGER] = textScales();
/** The hands of a ride asked here, each by the number of the hand before it. */
const HANDS = [{ name: 'the first hand', after: 0 }, { name: 'the second hand', after: 1 }] as const;

type Box = readonly number[];
interface Part { name: string; box: Box }
/** The boxes of an element and of everything shown that lies on it, each where it stands in the list (a child's box is laid from its parent's place). */
function* partsOf(el: LayoutElement, within?: Box): Generator<Part> {
  if (el.hidden === true) return;
  const at = el.box === undefined ? within : within === undefined ? [el.box[X]!, el.box[Y]!] : [within[X]! + el.box[X]!, within[Y]! + el.box[Y]!];
  if (el.box !== undefined && at !== undefined) yield { name: el.name, box: [at[X]!, at[Y]!, el.box[W]!, el.box[H]!] };
  for (const kid of el.children ?? []) yield* partsOf(kid, at);
}
/** Whether two boxes meet: they share some room. Boxes that only touch share none. */
const meets = (a: Box, b: Box): boolean => a[X]! < b[X]! + b[W]! && b[X]! < a[X]! + a[W]! && a[Y]! < b[Y]! + b[H]! && b[Y]! < a[Y]! + a[H]!;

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
/** Whether the hand that stands takes a press: the rules' gate is open and the app's moment is at rest. */
function atRest(core: Core, hand: HandOverlay): boolean {
  const moment = core.ui().handMoment ?? null;
  return core.state()!.run.gateTick >= hand.inputFrom && (moment === null || moment.name === 'rest');
}
/** A first ride at a Text size, ridden to the hand after hand `after`, open and at rest; each hand before it closed by its first card. */
function rideTo(scale: number, after: number): Core {
  const core = createCore({ window: windowOf(WINDOW), seed: SEED, handMoment: true });
  core.setTextSize(pctOf(scale));
  core.act(RIDE);
  for (let before = 0; before <= after; before += 1) {
    until(core, () => { const hand = handOf(core); return hand !== null && hand.handNo > before && atRest(core, hand); }, `a hand after hand ${before} takes a press`);
    if (before === after) break;
    const no = handOf(core)!.handNo;
    expect(core.act(FIRST_CARD_PRESS), `the press of the first card of hand ${no}`).toBe('input');
    until(core, () => handOf(core)?.handNo !== no, `hand ${no} is gone`);
  }
  return core;
}
/** The hand as the binder lays it, told which choice is open (`undefined`: told nothing). */
function laid(core: Core, scale: number, open: number | undefined): LayoutElement[] {
  const screen = core.screen();
  const family = core.layout().family;
  const sibling = (moment: string) => { try { return layoutFile(screen.id, moment, family, scale); } catch { return null; } };
  const ui = (open === undefined ? core.ui() : { ...core.ui(), handOpen: open }) as RunUi;
  return bound(screen.id, layoutFile(screen.id, screen.moment ?? screen.id, family, scale), core.state()!, ui, true, sibling, core.view()).elements;
}
const choices = (elements: LayoutElement[]): LayoutElement[] => elements.filter((el) => isChoice(el) && el.hidden !== true);
/** The lesson plates of a laid hand that stand in its own list and are shown, each with its box and the lessons whose words it shows. */
function plates(elements: LayoutElement[]): { name: string; box: Box; keys: string[] }[] {
  return platesOf(elements).filter((p) => elements.includes(p.plate) && p.plate.hidden !== true && p.plate.box !== undefined)
    .map((p) => ({ name: p.plate.name, box: [...p.plate.box!], keys: p.lines.filter((line) => line.hidden !== true).map((line) => line.text_key!) }));
}
/** The parts of the choices of a laid hand that a plate of it meets, each named with its plate. */
function met(elements: LayoutElement[]): string[] {
  const parts = choices(elements).flatMap((row) => [...partsOf(row)]);
  return plates(elements).flatMap((plate) => parts.filter((part) => meets(plate.box, part.box)).map((part) => `${plate.name} meets ${part.name}`));
}
/** Where the choices of a laid hand begin (their highest part, their tags among them) and where their last row ends. */
function span(elements: LayoutElement[]): { begin: number; end: number } {
  const rows = choices(elements);
  return { begin: Math.min(...rows.flatMap((row) => [...partsOf(row)].map((part) => part.box[Y]!))), end: Math.max(...rows.map((row) => row.box![Y]! + row.box![H]!)) };
}
/** Whether a laid hand is one open by its own count: its first choice holds lines under its head and no later one does. */
function oneOpen(elements: LayoutElement[]): boolean {
  const [first, ...rest] = choices(elements);
  return first !== undefined && rest.length > 0 && lines(first).length > 0 && rest.every((row) => lines(row).length === 0);
}

describe('one open on the upright phone under a lesson\'s plate: the plate meets no part of any choice, whichever is told open (RULES.md l.87, l.88; SCREENS-run.md l.908)', () => {
  // The table of the faces' widths has come before a hand is laid: the names are measured in every run alike.
  beforeAll(async () => { await widths(); }, READS_FILES_MS);

  it('THE CONTROL: the rule holds Text sizes past the first', () => {
    expect(LARGER.length).toBeGreaterThan(0);
  }, RIDES_LOOP_MS);

  for (const scale of LARGER) {
    for (const hand of HANDS) {
      const at = `Text size ${pctOf(scale)}, ${hand.name}`;

      it(`${at}, THE CONTROL: the hand's own screen stands with the lessons' facts, its file is one open, and told nothing its plates hold the lessons the rule names and meet no part of any choice`, () => {
        const core = rideTo(scale, hand.after);
        expect(core.ui().lesson, 'the app gives the lessons\' facts on a ride that is ridden').toBeDefined();
        const file = laid(core, scale, undefined);
        expect(oneOpen(file), 'the hand is one open').toBe(true);
        const named = handLessonLaid(core.state()!, core.ui(), core.screen(), core.layout().family, core.store.textSizePct());
        expect(plates(file).flatMap((plate) => plate.keys).sort()).toEqual([...named].sort());
        expect(met(file)).toEqual([]);
      }, RIDES_LOOP_MS);

      it(`${at}: told a choice past the first, the plates are the same plates at the same place with the same words, none where none stood`, () => {
        const core = rideTo(scale, hand.after);
        const file = laid(core, scale, undefined);
        const count = choices(file).length;
        expect(count).toBeGreaterThan(1);
        for (let open = 1; open < count; open++) expect(plates(laid(core, scale, open)), `choice ${open} open`).toEqual(plates(file));
      }, RIDES_LOOP_MS);

      it(`${at}: told a choice past the first, a plate meets no part of any choice, and the hand begins and ends where it did`, () => {
        const core = rideTo(scale, hand.after);
        const file = laid(core, scale, undefined);
        const count = choices(file).length;
        expect(count).toBeGreaterThan(1);
        for (let open = 1; open < count; open++) {
          const told = laid(core, scale, open);
          expect(choices(told).map((row) => lines(row).length > 0), `choice ${open} open: which rows hold lines under the head`).toEqual(choices(told).map((_, i) => i === open));
          expect(met(told), `choice ${open} open`).toEqual([]);
          expect(span(told), `choice ${open} open`).toEqual(span(file));
        }
      }, RIDES_LOOP_MS);
    }
  }

  it('THE GUARD IS NOT EMPTY: at one Text size at least a plate is laid on a hand that is one open, and it stands there with each choice past the first told open', () => {
    const stood: string[] = [];
    for (const scale of LARGER) {
      for (const hand of HANDS) {
        const core = rideTo(scale, hand.after);
        const file = laid(core, scale, undefined);
        if (!oneOpen(file) || plates(file).length === 0) continue;
        const count = choices(file).length;
        if (Array.from({ length: count - 1 }, (_, i) => i + 1).every((open) => plates(laid(core, scale, open)).length === plates(file).length)) stood.push(`Text size ${pctOf(scale)}, ${hand.name}`);
      }
    }
    expect(stood.length, 'the hands on which a plate stands').toBeGreaterThan(0);
  }, RIDES_LOOP_MS * LARGER.length * HANDS.length);
});
