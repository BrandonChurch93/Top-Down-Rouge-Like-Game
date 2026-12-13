// THE ENDING OWED, KEPT AND SEEN (the keeper's row O2600; beside tests/app/ending-road.test.ts, floor reader
// 10's, which holds the road Victory > mount > ending > Credits > World Map over the ended ride and the Back of
// the ending). What that file leaves, each a clause of the plan:
//  - game-plan/SCREENS-menus.md l.590: "On first viewing, Back returns to Campaign ending";
//  - game-plan/GAME-PLAN-exact-rules.md l.89 (F6): "Main and Upgrades do not throw away an unseen earned reveal
//    or ending. Main shows View victory for an unfinished presentation";
//  - l.127 (H5): "If closed during the fly-in, on the result or in its pending presentation, reopen the
//    committed result or unresolved presentation without replaying the payout";
//  - game-plan/SCREENS-menus.md l.588: "At the final reveal, Continue goes to the ending instead";
//  - l.590 with LEAD-RULINGS.md LR456 and LR455: "A later viewing of the Credits shows Back alone; `WORLD MAP`
//    shows only in the campaign's finale"; "the Ending's painting stands under the Credits only once the ending
//    has been seen";
//  - F6: "On the first defeat of a lord other than the Dawn Archon, Next plays the mount reveal, then opens the
//    revealed land": a lord who opens a land owes no ending.
//
// The ride is that file's: the last level of the last land of the data, begun through the core on an account
// that has cleared every other level, ridden whole on a quiet field, the lord's fall laid in the state as the
// lords' seam lays it. The screens, moments and buttons are the binders' own names; none is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { BACK, SETTINGS, SETTINGS_TAB, createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { ENDING_SEEN, SETTINGS_OPENS, endingSeen } from '../../src/app/roads';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { CLEAR, endingOwed, lordWon } from '../../src/app/settle';
import { lordSection } from '../../src/sim/boss/lords/numbers';
import { levelId } from '../../src/sim/contract/data';
import { CONTINUE as ENDING_CONTINUE, CREDITS, MOMENT as ENDING_MOMENT, screens as ENDING_SCREENS } from '../../src/ui/binders/campaign_ending';
import { TO_MAP, WORLD_MAP, creditsMoment, press as pressCredits, shownView } from '../../src/ui/binders/credits';
import { VIEW_VICTORY } from '../../src/ui/binders/main_menu';
import { MAIN_MENU as TO_MAIN } from '../../src/ui/binders/title';
import { CONTINUE as MOUNT_CONTINUE } from '../../src/ui/binders/mount_won';
import { CONTINUE } from '../../src/ui/binders/results';
import { LANDS } from '../../src/ui/binders/world_map';
import type { MapView } from '../../src/ui/binders/world_map';
import showcase from '../../config/showcase.json';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, composed, quietField, SEED, windowOf } from './helpers';

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const ENDING = ENDING_SCREENS[0];
const VICTORY = 'victory';
const MOUNT_WON = 'mount_won';
const MAIN_MENU = 'main_menu';
/** Victory's way to Main (tests/app/mount-road.test.ts presses the same). */
const MAIN = 'run.result.main_menu';
/** The row of the Settings that opens the Credits, as the road names it. */
const CREDITS_ROW = Object.entries(SETTINGS_OPENS).find(([, screen]) => screen === CREDITS)![0];
const FIRST_VIEWING = creditsMoment({ finale: true, paused: false, endingSeen: false });
const LATER = creditsMoment({ finale: false, paused: false, endingSeen: false });
const LATER_SEEN = creditsMoment({ finale: false, paused: false, endingSeen: true });

const settled = (saves: Saves): Promise<unknown> => saves.retry();
const live = (core: Core): string[] => [...new Set(composed(core).controls.filter((c) => c.enabled).map((c) => c.id))];
const owes = (saves: Saves): boolean[] => saves.account().pending.map((e) => e.ending);

interface Won { saves: Saves; core: Core; mount: string; store: Map<string, string> }

/**
 * A page whose ride of a land's last level ends in a Clear with that land's lord fallen for the first time.
 * The levels before it are laid as cleared: of that land and of the lands before it, as a campaign is ridden.
 */
async function lordFallen(window: string, land: (typeof LANDS)[number]): Promise<Won> {
  const store = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(store) });
  await saves.open();
  const core = createCore({ window: windowOf(window), seed: SEED, saves, modules: quietField });
  const lastLevel = land.levels[land.levels.length - 1]!.level;
  await saves.changeAccount((draft) => { for (const l of LANDS.slice(0, LANDS.indexOf(land) + 1)) draft.clears[l.code] = l.levels.map((v) => v.level).filter((v) => l !== land || v !== lastLevel); });
  const level = levelId({ land: land.number, level: lastLevel });
  core.rideAt(level, true);
  const state = core.state()!;
  const lord = lordSection(core.data, land.number);
  state.stats.lordKilled = { card: lord.name, mount: lord.mount, opensLand: lord.opensLand };
  const limit = core.data.level(level).lengthS * core.data.stepHz * 2;
  for (let n = 0; core.state()!.run.end === null && n < limit; n += 1) if (!core.step()) break;
  expect(core.state()!.run.end?.route).toBe(CLEAR);
  expect(core.screen().id).toBe(VICTORY);
  await settled(saves);
  return { saves, core, mount: lord.mount ?? '', store };
}
const lastWon = (window: string): Promise<Won> => lordFallen(window, LANDS[LANDS.length - 1]!);

/** The Credits by the Settings of Main: the gear, then the group that holds the row, found by its row. */
function creditsBySettings(core: Core): void {
  expect(core.screen().id).toBe(MAIN_MENU);
  expect(core.act(SETTINGS)).toBe('screen');
  const tabs = live(core).filter((id) => SETTINGS_TAB.test(id));
  for (const tab of tabs) {
    if (live(core).includes(CREDITS_ROW)) break;
    core.act(tab);
  }
  expect(live(core), 'a group of the Settings holds the row of the Credits').toContain(CREDITS_ROW);
  expect(core.act(CREDITS_ROW)).toBe('screen');
  expect(core.screen().id).toBe(CREDITS);
}

describe('the ending owed, kept and seen (O2600)', () => {
  it('Back on the Credits\' first viewing returns to the ending, which is still owed; the way on is as before', async () => {
    const { saves, core } = await lastWon(WINDOWS[0]!);
    expect(core.act(CONTINUE)).toBe('screen');
    expect(core.act(MOUNT_CONTINUE)).toBe('screen');
    expect(core.screen()).toEqual({ id: ENDING, moment: ENDING_MOMENT });
    expect(core.act(ENDING_CONTINUE)).toBe('screen');
    expect(core.screen()).toEqual({ id: CREDITS, moment: FIRST_VIEWING });
    // SCREENS-menus.md l.590: "On first viewing, Back returns to Campaign ending".
    expect(core.act(BACK)).toBe('screen');
    expect(core.screen()).toEqual({ id: ENDING, moment: ENDING_MOMENT });
    await settled(saves);
    expect(owes(saves)).toEqual([true]);
    // And the Credits opened again are the first viewing still, whose WORLD MAP ends the presentation.
    expect(core.act(ENDING_CONTINUE)).toBe('screen');
    expect(core.screen()).toEqual({ id: CREDITS, moment: FIRST_VIEWING });
    expect(live(core)).toContain(TO_MAP);
    expect(core.act(TO_MAP)).toBe('screen');
    expect(core.screen().id).toBe(WORLD_MAP);
    await settled(saves);
    expect(saves.account().pending).toEqual([]);
    // The map's way back is Main, where nothing is owed.
    expect(core.act(BACK)).toBe('screen');
    expect(core.screen().id).toBe(MAIN_MENU);
    expect(live(core)).not.toContain(VIEW_VICTORY);
  }, RIDES_LOOP_MS);

  it('Main keeps the ending owed: VIEW VICTORY shows the mount, its CONTINUE the ending in its place, Back returns to Main with the ending owed, and VIEW VICTORY then opens the ending itself', async () => {
    const { saves, core, mount } = await lastWon(WINDOWS[0]!);
    expect(core.act(MAIN)).toBe('screen');
    expect(core.screen().id).toBe(MAIN_MENU);
    expect(core.act(VIEW_VICTORY)).toBe('screen');
    expect(core.screen().id, 'the mount is unseen: its reveal first').toBe(MOUNT_WON);
    // SCREENS-menus.md l.588: "At the final reveal, Continue goes to the ending instead".
    expect(core.act(MOUNT_CONTINUE)).toBe('screen');
    expect(core.screen()).toEqual({ id: ENDING, moment: ENDING_MOMENT });
    await settled(saves);
    expect(saves.account().pending.map((e) => [e.mount, e.ending])).toEqual([['', true]]);
    // The reveal is seen: Back does not show it again. No ended ride stands, so the way back is Main's.
    expect(core.act(BACK)).toBe('screen');
    expect(core.screen().id).toBe(MAIN_MENU);
    expect(owes(saves)).toEqual([true]);
    expect(saves.account().unlocks.mounts).toContain(mount);
    expect(live(core)).toContain(VIEW_VICTORY);
    expect(core.act(VIEW_VICTORY)).toBe('screen');
    expect(core.screen(), 'the mount is seen: the ending').toEqual({ id: ENDING, moment: ENDING_MOMENT });
    expect(core.act(ENDING_CONTINUE)).toBe('screen');
    expect(core.screen()).toEqual({ id: CREDITS, moment: FIRST_VIEWING });
    expect(core.act(TO_MAP)).toBe('screen');
    expect(core.screen().id).toBe(WORLD_MAP);
    expect((core.view() as MapView).lifting).toBeNull();
    await settled(saves);
    expect(saves.account().pending).toEqual([]);
    expect(core.act(BACK)).toBe('screen');
    expect(core.screen().id).toBe(MAIN_MENU);
    expect(live(core)).not.toContain(VIEW_VICTORY);
  }, RIDES_LOOP_MS);

  it('a page opened again on the same store keeps the ending owed (H5): Main shows VIEW VICTORY, which opens what is unseen, and the payout is not made twice', async () => {
    const { saves, core, store } = await lastWon(WINDOWS[0]!);
    expect(core.act(CONTINUE)).toBe('screen');
    expect(core.act(MOUNT_CONTINUE)).toBe('screen');
    await settled(saves);
    const gold = saves.account().gold, receipts = Object.keys(saves.account().receipts);
    // The page is closed on the ending, and opened again on what the store holds.
    const again = createSaves({ door: memoryDoor(store) });
    await again.open();
    expect(again.account().pending.map((e) => [e.mount, e.ending])).toEqual([['', true]]);
    const page = createCore({ window: windowOf(WINDOWS[0]!), seed: SEED, saves: again, modules: quietField });
    expect(page.act(TO_MAIN)).toBe('screen');
    expect(page.screen().id).toBe(MAIN_MENU);
    expect(live(page)).toContain(VIEW_VICTORY);
    expect(page.act(VIEW_VICTORY)).toBe('screen');
    expect(page.screen()).toEqual({ id: ENDING, moment: ENDING_MOMENT });
    expect(page.act(ENDING_CONTINUE)).toBe('screen');
    expect(page.act(TO_MAP)).toBe('screen');
    expect(page.screen().id).toBe(WORLD_MAP);
    await settled(again);
    expect(again.account().pending).toEqual([]);
    expect(again.account().gold).toBe(gold);
    expect(Object.keys(again.account().receipts)).toEqual(receipts);
  }, RIDES_LOOP_MS);

  it('a later viewing of the Credits, from the Settings: WORLD MAP takes no press, and the ground is the ending\'s only once the ending was seen', async () => {
    const { saves, core } = await lastWon(WINDOWS[0]!);
    expect(endingSeen(saves.account()), 'owed, not seen').toBe(false);
    expect(core.act(MAIN)).toBe('screen');
    creditsBySettings(core);
    // The ending is owed still: the later viewing stands on the menus' ground, with Back alone (LR456).
    expect(core.screen().moment).toBe(LATER);
    expect(live(core)).not.toContain(TO_MAP);
    expect(core.act(TO_MAP), 'no WORLD MAP on a later viewing').toBe('none');
    await settled(saves);
    expect(owes(saves), 'the Credits of the Settings see no ending').toEqual([true]);
    expect(core.act(BACK)).toBe('screen');
    expect(core.screen().id).toBe(SETTINGS);
    expect(core.act(BACK)).toBe('screen');
    expect(core.screen().id).toBe(MAIN_MENU);
    // The presentation seen to its end.
    expect(core.act(VIEW_VICTORY)).toBe('screen');
    expect(core.act(MOUNT_CONTINUE)).toBe('screen');
    expect(core.act(ENDING_CONTINUE)).toBe('screen');
    expect(core.act(TO_MAP)).toBe('screen');
    await settled(saves);
    expect(endingSeen(saves.account()), 'seen').toBe(true);
    expect(core.act(BACK)).toBe('screen');
    creditsBySettings(core);
    // LR455: "the Ending's painting stands under the Credits only once the ending has been seen".
    expect(core.screen().moment).toBe(LATER_SEEN);
    expect(live(core)).not.toContain(TO_MAP);
    expect(core.act(TO_MAP)).toBe('none');
    expect(core.act(BACK)).toBe('screen');
    expect(core.screen().id).toBe(SETTINGS);
  }, RIDES_LOOP_MS);

  it('the deed of the Credits\' WORLD MAP is the one the road knows, by the binder\'s own name', () => {
    const step = pressCredits(shownView(), TO_MAP);
    expect(step?.kind).toBe('deed');
    expect(ENDING_SEEN).not.toBeNull();
    expect(step !== null && step.kind === 'deed' ? step.deed.type : null).toBe(ENDING_SEEN);
  });

  it('a lord who opens a land owes no ending: only the lord who opens none does, and each land of the data has its word', async () => {
    const said: string[] = [];
    const data = createCore({ window: windowOf(WINDOWS[0]!), seed: SEED }).data;
    for (const land of LANDS) said.push(`${land.code}: ${lordSection(data, land.number).opensLand === null ? 'opens none' : 'opens a land'}`);
    console.log(`ending-kept: ${said.join('; ')}`);
    // The last land's lord alone opens none (the data's own order).
    expect(LANDS.filter((land) => lordSection(data, land.number).opensLand === null)).toEqual([LANDS[LANDS.length - 1]]);
    const { saves, core } = await lordFallen(WINDOWS[0]!, LANDS[0]!);
    const state = core.state()!;
    expect(lordWon(state, state.run.end!)?.land).not.toBe('');
    expect(endingOwed(state, state.run.end!)).toBe(false);
    expect(owes(saves)).toEqual([false]);
    expect(endingSeen(saves.account())).toBe(false);
  }, RIDES_LOOP_MS);
});
