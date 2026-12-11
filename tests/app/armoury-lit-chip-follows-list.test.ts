// THE ARMOURY'S LIT CHIP NAMES THE SECTION AT THE TOP OF THE LIST'S WINDOW, WHEREVER THE LIST WAS MOVED TO
// (the keeper's row O2835). A failing test alone: no file of src and no file of another hand is moved by it.
//
// THE RULING (the lead's pm268 of Dec 11, 2026, 7:54 AM MT, as the keeper's row gives it): "O2835 RULED YES, his
// pick, the lit chip names the section at the top of the lists window".
// THE PLAN'S LINES: research/round7/compose/look/codex_armoury/RULES.md l.22, "The chips jump the list and the
// lit chip follows the section in view (`codex_armoury Q3`)"; game-plan/LEAD-RULINGS.md l.666, LR507 (3).
// THE FINDER'S LINE (the third screens' helper, Dec 10, 2026, 3:04 PM MT, on his piece 14): "the lit chip does
// not follow a list moved by wheel, drag or keys".
//
// WHAT STANDS TODAY (READ): the chip lit is laid by the binder from the road's view (`section`, set by a chip's
// press alone; src/ui/binders/codex_armoury.ts `press`), and where a list stands is the page's own
// (src/app/game.ts `scrollAt`), handed to the composer and not to the binder (`BindContext`, src/ui/bind.ts).
// So a list moved by a wheel, a drag or the keys moves no chip's light.
//
// WHAT IS HELD, on the app's own road (the Armoury reached from the Title by presses, as
// tests/ui/binders/codex_armoury_section_jump.test.ts reaches it), in every window at every Text size, the
// screen composed as the tests of the app compose it (tests/app/helpers.ts `composed`, the list's place given
// as the page gives it to the composer):
//   CONTROL  the Armoury is reached; its list is found and is longer than its sight; the four chips of the
//            sections are controls; with the list at its rest ONE chip is lit, the first section's; more than
//            one section can stand at the list's top; and at the place worked out for a section its first row
//            stands whole at the list's top with no tile of a section before it in sight.
//   (1)      no chip pressed, the list moved so that a section's first row stands at the list's top: the ONE
//            chip lit is that section's.
//   (2)      a chip pressed, and the list then moved to another section's place (its rest among them): the ONE
//            chip lit is the chip of the section at the list's top, not the chip pressed.
//
// PICKS of this test (its own; each to undo by its line):
//   PICK (which places are held): a place at which a section's FIRST ROW stands at the list's top, whole, with
//     nothing of a section before it in sight. There the section at the top of the list's window is in no
//     doubt. A place between (a row of one section cut at the top over the head of the next) is not held.
//   PICK (the road of the place): `composed(core, { [list]: place })`. A cure that hands the lists' places to
//     the binder by a word of its own lays that word in tests/app/helpers.ts too, as the page does; until
//     then this file stays red.
//   The list, the tiles, the sections and the places are found, not named: the list is the window that moves
//     up and down and holds one control for each tile of the carried file; a tile's entry is the file's
//     (`tilesOf`), its section the binder's (`sectionOf`), a chip's section the binder's (`SECTION_CHIPS`).
// NOT HELD HERE, AND ONE THING FOUND (MEASURED on the screens and app builder's 54bfd1e0, Text 100, the four
// windows): the LAST section's first row cannot stand at the list's top, the list ends first, so at the list's
// end the top of the window is still the section before it, while a press of the last section's chip brings
// the list to that end and lights the last chip. Which chip is lit at the list's end is the owner's pick or
// the lead's word, and no case of this file. Also not held: that the page hands the place on after a wheel, a
// drag or a key (src/app/game.ts; a page check holds a page); the look of a lit chip; the chips' own row and
// its fade; a page drawn.
// No number of the game is typed: the windows are the config's, the Text sizes the rule's (`textScales`).
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { SECTION_CHIPS, screens, sectionOf, tilesOf } from '../../src/ui/binders/codex_armoury';
import type { Section } from '../../src/ui/binders/codex_armoury';
import { pctOf } from '../../src/ui/chest-extras';
import type { Composed, Control, Scroll } from '../../src/ui/compose';
import { textScales } from '../../src/ui/window-rule';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { WINDOWS, roadTo, walked } from './bestiary-chips';
import { composed, layoutFile } from './helpers';

/** This file's own time limit: it walks the app from the Title to the Armoury in every window at every Text size. */
const LIT_FOLLOWS_MS = RIDES_LOOP_MS;
const SCREEN = screens[0];
const CHIPS = Object.keys(SECTION_CHIPS);
/** A pixel of the design box: how near two edges are taken for one (the test's own; no number of the game). */
const HAIR = 1;
/** How many faults a red line shows of all it found (the test's own). */
const SHOWN = 6;

/** The chips lit in a composing: the controls of the sections' chips that are the one picked (`Control.picked`). */
const litOf = (laid: Composed): string[] => laid.controls.filter((c) => CHIPS.includes(c.id) && c.picked === true).map((c) => c.id);
const of = (laid: Composed, id: string): Control | undefined => laid.controls.find((c) => c.id === id);

/** The Armoury as it stands at a window and a Text size: the road to it, its list, and its tiles, each with its section. */
interface Stood { path: string[]; pct: number; list: Scroll; tiles: { control: string; section: Section | null }[] }
function armoury(window: string, scale: number): Stood | null {
  const pct = pctOf(scale);
  const path = roadTo(window, pct, SCREEN);
  const core = walked(window, pct, path);
  const rest = composed(core);
  const moment = core.screen().moment;
  if (moment === null || moment === undefined) return null;
  // The tiles of the file the screen stands on, in the list's order, each with its entry.
  const entries = tilesOf(layoutFile(SCREEN, moment, core.layout().family, scale).elements).map((t) => t.id);
  // The list: the window that moves up and down and holds one control for each tile.
  const list = rest.scrolls.find((sc) => sc.axis === undefined && rest.controls.filter((c) => c.list === sc.name).length === entries.length);
  if (list === undefined || entries.length === 0) return null;
  const tiles = rest.controls.filter((c) => c.list === list.name).map((c, i) => ({ control: c.id, section: sectionOf(entries[i]!) }));
  return { path, pct, list, tiles };
}
const at = (core: Core, stood: Stood, place: number): Composed => composed(core, { [stood.list.name]: place });

/**
 * The place of the list at which a section's first row stands at the list's top, or null where the list ends
 * before it. Found in two steps: the list is brought to where the composer says the section's first tile is
 * whole (its `reach`; where it names none the tile is whole already), and from there by what is left between
 * the tile's top and the window's.
 */
function placeOf(core: Core, stood: Stood, section: Section): number | null {
  const first = stood.tiles.find((t) => t.section === section);
  if (first === undefined) return null;
  const seen = of(at(core, stood, 0), first.control);
  if (seen === undefined) return null;
  const from = seen.reach ?? 0;
  const whole = of(at(core, stood, from), first.control);
  if (whole === undefined) return null;
  const place = from + (whole.drawn.y - stood.list.rect.y);
  return place < -HAIR || place > stood.list.over + HAIR ? null : Math.min(Math.max(place, 0), stood.list.over);
}
/** The sections that can stand at the list's top, in the chips' order, each with its place. */
function casesOf(core: Core, stood: Stood): { section: Section; chip: string; place: number }[] {
  return CHIPS.flatMap((chip) => {
    const section = SECTION_CHIPS[chip]!;
    const place = placeOf(core, stood, section);
    return place === null ? [] : [{ section, chip, place }];
  });
}
/** What is wrong with a place worked out for a section, or null: its first row whole at the list's top, no tile of a section before it in sight. */
function misplaced(laid: Composed, stood: Stood, section: Section): string | null {
  const top = stood.list.rect.y;
  const first = of(laid, stood.tiles.find((t) => t.section === section)!.control);
  if (first === undefined || first.unseen) return 'the section\'s first tile is out of sight';
  if (Math.abs(first.drawn.y - top) > HAIR) return `the section's first tile stands ${Math.round(first.drawn.y - top)} px from the list's top`;
  const order = CHIPS.map((chip) => SECTION_CHIPS[chip]);
  const before = stood.tiles.filter((t) => t.section !== null && order.indexOf(t.section) < order.indexOf(section)).map((t) => of(laid, t.control));
  const shows = before.filter((c) => c !== undefined && !c.unseen && c.drawn.y + c.drawn.height > top + HAIR);
  return shows.length > 0 ? `${shows.length} tiles of a section before it show under the list's top` : null;
}

describe('the Armoury: the lit chip names the section at the top of the list\'s window (row O2835; the lead\'s pm268; RULES.md of codex_armoury l.22)', () => {
  for (const window of WINDOWS) {
    it(`${window}: CONTROL: at each Text size the Armoury is reached, its list is found and moves, the four chips are controls, one chip is lit at the list's rest, the first section's, and more than one section can stand at the list's top, each at the place worked out for it`, () => {
      for (const scale of textScales()) {
        const stood = armoury(window, scale);
        const where = `${window}, Text size ${pctOf(scale)}`;
        expect(stood, `${where}: the list of the Armoury is found`).not.toBeNull();
        expect(stood!.list.over, `${where}: the list is longer than its sight`).toBeGreaterThan(0);
        const core = walked(window, stood!.pct, stood!.path);
        const rest = at(core, stood!, 0);
        expect(CHIPS.filter((chip) => of(rest, chip) === undefined), `${where}: every chip of a section is a control`).toEqual([]);
        expect(litOf(rest), `${where}: the list at its rest: the one chip lit is the first section's`).toEqual([CHIPS[0]]);
        const cases = casesOf(core, stood!);
        expect(cases.length, `${where}: more than one section can stand at the list's top`).toBeGreaterThan(1);
        expect(cases[0]!.chip, `${where}: the first section stands at the list's top`).toBe(CHIPS[0]);
        expect(cases.map((c) => `${c.chip}: ${misplaced(at(core, stood!, c.place), stood!, c.section)}`).filter((line) => !line.endsWith(': null')), `${where}: each section stands where its place was worked out`).toEqual([]);
      }
    }, LIT_FOLLOWS_MS);

    it(`${window}: (1) at each Text size, no chip pressed, the list moved so that a section's first row stands at the list's top: the one chip lit is that section's`, () => {
      const lost: string[] = [];
      let asked = 0;
      for (const scale of textScales()) {
        const stood = armoury(window, scale);
        expect(stood, `${window}, Text size ${pctOf(scale)}: the list of the Armoury is found`).not.toBeNull();
        const core = walked(window, stood!.pct, stood!.path);
        for (const c of casesOf(core, stood!).slice(1)) {
          asked += 1;
          const lit = litOf(at(core, stood!, c.place));
          if (lit.length !== 1 || lit[0] !== c.chip) lost.push(`Text size ${stood!.pct}, the list at ${Math.round(c.place)} of ${Math.round(stood!.list.over)} px, the section of ${c.chip} at its top: lit ${JSON.stringify(lit)}`);
        }
      }
      console.log(`armoury lit chip follows the list: ${window}: (1) ${asked} places of a section at the list's top with no chip pressed, ${asked - lost.length} with that section's chip the one lit`);
      expect(asked, `${window}: some section after the first can stand at the list's top`).toBeGreaterThan(0);
      expect(lost.slice(0, SHOWN), `${window}: ${lost.length} of ${asked} places light another chip than the section's at the list's top`).toEqual([]);
    }, LIT_FOLLOWS_MS);

    it(`${window}: (2) at each Text size, a chip pressed and the list then moved to another section's place: the one chip lit is the chip of the section at the list's top, not the chip pressed`, () => {
      const lost: string[] = [];
      let asked = 0;
      for (const scale of textScales()) {
        const stood = armoury(window, scale);
        expect(stood, `${window}, Text size ${pctOf(scale)}: the list of the Armoury is found`).not.toBeNull();
        const cases = casesOf(walked(window, stood!.pct, stood!.path), stood!);
        for (const pressed of CHIPS) {
          const core = walked(window, stood!.pct, stood!.path);
          expect(core.act(pressed), `${window}, Text size ${stood!.pct}, ${pressed}: the press is taken`).toBe('screen');
          expect(core.screen().id, `${window}, Text size ${stood!.pct}, ${pressed}: the Armoury stays`).toBe(SCREEN);
          for (const c of cases) {
            if (c.chip === pressed) continue;
            asked += 1;
            const lit = litOf(at(core, stood!, c.place));
            if (lit.length !== 1 || lit[0] !== c.chip) lost.push(`Text size ${stood!.pct}, ${pressed} pressed, then the list at ${Math.round(c.place)} of ${Math.round(stood!.list.over)} px, the section of ${c.chip} at its top: lit ${JSON.stringify(lit)}`);
          }
        }
      }
      console.log(`armoury lit chip follows the list: ${window}: (2) ${asked} places of another section at the list's top after a chip's press, ${asked - lost.length} with that section's chip the one lit`);
      expect(asked, `${window}: some place of another section after a press`).toBeGreaterThan(0);
      expect(lost.slice(0, SHOWN), `${window}: ${lost.length} of ${asked} places after a press light another chip than the section's at the list's top`).toEqual([]);
    }, LIT_FOLLOWS_MS);
  }
});
