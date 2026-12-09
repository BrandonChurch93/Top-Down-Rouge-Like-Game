// THE LAND VIEW IS HANDED WHICH FOUND WEAPONS ARE REVEALED (O2049; the lead's order of Dec 8, 2026, 8:57 AM MT:
// "the fact whether a found weapon is revealed (account().revealed, written in src/app/core.ts) handed to the
// Land view, failing test first, ONE sha, so that the second screens helper can build the named row and the
// icon of LR418"). The plan: game-plan/LEAD-RULINGS.md LR418 ("Once the weapon of a level is revealed, the dark
// shape on that level's seal becomes the weapon's own icon and stays, bought or not") and
// game-plan/GAME-PLAN-text.md l.431 (`menu.land.found_named`: "Takes the place of `menu.land.found_hint` once
// the level's weapon is revealed"). The reveal flag is the account's (GAME-PLAN-exact-rules.md l.71, E3:
// revealed is not bought): src/app/core.ts writes it in the step the loan's card stands open, in the save or,
// on a page with no save, in memory.
// THE FAULT: the Land view's view (src/ui/binders/land_view.ts `viewOf`) kept the gold, the land, the level and
// the levels cleared and let the reveal flags go, so its binder could not tell a level whose weapon is revealed
// from one whose weapon is not. This file holds the FACT handed (`LandView.revealed`, read by `revealedIn`),
// as the Store's view is handed it (src/ui/binders/store.ts); the row and the seal's icon are the second
// screens helper's to bind. The key stands only where a weapon is revealed (the view's PICK): a view of an
// account with none revealed is the view it was, so every test of the view that stood still stands.
// No number of the game is typed here: the schedule, the ids and the levels are the data's.
import './fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { REVEAL_SCHEDULE } from '../../src/sim/cards/index';
import { LANDS_KEPT, emptyKept, levelName } from '../../src/ui/binders/g2/account';
import type { Kept } from '../../src/ui/binders/g2/account';
import { revealedIn, viewOf } from '../../src/ui/binders/land_view';
import type { LandView } from '../../src/ui/binders/land_view';
import { composed, makeCore } from '../app/helpers';

const LAND = LANDS_KEPT[0]!.code;
/** The found weapons of the first land, by the reveal schedule, in its order. */
const LENT = REVEAL_SCHEDULE.filter((row) => String(row.level).startsWith(`${LAND}.`));
const LENT_LEVEL = (row: (typeof LENT)[number]): number => LANDS_KEPT[0]!.levels.map((l) => l.level).find((n) => levelName(LAND, n) === String(row.level))!;

function press(core: Core, id: string): void {
  const control = composed(core).controls.find((c) => c.id === id);
  expect(control, `${core.screen().id}/${core.screen().moment}: the control "${id}"`).toBeDefined();
  expect(control!.enabled, `${core.screen().id}: "${id}" is live`).toBe(true);
  expect(core.act(id), `${core.screen().id}: "${id}" is taken`).toBe('screen');
}
/** The Land view by its own road from the Title of a returning profile. */
function landView(core: Core): LandView {
  core.openScreen('title', 'returning_main');
  for (const id of ['menu.title.main_menu', 'level_select', 'menu.map.enter']) press(core, id);
  expect(core.screen().id).toBe('land_view');
  return core.view() as LandView;
}

describe('the Land view is handed which found weapons are revealed (O2049, LR418)', () => {
  it('the data lends a found weapon in the first land, so that the tests below are of something', () => {
    expect(LENT.length).toBeGreaterThan(0);
    for (const row of LENT) expect(LENT_LEVEL(row), String(row.level)).toBeDefined();
  });

  it('the view of an account holds the account\'s revealed weapons, by id, as the account keeps them', () => {
    const ids = LENT.map((row) => String(row.weapon));
    const account: Kept = { ...emptyKept(), revealed: ids };
    expect(revealedIn(viewOf(account))).toEqual(ids);
    // One of them alone: the others are not said revealed.
    expect(revealedIn(viewOf({ ...emptyKept(), revealed: ids.slice(0, 1) }))).toEqual(ids.slice(0, 1));
  });

  it('an account that names no revealed weapon (a view made by hand, a fixture) is read as none, and its view is the view it was', () => {
    expect(revealedIn(viewOf(emptyKept()))).toEqual([]);
    expect(revealedIn(viewOf({ ...emptyKept(), revealed: [] }))).toEqual([]);
    // The view's PICK: no key where none is revealed.
    expect(viewOf(emptyKept())).not.toHaveProperty('revealed');
    expect(viewOf({ ...emptyKept(), revealed: [] })).not.toHaveProperty('revealed');
  });

  it('the view holds a list of its own: a change of it does not reach the account', () => {
    const ids = LENT.map((row) => String(row.weapon));
    const account: Kept = { ...emptyKept(), revealed: ids };
    expect(viewOf(account).revealed).not.toBe(account.revealed);
    expect(viewOf(account).revealed).toEqual(account.revealed);
  });

  it('a press on the view keeps the flags: a level picked is of the same account', () => {
    const id = String(LENT[0]!.weapon), level = LENT_LEVEL(LENT[0]!);
    const view = viewOf({ ...emptyKept(), revealed: [id] }, { land: LAND });
    const picked = viewOf({ ...emptyKept(), revealed: [id] }, { ...view, level });
    expect(picked.level).toBe(level);
    expect(revealedIn(picked)).toEqual([id]);
  });

  it('a view that was keeps its land and its level and takes the reveal flags of the account as it stands now, not as it stood', () => {
    const id = String(LENT[0]!.weapon), level = LENT_LEVEL(LENT[0]!);
    const before = viewOf(emptyKept(), { land: LAND, level });
    expect(revealedIn(before)).toEqual([]);
    const after = viewOf({ ...emptyKept(), revealed: [id] }, before);
    expect(after.land).toBe(LAND);
    expect(after.level).toBe(level);
    expect(revealedIn(after)).toEqual([id]);
    // And the other way: a weapon the account no longer names (another save loaded) is not kept from the old view.
    expect(revealedIn(viewOf(emptyKept(), after))).toEqual([]);
  });

  it('on the page: the Land view reached by its own road holds what the account has revealed, a level picked after it too', () => {
    const id = String(LENT[0]!.weapon), level = LENT_LEVEL(LENT[0]!);
    const account: Kept = { ...emptyKept(), clears: { [LAND]: LANDS_KEPT[0]!.levels.map((l) => l.level).filter((n) => n < level) }, revealed: [id] };
    const core = makeCore('wide', undefined, undefined, account);
    const view = landView(core);
    expect(view.land).toBe(LAND);
    expect(revealedIn(view)).toEqual([id]);
    const untouched = makeCore('wide', undefined, undefined, { ...account, revealed: [] });
    expect(revealedIn(landView(untouched))).toEqual([]);
  });
});
