// The trouble of the save on the screens (src/app/trouble.ts; src/app/core.ts): storage refused at a first
// launch lays the banner `Progress cannot be saved` on the Title, with Retry save and Export code
// (game-plan/GAME-PLAN-exact-rules.md l.131, H7); a page beside the one that writes reads only: it starts no
// ride, buys nothing, and its Take over asks the other page to checkpoint and let go (l.129, H6).
// The two pages of a test share one store and one stand-in of the browser's locks and channel, the parts
// src/app/save/claim.ts names WebLocks and WebChannel (as tests/app/save/tabs.test.ts makes them).
// No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor, webClaim, webLine } from '../../src/app/save/index';
import type { SaveDoor, SaveStatus, Saves, TabLine, WebChannel, WebLocks, WriterClaim } from '../../src/app/save/index';
import { bannerOf, GROUND_OF, NOTICE_DEED } from '../../src/app/trouble';
import { emptyKept } from '../../src/ui/binders/g2/account';
import { BANNERS } from '../../src/ui/binders/g2/trouble';
import { momentOf as mainMoment, READ_ONLY, SHUT_READ_ONLY, UNSAVED, viewOf as mainView } from '../../src/ui/binders/main_menu';
import { GROUNDS, OFFERS, press as pressNotice, TROUBLES } from '../../src/ui/binders/save_notices';
import { HELD, momentOf as titleMoment, STORAGE } from '../../src/ui/binders/title';
import { composed, SEED, WINDOW_NAMES, windowOf } from './helpers';

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const live = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled).map((c) => c.id);
const settled = (saves: Saves): Promise<unknown> => saves.retry();

/** A store that refuses while `shut`: every ask is answered with a fault, as a browser with storage blocked answers. */
function shutDoor(map: Map<string, string>): { door: SaveDoor; shut: boolean } {
  const inner = memoryDoor(map);
  const box = { shut: true, door: null as unknown as SaveDoor };
  const through = <A extends unknown[], R>(ask: (...args: A) => Promise<R>) => (...args: A): Promise<R> => (box.shut ? Promise.reject(new Error('storage is blocked')) : ask(...args));
  box.door = { read: through((key: string) => inner.read(key)), write: through((key: string, value: string) => inner.write(key, value)), remove: through((key: string) => inner.remove(key)) };
  return box;
}

/** The locks and the channel of one browser, as its pages see them: one page holds the lock, the others wait or are told no. */
function browser(): { tab(): { claim: WriterClaim; line: TabLine } } {
  const NAME = 'trouble-test';
  let held: object | null = null;
  let waiting: Array<{ grant: () => void }> = [];
  const ears: Array<{ page: number; listener: (event: { data: unknown }) => void }> = [];
  let pages = 0;
  return {
    tab() {
      const page = pages++;
      const locks: WebLocks = {
        request(_name, options, callback) {
          return new Promise((resolve, reject) => {
            const grant = (): void => {
              const mine = {};
              held = mine;
              callback(mine).then(() => { if (held === mine) { held = null; waiting.shift()?.grant(); } resolve(undefined); }, reject);
            };
            if (held === null) return grant();
            if (options.ifAvailable === true) return void callback(null).then(resolve, reject);
            const ask = { grant };
            waiting.push(ask);
            options.signal?.addEventListener('abort', () => { if (waiting.includes(ask)) { waiting = waiting.filter((w) => w !== ask); reject(new Error('the wait was left')); } });
          });
        },
      };
      const channel: WebChannel = {
        postMessage(message) { for (const ear of ears) if (ear.page !== page) setTimeout(() => ear.listener({ data: message }), 0); },
        addEventListener(_type, listener) { ears.push({ page, listener }); },
      };
      return { claim: webClaim(locks, NAME), line: webLine(channel) };
    },
  };
}

describe('the table between the save and the banners', () => {
  it('each way the save stands is a banner the views and the notices know, or none', () => {
    const stands: Record<SaveStatus, true> = { saved: true, cannotSave: true, elsewhere: true };
    expect(bannerOf('saved')).toBeUndefined();
    const banners = (Object.keys(stands) as SaveStatus[]).map(bannerOf).filter((b) => b !== undefined);
    expect([...banners].sort()).toEqual([...BANNERS].sort());
    for (const banner of banners) expect(TROUBLES).toContain(banner);
    expect(bannerOf('cannotSave')).toBe(STORAGE);
    expect(bannerOf('elsewhere')).toBe(READ_ONLY);
    for (const ground of Object.values(GROUND_OF)) expect(GROUNDS).toContain(ground);
  });
  it('the deeds the app answers are the ones the notices\' offers ask', () => {
    const deedOf = (trouble: (typeof BANNERS)[number], ground: (typeof GROUNDS)[number], control: string): unknown => {
      const step = pressNotice({ trouble, ground }, control);
      return step !== null && step.kind === 'deed' ? step.deed.type : null;
    };
    const asked = [...OFFERS.storage.map((c) => deedOf('storage', 'title', c)), ...OFFERS.other_tab.map((c) => deedOf('other_tab', 'main', c))];
    expect([...asked].sort()).toEqual(Object.values(NOTICE_DEED).sort());
  });
});

describe('storage refused at a first launch (H7)', () => {
  async function blocked(window: string): Promise<{ box: ReturnType<typeof shutDoor>; map: Map<string, string>; saves: Saves; core: Core }> {
    const map = new Map<string, string>();
    const box = shutDoor(map);
    const saves = createSaves({ door: box.door });
    await saves.open();
    return { box, map, saves, core: createCore({ window: windowOf(window), seed: SEED, saves }) };
  }
  for (const window of WINDOWS) {
    it(`${window}: the Title shows the banner with its two offers, and Ride rides under it`, async () => {
      const { saves, core } = await blocked(window);
      expect(saves.status()).toBe('cannotSave');
      expect(core.screen()).toEqual({ id: 'title', moment: 'first_ride_cannot_save' });
      expect(live(core)).toEqual(expect.arrayContaining([...OFFERS.storage, 'menu.title.ride']));
      expect(core.act('menu.title.ride')).toBe('screen');
      expect(core.state()).not.toBeNull();
      // The ride is the profile's in memory (H7: "keep playing in memory"); nothing is in the store.
      expect(saves.rides()).toBe(emptyKept().rides + 1);
    });
  }
  it('Retry save, once storage answers, commits what memory holds and the banner goes; before that it stays', async () => {
    const { box, map, saves, core } = await blocked('wide');
    expect(core.act('menu.save.retry')).toBe('screen');
    await settled(saves);
    expect(core.screen().moment).toBe('first_ride_cannot_save');
    expect(map.size).toBe(0);
    box.shut = false;
    expect(core.act('menu.save.retry')).toBe('screen');
    await settled(saves);
    expect(saves.status()).toBe('saved');
    expect(core.screen()).toEqual({ id: 'title', moment: 'first_ride' });
    expect(map.size).toBeGreaterThan(0);
    expect(live(core)).not.toEqual(expect.arrayContaining([...OFFERS.storage]));
    // With no banner its offers are no one's.
    expect(core.act('menu.save.retry')).toBe('none');
  });
  it('Export code hands the page the code of the account in memory', async () => {
    const { saves, core } = await blocked('wide');
    const given: string[] = [];
    core.onExport = (code) => given.push(code);
    expect(core.act('menu.save.export_btn')).toBe('screen');
    expect(given).toEqual([saves.exportCode()]);
  });
  it('a profile that has ridden: the returning Title and its Main carry the banner with its two offers, and Retry save takes it from both', async () => {
    const map = new Map<string, string>();
    const box = shutDoor(map);
    box.shut = false;
    const first = createSaves({ door: box.door });
    await first.open();
    const rider = createCore({ window: windowOf('wide'), seed: SEED, saves: first });
    rider.act('menu.title.ride');
    while (rider.screen().id !== 'hud') rider.step();
    await settled(first);
    // The page is opened again and reads the profile; then the browser refuses the store, and a write fails.
    const saves = createSaves({ door: box.door });
    await saves.open();
    const core = createCore({ window: windowOf('wide'), seed: SEED, saves });
    box.shut = true;
    core.setQuickChests(!core.store.quickChests());
    await settled(saves);
    expect(saves.status()).toBe('cannotSave');
    // The build's own composed files (CARRY 1; not approved): the moments are the binders' own answers.
    expect(core.screen()).toEqual({ id: 'title', moment: titleMoment({ fresh: false, run: false, trouble: STORAGE }) });
    expect(live(core)).toEqual(expect.arrayContaining([...OFFERS.storage, 'menu.title.main_menu']));
    expect(core.act('menu.title.main_menu')).toBe('screen');
    expect(core.screen()).toEqual({ id: 'main_menu', moment: mainMoment({ ...mainView(emptyKept()), trouble: UNSAVED }) });
    expect(live(core)).toEqual(expect.arrayContaining([...OFFERS.storage]));
    box.shut = false;
    expect(core.act('menu.save.retry')).toBe('screen');
    await settled(saves);
    expect(saves.status()).toBe('saved');
    expect(core.screen()).toEqual({ id: 'main_menu', moment: mainMoment(mainView(emptyKept())) });
  });
  it('a banner that comes while the Title shows is laid at the next look: a write that fails', async () => {
    const map = new Map<string, string>();
    const box = shutDoor(map);
    box.shut = false;
    const saves = createSaves({ door: box.door });
    await saves.open();
    const core = createCore({ window: windowOf('wide'), seed: SEED, saves });
    expect(core.screen().moment).toBe('first_ride');
    box.shut = true;
    core.setQuickChests(!core.store.quickChests());
    await settled(saves);
    expect(saves.status()).toBe('cannotSave');
    expect(core.screen().moment).toBe('first_ride_cannot_save');
  });
});

describe('a page beside the one that writes (H6)', () => {
  /** Two pages on one store: the first holds the profile, the second reads only. */
  async function two(ridden: boolean): Promise<{ a: { saves: Saves; core: Core }; b: { saves: Saves; core: Core } }> {
    const map = new Map<string, string>();
    const web = browser();
    const open = async (): Promise<{ saves: Saves; core: Core }> => {
      const saves = createSaves({ door: memoryDoor(map), tabs: web.tab() });
      await saves.open();
      return { saves, core: createCore({ window: windowOf('wide'), seed: SEED, saves }) };
    };
    const a = await open();
    if (ridden) {
      a.core.act('menu.title.ride');
      while (a.core.screen().id !== 'hud') a.core.step();
      a.core.step();
      await settled(a.saves);
    }
    return { a, b: await open() };
  }
  it('on a fresh profile it starts no ride', async () => {
    const { a, b } = await two(false);
    expect(a.saves.status()).toBe('saved');
    expect(b.saves.status()).toBe('elsewhere');
    // The build's own composed first Title under the other tab's banner (CARRY 1; not approved): Ride is dim, Take over is live.
    expect(b.core.screen()).toEqual({ id: 'title', moment: titleMoment({ fresh: true, run: false, trouble: HELD }) });
    expect(live(b.core)).toEqual(expect.arrayContaining([...OFFERS.other_tab]));
    expect(live(b.core)).not.toContain('menu.title.ride');
    expect(b.core.act('menu.title.ride')).toBe('none');
    expect(b.core.state()).toBeNull();
    expect(b.saves.rides()).toBe(emptyKept().rides);
  });
  it('on a profile that has ridden, its Main carries the other tab\'s banner and opens none of the four the read-only Main shuts', async () => {
    const { b } = await two(true);
    // The build's own composed Title of a returning profile under the other tab's banner (CARRY 1; not approved).
    expect(b.core.screen()).toEqual({ id: 'title', moment: titleMoment({ fresh: false, run: false, trouble: HELD }) });
    expect(live(b.core)).toEqual(expect.arrayContaining([...OFFERS.other_tab, 'menu.title.main_menu']));
    expect(b.core.act('menu.title.main_menu')).toBe('screen');
    expect((b.core.view() as { trouble?: string }).trouble).toBe(READ_ONLY);
    // No ride is shown saved yet (Resume is not built): Main is the build's own read-only one, and its banner's offer is live.
    expect(b.core.screen()).toEqual({ id: 'main_menu', moment: mainMoment({ ...mainView(emptyKept()), trouble: READ_ONLY }) });
    expect(live(b.core)).toEqual(expect.arrayContaining([...OFFERS.other_tab]));
    for (const control of SHUT_READ_ONLY) expect(b.core.act(control), control).toBe('none');
    expect(b.core.screen().id).toBe('main_menu');
  });
  it('Take over: the page that writes pauses its ride and gives its checkpoint; the profile, and that ride, are then this page\'s; the old page reads only', async () => {
    const { a, b } = await two(true);
    expect(a.core.screen().id).toBe('hud');
    b.core.act('menu.title.main_menu');
    for (const offer of OFFERS.other_tab) expect(b.core.act(offer), offer).toBe('screen');
    await vi.waitFor(() => expect(b.saves.status()).toBe('saved'));
    expect(a.core.screen().id).toBe('pause');
    expect(a.saves.status()).toBe('elsewhere');
    const kept = b.saves.run();
    expect(kept.kind).toBe('ready');
    if (kept.kind !== 'ready') return;
    expect(kept.state.clock.tick).toBe(a.core.state()!.clock.tick);
    expect(kept.state.run.pause).not.toBeNull();
    // The banner is gone from this page's Main, and the four open again.
    b.core.screen();
    expect((b.core.view() as { trouble?: string }).trouble).toBeUndefined();
    // The old page: its ride goes on in memory if the player resumes it, and nothing of it reaches the profile.
    const rides = b.saves.rides();
    a.core.act('run.pause.resume');
    a.core.step();
    for (const id of ['pause', 'run.pause.leave', 'run.pause.leave_end_btn', 'run.pause.leave_end_btn']) { a.core.act(id); a.core.step(); }
    expect(a.core.state()!.run.end?.route).toBe('endRun');
    expect(a.core.act('run.result.retry')).toBe('none');
    await settled(a.saves);
    await settled(b.saves);
    expect(b.saves.rides()).toBe(rides);
    expect(b.saves.account().receipts).toEqual({});
  });
});
