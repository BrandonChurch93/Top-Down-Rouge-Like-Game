// A STARTER BOUGHT AT THE LOADOUT IS PUT ON AT ONCE; BOUGHT IN THE STORE IT IS NOT (the keeper's row O3000).
//
// THE RULING: the lead's fr3r187 (2) of Dec 10, 2026, 11:56 PM MT, his working pick where the plan has no
// line (game-plan/GAME-PLAN-systems.md l.186; game-plan/SCREENS-menus.md l.21 and l.36 read by him): "a
// starter bought at the Loadout IS PUT ON at once; bought in the Store it is not." Brandon is told of it in
// the lead's status; the keeper holds it as a gap for the planning side (his word of 11:57 PM MT).
//
// WHAT STANDS, MEASURED on main caf5e0f3 through the app's core in the four windows (my guard 5 of
// tests/app/roads-read-and-passed.test.ts, 5a9a4650, held it as main does): a starter bought at the Loadout
// is paid for and is the account's, the picker holds it, and the starter chosen STAYS the one that was; the
// ride begun by RIDE OUT rides with the one that was.
//
// WHAT IS HELD, in each window:
//   RED 1  bought at the Loadout, the starter is the one equipped on the Loadout at once, and the account's
//          loadout names it (so a page opened again shows it too);
//   RED 2  RIDE OUT, pressed next, rides with it.
//   GREEN, the borders a cure keeps: the control (the Loadout sells a starter the account does not hold, and
//   the first ride's is the one on); the price is paid once and the account holds the starter (exact-rules
//   l.199, I8: "Use the same weapon purchase confirmation and wallet check whether the entry is in Store or
//   Loadout"); Cancel of the prompt changes neither the wallet nor the starter (the Back table's row "Buy or
//   Refund confirm"); the same starter bought in the STORE is the account's and is NOT put on: the
//   account's loadout is as it was and the Loadout opened after shows the starter that was.
// WHAT IS NOT HELD HERE: the mark the Loadout draws on the starter (`Equipped`; the binder's own tests);
// a found weapon's BUY outside the starters' tray; a mount.
//
// By the app's own doors. No number of the game is typed: the purse is the save's own bound, the price the
// Store's, the starters the data's.
import '../ui/fit/limit-loop';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { firstRideStart } from '../../src/sim/index';
import { CONFIRM as BUY_YES } from '../../src/ui/binders/buy_confirm';
import { START } from '../../src/ui/binders/land_view';
import { RIDE_OUT, show, type LoadoutView } from '../../src/ui/binders/loadout';
import { starterSword } from '../../src/ui/binders/g2/starter-sword';
import { LEVEL_SELECT, STORE } from '../../src/ui/binders/main_menu';
import { BUY as STORE_BUY, itemOf, tileControl } from '../../src/ui/binders/store';
import { MAIN_MENU as TITLE_MAIN } from '../../src/ui/binders/title';
import { ENTER } from '../../src/ui/binders/world_map';
import { widths } from '../../src/ui/own-words';
import { WINDOWS } from '../ui/binders/screens3_helpers';
import { READS_FILES_MS, RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, layoutFile, quietField, SEED, windowOf } from './helpers';

vi.setConfig({ testTimeout: RIDES_LOOP_MS });

const RIDE = 'menu.title.ride';
const LEAVE = 'run.pause.leave';
const END = 'run.pause.leave_end_btn';
const CANCEL = 'menu.common.cancel';
const STARTER_TILE = 'tile_starter_';
const BACK = 'back';
const MAIN = 'main_menu';
const LOADOUT = 'loadout';
const BUY_CONFIRM = 'buy_confirm';
/** A purse a test can buy from: more than the wallet may hold, so the save lays it on its bound (tests/app/save-wiring.test.ts). Not a number of the game. */
const RICH = Number.MAX_SAFE_INTEGER;

interface Page { saves: Saves; core: Core; map: Map<string, string> }
async function page(window: string, map = new Map<string, string>(), gold: number | null = RICH): Promise<Page> {
  const saves = createSaves({ door: memoryDoor(map) });
  await saves.open();
  if (gold !== null) await saves.changeAccount((draft) => { draft.gold = gold; });
  return { saves, core: createCore({ window: windowOf(window), seed: SEED, saves, modules: quietField }), map };
}
const settled = (saves: Saves): Promise<unknown> => saves.retry();
const live = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled).map((c) => c.id);
const press = (core: Core, id: string): void => {
  expect(live(core), `${core.screen().id}/${core.screen().moment}: "${id}" is live`).toContain(id);
  expect(core.act(id), id).not.toBe('none');
};
/** The first ride of a new profile ended from Pause: Main stands with no ride kept. */
async function toMainWithNoRide({ core, saves }: Page): Promise<void> {
  press(core, RIDE); core.step();
  expect(core.act('pause')).toBe('input'); core.step();
  for (const id of [LEAVE, END, END]) { press(core, id); core.step(); await settled(saves); core.step(); }
  expect(core.screen().id).toBe(MAIN);
  expect(core.state(), 'no run held').toBeNull();
}
/** From Main to the Loadout of the level the map opens on (tests/app/land-gate.test.ts walks the same). */
function toLoadout(core: Core): void {
  for (const id of [LEVEL_SELECT, ENTER, START]) press(core, id);
  expect(core.screen().id).toBe(LOADOUT);
}
/** What the Loadout reads (src/ui/binders/loadout.ts `LoadoutView`), as far as is asked here. */
interface Picker { gold: number; starter: string; starters: string[] }
const picker = (core: Core): Picker => structuredClone(core.view() as Picker);

/** At the Loadout: the first starter tile whose press asks to buy stands under its prompt. Returns the starter asked and what the picker held before. */
function askToBuy(core: Core): { thing: string; price: number; was: Picker } {
  const was = picker(core);
  const tile = live(core).filter((id) => id.startsWith(STARTER_TILE)).find((id) => { core.act(id); return core.screen().id === BUY_CONFIRM; });
  expect(tile, 'the control: the Loadout sells a starter').toBeDefined();
  const thing = (core.view() as { thing: string }).thing;
  const price = itemOf(thing)?.price;
  expect(price, `the Store prices "${thing}"`).toBeTypeOf('number');
  expect(was.starters, 'the control: it is not owned before').not.toContain(thing);
  expect(was.starter, 'the control: the starter on is another').not.toBe(thing);
  return { thing, price: price!, was };
}
/** A new profile with a full purse at the Loadout, a starter bought there. */
async function boughtAtLoadout(window: string): Promise<Page & { thing: string; price: number; was: Picker }> {
  const at = await page(window);
  await toMainWithNoRide(at);
  toLoadout(at.core);
  const asked = askToBuy(at.core);
  press(at.core, BUY_YES);
  await settled(at.saves);
  expect(at.core.screen().id).toBe(LOADOUT);
  return { ...at, ...asked };
}

it('shows the equipped Greatsword before its item arrives and starts the next ride with it', async () => {
  const at = await page('wide');
  await toMainWithNoRide(at);
  const { core } = at;
  toLoadout(core);
  const view = core.view() as LoadoutView;
  const { elements } = layoutFile(LOADOUT, core.screen().moment!, core.layout().family);
  show(elements, view);
  const rider = elements.find(e => e.name === 'preview rider, mount and weapon')!;
  expect(rider.starter).toBe('greatsword');
  const ctx = {
    save() {}, restore() {}, translate() {}, rotate() {}, scale() {}, beginPath() {}, rect() {}, clip() {},
    moveTo() {}, lineTo: vi.fn(), closePath() {}, fill: vi.fn(), stroke() {}, drawImage: vi.fn(),
  };
  const brush = ctx as unknown as CanvasRenderingContext2D;
  starterSword(brush, view.mount, undefined);
  expect(ctx.lineTo).toHaveBeenCalledWith(158, 0);
  expect(ctx.fill).toHaveBeenCalled();
  expect(ctx.drawImage).not.toHaveBeenCalled();
  const item = {} as CanvasImageSource;
  starterSword(brush, view.mount, item);
  expect(ctx.drawImage.mock.calls[0]?.[0]).toBe(item);
  press(core, RIDE_OUT);
  core.step();
  expect(core.state()!.meta.start.loadout.starter).toBe(rider.starter);
});

describe.each(WINDOWS)('%s: a starter bought at the Loadout is put on at once, bought in the Store it is not (O3000)', (window) => {
  beforeAll(async () => { await widths(); }, READS_FILES_MS);

  it('the control: the Loadout of a new profile has the first ride\'s starter on and sells another', async () => {
    const at = await page(window);
    await toMainWithNoRide(at);
    toLoadout(at.core);
    expect(picker(at.core).starter).toBe(String(firstRideStart().loadout.starter));
    const { thing, was } = askToBuy(at.core);
    expect(thing).not.toBe(was.starter);
  });

  it('RED 1: bought at the Loadout, the starter is the one on at once, and the account\'s loadout names it', async () => {
    const { core, saves, map, thing } = await boughtAtLoadout(window);
    expect(picker(core).starter, 'the Loadout has the starter bought on').toBe(thing);
    expect(saves.account().loadout?.starter, 'the account\'s loadout names it').toBe(thing);
    // A page opened again on the same store shows it too.
    const again = await page(window, new Map(map), null);
    press(again.core, TITLE_MAIN);
    toLoadout(again.core);
    expect(picker(again.core).starter, 'the page opened again has it on').toBe(thing);
  });

  it('RED 2: RIDE OUT, pressed next, rides with the starter bought', async () => {
    const { core, thing } = await boughtAtLoadout(window);
    press(core, RIDE_OUT); core.step();
    expect(String(core.state()!.meta.start.loadout.starter)).toBe(thing);
  });

  it('the price is paid once and the account and the picker hold the starter (I8)', async () => {
    const { core, saves, thing, price, was } = await boughtAtLoadout(window);
    expect(saves.account().unlocks.weapons).toContain(thing);
    expect(saves.account().gold).toBe(was.gold - price);
    expect(picker(core).starters).toContain(thing);
    expect(picker(core).gold).toBe(was.gold - price);
  });

  it('Cancel of the prompt changes neither the wallet nor the starter', async () => {
    const at = await page(window);
    await toMainWithNoRide(at);
    toLoadout(at.core);
    const { thing, was } = askToBuy(at.core);
    press(at.core, CANCEL);
    await settled(at.saves);
    expect(at.core.screen().id).toBe(LOADOUT);
    expect(picker(at.core)).toMatchObject({ gold: was.gold, starter: was.starter, starters: was.starters });
    expect(at.saves.account().unlocks.weapons).not.toContain(thing);
  });

  it('the same starter bought in the Store is the account\'s and is NOT put on', async () => {
    // Which starter the Loadout sells first, and its price, read on a page of its own.
    const asked = await page(window);
    await toMainWithNoRide(asked);
    toLoadout(asked.core);
    const { thing, price, was } = askToBuy(asked.core);

    const at = await page(window);
    const { core, saves } = at;
    await toMainWithNoRide(at);
    await settled(saves);
    const loadout = structuredClone(saves.account().loadout);
    press(core, STORE);
    press(core, tileControl(thing));
    press(core, STORE_BUY);
    expect(core.screen().id).toBe(BUY_CONFIRM);
    press(core, BUY_YES);
    await settled(saves);
    expect(saves.account().unlocks.weapons, 'the account holds it').toContain(thing);
    expect(saves.account().gold, 'the price is paid once').toBe(was.gold - price);
    expect(saves.account().loadout, 'the account\'s loadout is as it was').toEqual(loadout);
    press(core, BACK);
    expect(core.screen().id).toBe(MAIN);
    toLoadout(core);
    expect(picker(core).starters, 'the Loadout holds it').toContain(thing);
    expect(picker(core).starter, 'and has the starter that was on').toBe(was.starter);
    press(core, RIDE_OUT); core.step();
    expect(String(core.state()!.meta.start.loadout.starter), 'the ride rides with the one that was').toBe(was.starter);
  });
});
