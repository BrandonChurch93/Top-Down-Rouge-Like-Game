// THE ENDING OWED AND THE VICTORY'S OTHER WAYS: UPGRADES, RETRY, AND SEVERAL OWED (the keeper's row O833, the
// screens and app builder's: "What MOUNT WON's road does not hold"; its ending is row O2600, built by the
// scaffold's builder on 9c24b662: tests/app/ending-road.test.ts and tests/app/ending-kept.test.ts hold the road
// Victory, mount, ending, Credits, the open World Map, and what Main keeps). The scaffold builder's yes of
// 7:40 AM MT, Dec 10, 2026: "ONE new file tests/app/ending-asides.test.ts, clauses A, B, C"; tests alone.
//
// THE PLAN, game-plan/GAME-PLAN-exact-rules.md l.89 (F6), three clauses that neither of those files presses:
//  A. "Main and Upgrades do not throw away an unseen earned reveal or ending." Both files press Main. Here the
//     Victory's UPGRADES is pressed with the reveal and the ending owed, a rank is bought there (BUY and its
//     prompt's CONFIRM), and Back
//     (l.174: "returns to the exact opener with new wallet shown") stands on the Victory with both still owed;
//     the same once the reveal is seen and the ending alone is owed.
//  B. "Victory Retry opens Loadout on the same level" with the ending owed, and what the ride after it leaves:
//     "The Gryphon is already owned and selectable for replays. Lord replays go straight to the World Map
//     without awarding the mount or auto-playing the ending again"; "Main shows View victory for an unfinished
//     presentation; it points to that saved Victory and is not Resume." (What gold the replay pays, l.89's
//     "replay rewards without another first-clear bonus or grant", is not read here.)
//  C. "If several are deferred, show the oldest first." tests/ui/binders/main_menu.test.ts holds it of the
//     binder's VIEW VICTORY; here two Victories are owed on one page, a lord's who opens a land and then the
//     last lord's with its ending, and Main's VIEW VICTORY is walked through both.
// And game-plan/GAME-PLAN-exact-rules.md l.127 (H5): "Save the result navigation when earned reveals or the
// ending remain unseen".
//
// PICK (of this file, l.89 says "do not throw away" and names no press): what "Upgrades" may do in between is
// read as its one deed that writes the account, a purchase; the refund is not pressed. To undo: take the
// purchase's lines (from `const before` to the forge's screen read after BUY) out of clause A.
// PICK (l.89, "the oldest first"): the oldest is the first of the account's list, as src/app/settle.ts lays it
// ("Owed at the end of the list: the save keeps it oldest first") and tests/ui/binders/main_menu.test.ts
// l.245 reads it.
//
// THE BED is the one of tests/app/ending-kept.test.ts: a land's last level begun through the core on a quiet
// field and ridden whole to its Clear, the lord's victory laid in the state as the lords' seam lays it
// (src/sim/boss/lords/seam.ts: `state.stats.lordKilled`) with the mount and the land the data's own section of
// that lord names (src/sim/boss/lords/numbers.ts `lordSection`). No lord is fought here.
// The screens, their moments and their buttons are the binders' own names; the three buttons of the results
// that the binder does not name are the words src/app/core.ts reads (`actInRun`), as tests/app/results.test.ts
// and tests/app/retry-level.test.ts write them. No number and no name of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { BACK, createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { CLEAR } from '../../src/app/settle';
import { lordSection } from '../../src/sim/boss/lords/numbers';
import { levelId } from '../../src/sim/contract/data';
import { CONFIRM, screens as BUY_SCREENS } from '../../src/ui/binders/buy_confirm';
import { CONTINUE as ENDING_CONTINUE, CREDITS, MOMENT as ENDING_MOMENT, screens as ENDING_SCREENS } from '../../src/ui/binders/campaign_ending';
import { TO_MAP, WORLD_MAP, creditsMoment } from '../../src/ui/binders/credits';
import { RIDE_OUT, screens as LOADOUT_SCREENS } from '../../src/ui/binders/loadout';
import type { LoadoutView } from '../../src/ui/binders/loadout';
import { VIEW_VICTORY } from '../../src/ui/binders/main_menu';
import { CONTINUE as MOUNT_CONTINUE, screens as MOUNT_SCREENS } from '../../src/ui/binders/mount_won';
import type { MountWonView } from '../../src/ui/binders/mount_won';
import { CONTINUE } from '../../src/ui/binders/results';
import { BUY, KINDS, priceOf, rowControl, screens as FORGE_SCREENS } from '../../src/ui/binders/upgrades';
import { LANDS } from '../../src/ui/binders/world_map';
import type { MapView } from '../../src/ui/binders/world_map';
import showcase from '../../config/showcase.json';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, composed, quietField, SEED, windowOf } from './helpers';

/** The named windows of config/showcase.json (its `windows` also holds a note; tests/app/mount-road.test.ts reads them so). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The screens of the road, by their binders' own folders. */
const ENDING = ENDING_SCREENS[0];
const MOUNT_WON = MOUNT_SCREENS[0];
const UPGRADES = FORGE_SCREENS[0];
const BUY_PROMPT = BUY_SCREENS[0];
const LOADOUT = LOADOUT_SCREENS[0];
const VICTORY = 'victory';
const MAIN_MENU = 'main_menu';
/** The Victory's ways that its binder does not name (src/app/core.ts `actInRun`; tests/app/results.test.ts presses the same). */
const TO_MAIN = 'run.result.main_menu';
const TO_UPGRADES = 'run.result.upgrades';
const RETRY = 'run.result.retry';
/** The first viewing of the Credits, on the finale's road (src/ui/binders/campaign_ending.ts `press`). */
const FIRST_VIEWING = creditsMoment({ finale: true, paused: false, endingSeen: false });
/** The first kind of the forge's table, and what its first rank costs an account that has bought none. */
const KIND = KINDS[0]!.id;
const FIRST_RANK = priceOf({ gold: null, ranks: {}, singles: [], selected: KIND }, KIND)!;
const NONE = 0;

type Land = (typeof LANDS)[number];
const LAST = LANDS[LANDS.length - 1]!;
const FIRST = LANDS[NONE]!;
const lastLevelOf = (land: Land): number => land.levels[land.levels.length - 1]!.level;

const settled = (saves: Saves): Promise<unknown> => saves.retry();
const live = (core: Core): string[] => [...new Set(composed(core).controls.filter((c) => c.enabled).map((c) => c.id))];
/** What is owed, oldest first: each Victory's unseen mount ('' once seen or where none was won) and whether its ending is unseen. */
/** The ranks the account holds of the forge's first kind. */
const rankIn = (saves: Saves): number => saves.account().ranks[KIND] ?? NONE;
const owed = (saves: Saves): [string, boolean][] => saves.account().pending.map((e) => [e.mount, e.ending]);

interface Page { saves: Saves; core: Core }

/** A page on an empty store. */
async function page(window: string): Promise<Page> {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  return { saves, core: createCore({ window: windowOf(window), seed: SEED, saves, modules: quietField }) };
}

/** The levels before a land's last one laid as cleared: of that land and of every land before it, as a campaign is ridden. */
async function campaignTo({ saves }: Page, land: Land): Promise<void> {
  await saves.changeAccount((draft) => {
    for (const l of LANDS.slice(NONE, LANDS.indexOf(land) + 1)) draft.clears[l.code] = l.levels.map((v) => v.level).filter((v) => l !== land || v !== lastLevelOf(land));
  });
}

/** The ride that stands, of a land's last level, ridden to its Clear with the land's lord fallen; the mount his section names. */
async function fall({ saves, core }: Page, land: Land): Promise<string> {
  const state = core.state()!;
  expect(state.meta.level).toEqual({ land: land.number, level: lastLevelOf(land) });
  const lord = lordSection(core.data, land.number);
  expect(lord.mount, `${lord.name} gives a mount`).not.toBeNull();
  state.stats.lordKilled = { card: lord.name, mount: lord.mount, opensLand: lord.opensLand };
  const level = levelId({ land: land.number, level: lastLevelOf(land) });
  const limit = core.data.level(level).lengthS * core.data.stepHz * 2;
  for (let n = NONE; core.state()!.run.end === null && n < limit; n += 1) if (!core.step()) break;
  expect(core.state()!.run.end?.route).toBe(CLEAR);
  expect(core.screen().id).toBe(VICTORY);
  await settled(saves);
  return lord.mount!;
}

/** A land's last level begun through the core for the first time, and its lord fallen: the Victory stands, settled. */
async function firstFall(on: Page, land: Land): Promise<string> {
  await campaignTo(on, land);
  on.core.rideAt(levelId({ land: land.number, level: lastLevelOf(land) }), true);
  expect(on.core.state()!.meta.start.clearedBefore, 'the first ride of the level').toBe(false);
  return fall(on, land);
}

/** The ending and the Credits' first viewing seen through from the ending: the fully open World Map stands and nothing is owed. */
async function throughTheEnding({ saves, core }: Page): Promise<void> {
  expect(core.screen()).toEqual({ id: ENDING, moment: ENDING_MOMENT });
  expect(core.act(ENDING_CONTINUE)).toBe('screen');
  expect(core.screen()).toEqual({ id: CREDITS, moment: FIRST_VIEWING });
  expect(core.act(TO_MAP)).toBe('screen');
  expect(core.screen().id).toBe(WORLD_MAP);
  expect((core.view() as MapView).lifting, 'the fully open map: no fog to lift').toBeNull();
  await settled(saves);
  expect(owed(saves)).toEqual([]);
}

describe('the last lord\'s first Victory, its ending owed, and the Victory\'s other ways (exact-rules l.89, F6; O833 beside O2600)', () => {
  it('A, "Main and Upgrades do not throw away an unseen earned reveal or ending": UPGRADES on the Victory, a rank bought there and Back leave the reveal and the ending owed; and the same with the reveal seen and the ending alone owed', async () => {
    const on = await page(WINDOWS[NONE]!);
    const { saves, core } = on;
    // The wallet pays the forge's first rank whatever the ride pays: the price is the data's own.
    await saves.changeAccount((draft) => { draft.gold += FIRST_RANK; });
    const mount = await firstFall(on, LAST);
    expect(owed(saves), 'the Victory is owed with its reveal and its ending').toEqual([[mount, true]]);
    // The forge over the Victory, a rank bought in it.
    expect(live(core)).toContain(TO_UPGRADES);
    expect(core.act(TO_UPGRADES)).toBe('screen');
    expect(core.screen().id).toBe(UPGRADES);
    const before = { rank: rankIn(saves), gold: saves.account().gold };
    core.act(rowControl(KIND));
    expect(live(core)).toContain(BUY);
    expect(core.act(BUY), 'BUY opens its prompt').toBe('screen');
    expect(core.screen().id).toBe(BUY_PROMPT);
    expect(live(core)).toContain(CONFIRM);
    expect(core.act(CONFIRM), 'the purchase is confirmed').not.toBe('none');
    await settled(saves);
    expect(rankIn(saves), 'the rank is bought').toBeGreaterThan(before.rank);
    expect(before.gold - saves.account().gold, 'at the data\'s own price').toBe(FIRST_RANK);
    expect(core.screen().id).toBe(UPGRADES);
    expect(owed(saves), 'the purchase throws nothing away').toEqual([[mount, true]]);
    // l.174: Back "returns to the exact opener".
    expect(core.act(BACK)).toBe('screen');
    expect(core.screen().id).toBe(VICTORY);
    await settled(saves);
    expect(owed(saves)).toEqual([[mount, true]]);
    // The way on is as before: the reveal, then the ending in its place.
    expect(core.act(CONTINUE)).toBe('screen');
    expect(core.screen().id, 'the reveal of the mount comes first').toBe(MOUNT_WON);
    expect((core.view() as MountWonView).mount).toBe(mount);
    expect(core.act(MOUNT_CONTINUE)).toBe('screen');
    expect(core.screen()).toEqual({ id: ENDING, moment: ENDING_MOMENT });
    // The reveal seen, the ending alone owed: Back to the Victory (game-plan/SCREENS-menus.md l.40), and the forge again.
    expect(core.act(BACK)).toBe('screen');
    expect(core.screen().id).toBe(VICTORY);
    await settled(saves);
    expect(owed(saves)).toEqual([['', true]]);
    expect(core.act(TO_UPGRADES)).toBe('screen');
    expect(core.screen().id).toBe(UPGRADES);
    expect(core.act(BACK)).toBe('screen');
    expect(core.screen().id).toBe(VICTORY);
    await settled(saves);
    expect(owed(saves), 'the ending is still owed after the forge').toEqual([['', true]]);
    expect(saves.account().unlocks.mounts).toContain(mount);
    // CONTINUE opens what is unseen, and the road ends as it does without the forge.
    expect(core.act(CONTINUE)).toBe('screen');
    await throughTheEnding(on);
    console.log(`ending-asides A: ${WINDOWS[NONE]}: the forge over the last lord's Victory, a rank of ${KIND} bought, twice Back to the Victory; ${mount} and the ending owed until seen`);
  }, RIDES_LOOP_MS);

  it('B, "Victory Retry opens Loadout on the same level": the ending stays owed over the Retry; the level ridden again and cleared awards no mount and owes no second Victory, its CONTINUE opens the World Map at once, and Main\'s VIEW VICTORY still opens the first Victory\'s reveal and ending', async () => {
    const on = await page(WINDOWS[NONE]!);
    const { saves, core } = on;
    const mount = await firstFall(on, LAST);
    const level = levelId({ land: LAST.number, level: lastLevelOf(LAST) });
    const first = Object.keys(saves.account().receipts);
    expect(first.map((id) => saves.account().receipts[id]!.mount_awarded_id), 'the first Victory\'s receipt awards the mount').toEqual([mount]);
    expect(owed(saves)).toEqual([[mount, true]]);
    // Retry: the Loadout on the level just won.
    expect(live(core)).toContain(RETRY);
    expect(core.act(RETRY)).toBe('screen');
    expect(core.screen().id).toBe(LOADOUT);
    expect((core.view() as LoadoutView).level).toBe(String(level));
    // "The Gryphon is already owned and selectable for replays."
    expect((core.view() as LoadoutView).mounts).toContain(mount);
    await settled(saves);
    expect(owed(saves), 'the Retry throws nothing away').toEqual([[mount, true]]);
    // The level ridden again from that Loadout, the lord fallen again.
    expect(live(core)).toContain(RIDE_OUT);
    expect(core.act(RIDE_OUT)).toBe('screen');
    expect(core.state()!.meta.start.clearedBefore, 'a ride of a level cleared before').toBe(true);
    await fall(on, LAST);
    // The replay is settled with a receipt of its own that awards no mount, and owes no Victory of its own.
    const receipts = saves.account().receipts;
    const later = Object.keys(receipts).filter((id) => !first.includes(id));
    expect(later.length, 'the replay has a receipt of its own').toBe(first.length);
    expect(later.map((id) => receipts[id]!.level), 'of the same level').toEqual(first.map((id) => receipts[id]!.level));
    expect(later.map((id) => receipts[id]!.route)).toEqual(later.map(() => CLEAR));
    expect(later.map((id) => receipts[id]!.mount_awarded_id), 'no mount is awarded again').toEqual(later.map(() => ''));
    expect(owed(saves), 'the first Victory alone is owed, whole').toEqual([[mount, true]]);
    expect(saves.account().pending.map((e) => e.run_id)).toEqual(first);
    // "Lord replays go straight to the World Map without awarding the mount or auto-playing the ending again."
    expect(live(core)).toContain(CONTINUE);
    expect(core.act(CONTINUE)).toBe('screen');
    expect(core.screen().id, 'the replay\'s CONTINUE opens the map at once').toBe(WORLD_MAP);
    await settled(saves);
    expect(owed(saves), 'the replay\'s CONTINUE throws nothing away').toEqual([[mount, true]]);
    // "Main shows View victory for an unfinished presentation; it points to that saved Victory".
    expect(core.act(BACK)).toBe('screen');
    expect(core.screen().id).toBe(MAIN_MENU);
    expect(live(core)).toContain(VIEW_VICTORY);
    expect(core.act(VIEW_VICTORY)).toBe('screen');
    expect(core.screen().id).toBe(MOUNT_WON);
    expect((core.view() as MountWonView).mount).toBe(mount);
    expect(core.act(MOUNT_CONTINUE)).toBe('screen');
    await throughTheEnding(on);
    console.log(`ending-asides B: ${WINDOWS[NONE]}: Retry opened the Loadout on ${String(level)}; the replay's receipt awards no mount, its CONTINUE opened the map; the first Victory's ${mount} and ending shown from Main after it`);
  }, RIDES_LOOP_MS);

  it('C, "If several are deferred, show the oldest first": a lord\'s Victory that opens a land and the last lord\'s with its ending, both left unseen; Main\'s VIEW VICTORY shows the older reveal and its land first, then the last lord\'s reveal, the ending and the Credits', async () => {
    const on = await page(WINDOWS[NONE]!);
    const { saves, core } = on;
    // The older: the first land's lord, who opens a land. Left for Main with nothing seen.
    const older = await firstFall(on, FIRST);
    const opens = lordSection(core.data, FIRST.number).opensLand;
    expect(opens, 'the first land\'s lord opens a land').not.toBeNull();
    expect(core.act(TO_MAIN)).toBe('screen');
    expect(core.screen().id).toBe(MAIN_MENU);
    await settled(saves);
    expect(owed(saves)).toEqual([[older, false]]);
    // The newer: the last lord, who opens none. Left for Main with nothing seen.
    const newer = await firstFall(on, LAST);
    expect(newer).not.toBe(older);
    expect(owed(saves), 'two are owed, the older first').toEqual([[older, false], [newer, true]]);
    expect(core.act(TO_MAIN)).toBe('screen');
    expect(core.screen().id).toBe(MAIN_MENU);
    await settled(saves);
    expect(owed(saves), 'Main throws neither away').toEqual([[older, false], [newer, true]]);
    // The oldest first: the first land's lord's mount, then the land he opens with its fog lifting.
    expect(live(core)).toContain(VIEW_VICTORY);
    expect(core.act(VIEW_VICTORY)).toBe('screen');
    expect(core.screen().id).toBe(MOUNT_WON);
    expect((core.view() as MountWonView).mount, 'the older Victory\'s mount').toBe(older);
    expect(core.act(MOUNT_CONTINUE)).toBe('screen');
    expect(core.screen().id, 'the older Victory owes no ending: its land on the map').toBe(WORLD_MAP);
    expect((core.view() as MapView).lifting, 'the fog lifts off the land he opens').toBe(opens);
    await settled(saves);
    expect(owed(saves), 'the older is seen; the newer is owed whole').toEqual([[newer, true]]);
    // Then the newer: its reveal, the ending, the Credits, the open map.
    expect(core.act(BACK)).toBe('screen');
    expect(core.screen().id).toBe(MAIN_MENU);
    expect(live(core)).toContain(VIEW_VICTORY);
    expect(core.act(VIEW_VICTORY)).toBe('screen');
    expect(core.screen().id).toBe(MOUNT_WON);
    expect((core.view() as MountWonView).mount, 'the newer Victory\'s mount').toBe(newer);
    expect(core.act(MOUNT_CONTINUE)).toBe('screen');
    await throughTheEnding(on);
    expect(core.act(BACK)).toBe('screen');
    expect(core.screen().id).toBe(MAIN_MENU);
    expect(live(core)).not.toContain(VIEW_VICTORY);
    console.log(`ending-asides C: ${WINDOWS[NONE]}: ${older} (opens ${String(opens)}) shown before ${newer} and the ending; nothing owed after`);
  }, RIDES_LOOP_MS);
});
