// ROW O2679 (cured since): THE BESTIARY'S LAND ROW RESTED WITH NO CUT CHIP AT ITS EDGE ON THE COMPUTER AT TEXT
// SIZE 125. Found at the writing of tests/app/bestiary-chips-sideways.test.ts (row O2645 of work/OWED.md) and
// numbered by the keeper on Dec 10, 2026. This file was written as that row's red, on the page's own road. The
// cure came in src: src/ui/chips-rest.ts rests a row of chips that pans with a chip cut by the fade through its
// word, and tests/ui/chips-rest.test.ts holds that on the bound files. This file stays as the watch of the road.
//
// THE PLAN: game-plan/LEAD-RULINGS.md l.334, LR247 (19): "The Bestiary land row is one row of chips. Where the
// nine do not fit, the row scrolls sideways with the cut chip showing at the edge, and the chosen chip is brought
// into view." research/round7/compose/KNOWN-ITEMS.md l.210: "a chip row that scrolls rests with its last chip in
// view, cut by the fade through its word".
//
// WHAT STOOD, MEASURED on d1299406 as this file was written, before the cure: on the computer at Text size 125
// the row's edge fell between two chips (six stood whole, the seventh began 1 px past the edge), so nothing at
// the edge told that more lay beyond it; in the other eleven of the twelve (four windows, three Text sizes) one
// chip showed cut. The sister file holds the cut chip at Text size 100 alone; this one asks it at every Text size.
//
// WHAT THIS FILE ASKS, in every window at every Text size, of the row at rest where the nine do not fit: ONE
// chip shows at the row's right edge, cut by it; the chips before it stand whole; those after it are out of
// sight.
//
// TWO GUARDS OF ITS OWN PREMISES (row O4200): a Text size was walked; and every chip of the row is live, so that
// a chip not whole is one the row's window cuts or hides, and no other.
//
// NOT HELD here: how much of the cut chip shows (printed in the run's own line and not asked; the measure of
// research/round7/compose/KNOWN-ITEMS.md l.210, cut by the fade through its word, is held on the bound files by
// tests/ui/chips-rest.test.ts); the fade (row O2662); the row moved.
//
// No number of the game is typed.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Control, Scroll } from '../../src/ui/compose';
import { pctOf } from '../../src/ui/chest-extras';
import { textScales } from '../../src/ui/window-rule';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { CHIPS, WINDOWS, chipsOf, roadTo, walked, whole } from './bestiary-chips';
import { composed } from './helpers';

/** This test's own time limit: it walks the app from the Title to the Bestiary in every window, at every Text size, and composes carried files. */
const CUT_CHIP_MS = RIDES_LOOP_MS;

/** The row's right edge, in the window's px. */
const edgeOf = (row: Scroll): number => row.rect.x + row.rect.width;
/** True of a chip that shows at the row's right edge and is cut by it: not whole, and some of it left of the edge. */
const showsCut = (chip: Control, row: Scroll): boolean => !whole(chip) && chip.drawn.x < edgeOf(row);
/** True of a chip wholly past the row's right edge. */
const pastEdge = (chip: Control, row: Scroll): boolean => chip.drawn.x >= edgeOf(row);

describe('O2679: the Bestiary\'s land row at rest shows one cut chip at its edge, at every Text size (LR247 (19))', () => {
  for (const window of WINDOWS) {
    it(`${window}: at each Text size the row that does not fit rests with one chip cut by its right edge, whole ones before it, none in sight after it`, () => {
      const told: string[] = [], wrong: string[] = [];
      for (const pct of textScales().map(pctOf)) {
        const at = `${window}, Text size ${pct}`;
        const rest = composed(walked(window, pct, roadTo(window, pct)));
        const row = rest.scrolls.find((sc) => sc.name === CHIPS);
        expect(row, `${at}: the Bestiary lays the row "${CHIPS}"`).toBeDefined();
        expect(row!.over, `${at}: the nine do not fit the row's window`).toBeGreaterThan(0);
        const chips = chipsOf(rest.controls);
        expect(chips.filter((c) => !c.enabled).map((c) => c.id), `${at}: every chip of the row is live`).toEqual([]);
        const cut = chips.filter((c) => showsCut(c, row!));
        const wholes = chips.filter(whole).length, past = chips.filter((c) => pastEdge(c, row!));
        const line = `${at}: ${wholes} whole, ${cut.length} cut at the edge${cut.map((c) => ` (${c.id}, ${Math.round(edgeOf(row!) - c.drawn.x)} px of it before the edge)`).join('')}, ${past.length} past it${past.length > 0 ? ` (the next begins ${Math.round(Math.min(...past.map((c) => c.drawn.x)) - edgeOf(row!))} px past the edge)` : ''}`;
        told.push(line);
        const first = chips.findIndex((c) => !whole(c));
        const holds = cut.length === [row].length && first >= 0 && cut[0] === chips[first] && chips.slice(0, first).every(whole) && chips.slice(first + 1).every((c) => pastEdge(c, row!));
        if (!holds) wrong.push(line);
      }
      console.log(`bestiary-cut-chip:\n${told.join('\n')}`);
      expect(told.length, `${window}: a Text size was walked`).toBeGreaterThan(0);
      expect(wrong, `${window}: ${wrong.length} of ${told.length} Text sizes rest with no one cut chip at the row's edge`).toEqual([]);
    }, CUT_CHIP_MS);
  }
});
