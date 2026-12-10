// O351, the two things left open of ROAD 4 (the keeper's list, rev 254): what the page tells at a launch
// where a profile was stored before and the store is refused. Tests alone; no file of src is touched.
//
// "Refused" is read both ways the save knows (src/app/save/saves.ts, LocalAccount):
//
//   A. THE STORE HOLDS A RECORD THIS BUILD MAY NOT READ, damaged or of a newer build (`invalid`, `newer`).
//      game-plan/GAME-PLAN-exact-rules.md l.135, H9: "Invalid or future-version local data is not
//      auto-replaced: show recovery, if any; offer an export of what can be read, playing in memory, or an
//      explicit reset, the export first and in focus; the reset does not wait for an export (LR409)."
//      The words and the offers are the notices' binder's own (src/ui/binders/save_notices.ts, SAYS and
//      OFFERS of `damaged` and `newer`; the composed files save_notices/unreadable and
//      save_notices/incompatible): none is typed here.
//
//   B. THE STORE COULD NOT BE READ AT THE LAUNCH (`unreachable`) and answers later, holding the profile.
//      l.131, H7: "retain the last known good save"; "If shared progress changed while blocked, do not
//      overwrite it automatically; offer export of temporary progress or return to the existing saved
//      profile." The save answers such a Retry save with `moved` and writes nothing
//      (tests/app/save/retry-why.test.ts l.58); what is asked here is the PAGE's half: the offer of the
//      return.
//
// NOT HELD HERE: "in focus" (where a focus first lands is the page's, not the core's: only that the export
// stands first of the three is asked); the reset's own road; Take over in a real second tab (the page
// checks, run apart).
//
// PICK of the reading in B (H7 names the offer and no control for it): the return is offered where SOME live
// control of the page, pressed once, makes the page the stored profile's, saved, with nothing of the store
// written over. Undo: name the control the owner builds and ask its press alone.
//
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it, vi } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves } from '../../src/app/save/index';
import type { LocalAccount, SaveRules, Saves } from '../../src/app/save/index';
import { OFFERS, SAYS } from '../../src/ui/binders/save_notices';
import { momentOf as titleMoment, STORAGE } from '../../src/ui/binders/title';
import { words } from '../../src/ui/words';
import { composed, SEED, WINDOW_NAMES, windowOf } from './helpers';
import { faultyDoor, lastingStore } from './save/kit';
import { LONG, rules } from './save/web';

// THE TIME LIMIT of every test of this file is LONG, a number of the save's tests (tests/app/save/web.ts;
// the lead's rule of named limits): none stands on vitest's own.
vi.setConfig({ testTimeout: LONG });

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const live = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled).map((c) => c.id);
const said = (core: Core): string[] => composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text.replace(/\s+/g, ' ').trim()] : []));
const whole = (kept: Map<string, string>): string[] => [...kept.entries()].map(([k, v]) => `${k}=${v}`).sort();
/** The save's queue run out (as tests/app/trouble.test.ts settles it). */
const settled = (saves: Saves): Promise<unknown> => saves.retry();

type Store = ReturnType<typeof lastingStore>;

/** A store that holds a profile that has ridden: a ride begun on the page and saved, under `withRules`. */
async function ridden(withRules: SaveRules = rules, store: Store = lastingStore()): Promise<{ store: Store; rides: number }> {
  const saves = createSaves({ door: store.door(), rules: withRules });
  await saves.open();
  const rider = createCore({ window: windowOf(WINDOWS[0]!), seed: SEED, saves });
  rider.act('menu.title.ride');
  while (rider.screen().id !== 'hud') rider.step();
  await settled(saves);
  expect(saves.status()).toBe('saved');
  expect(store.kept.size).toBeGreaterThan(0);
  return { store, rides: saves.rides() };
}

/** A later build: both versions one higher, with the migrators from this build's (as tests/app/save/saves.test.ts makes it). */
const laterRules = (): SaveRules => ({
  ...rules,
  accountVersion: rules.accountVersion + 1,
  runVersion: rules.runVersion + 1,
  accountMigrators: { [rules.accountVersion]: (old) => ({ ...old, account_schema_version: rules.accountVersion + 1 }) },
  runMigrators: { [rules.runVersion]: (old) => ({ ...old, run_schema_version: rules.runVersion + 1 }) },
});

/** The two records this build may not read: how the store comes to hold each, and what the save calls it. */
const REFUSED = {
  damaged: {
    local: 'invalid',
    // Every record of the store is cut short: none reads whole (as tests/app/save/retry-why.test.ts l.152).
    async store(): Promise<Store> {
      const { store } = await ridden();
      for (const [key, text] of [...store.kept]) store.kept.set(key, text.slice(0, -2));
      return store;
    },
  },
  newer: {
    local: 'newer',
    // A later build rode on this store.
    async store(): Promise<Store> {
      return (await ridden(laterRules())).store;
    },
  },
} as const satisfies Record<string, { local: LocalAccount; store(): Promise<Store> }>;
type Refused = keyof typeof REFUSED;

async function launch(window: string, door: ReturnType<Store['door']>): Promise<{ saves: Saves; core: Core; local: LocalAccount }> {
  const saves = createSaves({ door, rules });
  const opened = await saves.open();
  return { saves, core: createCore({ window: windowOf(window), seed: SEED, saves }), local: opened.local };
}

describe('A. a launch on a store whose record this build may not read (exact-rules l.135, H9)', () => {
  for (const trouble of Object.keys(REFUSED) as Refused[]) for (const window of WINDOWS) {
    describe(`${window}, a ${trouble} record`, () => {
      const at = async (): Promise<{ store: Store; before: string[]; saves: Saves; core: Core }> => {
        const store = await REFUSED[trouble].store();
        const before = whole(store.kept);
        const page = await launch(window, store.door());
        // The case is the one meant: the save refuses the record by this name.
        expect(page.local).toBe(REFUSED[trouble].local);
        return { store, before, saves: page.saves, core: page.core };
      };
      it('1. the page says so, in the notice\'s own words ("show recovery")', async () => {
        const { core } = await at();
        expect(said(core)).toContain(words(SAYS[trouble]!).replace(/\s+/g, ' ').trim());
      });
      it('2. the export of what can be read, playing in memory and the reset are offered live, the export first', async () => {
        const { core } = await at();
        expect(live(core)).toEqual(expect.arrayContaining([...OFFERS[trouble]]));
        const order = composed(core).controls.map((c) => c.id).filter((id) => OFFERS[trouble].includes(id));
        expect(order[0]).toBe(OFFERS[trouble][0]);
      });
      it('3. nothing of the store is replaced by the launch ("not auto-replaced")', async () => {
        const { store, before, saves } = await at();
        await settled(saves);
        expect(whole(store.kept)).toEqual(before);
      });
    });
  }
  it('CONTROL: a newcomer\'s launch on an empty store says none of it and offers none of it', async () => {
    const { core, local } = await launch(WINDOWS[0]!, lastingStore().door());
    expect(local).toBe('new');
    expect(core.screen()).toEqual({ id: 'title', moment: titleMoment({ fresh: true, run: false }) });
    for (const trouble of Object.keys(REFUSED) as Refused[]) {
      expect(said(core)).not.toContain(words(SAYS[trouble]!).replace(/\s+/g, ' ').trim());
      for (const offer of OFFERS[trouble]) expect(live(core)).not.toContain(offer);
    }
  });
});

describe('B. a launch whose store could not be read, on a store that holds a profile (exact-rules l.131, H7)', () => {
  /**
   * What a launch whose reads fail leaves in a store of its own making: the record of the launch's test of
   * the store (H7: "Test storage on launch"), which a failed read does not take away again. Read off an empty
   * store, so that its name is not typed here; it is no record of the profile.
   */
  async function leftByTheTest(): Promise<Set<string>> {
    const empty = lastingStore();
    const door = faultyDoor(empty.door());
    door.failReads = true;
    await launch(WINDOWS[0]!, door);
    return new Set(empty.kept.keys());
  }
  /** The records of the profile in a store: all but what the launch's test of the store leaves. */
  const profile = (store: Store, left: Set<string>): string[] => whole(new Map([...store.kept].filter(([key]) => !left.has(key))));

  /** The page launched while the stored profile's store refuses every read. */
  async function blocked(window: string): Promise<{ store: Store; rides: number; before: string[]; left: Set<string>; door: ReturnType<typeof faultyDoor>; saves: Saves; core: Core }> {
    const left = await leftByTheTest();
    const { store, rides } = await ridden();
    const before = profile(store, left);
    expect(before).toEqual(whole(store.kept));
    const door = faultyDoor(store.door());
    door.failReads = true;
    const page = await launch(window, door);
    expect(page.local).toBe('unreachable');
    return { store, rides, before, left, door, saves: page.saves, core: page.core };
  }
  /** The same, the store answering again, and Retry save pressed once. */
  async function answering(window: string): Promise<Awaited<ReturnType<typeof blocked>>> {
    const page = await blocked(window);
    page.door.failReads = false;
    expect(page.core.act(OFFERS.storage[0]!)).toBe('screen');
    await settled(page.saves);
    return page;
  }
  for (const window of WINDOWS) {
    it(`${window}: 1. the Title carries the banner with its two offers, Ride rides in memory, and the stored profile stands as it was`, async () => {
      const { store, before, left, saves, core } = await blocked(window);
      expect(saves.status()).toBe('cannotSave');
      expect(core.screen()).toEqual({ id: 'title', moment: titleMoment({ fresh: true, run: false, trouble: STORAGE }) });
      expect(live(core)).toEqual(expect.arrayContaining([...OFFERS.storage, 'menu.title.ride']));
      expect(core.act('menu.title.ride')).toBe('screen');
      expect(core.state()).not.toBeNull();
      await settled(saves);
      expect(profile(store, left)).toEqual(before);
    });
    it(`${window}: 2. Retry save, the store answering again, writes nothing over the stored profile, and the banner stays ("retain the last known good save")`, async () => {
      const { store, rides, before, left, saves, core } = await answering(window);
      expect(profile(store, left)).toEqual(before);
      expect(saves.status()).toBe('cannotSave');
      expect(live(core)).toEqual(expect.arrayContaining([...OFFERS.storage]));
      // And a page launched on the store after it reads the stored profile.
      const again = await launch(window, store.door());
      expect(again.local).toBe('loaded');
      expect(again.saves.rides()).toBe(rides);
    });
    it(`${window}: 3. after that Retry save the page offers the return to the existing saved profile: some live control, pressed, makes the page the stored profile's`, async () => {
      const offered = live((await answering(window)).core);
      expect(offered.length).toBeGreaterThan(0);
      const returns: string[] = [];
      for (const control of offered) {
        const { store, rides, before, left, saves, core } = await answering(window);
        core.act(control);
        await settled(saves);
        if (saves.status() === 'saved' && saves.rides() === rides && JSON.stringify(profile(store, left)) === JSON.stringify(before)) returns.push(control);
      }
      expect(returns, `none of the live controls returns: ${offered.join(', ')}`).not.toEqual([]);
    });
  }
  it('CONTROL: the return is there to offer: the page launched again on the answering store is the stored profile\'s, saved', async () => {
    const { store, rides, before, left, door } = await blocked(WINDOWS[0]!);
    door.failReads = false;
    const again = await launch(WINDOWS[0]!, store.door());
    expect(again.local).toBe('loaded');
    expect(again.saves.status()).toBe('saved');
    expect(again.saves.rides()).toBe(rides);
    expect(again.core.screen().id).toBe('title');
    expect(again.core.screen().moment).not.toBe(titleMoment({ fresh: true, run: false }));
    expect(profile(store, left)).toEqual(before);
  });
  it('CONTROL: what the launch\'s test of the store leaves is not a record of a profile: a page launched on it alone is a newcomer\'s', async () => {
    const empty = lastingStore();
    const door = faultyDoor(empty.door());
    door.failReads = true;
    await launch(WINDOWS[0]!, door);
    const again = await launch(WINDOWS[0]!, empty.door());
    expect(again.local).toBe('new');
    expect(again.core.screen()).toEqual({ id: 'title', moment: titleMoment({ fresh: true, run: false }) });
  });
});
