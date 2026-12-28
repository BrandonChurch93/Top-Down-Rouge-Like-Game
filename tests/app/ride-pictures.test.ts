// THE RIDE'S LIST OF SINGLE PICTURES (the lead's ruling of Dec 4, 2026, 6:25 PM MT: "The app tells the ride with
// its list: kit.hold with the run's list ... every single picture this ride can show: its hands, its chests, an
// evolution's reveal, the HUD's slots, Pause. The NARROWEST TRUE list is yours to give, from the data's own
// pool for this save and this mount, by a door the game has; lay no second copy of a rule of the offers ...
// NEVER A HOLE"), and the app's half of the three times of the kit's pictures (the lead's order of Dec 4, 2026,
// 12:57 PM MT: a screen of the time over a ride "asks the loader for its pictures and shows its first frame
// only when they are there ... NO WAIT INSIDE A RIDE").
// That a stored ride fetches nothing after the telling is the helper's played check (tests/ui/ride-list.test.ts).
// Here: what the list is made of, by the game's own doors; and what the app's door tells the kit, and waits for.
// No number of the game: every count is read from the data or from what was told.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { ridePictures } from '../../src/app/ride-list';
import { noWorld, timeOf, WorldBoot } from '../../src/app/world';
import type { Install } from '../../src/app/world';
import { dataTable, dataTableIds, fusions, levels, proseNumber } from '../../src/data/index';
import { factsOf } from '../../src/sim/weapons/recipes';
import { poolOf } from '../../src/sim/cards/hand';
import { ALWAYS_OPEN, fusionParents, kindOf, REVEAL_SCHEDULE, WEAPON_IDS } from '../../src/sim/cards/pool';
import type { Core } from '../../src/app/core';
import { firstRideStart } from '../../src/sim/contract/index';
import type { State } from '../../src/sim/contract/index';
import { partnerItems } from '../../src/ui/card-lines';
import { LIVE_SCREENS } from '../../src/ui/flow';
import { cueAddress, ITEM_IDS, ITEMS_AT, itemAddress, shownItem } from '../../src/ui/item-art';
import { COMMITTED, type Hold } from '../../src/ui/kit-register';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { fallingModules } from '../ui/binders/run_screens_helpers';
import showcase from '../../config/showcase.json';
import { composed, makeCore, pastDeathMoment, SEED, toHand, WINDOW_NAMES } from './helpers';

const [RUN, OVER, MENUS]: Hold[] = ['run', 'over', 'menus'];
const EVOLVED = 'evolved' as const;
const finalCues = (lines: readonly string[]) => dataTableIds('mutations').filter(line => lines.includes(line)).map(line =>
  cueAddress(dataTable('mutations').rows[line]!.stages!.find(s => s.stage === proseNumber('mutation_final_stage'))!.id));
const WEAPON = 'weapon' satisfies ReturnType<typeof kindOf>;
/** Pause, by the name of its control and of its screen. */
const PAUSE = 'pause';
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The screen a fallen ride stands on, by its name in the app's flow. */
const DEFEAT = 'defeat';

/** The state of a first ride, as the Title's RIDE begins it. */
function firstRide(): State {
  const core = makeCore();
  core.act('menu.title.ride');
  return core.state()!;
}
/** A first ride whose rider fell at once, past the moment of its death: the screen of its fall stands. */
function fallen(): Core {
  const core = makeCore(undefined, SEED, fallingModules);
  core.startRun(firstRideStart(), SEED, core.capRow());
  while (core.state()!.run.end === null) core.step();
  pastDeathMoment(core);
  return core;
}
/** The same ride on a save that has bought every found weapon into the pool. */
const allBought = (state: State): State => ({ ...state, meta: { ...state.meta, start: { ...state.meta.start, loan: null, poolUnlocks: REVEAL_SCHEDULE.map((row) => row.weapon) } } });
/** The same ride on a save that has bought none, on a level that lends none. */
const noneBought = (state: State): State => ({ ...state, meta: { ...state.meta, start: { ...state.meta.start, loan: null, poolUnlocks: [] } } });

describe('the ride\'s list: every single picture this ride can show, from the pool of its start', () => {
  it('holds the picture of every item of the run\'s pool (a hand\'s card, a HUD\'s slot, Pause), and of the level\'s loan', () => {
    const state = firstRide();
    const list = ridePictures(state);
    for (const item of poolOf(state)) expect(list, item).toContain(itemAddress(item));
    expect(list).toContain(itemAddress(state.meta.start.loadout.starter));
    if (state.meta.start.loan !== null) expect(list).toContain(itemAddress(state.meta.start.loan));
  });

  it('holds the evolved form of every weapon of the pool (an evolution\'s reveal, the slot after it)', () => {
    const state = firstRide();
    const list = ridePictures(state);
    const weapons = poolOf(state).filter((item) => kindOf(item) === WEAPON);
    expect(weapons.length).toBeGreaterThan(0);
    for (const item of weapons) {
      const evolved = shownItem({ item, form: EVOLVED });
      expect(evolved).not.toBe(item);
      expect(list, evolved).toContain(itemAddress(evolved));
    }
  });

  it('holds a fusion whose parents are all of the pool (a chest\'s fusion), and no fusion with a parent outside it', () => {
    const state = noneBought(firstRide());
    const list = ridePictures(state);
    const pool = new Set(poolOf(state));
    const ids = Object.keys(fusions);
    expect(ids.length).toBeGreaterThan(0);
    for (const id of ids) {
      const parents = fusionParents(id);
      expect(parents.length).toBeGreaterThan(0);
      expect(list.includes(itemAddress(id)), id).toBe(parents.every((parent) => pool.has(parent)));
    }
  });

  it('holds the partners a card\'s foot shows beside its line: a weapon\'s relic, the weapons a relic evolves, of the pool or not', () => {
    const state = noneBought(firstRide());
    const list = ridePictures(state);
    const pool = poolOf(state);
    let outside = 0;
    for (const item of pool) {
      const partners = partnerItems(kindOf(item), item);
      expect(partners.length, item).toBeGreaterThan(0);
      for (const partner of partners) { expect(list, `${item}: ${partner}`).toContain(itemAddress(partner)); if (!pool.includes(partner)) outside += 1; }
    }
    // The data's relics name weapons a first pool does not hold: where they did not, this line would prove nothing.
    expect(outside).toBeGreaterThan(0);
  });

  it('holds nothing else: no evolved form of a weapon outside the pool, no weapon no card of the pool shows; single pictures only, each once, in one order', () => {
    const state = noneBought(firstRide());
    const list = ridePictures(state);
    const pool = new Set(poolOf(state));
    const shownBeside = new Set([...pool].flatMap((item) => partnerItems(kindOf(item), item)));
    const outside = WEAPON_IDS.filter((item) => !pool.has(item));
    // The data keeps weapons out of a first pool (the found ones): where it did not, this line would prove nothing.
    expect(outside.length).toBe(WEAPON_IDS.length - new Set([...ALWAYS_OPEN, state.meta.start.loadout.starter]).size);
    expect(outside.length).toBeGreaterThan(0);
    for (const item of outside) {
      expect(list.includes(itemAddress(item)), item).toBe(shownBeside.has(item));
      expect(list, item).not.toContain(itemAddress(shownItem({ item, form: EVOLVED })));
    }
    const elements = [...new Set([...pool].filter(id => kindOf(id) === WEAPON).map(id => factsOf(id)!.element.toLowerCase()))];
    expect(list.filter(address => !address.startsWith(ITEMS_AT))).toEqual(finalCues(elements).sort());
    const items = list.filter(address => address.startsWith(ITEMS_AT));
    expect(items.length).toBeLessThan(ITEM_IDS.size);
    const whole = new Set([...ITEM_IDS].map(itemAddress));
    for (const address of items) expect(whole.has(address), address).toBe(true);
    expect(new Set(list).size).toBe(list.length);
    expect([...list].sort()).toEqual(list);
    console.log(`ride-pictures: a first ride with nothing bought and no loan: ${list.length} of the ${ITEM_IDS.size} single pictures; the first ride as the Title begins it: ${ridePictures(firstRide()).length}; every found weapon bought: ${ridePictures(allBought(firstRide())).length}`);
  });

  it('is the whole set where the save has bought every found weapon, and wider by the lent weapon\'s evolved form on the level that lends one', () => {
    const state = firstRide();
    expect(new Set(ridePictures(allBought(state)))).toEqual(new Set([...ITEM_IDS].map(itemAddress).concat(finalCues(dataTableIds('mutations')))));
    const lent = REVEAL_SCHEDULE[0]!;
    const lending: State = { ...state, meta: { ...state.meta, start: { ...state.meta.start, loan: lent.weapon, poolUnlocks: [] } } };
    const more = ridePictures(lending).filter((address) => !ridePictures(noneBought(state)).includes(address));
    expect(ridePictures(lending)).toContain(itemAddress(lent.weapon));
    expect(more).toContain(itemAddress(shownItem({ item: lent.weapon, form: EVOLVED })));
  });

  it('holds every single picture of the HUD at the ride\'s first step, of Pause, and of the first hand, in each window', () => {
    const arts = (core: Core): string[] => composed(core).items.flatMap((item) => (item.kind !== 'text' && item.art !== undefined ? [item.art.address] : []));
    for (const window of WINDOWS) {
      const core = makeCore(window);
      core.act('menu.title.ride');
      const list = ridePictures(core.state()!);
      core.step();
      const hud = arts(core);
      expect(hud.length, window).toBeGreaterThan(0);
      for (const address of hud) expect(list, `${window}, the HUD: ${address}`).toContain(address);
      expect(core.act(PAUSE)).not.toBe('none');
      core.step();
      expect(core.screen().id).toBe(PAUSE);
      const paused = arts(core);
      expect(paused.length, window).toBeGreaterThan(0);
      for (const address of paused) expect(list, `${window}, Pause: ${address}`).toContain(address);
      const dealt = makeCore(window);
      toHand(dealt);
      const hand = arts(dealt);
      expect(hand.length, window).toBeGreaterThan(0);
      for (const address of hand) expect(ridePictures(dealt.state()!), `${window}, the first hand: ${address}`).toContain(address);
    }
  }, RIDES_LOOP_MS);

  it('is the same list at every step of a ride: the pool is fixed at Ride', () => {
    const core = fallen();
    const first = ridePictures(firstRide());
    expect(core.screen().id).toBe(DEFEAT);
    expect(core.state()).not.toBeNull();
    expect(ridePictures(core.state()!)).toEqual(first);
  }, RIDES_LOOP_MS);
});

/** A kit that keeps what it was told and answers when the test says. */
function heard() {
  const told: { word: Hold; asked: readonly string[] | undefined }[] = [];
  const answers: (() => void)[] = [];
  const kit = { hold: (word: Hold, asked?: readonly string[]) => { told.push({ word, asked }); return new Promise<void>((answer) => answers.push(answer)); } };
  const answer = async (): Promise<void> => { for (const a of answers.splice(0)) a(); await new Promise((done) => setImmediate(done)); };
  return { told, kit, answer };
}
/** A door whose lands answer when the test says. */
function door() {
  const answers: (() => void)[] = [];
  const install: Install = () => ({ ready: Promise.resolve(true), enter: () => new Promise<boolean>((answer) => answers.push(() => answer(true))), leave: () => undefined, faults: () => [] });
  const land = async (): Promise<void> => { for (const a of answers.splice(0)) a(); await new Promise((done) => setImmediate(done)); };
  return { install, land };
}
const LEVEL = `${levels[0]!.code}.${levels[0]!.bosses.indexOf(levels[0]!.bosses[0]!) + 1}`;
const [A, B] = [...ITEM_IDS].map(itemAddress) as [string, string];

describe('the app\'s door tells the kit the ride with its list', () => {
  it('the list goes to the kit with the word; the same list again tells nothing; another list is told', () => {
    const { told, kit } = heard();
    const world = new WorldBoot(noWorld);
    world.holds(kit, RUN, [A]);
    world.holds(kit, RUN, [A]);
    expect(told).toEqual([{ word: RUN, asked: [A] }]);
    world.holds(kit, RUN, [A, B]);
    expect(told).toEqual([{ word: RUN, asked: [A] }, { word: RUN, asked: [A, B] }]);
    expect(world.report().held).toBe(RUN);
  });

  it('a ride\'s first step waits for its list as for its land: entering stands until both have answered, whichever is first', async () => {
    for (const listFirst of [true, false]) {
      const { kit, answer } = heard();
      const gate = door();
      const world = new WorldBoot(gate.install);
      const coming = world.holds(kit, RUN, [A]);
      void world.begin(LEVEL);
      expect(coming).not.toBeNull();
      expect(world.entering()).toBe(true);
      if (listFirst) await answer(); else await gate.land();
      expect(world.entering(), `the ${listFirst ? 'list' : 'land'} alone has answered`).toBe(true);
      if (listFirst) await gate.land(); else await answer();
      expect(world.entering()).toBe(false);
      // The menus' wait is not the ride's: nothing of the ride is held as a menu's frame is.
      expect(world.holding()).toBe(false);
    }
  });

  it('a list that fails is no fault of the ride: the wait ends', async () => {
    const world = new WorldBoot(noWorld);
    const coming = world.holds({ hold: () => Promise.reject(new Error('the loader threw')) }, RUN, [A]);
    void world.begin(LEVEL);
    await coming;
    await new Promise((done) => setImmediate(done));
    expect(world.entering()).toBe(false);
  });

  it('a ride told with no list (a kit, a test, that speaks none) is told as before and waits for nothing', () => {
    const { told, kit } = heard();
    const world = new WorldBoot(noWorld);
    expect(world.holds(kit, RUN)).toBeNull();
    expect(told).toEqual([{ word: RUN, asked: undefined }]);
    expect(world.entering()).toBe(false);
  });
});

describe('the time over a ride: told before the first frame of a screen that asks it, and waited for', () => {
  it('holding stands from the telling of `over` until the kit has answered; back in the ride the list is told again and nothing waits', async () => {
    const { told, kit, answer } = heard();
    const world = new WorldBoot(noWorld);
    world.holds(kit, RUN, [A]);
    await answer();
    const coming = world.holds(kit, OVER);
    expect(coming).not.toBeNull();
    expect(world.holding()).toBe(true);
    expect(world.holds(kit, OVER)).toBeNull();
    await answer();
    expect(world.holding()).toBe(false);
    expect(world.report().held).toBe(OVER);
    // The ride goes on (a screen behind its pause is shut): the ride's pictures never went, so nothing is waited for.
    expect(world.holds(kit, RUN, [A])).toBeNull();
    expect(world.holding()).toBe(false);
    expect(world.entering()).toBe(false);
    expect(told.map((t) => t.word)).toEqual([RUN, OVER, RUN]);
    expect(told[2]!.asked).toEqual([A]);
    // The ride is left: the menus' time, waited for as before.
    expect(world.holds(kit, MENUS)).not.toBeNull();
    expect(world.holding()).toBe(true);
  });

  it('the time of a drawing: the menus\' outside a ride; in one, the time over it on a screen the register lists, the ride\'s on every other', () => {
    const listed = COMMITTED.over_screens ?? [];
    // The committed kit names such screens: where it named none, the lines below would prove nothing.
    expect(listed.length).toBeGreaterThan(0);
    for (const screen of listed) {
      expect(timeOf(COMMITTED, true, screen), screen).toBe(OVER);
      expect(timeOf(COMMITTED, false, screen), screen).toBe(MENUS);
    }
    const own = LIVE_SCREENS.filter((screen) => !listed.includes(screen));
    expect(own.length).toBeGreaterThan(0);
    for (const screen of own) expect(timeOf(COMMITTED, true, screen), screen).toBe(RUN);
  });

  it('a ride that falls stands on a screen of the time over it', () => {
    expect(COMMITTED.over_screens ?? []).toContain(DEFEAT);
    const riding = makeCore();
    riding.act('menu.title.ride');
    expect(timeOf(COMMITTED, riding.state() !== null, riding.screen().id)).toBe(RUN);
    const core = fallen();
    expect(core.screen().id).toBe(DEFEAT);
    expect(core.state()).not.toBeNull();
    expect(timeOf(COMMITTED, core.state() !== null, core.screen().id)).toBe(OVER);
  }, RIDES_LOOP_MS);
});
