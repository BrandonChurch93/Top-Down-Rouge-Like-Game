import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { LANDS_KEPT, emptyKept } from '../../src/ui/binders/g2/account';
import type { Kept } from '../../src/ui/binders/g2/account';
import { sealControl } from '../../src/ui/binders/land_view';
import type { LandView } from '../../src/ui/binders/land_view';
import showcase from '../../config/showcase.json';
import { WINDOW_NAMES, composed, makeCore } from './helpers';

/**
 * THE SEAL OF THE CHOSEN LEVEL CARRIES THE MARK OF THE ONE PICKED (row O3007, the mark's half; floor reader 7's
 * finding of Dec 11, 2026, 12:3x AM MT: "no control of the Land view carries `picked`": the seal's state is its
 * lane's state, cleared, current or locked, and the ring of the chosen one is laid beside it, not in it).
 * The plan: game-plan/SCREENS-menus.md, the Land view: the selected seal bears the ring; the lead's pm241 (a):
 * by the keys and the controller the Land view opens with the focus on the chosen seal. The focus's rule
 * (src/app/inputs/intents.ts, floor reader 7's) reads the mark every screen's picked control carries
 * (src/ui/compose.ts, `Control.picked`); this file holds the mark alone: of the seals the Land view lays as
 * controls, the chosen level's carries it and no other does, on entry and after another seal is pressed.
 * No number of the game is typed: the land, its levels and the accounts are the account's own lists'.
 */
/** The time one case may take, in the machine's milliseconds (it reads and composes the carried files on the way from the Title; a number of the test's own). */
const WAY_MS = 60_000;
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const LAND = 'land_view';
const FIRST = LANDS_KEPT[0]!;
const LEVELS = FIRST.levels.map((l) => l.level);
/** The accounts: none won, the first level won, about half of the land's levels won. */
const WON = [...new Set([0, 1, Math.floor(LEVELS.length / 2)])].filter((n) => n < LEVELS.length);
const account = (won: number): Kept => ({ ...emptyKept(), clears: won === 0 ? {} : { [FIRST.code]: LEVELS.slice(0, won) } });
const ids = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled && c.id !== 'pause').map((c) => c.id);
const SEALS = new Map(LEVELS.map((level) => [sealControl(level), level] as const));
/** The levels whose seals, laid as controls, carry the mark of the one picked. */
const pickedSeals = (core: Core): number[] => composed(core).controls.filter((c) => c.picked === true && SEALS.has(c.id)).map((c) => SEALS.get(c.id)!);

/** The Land view of an account, reached from the Title by presses found, not named (tests/app/land-view-focus.test.ts, `atLand`). */
function atLand(window: string, kept: Kept): Core {
  const reach = (path: readonly string[]): Core => {
    const core = makeCore(window, undefined, undefined, kept);
    core.openScreen('title', 'returning_main');
    for (const id of path) core.act(id);
    return core;
  };
  const queue: string[][] = [[]];
  const seen = new Set<string>();
  while (queue.length > 0) {
    const path = queue.shift()!;
    const from = reach(path);
    if (from.screen().id === LAND) return from;
    if (seen.has(from.screen().id)) continue;
    seen.add(from.screen().id);
    for (const id of new Set(ids(from))) queue.push([...path, id]);
  }
  throw new Error('no press leads from the Title to the Land view');
}

describe('the Land view: the seal of the chosen level carries the mark of the one picked (row O3007)', () => {
  for (const window of WINDOWS) {
    for (const won of WON) {
      it(`${window}, ${won} won: on entry the chosen level's seal carries the mark, and no other seal does`, () => {
        const core = atLand(window, account(won));
        const chosen = (core.view() as LandView).level;
        expect(ids(core), 'the chosen seal takes a press').toContain(sealControl(chosen));
        expect(pickedSeals(core)).toEqual([chosen]);
      }, WAY_MS);
    }
    it(`${window}: another seal pressed takes the mark, and the seal before it carries it no more`, () => {
      const won = WON[WON.length - 1]!;
      const core = atLand(window, account(won));
      const before = (core.view() as LandView).level;
      const other = LEVELS.find((level) => level !== before && ids(core).includes(sealControl(level)));
      expect(other, 'a second seal that takes a press').toBeDefined();
      core.act(sealControl(other!));
      expect((core.view() as LandView).level, 'the level chosen now').toBe(other);
      expect(pickedSeals(core)).toEqual([other]);
    }, WAY_MS);
  }
});
