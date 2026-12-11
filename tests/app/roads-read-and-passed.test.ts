// FIVE ROADS OF THE APP READ AND PASSED, HELD AS GREEN GUARDS (the lead's word of Dec 10, 2026, 10:39 PM MT,
// fr3r186 (3): "Your five things read and passed: YES, green guards, one file, one head over main").
//
// NOT A RED: every test here passes on main caf5e0f3, where it was written. Each of the five was measured by
// a probe of mine through the app's core (not kept) and no test of tests/app asked it. What the binders' own
// tests hold of the same screens is named with each; here it is the app's road that is held: the core, its
// save, and the screen composed as the page composes it.
//
// 1. WHAT IS BOUGHT OR REFUNDED AT MAIN LEAVES A SAVED RIDE AS IT WAS. game-plan/GAME-PLAN-exact-rules.md l.199
//    (I8): "no purchase changes the charges in an existing or saved ride. ... If a ride is saved, it keeps its
//    original upgrade and charge snapshot, including uses already spent ... Do not restore or add uses to the
//    saved ride when refunding or buying back an upgrade (`LR61`)." A ride saved and left; a rank and a single
//    purchase bought at Main (or, of a ride begun with them, REFUND at Main); the ride taken up holds the start
//    it began with. (What a Restart of that ride then holds is another row, O2965, not asked here.)
// 2. A RIDE SAVED IN A BOSS'S WARNING SAYS SO ON ITS RESUME PANEL AND IS TAKEN UP IN THAT WARNING. l.121 (H2):
//    "Checkpoint at ... boss warning"; l.163: "Boss warning | Run HUD | Opens Pause; warning time stops"; the
//    panel's line is the text key `menu.resume.boss_note` (src/ui/binders/resume_panel.ts, the moment
//    `boss_note`; tests/ui/binders/resume_panel.test.ts holds the binder). RESUME lands under Pause with the
//    wave clock where it stood and held by the warning still.
// 3. WHAT IS LOCKED SAYS WHAT OPENS IT AND OPENS NOTHING. l.145 (I3): "Show Codex locked with the first boss
//    kill condition and Stable locked with the first mutation condition until earned. ... Locked map stops,
//    mounts, shop entries and the like show what opens them on focus or tap; they do not lead to a blank page."
//    On a profile that has won nothing: Main's two earned doors, the second land of the World Map, the second
//    level of the first land (tests/ui/binders/world_map.test.ts and land_view-road.test.ts hold the binders).
// 4. THE STORE SAYS HOW MUCH GOLD IS MISSING AND SELLS NOTHING. The text key `menu.store.short`; BUY stands
//    and takes no press (tests/ui/binders/store.test.ts holds the binder); the account is as it was.
// 5. A STARTER BOUGHT AT THE LOADOUT IS THE ACCOUNT'S, AND THE STARTER CHOSEN STAYS THE ONE CHOSEN. l.199 (I8):
//    "Use the same weapon purchase confirmation and wallet check whether the entry is in Store or Loadout."
//    WHAT MAIN DOES, held as it stands: the price is paid, the account and the picker hold the starter, the
//    Loadout's starter is the one it was, and the ride begun there rides with it. I found no line of the plan
//    that says a starter bought is put on; if the lead rules it is, this fifth guard is the one to change.
//
// SEEN TO FAIL: the second alone, with the panel's moment of the note turned off by hand in
// src/ui/binders/resume_panel.ts (4 of 24 failed, one a window), and the hand put back. The other four were
// not turned round: each has a control of its own in its test.
//
// By the app's own doors, in each window of the showcase. No number of the game is typed: the purse is the
// save's own bound, the levels, the lands, the lord and the prices the data's, the lines the text's own keys.
import '../ui/fit/limit-loop';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { boughtOf } from '../../src/app/bought';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { lordSection } from '../../src/sim/boss/lords/numbers';
import { buildModules, firstRideStart, stubDirector, stubEnemies } from '../../src/sim/index';
import type { Modules, RunStart } from '../../src/sim/index';
import { count } from '../../src/ui/bind';
import { CONFIRM as BUY_YES } from '../../src/ui/binders/buy_confirm';
import { LOCK as LEVEL_LOCK, START, sealControl } from '../../src/ui/binders/land_view';
import { RIDE_OUT } from '../../src/ui/binders/loadout';
import { EARNED, LEVEL_SELECT, RESUME_CARD, STORE, UPGRADES, doorKey, lockKey } from '../../src/ui/binders/main_menu';
import { RESUME } from '../../src/ui/binders/resume_panel';
import { BUY as STORE_BUY, ITEMS, itemOf, tileControl } from '../../src/ui/binders/store';
import { ENTER, LANDS, landControl } from '../../src/ui/binders/world_map';
import { widths } from '../../src/ui/own-words';
import { words } from '../../src/ui/words';
import { WINDOWS } from '../ui/binders/screens3_helpers';
import { READS_FILES_MS, RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, quietField, SEED, windowOf } from './helpers';

vi.setConfig({ testTimeout: RIDES_LOOP_MS });

const RIDE = 'menu.title.ride';
const LEAVE = 'run.pause.leave';
const SAVE_AND_LEAVE = 'run.pause.leave_save_btn';
const END = 'run.pause.leave_end_btn';
const KIND = 'menu.upgrades.up_';
const SINGLE = 'menu.upgrades.single_';
const BUY_RANK = 'menu.upgrades.buy';
const REFUND = 'menu.upgrades.refund';
const REFUND_YES = 'menu.upgrades.refund.confirm';
const STARTER_TILE = 'tile_starter_';
const BACK = 'back';
const MAIN = 'main_menu';
const WORLD_MAP = 'world_map';
const LAND_VIEW = 'land_view';
const LOADOUT = 'loadout';
const BUY_CONFIRM = 'buy_confirm';
const PANEL = 'resume_panel';
const BOSS_NOTE = 'menu.resume.boss_note';
const LAND_LOCK = 'menu.map.land_lock';
const SHORT = 'menu.store.short';
/** The hold of the wave clock in a boss's warning (src/sim/contract/types.ts `ClockHold`). */
const WARNING = 'warning';
/** A purse a test can buy from: more than the wallet may hold, so the save lays it on its bound (tests/app/save-wiring.test.ts). Not a number of the game. */
const RICH = Number.MAX_SAFE_INTEGER;
/** The field with no foe but the level's own bosses: the enemies and the director are the contract's stubs. */
const bossesAlone = (): Modules => ({ ...buildModules(), enemies: stubEnemies, director: stubDirector });

interface Page { saves: Saves; core: Core }
async function page(window: string, gold: number | null, modules: () => Modules = quietField): Promise<Page> {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  if (gold !== null) await saves.changeAccount((draft) => { draft.gold = gold; });
  return { saves, core: createCore({ window: windowOf(window), seed: SEED, saves, modules }) };
}
const settled = (saves: Saves): Promise<unknown> => saves.retry();
const live = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled).map((c) => c.id);
const shown = (core: Core): string[] => composed(core).controls.map((c) => c.id);
/** The lines the screen shows, a space that does not break read as a space. */
const plain = (line: string): string => line.replace(/\u00a0/g, ' ');
const lines = (core: Core): string[] => composed(core).items.flatMap((item) => (item.kind === 'text' ? [plain(item.text)] : []));
const press = (core: Core, id: string): void => {
  expect(live(core), `${core.screen().id}/${core.screen().moment}: "${id}" is live`).toContain(id);
  expect(core.act(id), id).not.toBe('none');
};
type Bought = Pick<RunStart, 'permanentRanks' | 'purchases' | 'poolUnlocks'>;
const boughtIn = (core: Core): Bought => {
  const start = structuredClone(core.state()!.meta.start);
  return { permanentRanks: start.permanentRanks, purchases: start.purchases, poolUnlocks: start.poolUnlocks };
};
const ofAccount = (saves: Saves): Bought => structuredClone(boughtOf(saves.account()));

function pause(core: Core): void {
  if (core.state()!.run.pause === null) { expect(core.act('pause')).toBe('input'); core.step(); }
  expect(core.screen().id).toBe('pause');
}
/** The ride on hand saved and left: Main stands with its card. */
async function saveAndLeave({ core, saves }: Page): Promise<void> {
  pause(core);
  await settled(saves);
  press(core, LEAVE); core.step();
  press(core, SAVE_AND_LEAVE);
  await settled(saves); core.step();
  expect(core.screen()).toEqual({ id: MAIN, moment: 'saved' });
}
/** The first ride of a new profile ended from Pause: Main stands with no ride kept. */
async function toMainWithNoRide({ core, saves }: Page): Promise<void> {
  press(core, RIDE); core.step();
  pause(core);
  for (const id of [LEAVE, END, END]) { press(core, id); core.step(); await settled(saves); core.step(); }
  expect(core.screen().id).toBe(MAIN);
  expect(core.state(), 'no run held').toBeNull();
}
/** At Main: Upgrades, the first kind of rank and the first single purchase bought, and Main again. */
async function buyRankAndSingle({ core, saves }: Page): Promise<void> {
  press(core, UPGRADES);
  for (const head of [KIND, SINGLE]) {
    const thing = live(core).find((id) => id.startsWith(head));
    expect(thing, `Upgrades shows a thing of "${head}"`).toBeDefined();
    press(core, thing!); press(core, BUY_RANK); press(core, BUY_YES);
    await settled(saves);
  }
  press(core, BACK);
  expect(core.screen().id).toBe(MAIN);
  const held = ofAccount(saves);
  expect(Object.keys(held.permanentRanks), 'the account holds a rank').toHaveLength(1);
  expect(Object.values(held.purchases).filter(Boolean), 'and one single purchase').toHaveLength(1);
}
/** At Main: the saved ride taken up from its card. */
function takeUp(core: Core): void {
  press(core, RESUME_CARD);
  press(core, RESUME); core.step();
  expect(core.state(), 'the saved ride is on hand').not.toBeNull();
}
/** From Main to the Loadout of the level the map opens on (tests/app/land-gate.test.ts walks the same). */
function toLoadout(core: Core): void {
  for (const id of [LEVEL_SELECT, ENTER, START]) press(core, id);
  expect(core.screen().id).toBe(LOADOUT);
}

describe.each(WINDOWS)('%s: five roads of the app read and passed', (window) => {
  beforeAll(async () => { await widths(); }, READS_FILES_MS);

  it('1 (I8, LR61): a rank and a single purchase bought at Main leave the saved ride its own start', async () => {
    const at = await page(window, RICH);
    const { core, saves } = at;
    press(core, RIDE); core.step();
    const own = boughtIn(core);
    await saveAndLeave(at);
    await buyRankAndSingle(at);
    expect(ofAccount(saves), 'the control: the account holds more than the ride began with').not.toEqual(own);
    takeUp(core);
    expect(boughtIn(core), 'I8: "If a ride is saved, it keeps its original upgrade and charge snapshot"').toEqual(own);
  });

  it('1 (I8, LR61): REFUND at Main leaves the saved ride what it began with', async () => {
    const at = await page(window, RICH);
    const { core, saves } = at;
    await toMainWithNoRide(at);
    await buyRankAndSingle(at);
    toLoadout(core);
    press(core, RIDE_OUT); core.step();
    const own = boughtIn(core);
    expect(own, 'the control: the ride begins with what was bought').toEqual(ofAccount(saves));
    await saveAndLeave(at);
    press(core, UPGRADES); press(core, REFUND); press(core, REFUND_YES);
    await settled(saves);
    press(core, BACK);
    expect(ofAccount(saves).permanentRanks, 'the control: the Refund left no rank').toEqual({});
    takeUp(core);
    expect(boughtIn(core), 'I8: "Do not restore or add uses to the saved ride when refunding"').toEqual(own);
  });

  it('2: a ride saved in a boss\'s warning says so on its Resume panel, and RESUME lands under Pause in that warning', async () => {
    const at = await page(window, null, bossesAlone);
    const { core, saves } = at;
    press(core, RIDE);
    const level = core.data.level(firstRideStart().level);
    const limit = level.lengthS * core.data.stepHz;
    for (let n = 0; core.state()!.clock.held !== WARNING && core.state()!.run.end === null && n < limit; n += 1) if (!core.step()) break;
    expect(core.state()!.clock.held, 'the control: the ride stands in a boss\'s warning').toBe(WARNING);
    const wave = core.state()!.clock.wave;
    expect(level.fights.map((fight) => fight.atS * core.data.stepHz), 'at the time of a fight of the level').toContain(wave);
    await saveAndLeave(at);
    press(core, RESUME_CARD);
    expect(core.screen().id).toBe(PANEL);
    expect(lines(core), 'the panel says the fight restarts').toContain(plain(words(BOSS_NOTE)));
    press(core, RESUME); core.step();
    await settled(saves);
    expect(core.screen().id).toBe('pause');
    expect(core.state()!.clock.held, 'the warning holds the clock still').toBe(WARNING);
    expect(core.state()!.clock.wave, 'where it stood').toBe(wave);
  });

  it('3 (I3): Main\'s earned doors, a locked land and a locked level say what opens them and open nothing', async () => {
    const at = await page(window, null);
    const { core } = at;
    await toMainWithNoRide(at);
    // Main: each earned door stands, takes the press, shows its lock line, and Main stands.
    for (const door of EARNED) {
      const line = plain(words(lockKey(door)));
      expect(lines(core), `${door}: the control: the lock line is not shown before the press`).not.toContain(line);
      press(core, doorKey(door));
      expect(core.screen().id, `${door} opens no screen`).toBe(MAIN);
      expect(lines(core), `${door} says what opens it`).toContain(line);
    }
    // The World Map: the second land is locked behind the first land's lord.
    press(core, LEVEL_SELECT);
    expect(core.screen().id).toBe(WORLD_MAP);
    expect(live(core), 'the control: ENTER is live on the land that is open').toContain(ENTER);
    const [first, second] = [LANDS[0]!, LANDS[1]!];
    press(core, landControl(second.code));
    expect(core.screen().id).toBe(WORLD_MAP);
    expect(lines(core), 'the locked land says what opens it').toContain(plain(words(LAND_LOCK, { lord: lordSection(core.data, first.number).name })));
    expect(live(core), 'ENTER is not live on a locked land').not.toContain(ENTER);
    expect(core.act(ENTER), 'and its press is nothing').toBe('none');
    expect(core.screen().id).toBe(WORLD_MAP);
    // The Land view of the first land: the second level is locked behind the first.
    press(core, landControl(first.code)); press(core, ENTER);
    expect(core.screen().id).toBe(LAND_VIEW);
    expect(live(core), 'the control: START is live on the level that is open').toContain(START);
    const [open, locked] = [first.levels[0]!.level, first.levels[1]!.level];
    press(core, sealControl(locked));
    expect(lines(core), 'the locked level says what opens it').toContain(plain(words(LEVEL_LOCK, { level: open })));
    expect(live(core), 'START is not live on a locked level').not.toContain(START);
    expect(core.act(START), 'and its press is nothing').toBe('none');
    expect(core.screen().id).toBe(LAND_VIEW);
    expect(core.state(), 'no ride began').toBeNull();
  });

  it('4: the Store says how much gold is missing, BUY takes no press, and the account is as it was', async () => {
    const at = await page(window, null);
    const { core, saves } = at;
    await toMainWithNoRide(at);
    await settled(saves);
    const before = structuredClone(saves.account());
    press(core, STORE);
    // The first thing of the Store's first tab that has a price the wallet does not hold.
    const dear = ITEMS.find((item) => item.price !== null && item.price > before.gold && live(core).includes(tileControl(item.id)));
    expect(dear, 'the control: the Store shows a thing dearer than the wallet').toBeDefined();
    press(core, tileControl(dear!.id));
    expect(lines(core), 'the Store says what is missing').toContain(plain(words(SHORT, { amount: count(dear!.price! - before.gold) })));
    expect(shown(core), 'BUY stands').toContain(STORE_BUY);
    expect(live(core), 'and is not live').not.toContain(STORE_BUY);
    expect(core.act(STORE_BUY)).toBe('none');
    expect(core.screen().id).toBe('store');
    await settled(saves);
    expect(saves.account(), 'the account is as it was').toEqual(before);
  });

  it('5 (I8): a starter bought at the Loadout is the account\'s, the starter chosen stays, and the ride begun rides with it', async () => {
    const at = await page(window, RICH);
    const { core, saves } = at;
    await toMainWithNoRide(at);
    toLoadout(core);
    interface Picker { gold: number; starter: string; starters: string[] }
    const picker = (): Picker => structuredClone(core.view() as Picker);
    const was = picker();
    // The first starter tile whose press asks to buy.
    const tile = live(core).filter((id) => id.startsWith(STARTER_TILE)).find((id) => { core.act(id); if (core.screen().id === BUY_CONFIRM) return true; expect(picker(), `${id} is owned: its press buys nothing`).toMatchObject({ gold: was.gold, starters: was.starters }); return false; });
    expect(tile, 'the control: the Loadout sells a starter').toBeDefined();
    const thing = (core.view() as { thing: string }).thing;
    const price = itemOf(thing)?.price;
    expect(price, `the Store prices "${thing}"`).toBeTypeOf('number');
    expect(was.starters, 'the control: it is not owned before').not.toContain(thing);
    const chosen = picker().starter ?? was.starter;
    press(core, BUY_YES);
    await settled(saves);
    expect(core.screen().id).toBe(LOADOUT);
    expect(saves.account().unlocks.weapons, 'the account holds it').toContain(thing);
    expect(saves.account().gold, 'the price is paid once').toBe(was.gold - price!);
    expect(picker().starters, 'the picker holds it').toContain(thing);
    expect(picker().starter, 'the starter chosen stays the one chosen').toBe(chosen);
    expect(picker().starter).not.toBe(thing);
    press(core, RIDE_OUT); core.step();
    expect(String(core.state()!.meta.start.loadout.starter), 'the ride rides with the starter chosen').toBe(chosen);
  });
});
