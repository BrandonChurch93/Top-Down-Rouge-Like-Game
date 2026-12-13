// ONE OPEN ON THE UPRIGHT PHONE, THE LAYING (row O2925 to be; the lead's ruling ld8ak of Dec 10, 2026,
// 8:04 PM MT, (2): "the hand laid with the choice that was opened open and the others closed, a choice that
// opens covering the place where its closed form stood"; research/round7/compose/look/level_up/RULES.md l.87,
// ruling 10: "Every choice stays on the screen with its picture, name, kind pill, rank words, pips and badges;
// the choice in focus also shows its stat lines and foot lines"; l.88, ruling 11: "A choice that opens covers
// the place where its closed form stood"; l.85, ruling 8 (b): "one height for every hand; the tools stand at
// the panel's foot and never move from hand to hand").
//
// THE FACT is the app's (the core math builder's word of Dec 10, 2026, 8:06 PM MT): `handOpen`, the place in
// the hand of the open choice, null or absent where the core says none, read then as the file lays it, the
// first. The app's half (a tap opens) is tests/lands/la8/hand-one-open-tap.test.ts; here the binder alone is
// asked, told the fact by the test's hand over the first hand of a first ride.
//
// HELD HERE, on the upright phone at each Text size past the first, for each choice past the first told open:
//  - the choices stand in their order, the one told open as high as the file's open form, the others as high
//    as the file's closed forms in their order, stacked from the first row's top with the file's own gaps;
//  - the open choice ends on the foot where its closed form ended, and starts no lower than it started;
//  - it holds its lines under the head (stat lines, foot lines), the others hold none, and each choice keeps
//    its own name;
//  - the open choice is the card it would be laid as were it dealt first: the same lines, word for word;
//  - nothing but the choices moves: every other element of the hand is as with the first choice open;
//  - told the first choice, or nothing, the hand is the file's own laying, line for line.
// No number of the game is typed: every measure is the carried file's or the binder's own.
import { beforeAll, describe, expect, it } from 'vitest';
import { createCore } from '../../../src/app/core';
import type { Core } from '../../../src/app/core';
import type { State } from '../../../src/sim/index';
import { bound } from '../../../src/ui/bound';
import { pctOf } from '../../../src/ui/chest-extras';
import type { RunUi } from '../../../src/ui/flow';
import type { LayoutElement } from '../../../src/ui/layouts';
import { widths } from '../../../src/ui/own-words';
import { textScales } from '../../../src/ui/window-rule';
import { SEED, layoutFile, stepTo, windowOf } from '../../app/helpers';
import { READS_FILES_MS, RIDES_LOOP_MS } from '../../ui/fit/patience';

const HAND = 'level_up';
const RIDE = 'menu.title.ride';
const WINDOW = 'phoneUpright';
const Y = 1;
const H = 3;
const isChoice = (el: LayoutElement): boolean => el.role === 'row' && el.name.startsWith('card ');
/**
 * A line of an open choice under its head, by the names the composing and the binder give them: a stat line, a
 * line of the card's own words, a description, a foot line.
 */
const LINE = / (stat|line|foot) \d+$| description$/;
const NAME = / name$/;
/** The lines under the head of a choice that are drawn: an open choice holds some, a closed one none. */
const stats = (el: LayoutElement): LayoutElement[] => (el.children ?? []).filter((c) => LINE.test(c.name) && c.hidden !== true);
const nameOf = (el: LayoutElement): string | undefined => (el.children ?? []).find((c) => NAME.test(c.name))?.text;
const top = (el: LayoutElement): number => el.box![Y]!;
const high = (el: LayoutElement): number => el.box![H]!;
const foot = (el: LayoutElement): number => top(el) + high(el);
const [, ...LARGER] = textScales();

/** The first hand of a first ride at a Text size, open and at rest. */
function atRest(scale: number): Core {
  const core = createCore({ window: windowOf(WINDOW), seed: SEED, handMoment: true });
  core.setTextSize(pctOf(scale));
  core.act(RIDE);
  stepTo(core, HAND);
  while ((core.ui().handMoment ?? null) !== null ? core.ui().handMoment!.name !== 'rest' : core.state()!.run.gateTick < core.state()!.run.overlay!.inputFrom) expect(core.step()).toBe(true);
  return core;
}
/** The hand as the binder lays it, told which choice is open (`undefined`: told nothing), over the state given. */
function laid(core: Core, scale: number, open: number | null | undefined, state: State = core.state()!): LayoutElement[] {
  const screen = core.screen();
  const family = core.layout().family;
  const sibling = (moment: string) => { try { return layoutFile(screen.id, moment, family, scale); } catch { return null; } };
  const ui = (open === undefined ? core.ui() : { ...core.ui(), handOpen: open }) as RunUi;
  return bound(screen.id, layoutFile(screen.id, screen.moment ?? screen.id, family, scale), state, ui, true, sibling, core.view()).elements;
}
const choices = (elements: LayoutElement[]): LayoutElement[] => elements.filter((el) => isChoice(el) && el.hidden !== true);
const others = (elements: LayoutElement[]): LayoutElement[] => elements.filter((el) => !isChoice(el));
/**
 * The state with the choice at a place dealt first and the others after it in their order: the hand whose
 * rows hold, form for form, what the hand told that choice open holds (the file's open form with that card,
 * its closed forms in their order with the others in theirs), so the names of both step down alike
 * (src/ui/binders/g2/hand-names.ts: the names of a hand take one size together).
 */
function dealtFirst(state: State, place: number): State {
  const copy = structuredClone(state);
  const overlay = copy.run.overlay;
  if (overlay === null || overlay.kind !== 'hand') throw new Error('No hand stands.');
  overlay.cards.unshift(...overlay.cards.splice(place, 1));
  return copy;
}

describe('one open on the upright phone: the hand laid with the choice told open (RULES.md l.85, l.87, l.88)', () => {
  // The table of the faces' widths has come before a hand is laid: the names are measured in every run alike.
  beforeAll(async () => { await widths(); }, READS_FILES_MS);

  it('THE CONTROL: the rule holds Text sizes past the first', () => {
    expect(LARGER.length).toBeGreaterThan(0);
  }, RIDES_LOOP_MS);

  for (const scale of LARGER) {
    const at = `Text size ${pctOf(scale)}`;

    it(`${at}, THE CONTROL: told nothing the first choice alone holds lines under its head and stands higher than each other; told the first, or none, the hand is that same laying`, () => {
      const core = atRest(scale);
      const file = laid(core, scale, undefined);
      const rows = choices(file);
      expect(rows.length).toBeGreaterThan(1);
      expect(stats(rows[0]!).length).toBeGreaterThan(0);
      for (const row of rows.slice(1)) { expect(stats(row)).toEqual([]); expect(high(rows[0]!)).toBeGreaterThan(high(row)); }
      expect(laid(core, scale, 0)).toEqual(file);
      expect(laid(core, scale, null)).toEqual(file);
    }, RIDES_LOOP_MS);

    it(`${at}: the choice told open stands as high as the file's open form, the others as high as its closed forms in their order, stacked from the first row's top with the file's gaps`, () => {
      const core = atRest(scale);
      const file = choices(laid(core, scale, undefined));
      for (let open = 1; open < file.length; open++) {
        const rows = choices(laid(core, scale, open));
        expect(rows.length, `choice ${open} open`).toBe(file.length);
        const closed = file.slice(1).map(high);
        expect(rows.map(high), `choice ${open} open: the heights`).toEqual(rows.map((_, i) => (i === open ? high(file[0]!) : closed.shift()!)));
        expect(top(rows[0]!), `choice ${open} open: the first row's top`).toBe(top(file[0]!));
        for (let i = 1; i < rows.length; i++) expect(top(rows[i]!) - foot(rows[i - 1]!), `choice ${open} open: the gap over row ${i}`).toBe(top(file[i]!) - foot(file[i - 1]!));
      }
    }, RIDES_LOOP_MS);

    it(`${at}: the open choice ends on the foot where its closed form ended and starts no lower than it started`, () => {
      const core = atRest(scale);
      const file = choices(laid(core, scale, undefined));
      for (let open = 1; open < file.length; open++) {
        const rows = choices(laid(core, scale, open));
        expect(foot(rows[open]!), `choice ${open} open: its foot`).toBe(foot(file[open]!));
        expect(top(rows[open]!), `choice ${open} open: its top`).toBeLessThanOrEqual(top(file[open]!));
      }
    }, RIDES_LOOP_MS);

    it(`${at}: the open choice holds its lines under the head, the others none, and each choice keeps its own name`, () => {
      const core = atRest(scale);
      const file = choices(laid(core, scale, undefined));
      const names = file.map(nameOf);
      expect(names.every((name) => name !== undefined && name.length > 0), JSON.stringify(names)).toBe(true);
      for (let open = 1; open < file.length; open++) {
        const rows = choices(laid(core, scale, open));
        expect(rows.map(nameOf), `choice ${open} open: the names`).toEqual(names);
        expect(rows.map((row) => stats(row).length > 0), `choice ${open} open: which rows hold lines under the head`).toEqual(rows.map((_, i) => i === open));
      }
    }, RIDES_LOOP_MS);

    it(`${at}: the open choice is the card as it is laid where it is dealt first, line for line`, () => {
      const core = atRest(scale);
      const count = choices(laid(core, scale, undefined)).length;
      for (let open = 1; open < count; open++) {
        const first = choices(laid(core, scale, undefined, dealtFirst(core.state()!, open)))[0]!;
        const row = choices(laid(core, scale, open))[open]!;
        expect(row.children, `choice ${open} open`).toEqual(first.children);
      }
    }, RIDES_LOOP_MS);

    it(`${at}: nothing but the choices moves`, () => {
      const core = atRest(scale);
      const file = laid(core, scale, undefined);
      for (let open = 1; open < choices(file).length; open++) expect(others(laid(core, scale, open)), `choice ${open} open`).toEqual(others(file));
    }, RIDES_LOOP_MS);
  }
});
