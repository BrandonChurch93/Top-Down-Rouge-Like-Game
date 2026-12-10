// The finds of Land 8: none (game-plan/GAME-PLAN-exact-rules.md l.67, E1: "Use the one reveal schedule owned by
// `GAME-PLAN-systems.md` (`LR23`): Pyre Nova and Rune Stones at LA1.5 and LA1.8; Iron Snares, Plague Mire,
// Cinder Hatchets, Rime Glaive, Saint's Ray and Storm Falcons at the third level of LA2 through LA7, in that
// order; none in LA8"). The schedule is read as the Codex's Armoury reads it (src/ui/binders/codex_armoury.ts,
// foundAt and foundWeapons). No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { foundAt, foundWeapons } from '../../../src/ui/binders/codex_armoury';

/**
 * The time limit of one test of this file, in the machine's milliseconds: a limit of the test's own and no
 * number of the game (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 60,000 for one that reads a pack,
 * a carried file ...; none stands on vitest's own 5,000"). It rides no loop.
 */
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

/** The land of this folder, by its code in the plan's tables. */
const LAND = 'LA8';

describe('Land 8: no weapon is found in it (GAME-PLAN-exact-rules.md l.67, "none in LA8")', () => {
  it('the schedule of the found weapons is read, and none of them is found on a level of the land', () => {
    const found = foundWeapons();
    expect(found.length).toBeGreaterThan(0);
    expect(found.filter((id) => foundAt(id)!.land === LAND)).toEqual([]);
  });
});
