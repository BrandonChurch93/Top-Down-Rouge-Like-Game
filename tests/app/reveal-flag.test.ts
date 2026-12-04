// The reveal flag of a found weapon (game-plan/GAME-PLAN-exact-rules.md l.71, E3): "The moment the first loan
// card is presented to the player, write the reveal flag and add the weapon to the Armoury and Store and Loadout
// sale regardless of the next action. The first reveal is a permanent fact, not gated by Results. Death or
// leaving before the card ever shows does not discover it. ... In later runs where the same unbought loan is
// guaranteed again, use FOUND to mark the trial but do not award the reveal again." And LEAD-RULINGS.md LR430
// (src/app/save/account.ts, `fresh`): "a thing is NEW from the moment it is revealed".
// The fault: `revealed` and `fresh` of the account were written by no file of src/app, so a weapon lent and
// shown never came to the Store.
// No number of the game is typed here: the schedule, the ids and the levels are the data's.
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { REVEAL_SCHEDULE } from '../../src/sim/cards/index';
import { LANDS_KEPT, emptyKept, levelName } from '../../src/ui/binders/g2/account';
import type { Kept } from '../../src/ui/binders/g2/account';
import { RIDE_OUT } from '../../src/ui/binders/loadout';
import type { StoreView } from '../../src/ui/binders/store';
import { composed, makeCore, SEED, stepTo, windowOf } from './helpers';

const LAND = LANDS_KEPT[0]!.code;
/** The first level of the first land that lends a found weapon, by the reveal schedule. */
const LENT = REVEAL_SCHEDULE.find((row) => String(row.level).startsWith(`${LAND}.`))!;
const LENT_LEVEL = LANDS_KEPT[0]!.levels.map((l) => l.level).find((n) => levelName(LAND, n) === String(LENT.level))!;

function press(core: Core, id: string): void {
  const control = composed(core).controls.find((c) => c.id === id);
  expect(control, `${core.screen().id}/${core.screen().moment}: the control "${id}"`).toBeDefined();
  expect(control!.enabled, `${core.screen().id}: "${id}" is live`).toBe(true);
  expect(core.act(id), `${core.screen().id}: "${id}" is taken`).toBe('screen');
}

/** A save that has won every level of the first land before the lending one, and a page on it. */
async function page(more: (draft: Parameters<Parameters<Saves['changeAccount']>[0]>[0]) => void = () => {}): Promise<{ saves: Saves; core: Core }> {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  await saves.changeAccount((draft) => {
    draft.clears[LAND] = LANDS_KEPT[0]!.levels.map((l) => l.level).filter((n) => n < LENT_LEVEL);
    more(draft);
  });
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves });
  return { saves, core };
}
/** The road from the Title of a returning profile to the Loadout of the level to win next, and Ride out. */
function rideNext(core: Core): void {
  core.openScreen('title', 'returning_main');
  for (const id of ['menu.title.main_menu', 'level_select', 'menu.map.enter', 'menu.land.start']) press(core, id);
  press(core, RIDE_OUT);
  expect(String(core.state()!.meta.start.level)).toBe(String(LENT.level));
}
const loanShown = (core: Core): boolean => {
  const open = core.state()!.run.overlay;
  return open !== null && open.kind === 'hand' && open.cards.some((card) => card.item === LENT.weapon);
};

describe('the reveal flag of a found weapon (exact-rules E3)', () => {
  it('the first hand that shows the loan writes the flag and the NEW badge in the save, at that step and not before', async () => {
    const { saves, core } = await page();
    rideNext(core);
    expect(core.state()!.meta.start.loan).toBe(LENT.weapon);
    // The ride is begun and its banner shown: nothing is revealed yet (E3: "leaving before the card ever shows does not discover it").
    core.step();
    expect(saves.account().revealed).toEqual([]);
    stepTo(core, 'level_up');
    expect(loanShown(core)).toBe(true);
    expect(saves.account().revealed).toEqual([LENT.weapon]);
    expect(saves.account().fresh).toContain(LENT.weapon);
    // Revealed is not bought.
    expect(saves.account().unlocks.weapons).not.toContain(LENT.weapon);
    // Regardless of the next action: the hand stays open for more steps and the flag is written once.
    core.step();
    core.step();
    expect(saves.account().revealed).toEqual([LENT.weapon]);
    expect(saves.account().fresh.filter((id) => id === LENT.weapon)).toEqual([LENT.weapon]);
  });

  it('a later ride of the lending level shows the loan again and awards the reveal no second time; the NEW badge once seen is not laid again', async () => {
    const { saves, core } = await page((draft) => { draft.revealed.push(String(LENT.weapon)); });
    rideNext(core);
    stepTo(core, 'level_up');
    expect(loanShown(core)).toBe(true);
    expect(saves.account().revealed).toEqual([LENT.weapon]);
    expect(saves.account().fresh).not.toContain(LENT.weapon);
  });

  it('a page with no save keeps the reveal in memory: the Store reads the weapon as revealed and NEW after the hand showed it, and not before', () => {
    const account: Kept = { ...emptyKept(), clears: { [LAND]: LANDS_KEPT[0]!.levels.map((l) => l.level).filter((n) => n < LENT_LEVEL) } };
    // The Store is read by its own road from the Title of a returning profile (the screens' one way to the account in memory).
    const read = (core: Core): StoreView => {
      core.openScreen('title', 'returning_main');
      for (const id of ['menu.title.main_menu', 'menu.main.store']) press(core, id);
      expect(core.screen().id).toBe('store');
      return core.view() as StoreView;
    };
    const untouched = makeCore('wide', undefined, undefined, account);
    expect(read(untouched).revealed).toEqual([]);
    const core = makeCore('wide', undefined, undefined, account);
    rideNext(core);
    stepTo(core, 'level_up');
    expect(loanShown(core)).toBe(true);
    const store = read(core);
    expect(store.revealed).toEqual([LENT.weapon]);
    expect(store.fresh).toContain(LENT.weapon);
  });

  it('a ride that lends nothing reveals nothing at its first hand', async () => {
    const { saves, core } = await page();
    expect(core.act('menu.title.ride')).toBe('screen');
    expect(core.state()!.meta.start.loan).toBeNull();
    stepTo(core, 'level_up');
    expect(saves.account().revealed).toEqual([]);
    expect(saves.account().fresh).toEqual([]);
  });
});
