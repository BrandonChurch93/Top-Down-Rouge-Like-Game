// WHAT A CONTROL BRINGS: THE WORD THE PAGE ASKS AFTER A PRESS (src/app/inputs/lists.ts `pressedAt`), by itself.
// The screens app builder's yes of Dec 10, 2026, 1:43 PM MT, with his three clauses: "(a) a clause in a test of
// tests/app for `pressedAt` itself: a control that brings a name no control holds is as today (the pressed one),
// and a control that brings nothing is as today; [...] (c) the chip's press must still say its own press to the
// page (focus, the lit chip), only the list's place comes from what it brings."
//
// THE PLAN'S LINES: research/round7/compose/look/codex_armoury/RULES.md l.22 ("The chips jump the list") and
// l.63, rule 25 ("Four chips jump the one list"); game-plan/LEAD-RULINGS.md l.666, LR507 (3).
//
// WHAT IS HELD, on made-up controls (no screen is laid: the Armoury on the app's road is held by
// tests/ui/binders/codex_armoury_section_jump.test.ts, the composer's carrying by tests/ui/control-brings.test.ts):
//   (1) a control pressed that brings another: the list of the one brought stands where that one asks;
//   (2) its own list stands where it asks itself, as today (a chip of a row that pans is still brought whole);
//   (3) a control that brings a name no control holds is as today;
//   (4) a control that brings nothing is as today;
//   (5) where the one brought stands whole and asks no move, the answer is the pressed one's own, as today.
// The places are the test's own made-up ones, named below: no number of the game.
import '../ui/fit/limit-files';
import { describe, expect, it } from 'vitest';
import * as lists from '../../src/app/inputs/lists';
import { READS_FILES_MS } from '../ui/fit/patience';

type Places = Record<string, number>;
interface Like { id: string; list?: string; reach?: number; across?: { list: string; reach: number }; brings?: string }
type PressedAt = (id: string, controls: readonly Like[], at: Readonly<Places>) => Places | null;
const pressedAt = (lists as unknown as { pressedAt: PressedAt }).pressedAt;

/** Two made-up lists and where they stand (the test's own places, in px of no screen). */
const ROWS = 'rows';
const CHIPS = 'chips';
const AT: Places = { [ROWS]: 0, [CHIPS]: 0 };
const ROW_ASKS = 640;
const CHIP_ASKS = 96;
/** A tile far down its list, a chip outside every list, a chip of a row that pans and is cut. */
const tile: Like = { id: 'tile', list: ROWS, reach: ROW_ASKS };
const whole: Like = { id: 'whole', list: ROWS };
const without = (c: Like): Like => { const { brings: _brings, ...rest } = c; return rest; };

describe('the word the page asks after a press: a control that brings another (the Armoury\'s section chips)', () => {
  it('(1) a control in no list that brings a control far down a list: that list stands where the one brought asks, and nothing else moves', () => {
    const chip: Like = { id: 'chip', brings: tile.id };
    expect(pressedAt(chip.id, [chip, tile], AT)).toEqual({ ...AT, [ROWS]: ROW_ASKS });
    expect(pressedAt(chip.id, [without(chip), tile], AT)).toBeNull();
  }, READS_FILES_MS);

  it('(2) a control of a row that pans, cut by its edge, that brings another: its own row stands where it asks, as today, and the list of the one brought where that one asks', () => {
    const chip: Like = { id: 'chip', list: CHIPS, reach: CHIP_ASKS, brings: tile.id };
    expect(pressedAt(chip.id, [without(chip), tile], AT)).toEqual({ ...AT, [CHIPS]: CHIP_ASKS });
    expect(pressedAt(chip.id, [chip, tile], AT)).toEqual({ [CHIPS]: CHIP_ASKS, [ROWS]: ROW_ASKS });
  }, READS_FILES_MS);

  it('(3) a control that brings a name no control holds is as today: the pressed one', () => {
    for (const chip of [{ id: 'chip', brings: 'none of these' }, { id: 'chip', list: CHIPS, reach: CHIP_ASKS, brings: 'none of these' }] as Like[]) {
      expect(pressedAt(chip.id, [chip, tile], AT)).toEqual(pressedAt(chip.id, [without(chip), tile], AT));
    }
    expect(pressedAt('chip', [{ id: 'chip', brings: 'none of these' }, tile], AT)).toBeNull();
  }, READS_FILES_MS);

  it('(4) a control that brings nothing is as today, and a press of the one brought itself is as today', () => {
    expect(pressedAt(tile.id, [tile], AT)).toEqual({ ...AT, [ROWS]: ROW_ASKS });
    expect(pressedAt(whole.id, [whole, tile], AT)).toBeNull();
    expect(pressedAt('gone', [tile], AT)).toBeNull();
  }, READS_FILES_MS);

  it('(5) where the one brought stands whole, the answer is the pressed one\'s own', () => {
    expect(pressedAt('chip', [{ id: 'chip', brings: whole.id }, whole], AT)).toBeNull();
    expect(pressedAt('chip', [{ id: 'chip', list: CHIPS, reach: CHIP_ASKS, brings: whole.id }, whole], AT)).toEqual({ ...AT, [CHIPS]: CHIP_ASKS });
  }, READS_FILES_MS);
});
