// THE ARMOURY'S SECTION CHIP PRESSED BRINGS ITS SECTION'S FIRST ROW INTO THE LIST'S SIGHT. A failing test alone
// (no file of src is moved by it; the cure is the binder's owner's and the page's), by the screens app builder's
// order of Dec 10, 2026, 12:33 PM MT: "write the failing test alone, a new file beside the other, the same
// picks: a section chip pressed brings its section's first row into the list's sight".
//
// THE PLAN'S LINES:
//   research/round7/compose/look/codex_armoury/RULES.md l.22: "The chips jump the list and the lit chip follows
//     the section in view (`codex_armoury Q3`)."
//   the same file l.63, rule 25: "Four chips jump the one list; a `rules` section head stands before a section
//     inside the list".
//   game-plan/LEAD-RULINGS.md l.666, LR507 (3): "Four chips jump one list of picture tiles (`codex_armoury Q3`)."
//   src/ui/binders/codex_armoury.ts, over `press`: "a section's chip (the list goes to that section)".
//
// WHAT WAS SEEN (MEASURED Dec 10, 2026 on a scratch build of the page, the builder's line at d761c877 with his
// two doors `fades()` and `placed(id)`, by the door `pressControl`, the wide window and the upright phone, the
// moments `early` and `sections_scrolled`, Text 100): after a press of the chip `Fusions`, `Relics` or
// `Weapons` the list stands at 0 of its length (0 of 1587.5 wide, 0 of 2275.5 on the upright phone).
//
// WHERE IT IS HELD: where a list stands is the page's own (src/app/game.ts `scrollAt`), so what is held here, as
// tests/app/pressed-brought.test.ts holds the chips of a row that moves sideways, is THE WORD THE PAGE ASKS
// AFTER A PRESS (src/app/inputs/lists.ts `pressedAt`) and what it answers, on the app's own road:
//   the Armoury is reached from the Title by presses; the list stands at its rest or at its end; a section's
//   chip is pressed (`Core.act`); the screen is composed anew with the list where it stood; the word is asked
//   of that composing for the chip pressed; the screen is composed at the places it names (where it names
//   none, where the list stood); and there every tile of the section's first row stands WHOLE in the list (in
//   sight, cut at no side, its list asked to move no more for it).
// SAID AND HELD BY NO LINE: how many presses were walked and at how many the first row stood whole after.
//
// PICKS of this test (its own):
//   PICK (the same as tests/ui/binders/codex_armoury_section_lit.test.ts: the press is the binder's own, by
//     `Core.act`; the place is asked of the one word the page asks after a press). A cure that brings the list
//     on another road (a word of its own that the page asks, a place the binder's step carries) leaves this file
//     red: it is then to be laid again on that road. To undo: remove this file.
//   PICK (what "its section's first row into the list's sight" is): the tiles of the section that stand at the
//     height of its first tile, each whole in the list. WHERE in the list the row stands (at its top, the head
//     over it in sight or not) is not held: research/round7/compose/look/codex_armoury/RULES.md rule 17 is the
//     place's own rule.
//   PICK (the cases): a chip pressed with the list at its rest and at its end, where the section's first row
//     does not already stand whole; a place at which it does is no case. A chip its own row hides (the phones
//     at the larger Text sizes) is pressed with that row where the composing says the chip is whole.
//   The list, the tiles and the sections are found, not named: the list is the window that moves up and down
//     and holds one control for each tile of the carried file; a tile's entry is the file's (`tilesOf`), its
//     section the binder's (`sectionOf`).
// NOT HELD HERE: that the page asks the word after each press (src/app/game.ts; the page's check holds it);
// a page drawn; the chip lit after the press (the file beside this one).
// No number of the game is typed: the windows are the config's, the Text sizes the rule's (`textScales`).
import '../fit/limit-loop';
import { describe, expect, it } from 'vitest';
import * as lists from '../../../src/app/inputs/lists';
import { SECTION_CHIPS, screens, sectionOf, tilesOf } from '../../../src/ui/binders/codex_armoury';
import { pctOf } from '../../../src/ui/chest-extras';
import type { Composed, Control, Scroll } from '../../../src/ui/compose';
import { textScales } from '../../../src/ui/window-rule';
import type { Core } from '../../../src/app/core';
import { WINDOWS, roadTo, walked } from '../../app/bestiary-chips';
import { composed, layoutFile } from '../../app/helpers';
import { RIDES_LOOP_MS } from '../fit/patience';

/** This file's own time limit: it walks the app from the Title to the Armoury in every window at every Text size. */
const SECTION_JUMP_MS = RIDES_LOOP_MS;
const SCREEN = screens[0];
const CHIPS = Object.keys(SECTION_CHIPS);
/** How many faults a red line shows of all it found (the test's own). */
const SHOWN = 6;

type Places = Record<string, number>;
/** The word of the lists' roads for a press, read loosely so that this file is red by its expects and not by its types. */
type PressedAt = (id: string, controls: readonly Control[], at: Readonly<Places>) => Places | null;
const pressedAt = (lists as unknown as { pressedAt?: PressedAt }).pressedAt;

/** True of a control that takes a press where it stands: live and in sight (more than half of it, src/ui/compose.ts `unseen`). */
const pressable = (c: Control | undefined): boolean => c !== undefined && c.enabled && !c.unseen;
/** True of a control that stands whole in its list: in sight, cut at no side, its list asked to move no more for it. */
const whole = (c: Control | undefined): boolean => c !== undefined && !c.unseen && c.stop === undefined && c.reach === undefined;
const of = (laid: Composed, id: string): Control | undefined => laid.controls.find((c) => c.id === id);

/** The Armoury as it stands at a window and a Text size: the core, the list and its tiles, each with its entry. */
interface Stood { core: Core; path: string[]; pct: number; list: Scroll; tiles: { control: string; entry: string }[] }
function armoury(window: string, scale: number): Stood | null {
  const pct = pctOf(scale);
  const path = roadTo(window, pct, SCREEN);
  const core = walked(window, pct, path);
  const rest = composed(core);
  const moment = core.screen().moment;
  if (moment === null) return null;
  // The tiles of the file the screen stands on, in the list's order, each with its entry.
  const entries = tilesOf(layoutFile(SCREEN, moment, core.layout().family, scale).elements).map((t) => t.id);
  // The list: the window that moves up and down and holds one control for each tile.
  const list = rest.scrolls.find((sc) => sc.axis === undefined && rest.controls.filter((c) => c.list === sc.name).length === entries.length);
  if (list === undefined || entries.length === 0) return null;
  const tiles = rest.controls.filter((c) => c.list === list.name).map((c, i) => ({ control: c.id, entry: entries[i]! }));
  return { core, path, pct, list, tiles };
}
/** The tiles of a section's first row in a composing: those of the section that stand at the height of its first. */
function firstRow(laid: Composed, stood: Stood, chip: string): Control[] {
  const mine = stood.tiles.filter((t) => sectionOf(t.entry) === SECTION_CHIPS[chip]).map((t) => of(laid, t.control));
  const first = mine[0];
  return first === undefined ? [] : mine.filter((c): c is Control => c !== undefined && c.drawn.y === first.drawn.y);
}
/** The places a chip is pressed from: the list at its rest and at its end, the chip's own row where the chip is whole. */
function placesOf(stood: Stood, chip: string): Places[] {
  const at = of(composed(stood.core), chip);
  const row: Places = at?.list !== undefined && at.reach !== undefined ? { [at.list]: at.reach } : {};
  return [{ ...row }, { ...row, [stood.list.name]: stood.list.over }];
}

describe('the Armoury: a section chip pressed brings its section\'s first row into the list\'s sight (RULES.md of codex_armoury l.22, rule 25; LR507 (3))', () => {
  for (const window of WINDOWS) {
    it(`${window}: at each Text size the Armoury is reached, its list holds a tile for every entry of each section, and each of the four chips takes a press that stays on the Armoury`, () => {
      for (const scale of textScales()) {
        const stood = armoury(window, scale);
        expect(stood, `${window}, Text size ${pctOf(scale)}: the list of the Armoury is found`).not.toBeNull();
        expect(stood!.list.over, `${window}, Text size ${stood!.pct}: the list is longer than its sight`).toBeGreaterThan(0);
        for (const chip of CHIPS) {
          const at = `${window}, Text size ${stood!.pct}, ${chip}`;
          expect(firstRow(composed(stood!.core), stood!, chip).length, `${at}: its section has a first row`).toBeGreaterThan(0);
          const from = placesOf(stood!, chip)[0]!;
          const core = walked(window, stood!.pct, stood!.path);
          expect(pressable(of(composed(core, from), chip)), `${at}: the chip takes a press`).toBe(true);
          expect(core.act(chip), `${at}: the press is taken`).toBe('screen');
          expect(core.screen().id, `${at}: the Armoury stays`).toBe(SCREEN);
        }
      }
    }, SECTION_JUMP_MS);

    it(`${window}: at each Text size, after a press of a section's chip with the list at its rest or at its end, every tile of the section's first row stands whole in the list at the places the word of a press names`, () => {
      const lost: string[] = [];
      let asked = 0;
      for (const scale of textScales()) {
        const stood = armoury(window, scale);
        expect(stood, `${window}, Text size ${pctOf(scale)}: the list of the Armoury is found`).not.toBeNull();
        for (const chip of CHIPS) for (const from of placesOf(stood!, chip)) {
          const core = walked(window, stood!.pct, stood!.path);
          const before = composed(core, from);
          // The chip takes a press, and its section's first row does not stand whole already: else this place is no case.
          if (!pressable(of(before, chip)) || firstRow(before, stood!, chip).every(whole)) continue;
          if (core.act(chip) !== 'screen' || core.screen().id !== SCREEN) continue;
          const after = composed(core, from);
          const named = pressedAt?.(chip, after.controls, from) ?? null;
          const shown = composed(core, named ?? from);
          const row = firstRow(shown, stood!, chip);
          asked += 1;
          if (row.length === 0 || !row.every(whole)) {
            const now = (named ?? from)[stood!.list.name] ?? 0;
            lost.push(`Text size ${stood!.pct}, ${chip}, the list at ${Math.round(from[stood!.list.name] ?? 0)} of ${Math.round(stood!.list.over)} px: after the press it stands at ${Math.round(now)} and ${row.filter(whole).length} of the ${row.length} tiles of the section's first row stand whole`);
          }
        }
      }
      console.log(`armoury section jump: ${window}: ${asked} presses of a section's chip whose first row did not stand whole, ${asked - lost.length} brought it whole into the list's sight`);
      expect(asked, `${window}: some press of a section's chip finds its first row out of the list's sight`).toBeGreaterThan(0);
      expect(lost.length, `${window}: ${lost.length} of ${asked} presses leave the section's first row out of the list's sight: ${lost.slice(0, SHOWN).join(' | ')}`).toBe(0);
      expect(typeof pressedAt, 'the lists\' roads name the word the page asks after a press (src/app/inputs/lists.ts `pressedAt`)').toBe('function');
    }, SECTION_JUMP_MS);
  }
});
