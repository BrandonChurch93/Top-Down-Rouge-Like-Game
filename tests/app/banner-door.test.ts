// THE BANNER'S DOOR OF THE CORE: WHICH NOTICE OF THE SAVE STANDS ON THE SCREEN SHOWING, AND ITS OFFERS PRESSED
// THERE (the lead's ruling sb34 of Dec 10, 2026, 7:11 PM MT, the fork of fault 2b and the words of fault 1b on
// Pause: "both notices ... stand on EVERY screen that is no live play"; "(1) PAUSE IS A GROUND: a paused ride is
// no live play"; "(2) Take over pressed on the old tabs Pause does what your cutOff already does"; "(3) Every
// screen Main opens and the screens behind them, Settings and what it opens, and the results carry it; over a
// prompt it stands outside the prompt; a ride that runs never carries it"; "THE CHOICES INSIDE A RIDE (a
// level-up hand, the treasure show, a reveal) are moments of the ride: ... they stay without it, and the cue
// comes on the first screen after where the banner stands (LR408 read with LR490 (2))").
//
// THE PLAN. game-plan/GAME-PLAN-systems.md l.576 (`Progress cannot be saved`: "Any screen, but it is not drawn
// over live play"), l.577 (`Open in another tab`); game-plan/LEAD-RULINGS.md l.447 (BN), LR365 at l.488 (the
// Leave prompt: the banner "stands at the top of the design box, outside the prompt, in the place it holds on
// every screen"), LR408 at l.531 with LR490 (2) ("a save that fails in live play gives no cue at that moment;
// the cue, sound and banner together, is given on the first screen after it where the banner stands").
//
// WHAT IS ASKED HERE is the core's half: the door `Core.banner()` (the name of the notice that stands on the
// screen showing, none where none stands), that a press on the notice's offers is taken on every such screen,
// and when the sound is told. WHERE THE BANNER LIES on a screen and what it moves down is the shell's
// (src/ui, the screens app builder's part) and is not asked here; that its words stand among the words composed
// is tests/app/banner-grounds.test.ts (floor reader 6's).
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { BACK, createCore, PAUSE_SETTINGS, SETTINGS, SETTINGS_TAB } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { lineName } from '../../src/app/sound-signals';
import { NOTICE_DEED } from '../../src/app/trouble';
import { SoundSession } from '../../src/sound/session';
import type { Moves } from '../../src/sound/count';
import type { Signal } from '../../src/sound/triggers';
import { BANNERS } from '../../src/ui/binders/g2/trouble';
import { FAULT_BACK, RIDE_STOPPED } from '../../src/ui/fault-plate';
import { LAND_REFUSED, TRY_AGAIN } from '../../src/ui/land-refused';
import { OFFERS, press as pressNotice } from '../../src/ui/binders/save_notices';
import type { Trouble } from '../../src/ui/binders/save_notices';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, quietField, SEED, stepTo, toDefeat, WINDOW_NAMES, windowOf } from './helpers';
import { faultyDoor, lastingStore } from './save/kit';
import { browser, openPage, until, within } from './save/web';
import type { Page } from './save/web';

/** The limit of a test of this file: each rides the real loop, some once for every screen Main opens. */
const TEST_MS = RIDES_LOOP_MS;
/** The windows of the showcase: the rows that hold a size (the file also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const [STORAGE, OTHER_TAB] = BANNERS;
const RIDE = 'menu.title.ride';
const TO_MAIN = 'run.result.main_menu';
const UPGRADES_OVER = 'run.result.upgrades';
const PAUSE = 'pause';
const RESUME = 'run.pause.resume';
const RESTART = 'run.pause.restart';
const LEAVE = 'run.pause.leave';
const LEAVE_END = 'run.pause.leave_end_btn';
const CANCEL = 'run.pause.leave_cancel';
const SAVE_AND_LEAVE = 'run.pause.leave_save_btn';
const LOST_RESUME = 'run.ctrl.lost_resume';
const MAIN = 'main_menu';
const HUD = 'hud';
const HAND = 'level_up';
/** The offer of a trouble's banner that asks a deed of the save, as the notices' own reducer answers it. */
function offerOf(trouble: Trouble, deed: string): string {
  return OFFERS[trouble].filter((id) => {
    const step = pressNotice({ trouble, ground: 'main' }, id) ?? pressNotice({ trouble, ground: 'title' }, id);
    return step !== null && step.kind === 'deed' && step.deed.type === deed;
  })[0]!;
}
const RETRY = offerOf(STORAGE, NOTICE_DEED.retry);
const EXPORT_CODE = offerOf(STORAGE, NOTICE_DEED.exportCode);
const TAKE_OVER = offerOf(OTHER_TAB, NOTICE_DEED.takeOver);

const live = (core: Core): string[] => [...new Set(composed(core).controls.filter((c) => c.enabled).map((c) => c.id))];
const at = (core: Core): string => `${core.screen().id}/${core.screen().moment}`;
/** Everything asked of the store so far has been answered (tests/app/trouble.test.ts). */
const settled = (page: Page): Promise<unknown> => page.saves.retry();

interface At { core: Core; a: Page; door: ReturnType<typeof faultyDoor>; store: ReturnType<typeof lastingStore>; web: ReturnType<typeof browser> }
/** A page that saves, on the Title of a fresh profile. `field`: the quiet field, or the game's own. */
async function fresh(window: string, quiet = true, sounds?: SoundSession): Promise<At> {
  const store = lastingStore();
  const web = browser();
  const door = faultyDoor(store.door());
  const a = await openPage(door, web.tab());
  const core = createCore({ window: windowOf(window), seed: SEED, saves: a.saves, ...(quiet ? { modules: quietField } : {}), ...(sounds === undefined ? {} : { sounds }) });
  return { core, a, door, store, web };
}
/** The ride of the Title begun, standing in live play. */
function riding(on: At): void {
  expect(on.core.act(RIDE)).not.toBe('none');
  stepTo(on.core, HUD);
  on.core.step();
}
/** A profile that has ridden once and stands on Main, on a page that saves. */
async function onMain(window: string): Promise<At> {
  const on = await fresh(window);
  riding(on);
  toDefeat(on.core);
  expect(on.core.act(TO_MAIN)).toBe('screen');
  await settled(on.a);
  expect(on.core.screen().id).toBe(MAIN);
  expect(on.a.saves.status()).toBe('saved');
  return on;
}
/** The storage refuses from now on, and a change of the account is held in the page alone. */
async function refuse(on: At): Promise<void> {
  on.door.failWrites = true;
  expect((await on.a.saves.changeAccount((draft) => { draft.gold += 1; })).saved).toBe(false);
  expect(on.a.saves.status()).toBe('cannotSave');
}
/** Another page takes the profile: this one reads only. */
async function taken(on: At): Promise<Page> {
  const b = await openPage(on.store.door(), on.web.tab());
  expect((await within(b.saves.takeOver())).status).toBe('saved');
  expect(on.a.saves.status()).toBe('elsewhere');
  return b;
}
/** The ride on hand paused, its Pause showing. */
function paused(core: Core): void {
  expect(core.act(PAUSE)).toBe('input');
  core.step();
  expect(core.screen().id).toBe(PAUSE);
}
/**
 * THE SCREENS OF THE MENUS UNDER A TROUBLE made by `make`: the ones Main's live controls open and the ones the
 * live controls of those open (sb34 (3): "Every screen Main opens and the screens behind them, Settings and what
 * it opens"), each reached on a page of its own by the presses named. A press that begins a ride leads to no
 * screen of the menus and is left out; a screen is asked once, by the first road to it.
 */
async function menus(window: string, make: (on: At) => Promise<unknown>): Promise<{ by: string[]; on: At }[]> {
  const out: { by: string[]; on: At }[] = [];
  const seen = new Set<string>();
  async function reach(by: string[]): Promise<At | null> {
    const on = await onMain(window);
    await make(on);
    let was = at(on.core);
    for (const control of by) {
      if (on.core.act(control) === 'none' || on.core.state() !== null || at(on.core) === was) return null;
      was = at(on.core);
    }
    return on;
  }
  const first = (await reach([]))!;
  seen.add(at(first.core));
  for (const one of live(first.core)) {
    const on = await reach([one]);
    if (on === null || seen.has(at(on.core))) continue;
    seen.add(at(on.core));
    out.push({ by: [one], on });
    for (const two of live(on.core)) {
      if (two === BACK) continue;
      const behind = await reach([one, two]);
      if (behind === null || seen.has(at(behind.core))) continue;
      seen.add(at(behind.core));
      out.push({ by: [one, two], on: behind });
    }
  }
  return out;
}
const named = ({ by, on }: { by: string[]; on: At }): string => `${at(on.core)} (by ${by.join(', ')})`;

/** A count of the sound that keeps what it was sent (tests/app/sound-lines.test.ts). */
class Kept extends SoundSession {
  readonly sent: Signal[] = [];
  override signal(signal: Signal): Moves {
    this.sent.push(signal);
    return super.signal(signal);
  }
}
const FAILED = lineName({ trigger: 'app.saveFailed', key: '' });
const failedTold = (kept: Kept): number => kept.sent.filter((signal) => lineName(signal) === FAILED).length;

describe('the door says no banner where none stands', () => {
  it('a page with no save, a page whose save is kept, and a moment shown from outside: none', async () => {
    const bare = createCore({ window: windowOf(WINDOWS[0]!), seed: SEED, modules: quietField });
    expect(bare.banner()).toBeNull();
    const on = await onMain(WINDOWS[0]!);
    expect(on.core.banner()).toBeNull();
    await refuse(on);
    expect(on.core.banner()).toBe(STORAGE);
    // A moment shown from outside takes no press (`Core.fixed`): no offer could be pressed there.
    on.core.openScreen(MAIN, on.core.screen().moment ?? undefined);
    expect(on.core.fixed()).toBe(true);
    expect(on.core.banner()).toBeNull();
  }, TEST_MS);
});

describe('a page whose storage refuses (GAME-PLAN-systems.md l.576; LEAD-RULINGS.md l.447, BN; sb34)', () => {
  for (const window of WINDOWS) {
    it(`${window}: the door says it on Main, on every screen Main opens and on the screens behind them`, async () => {
      const on = await onMain(window);
      await refuse(on);
      expect(on.core.banner()).toBe(STORAGE);
      const screens = await menus(window, refuse);
      expect(screens.some(({ by }) => by.length > 1), `screens behind the ones Main opens, of ${screens.map(named).join('; ')}`).toBe(true);
      expect(screens.filter(({ on: there }) => there.core.banner() !== STORAGE).map(named)).toEqual([]);
      console.log(`banner-door: ${window}: ${screens.length} screens of the menus asked: ${screens.map(named).join('; ')}`);
    }, TEST_MS);

    it(`${window}: Retry save is taken on each of them: the store holds what the page held and the door says none; Export code hands the code`, async () => {
      const screens = await menus(window, refuse);
      const failed: string[] = [];
      for (const there of screens) {
        const { core, a, door, store, web } = there.on;
        const codes: string[] = [];
        core.onExport = (code) => { codes.push(code); };
        const handed = core.act(EXPORT_CODE);
        const held = a.saves.account().gold;
        door.failWrites = false;
        const answer = core.act(RETRY);
        await settled(a);
        const after = await openPage(store.door(), web.tab());
        if (handed === 'none' || codes.length !== [EXPORT_CODE].length || answer === 'none' || a.saves.status() !== 'saved' || after.saves.account().gold !== held || core.banner() !== null) {
          failed.push(`${named(there)}: Export code answered '${handed}' with ${codes.length} codes, Retry save answered '${answer}', the save stands '${a.saves.status()}', the door says ${core.banner()}`);
        }
      }
      expect(failed).toEqual([]);
    }, TEST_MS);

    it(`${window}: a ride that runs never carries it; its Pause does, and Retry save and Export code are taken there`, async () => {
      const on = await fresh(window);
      await refuse(on);
      riding(on);
      expect(on.core.banner(), 'BN: "It is not drawn over live play"').toBeNull();
      expect(on.core.act(RETRY), 'no offer is pressed over live play').toBe('none');
      paused(on.core);
      expect(on.core.banner()).toBe(STORAGE);
      const codes: string[] = [];
      on.core.onExport = (code) => { codes.push(code); };
      expect(on.core.act(EXPORT_CODE)).not.toBe('none');
      expect(codes).toHaveLength([EXPORT_CODE].length);
      on.door.failWrites = false;
      expect(on.core.act(RETRY)).not.toBe('none');
      await settled(on.a);
      expect(on.a.saves.status()).toBe('saved');
      expect(on.core.banner()).toBeNull();
      expect(on.core.screen().id, 'the Pause stands: the press asked the save and nothing of the ride').toBe(PAUSE);
    }, TEST_MS);

    it(`${window}: the prompts of Pause carry it, outside the prompt (LR365): Restart, Leave and End run, and Retry save is taken over Leave`, async () => {
      const on = await fresh(window);
      await refuse(on);
      riding(on);
      paused(on.core);
      const silent: string[] = [];
      const ask = (): void => { if (on.core.banner() !== STORAGE) silent.push(at(on.core)); };
      expect(on.core.act(RESTART)).not.toBe('none');
      on.core.step();
      expect(on.core.screen().id).not.toBe(PAUSE);
      ask();
      expect(on.core.act(CANCEL)).not.toBe('none');
      on.core.step();
      expect(on.core.screen().id).toBe(PAUSE);
      expect(on.core.act(LEAVE)).not.toBe('none');
      on.core.step();
      const leave = on.core.screen().id;
      expect(leave).not.toBe(PAUSE);
      ask();
      expect(on.core.act(LEAVE_END)).not.toBe('none');
      on.core.step();
      expect(on.core.screen().id).not.toBe(leave);
      ask();
      // game-plan/GAME-PLAN-exact-rules.md l.169: "| End the run or Restart confirm | Leave or Pause respectively |
      // Cancels without banking or restarting |": the Cancel of the End the run confirm stands on the Leave prompt
      // (row O2960). The prompt's own Cancel is the road back to Pause (l.168: "| Leave | Pause | Cancels and
      // returns to Pause; no banking or saved-leave action |"), and Leave is pressed from there as before.
      expect(on.core.act(CANCEL)).not.toBe('none');
      on.core.step();
      expect(on.core.screen().id).toBe(leave);
      ask();
      expect(on.core.act(CANCEL)).not.toBe('none');
      on.core.step();
      expect(on.core.screen().id).toBe(PAUSE);
      expect(silent).toEqual([]);
      expect(on.core.act(LEAVE)).not.toBe('none');
      on.core.step();
      expect(on.core.screen().id).toBe(leave);
      on.door.failWrites = false;
      expect(on.core.act(RETRY)).not.toBe('none');
      await settled(on.a);
      expect(on.a.saves.status()).toBe('saved');
      expect(on.core.banner()).toBeNull();
      expect(on.core.screen().id, 'the prompt stands').toBe(leave);
    }, TEST_MS);

    it(`${window}: the Settings opened from Pause carry it on every group of the rail, and Retry save is taken there`, async () => {
      const on = await fresh(window);
      await refuse(on);
      riding(on);
      paused(on.core);
      expect(on.core.act(PAUSE_SETTINGS)).toBe('screen');
      expect(on.core.screen().id).toBe(SETTINGS);
      const groups = live(on.core).filter((id) => SETTINGS_TAB.test(id));
      expect(groups.length).toBeGreaterThan(0);
      const silent: string[] = [];
      for (const group of groups) {
        on.core.act(group);
        if (on.core.banner() !== STORAGE) silent.push(at(on.core));
      }
      expect(silent).toEqual([]);
      on.core.act(groups[0]!);
      on.door.failWrites = false;
      expect(on.core.act(RETRY)).not.toBe('none');
      await settled(on.a);
      expect(on.a.saves.status()).toBe('saved');
      expect(on.core.banner()).toBeNull();
      expect(on.core.screen().id).toBe(SETTINGS);
    }, TEST_MS);

    it(`${window}: the results carry it, and the Upgrades opened over them; Retry save is taken on the results`, async () => {
      const on = await fresh(window);
      riding(on);
      toDefeat(on.core);
      await settled(on.a);
      await refuse(on);
      const results = on.core.screen().id;
      expect(on.core.state()!.run.end).not.toBeNull();
      expect(on.core.banner()).toBe(STORAGE);
      expect(on.core.act(UPGRADES_OVER)).toBe('screen');
      expect(on.core.screen().id).not.toBe(results);
      expect(on.core.banner()).toBe(STORAGE);
      expect(on.core.act(BACK)).not.toBe('none');
      expect(on.core.screen().id).toBe(results);
      on.door.failWrites = false;
      expect(on.core.act(RETRY)).not.toBe('none');
      await settled(on.a);
      expect(on.a.saves.status()).toBe('saved');
      expect(on.core.banner()).toBeNull();
      expect(on.core.screen().id).toBe(results);
    }, TEST_MS);
  }

  it('a choice inside a ride stays without it: the level-up hand says none and takes no offer (sb34, the working reading)', async () => {
    const on = await fresh(WINDOWS[0]!, false);
    await refuse(on);
    expect(on.core.act(RIDE)).not.toBe('none');
    stepTo(on.core, HAND);
    expect(on.core.banner()).toBeNull();
    expect(on.core.act(RETRY)).toBe('none');
    expect(on.core.screen().id).toBe(HAND);
  }, TEST_MS);

  it('the death moment is the ride\'s still: none while it counts, the banner on the results it opens', async () => {
    const on = await fresh(WINDOWS[0]!);
    await refuse(on);
    riding(on);
    const state = on.core.state()!;
    state.rider.reviveLeft = 0;
    state.rider.hp = 0;
    while (on.core.state()!.run.end === null) on.core.step();
    expect(on.core.ui().deathMomentLeft ?? 0).toBeGreaterThan(0);
    expect(on.core.banner()).toBeNull();
    expect(on.core.act(RETRY)).toBe('none');
    while ((on.core.ui().deathMomentLeft ?? 0) > 0) on.core.step();
    expect(on.core.banner()).toBe(STORAGE);
  }, TEST_MS);

  it('while Save and leave is on its way to the store the Leave screen is frozen (exact rules G6): the banner stands and its offer takes no press; it does once the store has answered', async () => {
    const on = await fresh(WINDOWS[0]!);
    riding(on);
    paused(on.core);
    await settled(on.a);
    await refuse(on);
    expect(on.core.act(LEAVE)).not.toBe('none');
    on.core.step();
    const leave = on.core.screen().id;
    expect(on.core.act(SAVE_AND_LEAVE)).toBe('screen');
    expect(on.core.banner()).toBe(STORAGE);
    expect(on.core.act(RETRY), 'frozen').toBe('none');
    await settled(on.a);
    on.core.step();
    expect(on.core.screen().id, 'the write failed: the Leave screen stands').toBe(leave);
    expect(on.core.banner()).toBe(STORAGE);
    expect(on.core.act(RETRY)).not.toBe('none');
  }, TEST_MS);

  it('the wait for a land and the plate of a land that did not load say none and take no offer; the screen the way back returns to says the banner', async () => {
    const on = await fresh(WINDOWS[0]!);
    await refuse(on);
    const before = on.core.screen().id;
    expect(on.core.banner()).toBe(STORAGE);
    on.core.onLandAsk = () => {};
    expect(on.core.act(RIDE)).not.toBe('none');
    expect(on.core.asking()).toBe(true);
    expect(on.core.banner()).toBeNull();
    expect(on.core.act(RETRY)).toBe('none');
    on.core.landAnswer(false);
    expect(on.core.screen().id).toBe(LAND_REFUSED);
    expect(on.core.banner()).toBeNull();
    expect(on.core.act(RETRY)).toBe('none');
    expect(on.core.act(BACK)).toBe('screen');
    expect(on.core.screen().id).toBe(before);
    expect(on.core.banner()).toBe(STORAGE);
  }, TEST_MS);

  it('the plate of a loop that threw says none and takes no offer, over a Pause that said it', async () => {
    const thrown = await fresh(WINDOWS[0]!);
    await refuse(thrown);
    riding(thrown);
    paused(thrown.core);
    expect(thrown.core.banner()).toBe(STORAGE);
    thrown.core.halt();
    expect(thrown.core.halted()).toBe(true);
    expect(thrown.core.banner()).toBeNull();
    expect(thrown.core.act(RETRY)).toBe('none');
  }, TEST_MS);

  it('a stored ride played back says none and takes no offer, over a Pause that said it', async () => {
    const played = await fresh(WINDOWS[0]!);
    await refuse(played);
    riding(played);
    paused(played.core);
    expect(played.core.banner()).toBe(STORAGE);
    played.core.setPlayback(true);
    expect(played.core.banner()).toBeNull();
    expect(played.core.act(RETRY)).toBe('none');
  }, TEST_MS);

  it('Controller lost says none, over live play and over Pause: its one press clears it (exact rules I5), and Pause under it says the banner again', async () => {
    const on = await fresh(WINDOWS[0]!);
    await refuse(on);
    riding(on);
    on.core.setControllerLost(true);
    expect(on.core.screen().id).not.toBe(HUD);
    expect(on.core.banner()).toBeNull();
    expect(on.core.act(LOST_RESUME)).toBe('screen');
    paused(on.core);
    on.core.setControllerLost(true);
    expect(on.core.screen().id).not.toBe(PAUSE);
    expect(on.core.banner()).toBeNull();
    expect(on.core.act(RETRY), 'I5: the press clears the prompt and nothing else').toBe('none');
    expect(on.core.act(LOST_RESUME)).toBe('screen');
    expect(on.core.screen().id).toBe(PAUSE);
    expect(on.core.banner()).toBe(STORAGE);
  }, TEST_MS);
});

describe('the bound of the pick (b), the two plates (the lead\'s sb35 of Dec 10, 2026, 8:51 PM MT)', () => {
  // sb35 (b): "The wait for a land, the plate of a land that did not load and the plate of a thrown loop say
  // none: YES, with one bound. This is narrower than the letter of GAME-PLAN-systems.md l.576 (Any screen, but
  // it is not drawn over live play) and of my own sb34 (every screen that is no live play). It stands on this:
  // from each of the two plates, every press that leads to a screen that is no live play leads to a screen
  // that carries the banner and its cue."
  // The save is made to fail where no banner stands (on the plate; in live play before the loop threw), so the
  // cue is still owed when the press is taken: LR408 with LR490 (2).

  /** A page on the plate of a land that did not load, raised from the Title, whose save fails while the plate stands. */
  async function plated(): Promise<{ on: At; kept: Kept; before: string }> {
    const kept = new Kept();
    const on = await fresh(WINDOWS[0]!, true, kept);
    const before = on.core.screen().id;
    on.core.onLandAsk = () => {};
    expect(on.core.act(RIDE)).not.toBe('none');
    on.core.landAnswer(false);
    expect(on.core.screen().id).toBe(LAND_REFUSED);
    await refuse(on);
    on.core.step();
    expect(on.core.banner(), 'on the plate').toBeNull();
    expect(failedTold(kept), 'on the plate').toBe(0);
    return { on, kept, before };
  }

  it('the plate of a land that did not load: each press of it, and the way back out of the wait a press of it opens, leads to the screen the ride was asked from, which carries the banner and its cue, once', async () => {
    const presses = live((await plated()).on.core);
    expect(presses).toContain(BACK);
    expect(presses).toContain(TRY_AGAIN);
    for (const press of presses) {
      const { on, kept, before } = await plated();
      expect(on.core.act(press), press).not.toBe('none');
      // The door asked again: the wait, which says none and owes the cue still; its one press is the way back.
      if (on.core.asking()) {
        expect(on.core.banner(), `${press}: the wait`).toBeNull();
        expect(failedTold(kept), `${press}: the wait`).toBe(0);
        expect(live(on.core).filter((id) => on.core.act(id) !== 'none'), `${press}: the wait`).toEqual([BACK]);
      }
      expect(on.core.state(), `${press}: no ride`).toBeNull();
      expect(on.core.screen().id, press).toBe(before);
      expect(on.core.banner(), press).toBe(STORAGE);
      on.core.step();
      expect(failedTold(kept), `${press}: the cue`).toBe([FAILED].length);
      on.core.step();
      expect(failedTold(kept), `${press}: the cue, once`).toBe([FAILED].length);
    }
  }, TEST_MS);

  it('the plate of a land that did not load, the door asked again: answered no, the plate stands again and says none; answered yes, the ride runs, live play, with no banner and no cue', async () => {
    const { on, kept } = await plated();
    expect(on.core.act(TRY_AGAIN)).toBe('screen');
    on.core.landAnswer(false);
    expect(on.core.screen().id).toBe(LAND_REFUSED);
    expect(on.core.banner()).toBeNull();
    expect(on.core.act(TRY_AGAIN)).toBe('screen');
    on.core.landAnswer(true);
    stepTo(on.core, HUD);
    on.core.step();
    expect(on.core.state()!.run.end).toBeNull();
    expect(on.core.banner()).toBeNull();
    expect(failedTold(kept), 'in live play').toBe(0);
  }, TEST_MS);

  it('the plate of a loop that threw: each press of it launches the page anew and leads nowhere else; the first screen of that launch, on the same storage, carries the banner and its cue', async () => {
    const kept = new Kept();
    const on = await fresh(WINDOWS[0]!, true, kept);
    riding(on);
    await refuse(on);
    on.core.step();
    on.core.halt();
    expect(on.core.screen().id).toBe(RIDE_STOPPED);
    expect(on.core.banner()).toBeNull();
    let launches = 0;
    on.core.onRelaunch = () => { launches += 1; };
    const presses = [...new Set([...live(on.core), BACK])];
    expect(presses).toContain(FAULT_BACK);
    for (const [n, press] of presses.entries()) {
      expect(on.core.act(press), press).toBe('screen');
      expect(launches, press).toBe(n + 1);
      // Nothing of this page moved: the plate stands until the launch, with no banner and no cue.
      expect(on.core.screen().id, press).toBe(RIDE_STOPPED);
      expect(on.core.banner(), press).toBeNull();
    }
    on.core.step();
    expect(failedTold(kept), 'the thrown page: live play, then the plate').toBe(0);
    // THE LAUNCH, laid here as the page lays it (src/app/game.ts, `onRelaunch`: the window is loaded again): the
    // thrown page is gone, and a page opens on the same storage, which refuses still.
    on.a.tab.end();
    const again = await openPage(on.door, on.web.tab());
    const told = new Kept();
    const core = createCore({ window: windowOf(WINDOWS[0]!), seed: SEED, saves: again.saves, modules: quietField, sounds: told });
    expect(core.state(), 'no live play').toBeNull();
    expect(core.banner()).toBe(STORAGE);
    core.step();
    expect(failedTold(told), 'the cue').toBe([FAILED].length);
    core.step();
    expect(failedTold(told), 'the cue, once').toBe([FAILED].length);
  }, TEST_MS);
});

describe('a page that reads only (GAME-PLAN-systems.md l.577; exact rules H6; sb34)', () => {
  for (const window of WINDOWS) {
    it(`${window}: the door says it on Main, on every screen Main opens there and on the screens behind them; Take over is taken on each and the door says none`, async () => {
      const on = await onMain(window);
      await taken(on);
      expect(on.core.banner()).toBe(OTHER_TAB);
      const screens = await menus(window, taken);
      expect(screens.length, 'H6: "can view the last saved menu and settings read-only"').toBeGreaterThan(0);
      expect(screens.filter(({ on: there }) => there.core.banner() !== OTHER_TAB).map(named)).toEqual([]);
      const failed: string[] = [];
      for (const there of screens) {
        const { core, a } = there.on;
        const answer = core.act(TAKE_OVER);
        if (answer !== 'none') await until(() => a.saves.status() === 'saved', `the Take over of ${named(there)} answered`);
        if (answer === 'none' || core.banner() !== null) failed.push(`${named(there)}: Take over answered '${answer}', the door says ${core.banner()}`);
      }
      expect(failed).toEqual([]);
    }, TEST_MS);

    it(`${window}: the old page's Pause says it; Take over pressed there leaves the ride on hand for Main, and the door says none (sb34 (1), (2))`, async () => {
      const on = await fresh(window);
      riding(on);
      const b = await taken(on);
      on.core.step();
      expect(on.core.screen().id).toBe(PAUSE);
      expect(on.core.banner()).toBe(OTHER_TAB);
      expect(on.core.act(TAKE_OVER)).not.toBe('none');
      await until(() => on.a.saves.status() === 'saved', 'the Take over answered');
      expect(b.saves.status()).toBe('elsewhere');
      on.core.step();
      expect(on.core.state(), 'the ride on hand is left').toBeNull();
      expect(on.core.screen().id).toBe(MAIN);
      expect(on.core.banner()).toBeNull();
    }, TEST_MS);

    it(`${window}: the results of a page that reads only say it, and Take over is taken there`, async () => {
      const on = await fresh(window);
      riding(on);
      toDefeat(on.core);
      await settled(on.a);
      const results = on.core.screen().id;
      await taken(on);
      expect(on.core.banner()).toBe(OTHER_TAB);
      expect(on.core.act(TAKE_OVER)).not.toBe('none');
      await until(() => on.a.saves.status() === 'saved', 'the Take over answered');
      expect(on.core.banner()).toBeNull();
      expect(on.core.screen().id).toBe(results);
    }, TEST_MS);
  }
});

describe('the cue of a save that fails in live play (LEAD-RULINGS.md LR408 with LR490 (2))', () => {
  it('no cue at that moment; once on the first screen after it where the banner stands, and not again while the trouble stands', async () => {
    const kept = new Kept();
    const on = await fresh(WINDOWS[0]!, true, kept);
    riding(on);
    await refuse(on);
    on.core.step();
    expect(on.core.screen().id).toBe(HUD);
    expect(failedTold(kept), 'in live play').toBe(0);
    paused(on.core);
    on.core.step();
    expect(failedTold(kept), 'on Pause, the first screen where the banner stands').toBe([FAILED].length);
    expect(on.core.act(RESUME)).not.toBe('none');
    on.core.step();
    expect(on.core.screen().id).toBe(HUD);
    paused(on.core);
    on.core.step();
    expect(failedTold(kept), 'the same trouble, told once').toBe([FAILED].length);
  }, TEST_MS);
});
