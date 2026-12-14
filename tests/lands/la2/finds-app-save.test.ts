// LAND 2, ITS FINDS THROUGH THE APP AND THE SAVE (the keeper's row O2398: "the finds of Land 2 are ridden by
// no ride through the app and the save"). The rides of tests/lands/la2/ go through the bed, which has no
// account; here the app's own core rides, on a save in memory, and what the land gives is read in the save
// and on the screens that show it.
//
// The plan:
// - game-plan/GAME-PLAN-exact-rules.md l.67 (E1: "Iron Snares, Plague Mire, Cinder Hatchets, Rime Glaive,
//   Saint's Ray and Storm Falcons at the third level of LA2 through LA7, in that order"), l.71 (E3: "The moment
//   the first loan card is presented to the player, write the reveal flag and add the weapon to the Armoury and
//   Store and Loadout sale regardless of the next action"); game-plan/GAME-PLAN-catalogue.md l.23 (iron_snares,
//   "Reveal in LA2 level 3").
// - game-plan/ENEMIES-lords.md l.137 ("First clear: War Wolf (MO4-1) and Blighted Mire");
//   game-plan/GAME-PLAN-catalogue.md l.144 (mount_war_wolf, "First clear LA2 level 10, The Horned Warden"),
//   l.38 (armour_blackwood_weald, "First clear LA2 level 10"); game-plan/GAME-PLAN-exact-rules.md l.89 (F6: "On
//   the first defeat of a lord ... Next plays the mount reveal, then opens the revealed land on the World Map
//   with the fog lifting"), l.127 (H5: the receipt's `mount_awarded_id`).
//
// What is the land's is read from the data and typed nowhere: the things the data's unlocks name for the land
// (src/data, `unlockOf`), the reveal schedule's row of the land, the land after it. The three ids of the
// plan's lines above are named once, to hold that the data's three are the plan's. No number of the game is
// typed. tests/app/reveal-flag.test.ts and tests/app/mount-road.test.ts (the screens') hold the same two seams
// on Land 1's lending level and on a lord laid into a first level; here they are ridden for Land 2, the lord's
// level by the lord's own fight.
//
// THE VIEW: the rides are the app's, begun as the Ride screen begins them, at the view the app lays (the
// data's field_zoom_start); this file lays no bed and no view of its own.
import { describe, expect, it } from 'vitest';
import { createCore } from '../../../src/app/core';
import type { Core } from '../../../src/app/core';
import { createSaves, landCode, memoryDoor } from '../../../src/app/save/index';
import type { Saves } from '../../../src/app/save/index';
import { CLEAR, lordWon } from '../../../src/app/settle';
import { dataTableIds, unlockOf } from '../../../src/data/index';
import { REVEAL_SCHEDULE } from '../../../src/sim/cards/index';
import { RIDE_OUT } from '../../../src/ui/binders/loadout';
import { CONTINUE as MOUNT_CONTINUE } from '../../../src/ui/binders/mount_won';
import { CONTINUE } from '../../../src/ui/binders/results';
import { itemOf, stateOf } from '../../../src/ui/binders/store';
import type { StoreView } from '../../../src/ui/binders/store';
import { ENTER, LANDS, isOpen, landControl } from '../../../src/ui/binders/world_map';
import type { MapView } from '../../../src/ui/binders/world_map';
import { composed, SEED, stepTo, windowOf } from '../../app/helpers';
import { FightRider } from '../../sim/integration/bed';
import { LAND_PLACE } from './ride';

/** The time limit of a test of this file, in the machine's milliseconds: each rides the real loop; no number of the game. */
const LIMIT_MS = 600_000;
/** The time limit of the one test that rides nothing and reads the made data alone (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own; the keeper's row O3634). No number of the game. */
const READS_DATA_MS = 60_000;
/** Counts and places of the tests, no number of the game. */
const NONE = 0;
const ONE = 1;
/** How many lengths of the level the lord's ride may take before it is called endless: a bound of the loop. */
const CAP_LENGTHS = 2;
/** The plan's three ids of what Land 2 gives (GAME-PLAN-catalogue.md l.23, l.38, l.144), named once. */
const PLAN_FINDS = ['armour_blackwood_weald', 'iron_snares', 'mount_war_wolf'];

const LAND = LANDS[LAND_PLACE]!;
const NEXT_LAND = LANDS[LAND_PLACE + ONE]!;
const LAST_LEVEL = LAND.levels[LAND.levels.length - ONE]!.level;
/** Every thing of the Store and of the mounts the data says this land opens, with what opens it. */
const FINDS = [...dataTableIds('store'), ...dataTableIds('mounts')].map((id) => ({ id, opens: unlockOf(id) })).filter((f) => f.opens.land === LAND.code);
const FOUND = FINDS.filter((f) => f.opens.kind === 'found');
const OF_THE_LORD = FINDS.filter((f) => f.opens.kind === 'lord');
/** The schedule's row of the land: the level that lends a found weapon, and the weapon. */
const LENT = REVEAL_SCHEDULE.find((row) => String(row.level).startsWith(`${LAND.code}.`))!;

function press(core: Core, id: string): void {
  const control = composed(core).controls.find((c) => c.id === id);
  expect(control, `${core.screen().id}/${core.screen().moment}: the control "${id}"`).toBeDefined();
  expect(control!.enabled, `${core.screen().id}: "${id}" is live`).toBe(true);
  expect(core.act(id), `${core.screen().id}: "${id}" is taken`).toBe('screen');
}

/** A save in memory that has won every land before this one and this land's levels before `level`, and a page on it. */
async function page(level: number): Promise<{ saves: Saves; core: Core }> {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  await saves.changeAccount((draft) => {
    for (const land of LANDS.slice(NONE, LAND_PLACE)) draft.clears[land.code] = land.levels.map((l) => l.level);
    draft.clears[LAND.code] = LAND.levels.map((l) => l.level).filter((n) => n < level);
  });
  return { saves, core: createCore({ window: windowOf('wide'), seed: SEED, saves }) };
}

/** The Store as the app shows it, by its own road from the Title of a returning profile. */
function storeOf(core: Core): StoreView {
  core.openScreen('title', 'returning_main');
  for (const id of ['menu.title.main_menu', 'menu.main.store']) press(core, id);
  expect(core.screen().id).toBe('store');
  return core.view() as StoreView;
}

describe('Land 2: what the land gives, through the app and the save (the keeper\'s row O2398)', () => {
  it('the data\'s unlocks of the land are the plan\'s three: one found weapon, lent on the schedule\'s level of the land, and two things of the lord\'s first fall on the land\'s last level', () => {
    expect(FINDS.map((f) => f.id).sort()).toEqual(PLAN_FINDS);
    expect(FOUND.map((f) => f.id)).toEqual([String(LENT.weapon)]);
    expect(FOUND.map((f) => `${LAND.code}.${f.opens.level}`)).toEqual([String(LENT.level)]);
    expect(OF_THE_LORD.map((f) => f.opens.level)).toEqual(OF_THE_LORD.map(() => LAST_LEVEL));
    expect(OF_THE_LORD.map((f) => f.opens.table).sort()).toEqual(['mounts', 'store']);
  }, READS_DATA_MS);

  it('the found weapon: by the road of the screens the land\'s level to win next is the lending one; its first hand shows the loan, and on that step the save holds the reveal and the Store sells it at the data\'s price, not before', { timeout: LIMIT_MS }, async () => {
    const weapon = String(LENT.weapon);
    const lending = FOUND[NONE]!.opens.level!;
    const { saves, core } = await page(lending);
    // Before: the Store does not stock it.
    expect(storeOf(core).revealed).toEqual([]);
    // The road from the Title of a returning profile: Main, the map, the land's plaque (the knight of a save
    // with no ride settled stands on the land of the first ride, src/ui/binders/world_map.ts viewOf: the
    // laid save's shape, not the land's), Enter, the Loadout of the land's level to win next, and Ride out.
    core.openScreen('title', 'returning_main');
    for (const id of ['menu.title.main_menu', 'level_select']) press(core, id);
    expect(core.act(landControl(LAND.code)), 'the land\'s plaque is taken').not.toBe('none');
    for (const id of [ENTER, 'menu.land.start']) press(core, id);
    press(core, RIDE_OUT);
    expect(String(core.state()!.meta.start.level)).toBe(String(LENT.level));
    expect(core.state()!.meta.start.loan).toBe(LENT.weapon);
    core.step();
    expect(saves.account().revealed).toEqual([]);
    stepTo(core, 'level_up');
    const open = core.state()!.run.overlay;
    expect(open !== null && open.kind === 'hand' && open.cards.some((card) => card.item === LENT.weapon)).toBe(true);
    expect(saves.account().revealed).toEqual([weapon]);
    expect(saves.account().fresh).toContain(weapon);
    expect(saves.account().unlocks.weapons).not.toContain(weapon);
    // The Store of the same page: revealed, new, and for sale at the price of the data's row.
    const store = storeOf(core);
    expect(store.revealed).toEqual([weapon]);
    expect(store.fresh).toContain(weapon);
    const item = itemOf(weapon)!;
    expect([item.lock.kind, stateOf(store, item), item.price !== null]).toEqual(['reveal', 'priced', true]);
  });

  it('the lord\'s first fall: the land\'s last level, ridden through the app to its Clear, is settled with the lord\'s mount; the mount is owned, the land\'s armour is for sale, and the next land is open on the map with the fog lifting', { timeout: LIMIT_MS }, async () => {
    const mount = OF_THE_LORD.find((f) => f.opens.table === 'mounts')!.id;
    const armour = OF_THE_LORD.find((f) => f.opens.table === 'store')!.id;
    const { saves, core } = await page(LAST_LEVEL);
    // Before: the armour stands under the lord's lock, the mount is not owned, the next land is shut.
    expect(stateOf(storeOf(core), itemOf(armour)!)).toBe('lord');
    expect(saves.account().unlocks.mounts).not.toContain(mount);
    // The ride, begun as the Ride screen begins it, with the rules' own test switch (RunStart.keptAlive: a
    // knight no one steers well rides the lord's fight to its end); ridden by the bed's fighter.
    core.rideAt(`${LAND.code}.${LAST_LEVEL}`, true);
    const state = core.state()!;
    expect([landCode(state.meta.level.land), state.meta.level.level, state.meta.start.clearedBefore]).toEqual([LAND.code, LAST_LEVEL, false]);
    const rider = new FightRider();
    const cap = CAP_LENGTHS * core.data.level(state.meta.start.level).lengthS * core.data.stepHz;
    let steps = NONE;
    for (; steps < cap && core.state()!.run.end === null; steps += ONE) {
      for (const body of rider.inputs(core.state()!)) core.press(body);
      if (!core.step()) break;
    }
    const end = core.state()!.run.end;
    console.log(`  ${LAND.code}.${LAST_LEVEL} through the app: ${steps} steps of at most ${cap}; the end ${end === null ? 'none' : end.route}; the lord ${JSON.stringify(core.state()!.stats.lordKilled ?? null)}`);
    expect(end?.route).toBe(CLEAR);
    // The lord's module said who fell and what he gives (contract 3, B4), and it is the data's.
    expect(lordWon(core.state()!, end!)).toEqual({ mount, land: NEXT_LAND.code });
    stepTo(core, 'victory');
    await saves.retry();
    // Settled: one receipt, which names the mount; the profile owns it; the level is cleared; the Victory is owed.
    const receipts = Object.values(saves.account().receipts);
    expect(receipts.map((r) => r.mount_awarded_id)).toEqual([mount]);
    expect(saves.account().unlocks.mounts).toContain(mount);
    expect(saves.account().clears[LAND.code]).toContain(LAST_LEVEL);
    expect(saves.account().pending).toEqual([{ run_id: receipts[NONE]!.run_id, mount, land: NEXT_LAND.code, ending: false }]);
    // The road after: CONTINUE shows the mount won, its CONTINUE opens the map with the fog lifting over the next land.
    press(core, CONTINUE);
    expect(core.screen().id).toBe('mount_won');
    press(core, MOUNT_CONTINUE);
    expect(core.state()).toBeNull();
    expect(core.screen()).toEqual({ id: 'world_map', moment: 'fog_lifting' });
    const map = core.view() as MapView;
    expect(map.lifting).toBe(NEXT_LAND.number);
    expect(isOpen(map, NEXT_LAND.number)).toBe(true);
    await saves.retry();
    expect(saves.account().pending).toEqual([]);
    // The Store: the land's armour has left the lord's lock and stands at the price of the data's row.
    const item = itemOf(armour)!;
    expect([stateOf(storeOf(core), item), item.price !== null]).toEqual(['priced', true]);
  });
});
