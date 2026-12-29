// A FOUND WEAPON ON THE LOADOUT (work/OWED.md row O196, its Loadout half). A FAILING test: red on main.
//
// game-plan/GAME-PLAN-exact-rules.md l.71, E3: "The moment the first loan card is presented to the player,
// write the reveal flag and add the weapon to the Armoury and Store and Loadout sale regardless of the next
// action." game-plan/SCREENS-menus.md l.21, the Loadout: "found weapons show a separate `BUY` outside that
// tray"; l.544: "`No weapons revealed yet.` in the `Found weapons` section in Save A" (the save with none
// revealed, l.476); l.566: Save B holds "two unbought found weapons at 400 each".
//
// THE FAULT (measured by the capture's builder on main's built page, Dec 10, 2026: "after the Victory of
// LA1.5 reveals Pyre Nova the Loadout says no weapons revealed yet"; READ on main: src/ui/binders/loadout.ts,
// `show`, "NOT SHOWN: ... the found weapons row", and its view carries no revealed weapon): a player who has
// found a weapon and not bought it opens the Loadout and reads that none is revealed, and the weapon is
// nowhere on it. The save's half is held (tests/app/reveal-flag.test.ts: the flag is written and the Store
// reads it); this file holds the Loadout's.
//
// HOW: a save that has won the levels before the first lending level of the first land, on the road a
// returning player rides from the Title to the Loadout (as tests/app/reveal-flag.test.ts rides it), the
// screen composed as the page composes it. The first case HOLDS what is true today (nothing revealed: the
// empty line stands and the weapon is not named), so that the second reads the same screen by the same
// words. The second is the fault: the same save with the weapon revealed and not bought.
// NOT HELD here, the builder's to lay with the cure: the `BUY` and the price beside the weapon, their
// controls and their places, the other windows and Text sizes. No number of the game is typed: the weapon,
// the level and the land are the data's.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { REVEAL_SCHEDULE } from '../../src/sim/cards/index';
import { LANDS_KEPT, levelName } from '../../src/ui/binders/g2/account';
import { nameOf, words } from '../../src/ui/words';
import { composed, SEED, windowOf } from './helpers';

const LAND = LANDS_KEPT[0]!.code;
/** The first level of the first land that lends a found weapon, by the reveal schedule. */
const LENT = REVEAL_SCHEDULE.find((row) => String(row.level).startsWith(`${LAND}.`))!;
const LENT_LEVEL = LANDS_KEPT[0]!.levels.map((l) => l.level).find((n) => levelName(LAND, n) === String(LENT.level))!;
const WEAPON = String(LENT.weapon);
/** The empty line of the Found weapons (game-plan/SCREENS-menus.md l.544), in the game's own words. */
const NONE = words('menu.store.found_none');

function press(core: Core, id: string): void {
  const control = composed(core).controls.find((c) => c.id === id);
  expect(control, `${core.screen().id}/${core.screen().moment}: the control "${id}"`).toBeDefined();
  expect(control!.enabled, `${core.screen().id}: "${id}" is live`).toBe(true);
  expect(core.act(id), `${core.screen().id}: "${id}" is taken`).toBe('screen');
}

/** A save that has won every level of the first land before the lending one, and a page on it at the Loadout. */
async function loadout(more: (draft: Parameters<Parameters<Saves['changeAccount']>[0]>[0]) => void = () => {}): Promise<{ saves: Saves; core: Core }> {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  await saves.changeAccount((draft) => {
    draft.clears[LAND] = LANDS_KEPT[0]!.levels.map((l) => l.level).filter((n) => n < LENT_LEVEL);
    more(draft);
  });
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves });
  core.openScreen('title', 'returning_main');
  for (const id of ['menu.title.main_menu', 'level_select', 'menu.map.enter', 'menu.land.start']) press(core, id);
  expect(core.screen().id).toBe('loadout');
  return { saves, core };
}
/** Every line of words the screen shows. */
const lines = (core: Core): string[] => composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));

describe('a found weapon on the Loadout (exact-rules E3: "add the weapon to the Armoury and Store and Loadout sale")', () => {
  it('after buying the first discovery, Loadout names the owned weapon instead of offering it again', async () => {
    const { core } = await loadout(draft => {
      draft.revealed.push(WEAPON);
      draft.unlocks.weapons.push(WEAPON);
    });
    const shown = lines(core);
    expect(shown).not.toContain(NONE);
    expect(shown).toContain(`${words('menu.loadout.owned')}: ${nameOf(WEAPON)}`);
    expect(composed(core).controls.some(c => c.id.startsWith('buy_') && c.enabled)).toBe(false);
  });

  it('HOLDS: with no weapon revealed the Loadout says so in the Found weapons\' own empty line and names no found weapon', async () => {
    const { saves, core } = await loadout();
    expect(saves.account().revealed).toEqual([]);
    expect(lines(core)).toContain(NONE);
    expect(lines(core)).not.toContain(nameOf(WEAPON));
  });

  it('with a weapon revealed and not bought, the Loadout does not say that none is revealed, and it names the weapon', async () => {
    const { saves, core } = await loadout((draft) => { draft.revealed.push(WEAPON); });
    expect(saves.account().revealed).toEqual([WEAPON]);
    expect(saves.account().unlocks.weapons).not.toContain(WEAPON);
    const shown = lines(core);
    expect(shown, `the Loadout of a save that has revealed ${nameOf(WEAPON)}: the empty line "${NONE}"`).not.toContain(NONE);
    expect(shown, `the Loadout of a save that has revealed ${nameOf(WEAPON)}: the weapon's name`).toContain(nameOf(WEAPON));
  });
});
