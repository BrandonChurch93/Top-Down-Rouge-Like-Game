// ROADS OF THE APP READ AND PASSED, HELD AS GREEN GUARDS (the lead's word of Dec 10, 2026, 10:39 PM MT,
// fr3r186 (3): "Your five things read and passed: YES, green guards, one file, one head over main"; and his
// fr3r187 (1) of 11:56 PM MT: "The green guards: YES (H3, I8 and the sixteen passed Back rows), tests alone
// over 5a9a4650": the sixth to the ninth below).
//
// NOT A RED: every test here passes on main caf5e0f3, where it was written. Each of them was measured by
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
// 5. A STARTER BOUGHT IN THE STORE IS THE ACCOUNT'S AND IS NOT PUT ON. l.199 (I8): "Use the same weapon
//    purchase confirmation and wallet check whether the entry is in Store or Loadout." The lead's ruling of
//    Dec 10, 2026, 11:56 PM MT (fr3r187 (2), his working pick where the plan has no line): "a starter bought
//    at the Loadout IS PUT ON at once; bought in the Store it is not." CHANGED by that ruling: this guard held
//    the Loadout's buy as main does it (the starter stays the one chosen); that half is a RED now, the
//    keeper's row O3000, tests/app/loadout-starter-bought-put-on.test.ts, and is not here. The Store's half
//    stands on main: the price is paid, the account holds the starter, the account's loadout is as it was,
//    and the Loadout opened after has the starter that was on.
// 6. A PAGE CLOSED ON AN OPEN LEVEL UP HAND TAKES THE RIDE UP AT THAT HAND. l.123 (H3): "Closing, changing
//    layout, skipping animation or displaying from another route advances no draw. Resume an open hand or
//    chest at its exact decision state, with fresh input guard and only unresolved choices active." A page
//    opened again on the same store, Main's card and RESUME: the hand is the one that stood (its number, its
//    level, its cards), no card takes a press before the guard is out, and then the choices are those that
//    were and a card is taken.
// 7. A PAGE CLOSED ON THE RISE AGAIN PROMPT TAKES THE RIDE UP AT THAT PROMPT. l.123 (H3): "A valid lethal
//    prompt resumes before any other decision."; l.121 (H2): "Checkpoint at ... revive prompt or choice". The
//    rider is struck by the test's hand with one revive left (as ./helpers `toDefeat` strikes him with none);
//    opened again and taken up, the prompt stands with no Pause over it, the rider as he fell, and RISE and
//    FALL the only choices.
// 8. REFUND RETURNS WHAT WAS PAID, TO THE COIN, AND WHAT WAS REFUNDED IS BOUGHT AGAIN AT ITS FIRST PRICE. l.199
//    (I8): "Outside a ride, Refund returns the exact amount paid for every held upgrade rank and all three
//    owned single purchases, without a fee. Confirm the amount and reset those account purchases as one
//    operation. They can then be bought again." Two ranks of one kind and a single purchase bought at Main;
//    the prompt names the sum of what was paid; after it the wallet is what it was before the first buy and
//    the account holds no rank and no single purchase; the first rank bought again costs what it cost first.
// 9. BACK ON THE MENUS GOES WHERE THE BACK TABLE SAYS. l.147 (I4) and its table, l.149 on: the rows Title, Main
//    menu, Settings (opened from the Title and from Main), World Map, Land view, Locked tooltip (on a Main
//    with no ride saved: beside the Resume card no tooltip is drawn, a find of mine told to the keeper Dec 11,
//    2026, 12:04 AM MT, and not held here), Loadout,
//    Outfitter, Upgrades, Buy or Refund confirm (Buy from the Loadout and from Upgrades; Refund), Store,
//    Resume run, Abandon or Abandon-and-ride confirm (each) and Import entry view: fourteen rows of the
//    table, sixteen with the two rows that name two prompts counted by the prompt. Back is asked by the
//    app's own door of it (`core.act('back')`), which the keys', the controller's, the arrow's and the
//    device's Back all reach on a menu (src/app/inputs/intents.ts); each leaves the wallet, the account's
//    things and the saved ride as the row says. NOT HELD HERE: the rows of a ride (the HUD, the hand, the
//    chest, Pause and its prompts, the Rise again prompt, the results: tests/app/back-on-results.test.ts and
//    the tests of src/app/inputs hold those), the Stable and the Codex opened (a new profile has them
//    locked), the focus a return restores, the troubles' rows, the ending and the credits.
//
// SEEN TO FAIL: the second alone, with the panel's moment of the note turned off by hand in
// src/ui/binders/resume_panel.ts (4 of 24 failed, one a window), and the hand put back. The others were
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
import { OUTFITTER, RIDE_OUT, STARTERS } from '../../src/ui/binders/loadout';
import { EARNED, LEVEL_SELECT, RESUME_CARD, STORE, UPGRADES, doorKey, lockKey } from '../../src/ui/binders/main_menu';
import { ABANDON, RESUME } from '../../src/ui/binders/resume_panel';
import { BUY as STORE_BUY, ITEMS, itemOf, tileControl } from '../../src/ui/binders/store';
import { MAIN_MENU as TITLE_MAIN } from '../../src/ui/binders/title';
import { ENTER, LANDS, landControl } from '../../src/ui/binders/world_map';
import { widths } from '../../src/ui/own-words';
import { words } from '../../src/ui/words';
import { WINDOWS } from '../ui/binders/screens3_helpers';
import { READS_FILES_MS, RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, quietField, SEED, stepTo, toHand, windowOf } from './helpers';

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
const TITLE = 'title';
const SETTINGS = 'settings';
const GROUP_SAVE = 'menu.settings.group_save';
const IMPORT = 'menu.settings.import';
const IMPORT_SAVE = 'import_save';
const STORE_SCREEN = 'store';
const UPGRADES_SCREEN = 'upgrades';
const OUTFITTER_SCREEN = 'outfitter';
const ABANDON_CONFIRM = 'abandon_confirm';
const REFUND_CONFIRM = 'refund_confirm';
const LEVEL_UP = 'level_up';
const REVIVE_PROMPT = 'revive_prompt';
const RISE = 'run.revive.rise';
const FALL = 'run.revive.fall';
const CARD = 'card:';
/** One revive left, laid by the test's hand on the rider it strikes: a count, no number of the game. */
const ONE_REVIVE = 1;
/** The hold of the wave clock in a boss's warning (src/sim/contract/types.ts `ClockHold`). */
const WARNING = 'warning';
/** A purse a test can buy from: more than the wallet may hold, so the save lays it on its bound (tests/app/save-wiring.test.ts). Not a number of the game. */
const RICH = Number.MAX_SAFE_INTEGER;
/** The field with no foe but the level's own bosses: the enemies and the director are the contract's stubs. */
const bossesAlone = (): Modules => ({ ...buildModules(), enemies: stubEnemies, director: stubDirector });

interface Page { saves: Saves; core: Core; map: Map<string, string> }
/** A page on a store: a new one, or the copy of one a page before it wrote (what a page loaded again would read; tests/app/save-wiring.test.ts). */
async function page(window: string, gold: number | null, modules: () => Modules = quietField, map = new Map<string, string>()): Promise<Page> {
  const saves = createSaves({ door: memoryDoor(map) });
  await saves.open();
  if (gold !== null) await saves.changeAccount((draft) => { draft.gold = gold; });
  return { saves, core: createCore({ window: windowOf(window), seed: SEED, saves, modules }), map };
}
/** The page closed and opened again: a new save and a new core on a copy of the store, at Main. */
async function openedAgain(window: string, was: Page, modules: () => Modules = quietField): Promise<Page> {
  await settled(was.saves);
  const again = await page(window, null, modules, new Map(was.map));
  press(again.core, TITLE_MAIN);
  expect(again.core.screen().id).toBe(MAIN);
  return again;
}
/** Step until the decision standing takes presses (its input guard is out). Returns the steps taken. */
function pastGuard(core: Core): number {
  let n = 0;
  while (core.state()!.run.gateTick < core.state()!.run.overlay!.inputFrom) { core.step(); n += 1; }
  return n;
}
/** Back by the app's own door of it: asked on the screen named, it is taken and the screen named second stands. */
function backTo(core: Core, from: string, to: string): void {
  expect(core.screen().id, `the control: ${from} stands`).toBe(from);
  expect(core.act(BACK), `Back on ${from}`).not.toBe('none');
  expect(core.screen().id, `Back on ${from}`).toBe(to);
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

describe.each(WINDOWS)('%s: roads of the app read and passed', (window) => {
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

  it('5 (I8; the lead\'s fr3r187 (2)): a starter bought in the Store is the account\'s and is not put on', async () => {
    const at = await page(window, RICH);
    const { core, saves } = at;
    await toMainWithNoRide(at);
    await settled(saves);
    const before = structuredClone(saves.account());
    toLoadout(core);
    interface Picker { gold: number; starter: string; starters: string[] }
    const picker = (): Picker => structuredClone(core.view() as Picker);
    const was = picker();
    for (const screen of [LOADOUT, LAND_VIEW, WORLD_MAP]) backTo(core, screen, screen === LOADOUT ? LAND_VIEW : screen === LAND_VIEW ? WORLD_MAP : MAIN);
    press(core, STORE);
    // The first starter the Store sells that the account does not hold.
    const thing = STARTERS.find((id) => !was.starters.includes(id) && live(core).includes(tileControl(id)));
    expect(thing, 'the control: the Store sells a starter that is not owned').toBeDefined();
    const price = itemOf(thing!)?.price;
    expect(price, `the Store prices "${thing}"`).toBeTypeOf('number');
    press(core, tileControl(thing!)); press(core, STORE_BUY);
    expect(core.screen().id).toBe(BUY_CONFIRM);
    press(core, BUY_YES);
    await settled(saves);
    expect(saves.account().unlocks.weapons, 'the account holds it').toContain(thing);
    expect(saves.account().gold, 'the price is paid once').toBe(before.gold - price!);
    expect(saves.account().loadout, 'the account\'s loadout is as it was').toEqual(before.loadout);
    backTo(core, STORE_SCREEN, MAIN);
    toLoadout(core);
    expect(picker().starters, 'the Loadout holds it').toContain(thing);
    expect(picker().starter, 'and has the starter that was on').toBe(was.starter);
    press(core, RIDE_OUT); core.step();
    expect(String(core.state()!.meta.start.loadout.starter), 'the ride rides with the one that was').toBe(was.starter);
  });

  it('6 (H3): a page closed on an open Level Up hand takes the ride up at that hand: the same cards, a fresh guard, the same choices', async () => {
    // The whole field, as the game rides it: the hand opens on what the rider gathers of the fallen.
    const at = await page(window, null, buildModules);
    toHand(at.core);
    const hand = structuredClone(at.core.state()!.run.overlay!);
    const choices = live(at.core);
    expect(at.core.screen().id).toBe(LEVEL_UP);
    expect(choices.filter((id) => id.startsWith(CARD)).length, 'the control: the hand shows cards that take a press').toBeGreaterThan(0);
    const { core } = await openedAgain(window, at, buildModules);
    takeUp(core);
    expect(core.screen().id).toBe(LEVEL_UP);
    expect(core.state()!.run.pause, 'no Pause stands over the hand').toBeNull();
    const again = core.state()!.run.overlay!;
    expect({ ...again, inputFrom: null }, 'H3: "advances no draw": the hand is the one that stood').toEqual({ ...hand, inputFrom: null });
    // H3: "with fresh input guard": the guard counts anew from the taking up, and no card is taken under it.
    expect(again.inputFrom, 'the guard is ahead').toBeGreaterThan(core.state()!.run.gateTick);
    for (const id of choices) expect(core.act(id), `${id} under the guard`).toBe('none');
    expect(pastGuard(core), 'steps of the guard').toBeGreaterThan(0);
    expect(live(core), 'H3: "only unresolved choices active": the choices that were').toEqual(choices);
    const first = choices.find((id) => id.startsWith(CARD))!;
    expect(core.act(first), 'a card is taken').not.toBe('none');
  });

  it('7 (H3, H2): a page closed on the Rise again prompt takes the ride up at that prompt, before any other decision', async () => {
    const at = await page(window, null);
    press(at.core, RIDE); at.core.step();
    const struck = at.core.state()!;
    struck.rider.reviveLeft = ONE_REVIVE;
    struck.rider.hp = 0;
    stepTo(at.core, REVIVE_PROMPT);
    pastGuard(at.core);
    const prompt = structuredClone(at.core.state()!.run.overlay!);
    expect(live(at.core), 'the control: RISE and FALL are the choices').toEqual([RISE, FALL]);
    const { core } = await openedAgain(window, at);
    takeUp(core);
    expect(core.screen().id).toBe(REVIVE_PROMPT);
    expect(core.state()!.run.pause, 'no Pause stands over the prompt').toBeNull();
    expect({ ...core.state()!.run.overlay!, inputFrom: null }).toEqual({ ...prompt, inputFrom: null });
    expect(core.state()!.rider.hp, 'the rider is as he fell').toBe(0);
    expect(core.state()!.rider.reviveLeft, 'his revive is not spent').toBe(ONE_REVIVE);
    expect(core.state()!.run.end, 'the ride is not ended').toBeNull();
    pastGuard(core);
    expect(live(core), 'RISE and FALL are the only choices').toEqual([RISE, FALL]);
    expect(core.act(RISE), 'RISE is taken').not.toBe('none');
  });

  it('8 (I8): Refund returns what was paid to the coin, resets the ranks and the single purchases, and the first rank is bought again at its first price', async () => {
    const at = await page(window, RICH);
    const { core, saves } = at;
    await toMainWithNoRide(at);
    await settled(saves);
    const full = saves.account().gold;
    press(core, UPGRADES);
    expect(live(core), 'the control: nothing is bought, REFUND takes no press').not.toContain(REFUND);
    const kind = live(core).find((id) => id.startsWith(KIND))!;
    const single = live(core).find((id) => id.startsWith(SINGLE))!;
    const paid: number[] = [];
    const buy = async (thing: string): Promise<void> => {
      const had = saves.account().gold;
      press(core, thing); press(core, BUY_RANK);
      expect(core.screen().id, `${thing}: the Buy prompt`).toBe(BUY_CONFIRM);
      press(core, BUY_YES);
      await settled(saves);
      paid.push(had - saves.account().gold);
    };
    for (const thing of [kind, kind, single]) await buy(thing);
    const spent = paid.reduce((sum, price) => sum + price, 0);
    expect(paid.every((price) => price > 0), `each was paid for: ${paid.join(', ')}`).toBe(true);
    expect(saves.account().gold).toBe(full - spent);
    press(core, REFUND);
    expect(core.screen().id).toBe(REFUND_CONFIRM);
    expect(lines(core).some((line) => line.includes(count(spent))), `I8: "Confirm the amount": the prompt names ${count(spent)}`).toBe(true);
    press(core, REFUND_YES);
    await settled(saves);
    expect(core.screen().id).toBe(UPGRADES_SCREEN);
    expect(saves.account().gold, 'I8: "the exact amount paid ... without a fee"').toBe(full);
    expect(ofAccount(saves).permanentRanks, 'no rank is held').toEqual({});
    expect(Object.values(ofAccount(saves).purchases).filter(Boolean), 'and no single purchase').toHaveLength(0);
    // I8: "They can then be bought again": the first rank at the price it cost first.
    const first = paid[0]!;
    await buy(kind);
    expect(paid[paid.length - 1], 'the first rank bought again').toBe(first);
  });

  it('9 (I4, the Back table): on the Title Back stays, and the Settings opened from it return to it', async () => {
    const { core } = await page(window, null);
    const title = core.screen();
    expect(title.id).toBe(TITLE);
    expect(core.act(BACK), 'the Title: "Stays on Title"').toBe('none');
    expect(core.screen()).toEqual(title);
    press(core, SETTINGS);
    backTo(core, SETTINGS, TITLE);
    expect(core.screen(), 'Settings: "Returns to the exact opener"').toEqual(title);
  });

  it('9 (I4, the Back table): a locked door\'s tooltip on Main is closed by Back, and the next Back leaves Main for the Title', async () => {
    const at = await page(window, null);
    const { core } = at;
    await toMainWithNoRide(at);
    const main = core.screen();
    for (const door of EARNED) {
      const lock = plain(words(lockKey(door)));
      press(core, doorKey(door));
      expect(lines(core), `${door}: the control: the lock line stands`).toContain(lock);
      backTo(core, MAIN, MAIN);
      expect(lines(core), `${door}: Locked tooltip: "Closes tooltip"`).not.toContain(lock);
      expect(core.screen()).toEqual(main);
    }
    backTo(core, MAIN, TITLE);
  });

  it('9 (I4, the Back table): the menus of a profile with a saved ride and a full purse: each Back goes to its row\'s target and touches neither the wallet nor the ride', async () => {
    const at = await page(window, RICH);
    const { core, saves } = at;
    press(core, RIDE); core.step();
    await saveAndLeave(at);
    await settled(saves);
    const main = core.screen();
    const kept = structuredClone(saves.account());
    /** After a Back: the account is as it was kept, and the ride is still saved. */
    const untouched = async (row: string): Promise<void> => {
      await settled(saves);
      expect(saves.account(), `${row}: the account is as it was`).toEqual(kept);
      expect(saves.hasRun(), `${row}: the saved ride is kept`).toBe(true);
    };
    // Resume run: "Closes panel and keeps the saved ride". Abandon confirm: "Cancels and preserves the saved ride".
    press(core, RESUME_CARD);
    backTo(core, PANEL, MAIN);
    await untouched('Resume run');
    press(core, RESUME_CARD); press(core, ABANDON);
    backTo(core, ABANDON_CONFIRM, PANEL);
    await untouched('Abandon confirm');
    backTo(core, PANEL, MAIN);
    expect(core.screen()).toEqual(main);
    // Settings: "Returns to the exact opener". Import entry view: "Returns to Settings without replacing anything".
    press(core, SETTINGS); press(core, GROUP_SAVE); press(core, IMPORT);
    backTo(core, IMPORT_SAVE, SETTINGS);
    await untouched('Import entry view');
    backTo(core, SETTINGS, MAIN);
    expect(core.screen()).toEqual(main);
    // World Map, Land view, Loadout, each to its parent; the Outfitter and the two prompts over the Loadout to it.
    toLoadout(core);
    press(core, OUTFITTER);
    backTo(core, OUTFITTER_SCREEN, LOADOUT);
    press(core, RIDE_OUT);
    backTo(core, ABANDON_CONFIRM, LOADOUT);
    await untouched('Abandon-and-ride confirm');
    const tile = live(core).filter((id) => id.startsWith(STARTER_TILE)).find((id) => { core.act(id); return core.screen().id === BUY_CONFIRM; });
    expect(tile, 'the control: the Loadout sells a starter').toBeDefined();
    backTo(core, BUY_CONFIRM, LOADOUT);
    await untouched('Buy confirm over the Loadout');
    backTo(core, LOADOUT, LAND_VIEW);
    backTo(core, LAND_VIEW, WORLD_MAP);
    backTo(core, WORLD_MAP, MAIN);
    expect(core.screen()).toEqual(main);
    // Store: "Returns to caller".
    press(core, STORE);
    backTo(core, STORE_SCREEN, MAIN);
    await untouched('Store');
    // Buy confirm over Upgrades: "Cancels without a wallet or item change"; then a rank is bought, so that Refund has a prompt to cancel.
    press(core, UPGRADES);
    const kind = live(core).find((id) => id.startsWith(KIND))!;
    press(core, kind); press(core, BUY_RANK);
    backTo(core, BUY_CONFIRM, UPGRADES_SCREEN);
    await untouched('Buy confirm over Upgrades');
    press(core, BUY_RANK); press(core, BUY_YES);
    await settled(saves);
    const bought = structuredClone(saves.account());
    expect(bought.gold, 'the control: a rank is paid for').toBeLessThan(kept.gold);
    press(core, REFUND);
    backTo(core, REFUND_CONFIRM, UPGRADES_SCREEN);
    await settled(saves);
    expect(saves.account(), 'Refund confirm: "Cancels without a wallet or item change"').toEqual(bought);
    backTo(core, UPGRADES_SCREEN, MAIN);
    // Main menu: "Returns to Title without touching a save".
    backTo(core, MAIN, TITLE);
    await settled(saves);
    expect(saves.account()).toEqual(bought);
    expect(saves.hasRun(), 'the saved ride is kept').toBe(true);
  });
});
