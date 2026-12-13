// THE SAVE'S BANNER AS THE PAGE LAYS IT ON A SCREEN WHOSE FILE HOLDS NONE (src/ui/save-banner.ts, hooked in
// src/app/game.ts and, the same line, in tests/app/helpers.ts `composed`; rule BN, game-plan/SCREENS-menus.md
// l.511; game-plan/LEAD-RULINGS.md l.447; the tools builder's faults 1b and 2b, row O2898).
//
// WHAT IS ASKED: where the banner is laid, the screen under it loses nothing. Every control the screen offered
// without the trouble is offered still, in its order, each where a press reaches it; the focus lands where it
// landed (exact rule I7: "it never takes focus"); the offers of the banner take a press of their own.
// That the words and the offers stand on the Pause at all is floor reader 6's (tests/app/banner-grounds.test.ts);
// where the banner lies in a file and what it moves is tests/ui/save-banner.test.ts.
// NOT ASKED: what RESUME, RESTART and LEAVE do on a page that lost the profile (row O2870, the lead's).
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { Focus } from '../../src/app/inputs/intents';
import { firstRideStart } from '../../src/sim/index';
import { ROOMED, ROOMED_WHERE_BARE } from '../../src/ui/binders/g2/banner-room';
import { OFFERS, SAYS } from '../../src/ui/binders/save_notices';
import type { Control } from '../../src/ui/compose';
import { words } from '../../src/ui/words';
import { RIDES_LOOP_MS, ridePatience } from '../ui/fit/patience';
import { composed, quietField, SEED, toDefeat, WINDOW_NAMES, windowOf } from './helpers';
import { faultyDoor, lastingStore } from './save/kit';
import { browser, openPage, within } from './save/web';
import type { Page } from './save/web';

/** The windows of the showcase: the rows that hold a size (the file also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const RIDE = 'menu.title.ride';
const TO_MAIN = 'run.result.main_menu';
const PAUSE = 'pause';
const HUD = 'hud';
const MAIN = 'main_menu';
const VICTORY = 'victory';
/** The trouble a page under a ride or a result can stand in while it plays on, and the one a second page gives it. */
const STORAGE = 'storage';
const OTHER_TAB = 'other_tab';

const texts = (core: Core): string[] => composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));
const controls = (core: Core): Control[] => composed(core).controls;
const live = (core: Core): string[] => controls(core).filter((c) => c.enabled).map((c) => c.id);
/** Where a Confirm would land on the screen showing, on a page that has pressed nothing there. */
const lands = (core: Core): string | null => new Focus().peek(core.screen(), controls(core));
const meet = (a: Control['hit'], b: Control['hit']): boolean => a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;

interface At { core: Core; a: Page; door: ReturnType<typeof faultyDoor>; store: ReturnType<typeof lastingStore>; web: ReturnType<typeof browser> }
/** A page that saves, on the Title. */
async function fresh(window: string): Promise<At> {
  const store = lastingStore();
  const web = browser();
  const door = faultyDoor(store.door());
  const a = await openPage(door, web.tab());
  return { core: createCore({ window: windowOf(window), seed: SEED, saves: a.saves, modules: quietField }), a, door, store, web };
}
/** The storage refuses from now on (tests/app/banner-grounds.test.ts, the same making). */
async function refuse(at: At): Promise<void> {
  at.door.failWrites = true;
  expect((await at.a.saves.changeAccount((draft) => { draft.gold += 1; })).saved).toBe(false);
  expect(at.a.saves.status()).toBe('cannotSave');
}
/** Another page takes the profile: this one reads only. */
async function taken(at: At): Promise<void> {
  const b = await openPage(at.store.door(), at.web.tab());
  expect((await within(b.saves.takeOver())).status).toBe('saved');
  expect(at.a.saves.status()).toBe('elsewhere');
}
function toHud(core: Core): void {
  expect(core.act(RIDE)).not.toBe('none');
  let steps = 0;
  while (core.screen().id !== HUD && steps < core.data.stepHz * core.data.stepHz) { core.step(); steps += 1; }
  expect(core.screen().id).toBe(HUD);
}
function toPause(core: Core): void {
  if (core.screen().id !== PAUSE) { expect(core.act(PAUSE)).toBe('input'); core.step(); }
  expect(core.screen().id).toBe(PAUSE);
}
/** The same ride on a page with no trouble, brought to the same screen: what the screen offers of its own. */
async function calmPause(window: string): Promise<Core> {
  const calm = await fresh(window);
  toHud(calm.core);
  toPause(calm.core);
  return calm.core;
}

/**
 * The clauses of a screen under the banner against the same screen with none. `dead`: the page may hold some of
 * the screen's controls dead for the trouble's own sake (a page that lost the profile, row O2870, not asked
 * here): then none is live that was not, and every one stands where it stood.
 */
function losesNothing(under: Core, calm: Core, trouble: typeof STORAGE | typeof OTHER_TAB, dead = false): void {
  const offers = OFFERS[trouble];
  expect(texts(under), 'the banner stands').toContain(words(SAYS[trouble]!));
  expect(texts(calm), 'and not on the page with no trouble').not.toContain(words(SAYS[trouble]!));
  // Every control the screen held it holds still, in its order; the banner's offers are the only more, and live.
  const own = controls(under).filter((c) => !offers.includes(c.id));
  const was = controls(calm);
  expect(own.map((c) => c.id)).toEqual(was.map((c) => c.id));
  expect(live(under).filter((id) => offers.includes(id))).toEqual([...offers]);
  if (dead) expect(own.filter((c, i) => c.enabled && !was[i]!.enabled).map((c) => c.id), 'live under the banner and not without it').toEqual([]);
  else expect(own.map((c) => `${c.id} ${c.enabled}`)).toEqual(was.map((c) => `${c.id} ${c.enabled}`));
  // Each of them is where it was, and no offer of the banner lies on one that takes a press: a press there reaches it as before.
  // ON A SCREEN OF `ROOMED` (src/ui/binders/g2/banner-room.ts; row O3019, with the scaffold builder's yes of
  // Dec 11, 2026, 7:41 AM MT) the screen's own file is composed anew with the room the banner takes, so its
  // controls stand lower or closer than with no trouble. WHAT IS NO LONGER HELD THERE: the same box as with no
  // trouble. What is held in its stead, for every control of the screen: its hit has area and lies whole inside
  // the window wherever the same control's hit on the calm page lies whole inside it, and no two live controls
  // of the screen meet: each where a press reaches it. Everywhere else the line stands to the letter.
  if ((ROOMED as readonly string[]).includes(under.screen().id)) {
    const lay = under.layout();
    const whole = (hit: Control['hit']): boolean => hit.x >= 0 && hit.y >= 0 && hit.x + hit.width <= lay.widthPx && hit.y + hit.height <= lay.heightPx;
    expect(own.filter((c) => !(c.hit.width > 0 && c.hit.height > 0)).map((c) => c.id), 'controls of the screen with no area under the banner').toEqual([]);
    expect(own.filter((c, i) => whole(was[i]!.hit) && !whole(c.hit)).map((c) => c.id), 'controls whole in the window with no trouble and not under the banner').toEqual([]);
    const pressed = own.filter((c) => c.enabled);
    expect(pressed.filter((c, i) => pressed.slice(0, i).some((o) => meet(o.hit, c.hit))).map((c) => c.id), 'live controls of the screen that lie on each other').toEqual([]);
  } else expect(own.map((c) => c.hit)).toEqual(was.map((c) => c.hit));
  const banner = controls(under).filter((c) => offers.includes(c.id));
  expect(banner.every((c) => c.hit.width > 0 && c.hit.height > 0)).toBe(true);
  expect(own.filter((c, i) => was[i]!.enabled && banner.some((b) => meet(b.hit, c.hit))).map((c) => c.id), 'controls of the screen an offer of the banner lies on').toEqual([]);
  expect(banner.filter((b, i) => banner.slice(0, i).some((o) => meet(o.hit, b.hit))).map((c) => c.id), 'offers that lie on each other').toEqual([]);
  // I7: it never takes focus.
  expect(offers).not.toContain(lands(under));
  if (!dead) expect(lands(under)).toBe(lands(calm));
}

describe('the Pause under the save\'s banner loses nothing of its own (BN; LR365: "outside the prompt"; exact rule I7)', () => {
  for (const window of WINDOWS) {
    it(`${window}: under "${words(SAYS[STORAGE]!)}": every control of the Pause still live, in order, each where a press reaches it; the focus lands where it landed; not on the ride before it`, async () => {
      const at = await fresh(window);
      await refuse(at);
      toHud(at.core);
      expect(texts(at.core), 'BN: "It is not drawn over live play"').not.toContain(words(SAYS[STORAGE]!));
      expect(live(at.core).filter((id) => OFFERS[STORAGE].includes(id))).toEqual([]);
      toPause(at.core);
      losesNothing(at.core, await calmPause(window), STORAGE);
    }, RIDES_LOOP_MS);

    it(`${window}: under "${words(SAYS[OTHER_TAB]!)}", on a ride that lost the profile: every control of the Pause where a press reaches it, none under an offer, and the focus on none of the banner's`, async () => {
      const at = await fresh(window);
      toHud(at.core);
      at.core.step();
      await taken(at);
      at.core.step();
      toPause(at.core);
      losesNothing(at.core, await calmPause(window), OTHER_TAB, true);
    }, RIDES_LOOP_MS);

    it(`${window}: each offer of the banner on the Pause takes its press, and no press on a control of the Pause is taken for one`, async () => {
      const at = await fresh(window);
      await refuse(at);
      toHud(at.core);
      toPause(at.core);
      at.door.failWrites = false;
      const [retry] = OFFERS[STORAGE];
      expect(live(at.core), 'the offer stands on the Pause to be pressed').toContain(retry);
      expect(at.core.act(retry!), 'the first offer is taken').not.toBe('none');
      await at.a.saves.retry();
      expect(at.a.saves.status()).toBe('saved');
      expect(at.core.screen().id, 'and the Pause stands').toBe(PAUSE);
      expect(texts(at.core), 'BN: "goes when a save succeeds"').not.toContain(words(SAYS[STORAGE]!));
      expect(live(at.core)).toEqual(live(await calmPause(window)));
    }, RIDES_LOOP_MS);
  }
});

describe('the Victory under the save\'s banner loses nothing of its own (the lead\'s sb40: "the banner is owed on Victory")', () => {
  /** The steps of the first level's whole length, and the rides a test of this group takes: the troubled page's and the calm one's (a count of this file). */
  const probe = createCore({ window: windowOf(WINDOWS[0]!), seed: SEED, modules: quietField });
  const LEVEL_STEPS = probe.data.level(firstRideStart().level).lengthS * probe.data.stepHz;
  const RIDES = ['troubled', 'calm'].length;
  /** A whole first level of the quiet field, to its clear. */
  function toVictory(core: Core): void {
    toHud(core);
    for (let n = 0; core.state()!.run.end === null && n < LEVEL_STEPS * RIDES; n += 1) if (!core.step()) break;
    let wait = 0;
    while (core.screen().id !== VICTORY && wait < core.data.stepHz * core.data.stepHz) { core.step(); wait += 1; }
    expect(core.screen().id).toBe(VICTORY);
  }
  const rideMs = ridePatience(LEVEL_STEPS * RIDES);

  for (const window of WINDOWS) {
    it(`${window}: a level cleared while the storage refuses: the Victory says it with its offers, and every control of the Victory is live, in order and in place`, async () => {
      const at = await fresh(window);
      await refuse(at);
      toVictory(at.core);
      const calm = await fresh(window);
      toVictory(calm.core);
      losesNothing(at.core, calm.core, STORAGE);
    }, rideMs);
  }
});

describe('a view of Main under the save\'s banner: where it is laid the view loses nothing, and where it cannot stand the view is as it was', () => {
  /** A profile that has ridden once and stands on Main (tests/app/banner-grounds.test.ts, the same making). */
  async function onMain(window: string): Promise<At> {
    const at = await fresh(window);
    toHud(at.core);
    toDefeat(at.core);
    expect(at.core.act(TO_MAIN)).toBe('screen');
    await at.a.saves.retry();
    expect(at.core.screen().id).toBe(MAIN);
    return at;
  }

  it('every screen Main opens, in the four windows: with the banner all its own controls are live as without it and none is under an offer; without the banner it is the screen of a page with no trouble; and some view takes it', async () => {
    const took: string[] = [];
    for (const window of WINDOWS) {
      const first = await onMain(window);
      for (const by of live(first.core)) {
        const calm = await onMain(window);
        if (calm.core.act(by) !== 'screen' || calm.core.screen().id === MAIN) continue;
        const at = await onMain(window);
        await refuse(at);
        expect(at.core.act(by)).toBe('screen');
        const [screen, offers] = [at.core.screen().id, OFFERS[STORAGE]];
        expect(screen).toBe(calm.core.screen().id);
        const own = controls(at.core).filter((c) => !offers.includes(c.id));
        // A VIEW COMPOSED ANEW IN THE ROOM UNDER THE BANNER (the computer's Upgrades, row O3467) holds in its list a
        // control that stood in none with no trouble. Its order is the form's own, the list and then the action bar
        // (game-plan/GAME-PLAN-settings.md l.314: "matching visual layout ... into the content list or grid, then
        // into the primary action bar"), so of such a view the rows of the list are asked in the calm view's order
        // among themselves and the controls outside it likewise: every control still, each as live; and the rows of
        // each list stand together among the view's controls. That the rows stand before the bar is asked of the
        // Upgrades by tests/ui/binders/upgrades-room.test.ts, clause 7: a second view formed anew wants that clause
        // of its own. A CLAUSE TURNED (pr238): before, the one order of the calm view was asked of every view.
        // IT IS STILL ASKED OF EVERY VIEW THAT KEEPS IT, and of every view that holds each control in a list or in
        // none as with no trouble. A list that only begins to scroll under the banner (the World Map's realm, which
        // gives the banner its room so) gives its controls a list too, and such a view keeps the calm order: it is
        // asked the whole of it (MEASURED Dec 13, 2026 by a made case: the wide World Map took the halves before
        // this stood). The halves are for a view that keeps not the calm order and holds a control so changed, and
        // its screen is then one the page composes anew in the room (`ROOMED_WHERE_BARE`, the page's own list).
        const was = controls(calm.core);
        const told = (list: readonly Control[]): string[] => list.map((c) => `${c.id} ${c.enabled}`);
        const rowed = new Set(own.filter((c) => c.list !== undefined).map((c) => c.id));
        const formed = JSON.stringify(told(own)) !== JSON.stringify(told(was)) && was.some((c) => (c.list !== undefined) !== rowed.has(c.id));
        if (formed) expect(ROOMED_WHERE_BARE as readonly string[], `${window} ${screen}: a view in another order than with no trouble is composed anew in the room`).toContain(screen);
        for (const inList of formed ? [true, false] : [null]) {
          const of = (list: readonly Control[]): Control[] => list.filter((c) => inList === null || rowed.has(c.id) === inList);
          expect(told(of(own)), `${window} ${screen}`).toEqual(told(of(was)));
        }
        for (const name of formed ? new Set(own.flatMap((c) => (c.list === undefined ? [] : [c.list]))) : []) {
          const rows = own.filter((c) => c.list === name);
          expect(own.slice(own.indexOf(rows[0]!)).slice(0, rows.length).every((c) => c.list === name), `${window} ${screen}: the rows of ${name} stand together`).toBe(true);
        }
        expect(lands(at.core), `${window} ${screen}: the focus`).toBe(lands(calm.core));
        const banner = controls(at.core).filter((c) => offers.includes(c.id) && c.enabled);
        const moved = JSON.stringify(own.map((c) => c.hit)) !== JSON.stringify(controls(calm.core).map((c) => c.hit));
        if (!texts(at.core).includes(words(SAYS[STORAGE]!))) {
          // Not laid: the screen is the screen of a page with no trouble.
          expect(banner.map((c) => c.id), `${window} ${screen}: no offer without the words`).toEqual([]);
          expect(moved, `${window} ${screen}: nothing moved`).toBe(false);
          continue;
        }
        expect(banner.map((c) => c.id), `${window} ${screen}: the offers`).toEqual([...offers]);
        expect(own.filter((c) => c.enabled && !c.unseen && banner.some((b) => meet(b.hit, c.hit))).map((c) => c.id), `${window} ${screen}: controls an offer lies on`).toEqual([]);
        // A screen that stands in the very moment it stands in with no trouble holds no banner of its own file: this law laid it.
        if (moved && at.core.screen().moment === calm.core.screen().moment) took.push(`${window} ${screen}`);
      }
    }
    expect(took.length, 'a view of Main, in the moment it stands in with no trouble, that moved down under the banner').toBeGreaterThan(0);
  }, RIDES_LOOP_MS * WINDOWS.length);
});
