// THE BESTIARY'S LAND ROW IS ONE ROW OF CHIPS THAT SCROLLS SIDEWAYS, IN EVERY WINDOW (row O2645 of work/OWED.md:
// "the plan's LR304 stands against the Bestiary's sideways `land chips` on the computer"; its owner says first
// what is owed). Taken by the keeper's word of Dec 10, 2026, 6:58 AM MT.
//
// THE PLAN: game-plan/LEAD-RULINGS.md l.334, LR247 (19): "The Bestiary land row is one row of chips. Where the
// nine do not fit, the row scrolls sideways with the cut chip showing at the edge, and the chosen chip is brought
// into view." l.391, LR304: "The Bestiary's land row is chips, not tabs, and scrolls sideways where its nine
// chips do not fit (LR247 (19))"; the same line reads LR511 (8)(c) with it ("on the iPad and the computer ...
// the chips flow onto rows, with no sideways scroll"), which game-plan/rulings/LR511.md l.63 lays for "the
// Armoury's four".
// PICK of the screens app builder (his mail of Dec 10, 7:05 AM MT, which he gives the lead): "both lines stand
// in LR304 and they do not clash as I read them: the Bestiary's land row is named BY NAME as chips that scroll
// sideways (LR247 (19)), and the flow onto rows is LR511's for the Armoury's chips ... LR247 (19) governs the
// Bestiary in all four windows. Write the GREEN file that holds the sideways row with its cut chip in the four
// windows."
//
// HELD HERE, in every window:
//   at each Text size:
//   1. the row holds the nine: a chip of every land and the one of all the lands;
//   2. they are ONE row: every chip stands at one height, none flows onto a second row;
//   3. the nine do not fit, and the row moves sideways, a window of its file's own word, with no bar of the
//      composer's (research/round7/compose/SCHEMA.md l.156, "no bar is drawn sideways");
//   4. at rest the first chip stands whole; with the row moved to its end the last one does, and the first is
//      out of a finger's reach: the row moves all its way;
//   at the smallest Text size of the rules, 100 as this file was written:
//   5. at rest ONE chip shows at the row's right edge, cut by it, and it is the first chip that is not whole,
//      so the chips before it stand whole; those after it are out of sight.
//
// TWO GUARDS OF ITS OWN PREMISES (row O4203): every chip of the row is live, so that a chip not whole is one the
// row's window cuts or hides, and no other; and a Text size was walked.
//
// NOT HELD HERE: 5 at the larger Text sizes, where what stands is printed and not asked: the sister file
// tests/app/bestiary-cut-chip-owed.test.ts asks it at every Text size. WHAT STOOD, MEASURED on d1299406 as this
// file was written: on the computer at Text size 125 the row's edge fell between two chips (six whole, the
// seventh began 1 px past the edge), so no cut chip showed at rest; in the other eleven of the twelve one did.
// That was row O2679, cured since in src (src/ui/chips-rest.ts; tests/ui/chips-rest.test.ts holds it on the
// bound files). Nor held: the chosen chip brought into view (row O2663; tests/app/chip-pressed-place.test.ts),
// the fade of the phones (LR511 (11), (12)), the widths and the words of the chips (the binder's).
//
// No number of the game is typed: the nine are counted off the lands of the data.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Control, Scroll } from '../../src/ui/compose';
import { LANDS } from '../../src/ui/binders/world_map';
import { pctOf } from '../../src/ui/chest-extras';
import { textScales } from '../../src/ui/window-rule';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { CHIPS, WINDOWS, chipsOf, roadTo, walked, whole } from './bestiary-chips';
import { composed } from './helpers';

/** This test's own time limit: it walks the app from the Title to the Bestiary in every window, at every Text size, and composes carried files. */
const CHIPS_SIDEWAYS_MS = RIDES_LOOP_MS;
/** The chips of the row: one of every land, and the one of all the lands (LR247 (19), "the nine"). */
const NINE = [...LANDS, 'all the lands'].length;

/** The row's right edge, in the window's px. */
const edgeOf = (row: Scroll): number => row.rect.x + row.rect.width;
/** True of a chip that shows at the row's right edge and is cut by it: not whole, and some of it left of the edge. */
const showsCut = (chip: Control, row: Scroll): boolean => !whole(chip) && chip.drawn.x < edgeOf(row);
/** True of a chip wholly past the row's right edge. */
const pastEdge = (chip: Control, row: Scroll): boolean => chip.drawn.x >= edgeOf(row);

describe('the Bestiary\'s land row is one row of chips that scrolls sideways (O2645; LR247 (19), LR304)', () => {
  for (const window of WINDOWS) {
    it(`${window}: at each Text size the nine are one row that moves sideways all its way; at Text size 100 one cut chip shows at its edge`, () => {
      const told: string[] = [];
      const sizes = textScales().map(pctOf);
      const smallest = Math.min(...sizes);
      for (const pct of sizes) {
        const at = `${window}, Text size ${pct}`;
        const core = walked(window, pct, roadTo(window, pct));
        const rest = composed(core);
        const row = rest.scrolls.find((sc) => sc.name === CHIPS);
        expect(row, `${at}: the Bestiary lays the row "${CHIPS}"`).toBeDefined();
        const chips = chipsOf(rest.controls);
        expect(chips.filter((c) => !c.enabled).map((c) => c.id), `${at}: every chip of the row is live`).toEqual([]);
        // 1. The nine.
        expect(chips.length, `${at}: a chip of every land and the one of all the lands`).toBe(NINE);
        expect(new Set(chips.map((c) => c.id)).size, `${at}: each chip its own`).toBe(NINE);
        // 2. One row.
        expect(new Set(chips.map((c) => `${c.drawn.y}/${c.drawn.height}`)).size, `${at}: every chip at one height: ${chips.map((c) => `${c.drawn.y}/${c.drawn.height}`).join(' ')}`).toBe(1);
        // 3. They do not fit, and the row moves sideways.
        expect([row!.axis, row!.place], `${at}: the row moves sideways, a window of its file's own word`).toEqual(['x', true]);
        expect(row!.over, `${at}: the nine do not fit the row's window`).toBeGreaterThan(0);
        expect([row!.bar, row!.thumb], `${at}: no bar of the composer's on a row that moves sideways`).toEqual([undefined, undefined]);
        expect(rest.scrolls.filter((sc) => sc.name === CHIPS).length, `${at}: one window of that name`).toBe(1);
        // 4. All its way.
        expect(whole(chips[0]!), `${at}: at rest the first chip stands whole`).toBe(true);
        const ended = chipsOf(composed(core, { [CHIPS]: row!.over }).controls);
        expect(whole(ended[ended.length - 1]!), `${at}: with the row at its end the last chip stands whole`).toBe(true);
        expect(ended[0]!.unseen, `${at}: with the row at its end the first chip is out of a finger's reach`).toBe(true);
        // 5. The cut chip at the edge, at rest.
        const first = chips.findIndex((c) => !whole(c));
        const cut = chips.filter((c) => showsCut(c, row!));
        told.push(`${at}: the row over ${Math.round(row!.over)} px; at rest ${chips.filter(whole).length} whole, ${cut.length} cut at the edge${cut.length > 0 ? ` (${cut.map((c) => `${c.id}, ${Math.round(edgeOf(row!) - c.drawn.x)} px of it before the edge`).join('; ')})` : ''}, ${chips.filter((c) => pastEdge(c, row!)).length} past it`);
        if (pct !== smallest) continue;
        expect(cut.map((c) => c.id), `${at}: one chip shows at the row's edge, cut by it`).toEqual([chips[first]!.id]);
        expect(chips.slice(first + 1).every((c) => pastEdge(c, row!)), `${at}: the chips after it are out of sight`).toBe(true);
      }
      console.log(`bestiary-chips-sideways:\n${told.join('\n')}`);
      expect(told.length, `${window}: a Text size was walked`).toBeGreaterThan(0);
    }, CHIPS_SIDEWAYS_MS);
  }
});
