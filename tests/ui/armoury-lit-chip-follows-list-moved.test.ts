// THE ARMOURY'S LIT CHIP FOLLOWS THE LIST THAT IS MOVED, BY THE PAGE'S OWN BINDING (row O2835 of work/OWED.md,
// lent to the cards builder). Beside tests/ui/armoury-lit-chip-at-list-top.test.ts, which hands the binder the
// field itself (`BindContext.begins`) and asks the function (`beginsOf`) alone: a cure that left the road from
// the page to the binder unturned would keep that file green while the wheel still moved no chip (found by floor
// reader 5's read of Dec 13, 2026, 7:00 AM MT). This file asks the road.
//
// THE PLAN'S LINES: research/round7/compose/look/codex_armoury/RULES.md l.22: "The chips jump the list and the
// lit chip follows the section in view (`codex_armoury Q3`)."; the lead's word on the row: "the lit chip names
// the section at the top of the lists window".
//
// THE ROAD: the page composes the screen, works out from the controls it composed and from where its lists stand
// in which section each list's window begins (src/ui/bind.ts `beginsOf`), and hands that to the screen's binder
// through `bound` (src/ui/bound.ts) at its next laying (src/app/game.ts). tests/app/helpers.ts `composed(core,
// scroll)` composes a screen of the core as the page does, with the places the `scroll` given carries.
//
// WHAT IS HELD, in each of the four judged windows at each Text size, the app walked from the Title to the Armoury:
//   (0) a control of this test's ground: the Armoury is reached; each of the four chips carries a place of one
//       list (`Control.bringsTo`); with no place given exactly one chip is the one picked (`Control.picked`), the
//       first; with a chip pressed and no place given, the chip pressed;
//   (1) `bound` hands the field on to the screen's binder: bound with the road's own view and the field naming a
//       chip under the list's name, that chip is the one lit of the file it gives back;
//   (2) no chip pressed, the list stood at each place asked (each chip's place and a px before it): the one chip
//       picked of the screen composed is the chip this test's own oracle names;
//   (3) the same after a press of the LAST chip (the section chosen by the player stands in the road's view): the
//       list moved to another section's place lights that section's chip, not the one pressed.
// THE ORACLE is this test's own, as in the file beside: of the chips whose place the list has reached, the one of
// the greatest place; of equal places the later in the row.
// NOT HELD HERE, and by no test of this seat: the two lines of src/app/game.ts that hand the field on the built
// page (they need the page; a page check is K1's to place), and the chip lit by the list's own move being
// BROUGHT whole into its row on the two phones at Text 125 and 150 (NOT CURED by this row's head: the screens app
// builder's row after it, the lead's pr304 of Dec 13, 2026, 7:06 AM MT).
// No word and no number of the game is typed: the chips are the binder's `SECTION_CHIPS`, the windows the four
// judged ones, the Text sizes the rule's own, the places the composer's.
import './fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { each } from '../../src/ui/bind';
import { SECTION_CHIPS, screens } from '../../src/ui/binders/codex_armoury';
import { bound } from '../../src/ui/bound';
import { pctOf } from '../../src/ui/chest-extras';
import type { Composed } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { textScales } from '../../src/ui/window-rule';
import type { Core } from '../../src/app/core';
import { WINDOWS, roadTo, walked } from '../app/bestiary-chips';
import { composed, layoutFile } from '../app/helpers';
import { RIDES_LOOP_MS } from './fit/patience';

/** This file's own time limit: each clause walks the app from the Title to the Armoury in a window at every Text size. */
const LIST_MOVED_MS = RIDES_LOOP_MS;
const SCREEN = screens[0]!;
const CHIPS = Object.keys(SECTION_CHIPS);
/** How many faults a red line shows of all it found (the test's own). */
const SHOWN = 6;
/** A list at its rest: a place, not a number of the game. */
const REST = 0;
/** A px: a unit of the screen. */
const PX = 1;

/** The chips picked of a composing: those of the four that the composer says are the one picked (`Control.picked`). */
const pickedIn = (laid: Composed): string[] => laid.controls.filter((c) => CHIPS.includes(c.id) && c.picked === true).map((c) => c.id);
/** The chips of the sections' row of a file: the children, of the one element that holds all four, that carry a chip's key. */
const chipsOf = (elements: LayoutElement[]): LayoutElement[] => {
  for (const el of each(elements)) {
    const chips = (el.children ?? []).filter((k) => k.text_key !== undefined && CHIPS.includes(k.text_key));
    if (CHIPS.every((key) => chips.some((c) => c.text_key === key))) return chips;
  }
  return [];
};
/** The lit chips of a row: those whose look no other chip of the row wears. */
const litIn = (elements: LayoutElement[]): string[] => chipsOf(elements).filter((c, _i, all) => all.filter((o) => o.state === c.state).length === 1).map((c) => c.text_key!);

/** The Armoury as it stands at a window and a Text size: the presses that lead to it, the list its chips bring, its end, each chip's place in the row's order, and what is amiss of the ground. */
interface Stood { where: string; pct: number; scale: number; path: string[]; list: string; over: number; reach: number[]; faults: string[] }
const stoodAt = new Map<string, Stood>();
/** The Armoury of a window and a Text size, found once (the presses that lead to it are searched for from the Title). */
function armoury(window: string, scale: number): Stood {
  const key = JSON.stringify([window, scale]);
  const held = stoodAt.get(key);
  if (held !== undefined) return held;
  const made = found(window, scale);
  stoodAt.set(key, made);
  return made;
}
function found(window: string, scale: number): Stood {
  const pct = pctOf(scale);
  const where = `${window}, Text size ${pct}`;
  const path = roadTo(window, pct, SCREEN);
  const rest = composed(walked(window, pct, path));
  const tos = CHIPS.map((key) => rest.controls.find((c) => c.id === key)?.bringsTo);
  const faults: string[] = [];
  const list = tos.find((to) => to !== undefined)?.list ?? '';
  CHIPS.forEach((key, i) => { if (tos[i] === undefined) faults.push(`${key} carries no place`); else if (tos[i]!.list !== list) faults.push(`${key} brings "${tos[i]!.list}", not "${list}"`); });
  const scroll = rest.scrolls.find((sc) => sc.name === list);
  if (scroll === undefined) faults.push(`no list that scrolls is named "${list}"`);
  const lit = pickedIn(rest);
  if (lit.length !== 1 || lit[0] !== CHIPS[0]) faults.push(`with no place given the chips picked are ${lit.length === 0 ? 'none' : lit.join(' and ')}, not the first alone`);
  return { where, pct, scale, path, list, over: scroll?.over ?? REST, reach: tos.map((to) => to?.reach ?? REST), faults };
}
/** A core that stands on the Armoury, the chip named pressed where one is. */
function standing(window: string, stood: Stood, pressed?: string): Core {
  const core = walked(window, stood.pct, stood.path);
  if (pressed !== undefined) core.act(pressed);
  return core;
}
/** The places asked of the list: each chip's place, and a px before it where the list can stand there. */
const placesOf = (stood: Stood): number[] => [...new Set(stood.reach.flatMap((r) => (r - PX >= REST ? [r - PX, r] : [r])))].sort((a, b) => a - b);
/** THE ORACLE: of the chips whose place the list has reached, the one of the greatest place; of equals the later in the row. */
function oracle(stood: Stood, place: number): string | undefined {
  let best: number | undefined;
  stood.reach.forEach((r, i) => { if (r <= place && (best === undefined || r >= stood.reach[best]!)) best = i; });
  return best === undefined ? undefined : CHIPS[best];
}
/** The faults of the screens composed with the list stood at each place asked: the chips picked are not the oracle's alone. */
function strays(window: string, stood: Stood, pressed: string | undefined): { asked: number; other: number; lost: string[] } {
  const lost: string[] = [];
  let asked = 0;
  let other = 0;
  for (const place of placesOf(stood)) {
    const want: string | undefined = oracle(stood, place);
    if (want === undefined) continue;
    asked += 1;
    if (want !== (pressed ?? CHIPS[0])) other += 1;
    const lit: string[] = pickedIn(composed(standing(window, stood, pressed), { [stood.list]: place }));
    if (lit.length !== 1 || lit[0] !== want) lost.push(`${stood.where}, list at ${place} of ${stood.over}, pressed ${pressed ?? 'none'}: picked ${lit.length === 0 ? 'none' : lit.join(' and ')}, the window begins in ${want}`);
  }
  return { asked, other, lost };
}

describe('the Armoury: the lit chip follows the list that is moved, by the page\'s own binding (row O2835)', () => {
  for (const window of WINDOWS) {
    it(`${window}, (0) a control: at each Text size the Armoury is reached, each chip carries a place of one list, the first chip alone is picked at rest, and a chip pressed is the one picked where no place is given`, () => {
      for (const scale of textScales()) {
        const stood = armoury(window, scale);
        expect(stood.faults, `${stood.where}: the ground`).toEqual([]);
        expect(stood.over, `${stood.where}: the list is longer than its sight`).toBeGreaterThan(REST);
        for (const chip of CHIPS) expect(pickedIn(composed(standing(window, stood, chip))), `${stood.where}: ${chip} pressed, no place given`).toEqual([chip]);
      }
    }, LIST_MOVED_MS);

    it(`${window}, (1) at each Text size \`bound\` hands the field on: bound with the road's view and the field naming a chip under the list's name, that chip is the one lit`, () => {
      const lost: string[] = [];
      let asked = 0;
      for (const scale of textScales()) {
        const stood = armoury(window, scale);
        const core = standing(window, stood);
        const file = layoutFile(SCREEN, core.screen().moment ?? SCREEN, core.layout().family, scale);
        for (const chip of CHIPS) {
          asked += 1;
          // Handed loosely, so that this file is red by its expects and not by its types.
          const laid = Reflect.apply(bound, undefined, [SCREEN, file, null, core.ui(), true, () => null, core.view(), undefined, { [stood.list]: chip }]) as LayoutFile;
          const lit: string[] = litIn(laid.elements);
          if (lit.length !== 1 || lit[0] !== chip) lost.push(`${stood.where}, the field names ${chip}: lit ${lit.length === 0 ? 'none alone' : lit.join(' and ')}`);
        }
      }
      expect(asked).toBe(textScales().length * CHIPS.length);
      expect(lost.length, `${window}: ${lost.length} of ${asked} files bound do not light the chip the field names: ${lost.slice(0, SHOWN).join(' | ')}`).toBe(0);
    }, LIST_MOVED_MS);

    it(`${window}, (2) at each Text size, no chip pressed and the list stood at each chip's place and a px before it: the one chip picked is the chip of the section the window begins in`, () => {
      const all = textScales().map((scale) => strays(window, armoury(window, scale), undefined));
      const [asked, other, lost] = [all.reduce((n, a) => n + a.asked, 0), all.reduce((n, a) => n + a.other, 0), all.flatMap((a) => a.lost)];
      console.log(`armoury list moved, (2): ${window}: ${asked} places asked with no chip pressed; in ${other} of them the window begins in another section than the first; ${lost.length} not picked as the oracle names`);
      expect(other, `${window}: no place asked stands under another section than the first: the clause would hold nothing`).toBeGreaterThan(0);
      expect(lost.length, `${window}: ${lost.length} of ${asked} composings do not pick the chip of the section at the window's top: ${lost.slice(0, SHOWN).join(' | ')}`).toBe(0);
    }, LIST_MOVED_MS);

    it(`${window}, (3) at each Text size, the last chip pressed and the list then stood at each chip's place and a px before it: the one chip picked is the chip of the section the window begins in, not the one pressed`, () => {
      const pressed = [...CHIPS].pop()!;
      const all = textScales().map((scale) => strays(window, armoury(window, scale), pressed));
      const [asked, other, lost] = [all.reduce((n, a) => n + a.asked, 0), all.reduce((n, a) => n + a.other, 0), all.flatMap((a) => a.lost)];
      console.log(`armoury list moved, (3): ${window}: ${asked} places asked after a press of ${pressed}; in ${other} of them the window begins in another section than the one pressed; ${lost.length} not picked as the oracle names`);
      expect(other, `${window}: no place asked stands under another section than the one pressed: the clause would hold nothing`).toBeGreaterThan(0);
      expect(lost.length, `${window}: ${lost.length} of ${asked} composings do not pick the chip of the section at the window's top: ${lost.slice(0, SHOWN).join(' | ')}`).toBe(0);
    }, LIST_MOVED_MS);
  }
});
