// A CHIP OF THE BESTIARY'S LAND ROW, PRESSED BY A FINGER WHILE THE ROW'S EDGE CUTS IT: WHAT THE COMPOSING AND THE
// PAGE'S OWN ROAD SAY OF IT (row O2663 of work/OWED.md: "a chip lit by a finger's press on a screen that stands is
// brought into view by nothing", read in src/app/game.ts `showScreen` by floor reader 8, not measured). Taken by
// the keeper's word of Dec 10, 2026, 6:58 AM MT, with the yes of the screens app builder of 7:05 AM ("(a) YES, the
// green file").
//
// THE PLAN: game-plan/LEAD-RULINGS.md l.334, LR247 (19): "The Bestiary land row is one row of chips. Where the
// nine do not fit, the row scrolls sideways with the cut chip showing at the edge, and the chosen chip is brought
// into view."
//
// HELD HERE, on every window at each Text size, for every chip of the row that a place of the row cuts while a
// finger still reaches it (more than half of it in sight, src/ui/compose.ts `unseen`):
//   1. the press is taken, and the composing names that chip, and no other of the row, the one PICKED;
//   2. with the row where it stood under the finger, the chip is still cut: the composing itself moves no row;
//   3. the page's road of a screen's opening (src/app/inputs/lists.ts `openedAt`), asked of the screen as it
//      stands after the press, names a place of the row, and there the chip stands whole and the road asks no more.
// So the road of a screen's opening names a place at which the chip stands whole.
//
// NOT HELD HERE: that the page asks a road after a press. As this file was written (READ on d1299406) the page
// asked the road of opening once, as a screen opens, and nothing after a press: that was row O2663. Since then
// the page asks a road of its own after a press (src/app/inputs/lists.ts `pressedAt`, asked in src/app/game.ts:
// READ in the texts of 2ee11fb49e2e2a3344e12e750df103f0c80f036e, not ridden for this file), and
// tests/app/pressed-brought.test.ts asks that road of the chips of the Codex's rows. The road asked here is the
// one the page asks as a screen comes.
//
// A GUARD OF ITS OWN PREMISE (row O4208): a window at a Text size was walked, so that the one case does not pass
// on nothing where the config names no window or the rules give no Text size.
//
// No number of the game is typed. What is typed: the name of the row as its file names it, and the share of a
// chip this file lays outside the row's edge, which is the test's own.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { openedAt } from '../../src/app/inputs/lists';
import { pctOf } from '../../src/ui/chest-extras';
import { textScales } from '../../src/ui/window-rule';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { BESTIARY, CHIPS, WINDOWS, chipsOf, roadTo, walked, whole } from './bestiary-chips';
import { composed } from './helpers';

/** This test's own time limit: it walks the app from the Title to the Bestiary in every window, at every Text size, and composes carried files for every chip. */
const CHIP_PLACE_MS = RIDES_LOOP_MS;
/** The share of a chip this file lays outside the row's edge: a finger still reaches a chip more than half in sight. The test's own. */
const OUTSIDE = 1 / 4;

describe('a chip of the Bestiary\'s land row pressed while the row cuts it (O2663; LR247 (19))', () => {
  it('in every window, at each Text size: the chip pressed is the one picked, it is still cut where the row stood, and the road of a screen\'s opening names the place where it is whole', () => {
    const told: string[] = [];
    for (const window of WINDOWS) for (const scale of textScales()) {
      const pct = pctOf(scale);
      const where = `${window}, Text size ${pct}`;
      const path = roadTo(window, pct);
      const rest = composed(walked(window, pct, path));
      const row = rest.scrolls.find((sc) => sc.name === CHIPS);
      expect(row, `${where}: the Bestiary lays the row "${CHIPS}"`).toBeDefined();
      expect([row!.axis, row!.place], `${where}: the row moves sideways, a place of its file's own word`).toEqual(['x', true]);
      expect(row!.over, `${where}: the row is longer than its window`).toBeGreaterThan(0);
      const chips = chipsOf(rest.controls);
      let pressed = 0;
      for (const chip of chips) {
        // The places of the row at which its edge cuts a share of this chip: its right edge, and its left.
        const right = chip.drawn.x + chip.drawn.width * (1 - OUTSIDE) - (row!.rect.x + row!.rect.width);
        const left = chip.drawn.x + chip.drawn.width * OUTSIDE - row!.rect.x;
        for (const place of [right, left]) {
          if (place <= 0 || place > row!.over) continue;
          const stood = { [CHIPS]: place };
          const core = walked(window, pct, path);
          const under = chipsOf(composed(core, stood).controls).find((c) => c.id === chip.id)!;
          // A finger reaches it, and the row's edge cuts it: else this place is no case of the row.
          if (!under.enabled || under.unseen || under.stop === undefined) continue;
          const at = `${where}, ${chip.id} with the row at ${Math.round(place)}`;
          expect(core.act(chip.id), `${at}: the press is taken`).toBe('screen');
          expect(core.screen().id, at).toBe(BESTIARY);
          const after = composed(core, stood);
          const lit = chipsOf(after.controls).filter((c) => c.picked === true);
          expect(lit.map((c) => c.id), `${at}: the chip pressed is the one picked of the row`).toEqual([chip.id]);
          expect(whole(lit[0]!), `${at}: with the row where it stood the chip is still cut`).toBe(false);
          // The road of a screen's opening, asked of the screen as it stands after the press.
          const asked = openedAt(after.controls, after.scrolls, stood);
          expect(asked, `${at}: the road names a place`).not.toBeNull();
          expect(asked![CHIPS], `${at}: a place of the row, within its way`).toBeGreaterThanOrEqual(0);
          expect(asked![CHIPS], `${at}: a place of the row, within its way`).toBeLessThanOrEqual(after.scrolls.find((sc) => sc.name === CHIPS)!.over);
          const shown = composed(core, asked!);
          expect(chipsOf(shown.controls).filter((c) => c.picked === true).map((c) => [c.id, whole(c)]), `${at}: there the chip stands whole`).toEqual([[chip.id, true]]);
          expect(openedAt(shown.controls, shown.scrolls, asked!), `${at}: and the road asks no more`).toBeNull();
          pressed += 1;
        }
      }
      expect(pressed, `${where}: some chip of the ${chips.length} is cut by a place of the row within a finger's reach`).toBeGreaterThan(0);
      told.push(`${where}: ${chips.length} chips, ${chips.filter(whole).length} whole at rest, the row over ${Math.round(row!.over)} px, ${pressed} presses on a cut chip`);
    }
    console.log(`chip-pressed-place:\n${told.join('\n')}`);
    expect(told.length, 'a window at a Text size was walked').toBeGreaterThan(0);
  }, CHIP_PLACE_MS);
});
