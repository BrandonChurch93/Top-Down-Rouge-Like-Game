// A RESULTS SCREEN ON THE WAY BACK TO THE MENU (the lead's ruling of Dec 6, 2026, 5:42 PM MT; src/app/way-back.ts):
// "between the press and the first frame of the menu no frame draws the panel without the picture of its
// field, and ... the picture is let go with the menu laid". Here the rule alone, picture by picture, under
// Node; tests/app/way-back-check.mjs holds it on the built page, where the picture is drawn.
import { describe, expect, it } from 'vitest';
import { createWayBack } from '../../src/app/way-back';
import type { WayBackDeed, WayBackTold } from '../../src/app/way-back';

// The test's own time limit, in ms (no number of the game): it reads no pack, no carried file and no loop.
const LIMIT_MS = 60000;
/** The pictures of a wait the test tells (its own: more than one, so that a kept picture is seen). */
const WAITED = 5;

const ride: WayBackTold = { riding: true, entering: false, waits: false };
const entering: WayBackTold = { riding: true, entering: true, waits: true };
const wait: WayBackTold = { riding: false, entering: false, waits: true };
const menu: WayBackTold = { riding: false, entering: false, waits: false };
const many = (told: WayBackTold, n = WAITED): WayBackTold[] => Array.from({ length: n }, () => told);

/** The deeds of a row of pictures, and whether the picture was held after each. */
function told(row: readonly WayBackTold[]): { deeds: WayBackDeed[]; held: boolean[] } {
  const way = createWayBack();
  const deeds: WayBackDeed[] = [];
  const held: boolean[] = [];
  for (const one of row) { deeds.push(way.next(one)); held.push(way.held()); }
  return { deeds, held };
}

describe('the one picture of the field on the way back from a run', () => {
  it('is taken at the first picture after the press, kept on every picture of the wait, and let go at the menu\'s first', () => {
    const row = [...many(ride), ...many(wait), ...many(menu)];
    const { deeds, held } = told(row);
    // No picture of the wait is without it: the panel that stays is never drawn alone.
    row.forEach((one, i) => { if (one === wait) expect(held[i], `picture ${i} of the wait`).toBe(true); });
    expect(deeds.slice(WAITED, WAITED + WAITED)).toEqual(['take', ...many(wait, WAITED - 1).map(() => 'keep')]);
    // Let go with the menu laid, once, and not held on any picture of the menu.
    expect(deeds.slice(WAITED + WAITED)).toEqual(['drop', ...many(menu, WAITED - 1).map(() => null)]);
    row.forEach((one, i) => { if (one === menu) expect(held[i], `picture ${i} of the menu`).toBe(false); });
  }, LIMIT_MS);

  it('is taken once: one picture, whatever the length of the wait', () => {
    const { deeds } = told([ride, ...many(wait, WAITED * WAITED), menu]);
    expect(deeds.filter((d) => d === 'take')).toHaveLength(1);
    expect(deeds.filter((d) => d === 'drop')).toHaveLength(1);
  }, LIMIT_MS);

  it('is taken on no picture of a ride, and on no wait that follows no field', () => {
    // A ride, a hand over it, a wait inside a ride (a screen of the run whose layout has not come).
    expect(told([...many(ride), { ...ride, waits: true }, ride]).deeds.every((d) => d === null)).toBe(true);
    // The menus: a wait from one menu to the next, a land asked for at a press, the land coming in.
    expect(told([menu, ...many(wait), menu, ...many(wait), ...many(entering), ride]).deeds.every((d) => d === null)).toBe(true);
    // A run left while its land was still coming in drew no field: there is no picture to take.
    expect(told([...many(entering), ...many(wait), menu]).deeds.every((d) => d === null)).toBe(true);
  }, LIMIT_MS);

  it('goes the same way from a run to the next: taken anew, the one before let go first', () => {
    const { deeds } = told([ride, wait, wait, menu, ...many(entering), ride, wait, menu]);
    expect(deeds).toEqual([null, 'take', 'keep', 'drop', ...many(entering).map(() => null), null, 'take', 'drop']);
  }, LIMIT_MS);

  it('a wait that ends in a ride, not in a menu, lets it go too', () => {
    const { deeds, held } = told([ride, wait, ride, ride]);
    expect(deeds).toEqual([null, 'take', 'drop', null]);
    expect(held[held.length - 1]).toBe(false);
  }, LIMIT_MS);
});
