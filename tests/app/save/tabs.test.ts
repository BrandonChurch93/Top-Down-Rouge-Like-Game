// H6 of game-plan/GAME-PLAN-exact-rules.md l.129, in full, and its row J20 (l.226): "One browser tab can
// write and run against the profile. Other tabs ... can view the last saved menu and settings read-only
// ... A deliberate Take over asks the old tab to checkpoint and release; if it cannot reply and the writer
// claim is no longer live, fall back to the last successful save. Use a shared, exclusive writer claim and
// an atomic ownership token checked on every write; a suspended old tab cannot write after loss of its
// claim." The pages of a test share one store and one stand-in of the browser's locks and of its channel
// (the parts src/app/save/claim.ts names as WebLocks and WebChannel); tests/app/save/page-check.mjs drives
// the same on two real tabs.
import { describe, expect, it, vi } from 'vitest';
import { createSaves, exportCode, newAccount, pageTimer, settingRules, webClaim, webLine } from '../../../src/app/save/index';
import type { ClaimEvent, PageTimer, SaveDoor, SaveRules, Saves, Settlement, TabLine, WebChannel, WebLocks, WriterClaim } from '../../../src/app/save/index';
import { bannerOf } from '../../../src/app/trouble';
import { OFFERS, SAYS } from '../../../src/ui/binders/save_notices';
import { catalogue, levels } from '../../../src/data/index';
import { hashState } from '../../../src/sim/index';
import type { Sim } from '../../../src/sim/index';
import { SEED, STRETCH, addendumNotice, addendumReplyS, faultyDoor, lastingStore, newRide, planRules, rideOn } from './kit';

const rules = planRules();
/** The old tab's time to reply (kit/addenda/012-sizes-and-lengths.md, rule 5), as the save's own reader gives it. */
const REPLY_S = rules.takeOverReplyS!;
const LONG = 30_000;
const CLAIM = 'dusk-knight-test';

/** A turn of the machine's timer: what one page said has reached the others. */
const turn = (): Promise<void> => new Promise((done) => { setTimeout(done, 0); });
/** A Take over of these tests answers at once or not at all: one that does not answer fails its test here, and hangs nothing. */
const ANSWER_MS = 5_000;
function within<T>(answer: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new Error('the Take over did not answer')), ANSWER_MS); });
  return Promise.race([answer, late]).finally(() => clearTimeout(timer));
}

interface Tab {
  tabs: { claim: WriterClaim; line: TabLine };
  /** The page is gone: the browser takes its claim back and it hears nothing more. */
  end(): void;
  /** The page is suspended: it holds what it held and hears nothing while it sleeps. */
  sleep(): void;
  /** The page is frozen (addendum 012, The fact: "it cannot run any tasks"): what the line and the browser have to tell it waits. */
  freeze(): void;
  /**
   * The frozen page runs again: it hears, in their order, what was said on the line and what the browser had
   * to tell it. Through these tasks it still reads the store as it stood when it was frozen (MEASURED,
   * src/app/save/claim.ts, `heard`: the word on the line and, in the page check, the word of the taking); in
   * what the browser tells it after, an answer among it, as it is.
   */
  wake(): Promise<void>;
  /** This page's view of a store: the store itself, but for a frozen page (see `wake`). What the page writes reaches the store at once. */
  sees(kept: Map<string, string>): SaveDoor;
}

interface Web {
  tab(): Tab;
  holder(): number | null;
  /** How often a page asked for the lock at all. */
  asked(): number;
  /** How often a page took the lock from its holder. */
  taken(): number;
  /** The times in seconds every page asked its timer for, in order. */
  timed(): number[];
  /** The pages' timers run on by so many seconds. */
  pass(seconds: number): void;
}

/** The locks, the channel and the timers of one browser, as its pages see them. */
function browser(): Web {
  let held: { page: number; lost: () => void } | null = null;
  let waiting: Array<{ page: number; grant: () => void }> = [];
  const ears: Array<{ page: number; listener: (event: { data: unknown }) => void }> = [];
  const deaf = new Set<number>();
  const frozen = new Map<number, Array<() => void>>();
  /** The stores a page looks at, and what a frozen page still reads of them. */
  const stores = new Map<number, Array<Map<string, string>>>();
  const stale = new Map<number, Map<Map<string, string>, Map<string, string>>>();
  const timers: Array<{ at: number; then: () => void; live: boolean }> = [];
  const timed: number[] = [];
  let now = 0;
  let pages = 0;
  let asked = 0;
  let taken = 0;
  const next = (): void => {
    if (held === null) waiting.shift()?.grant();
  };
  /** What the browser tells a page reaches it when it runs. */
  const tell = (page: number, word: () => void): void => {
    const later = frozen.get(page);
    if (later === undefined) word();
    else later.push(word);
  };
  return {
    holder: () => (held === null ? null : held.page),
    asked: () => asked,
    taken: () => taken,
    timed: () => [...timed],
    pass(seconds) {
      now += seconds;
      for (const timer of timers) {
        if (!timer.live || timer.at > now) continue;
        timer.live = false;
        timer.then();
      }
    },
    tab() {
      const page = pages++;
      const locks: WebLocks = {
        request(_name, options, callback) {
          asked += 1;
          return new Promise((resolve, reject) => {
            const grant = (): void => {
              const mine = { page, lost: () => reject(new Error('the lock was taken by another page')) };
              held = mine;
              callback(mine).then(() => {
                if (held === mine) {
                  held = null;
                  next();
                }
                resolve(undefined);
              }, reject);
            };
            // (query, below, is the browser's answer to a page: a turn later, after what it had to tell before.)
            if (options.steal === true) {
              // The browser's way for a holder that no longer responds: the lock is the asker's at once, and
              // the page that held it is told when it runs.
              // The asker's callback runs a turn later, as the browser's does, after the queue's own answers.
              taken += 1;
              const old = held;
              held = { page, lost: () => undefined };
              if (old !== null) tell(old.page, old.lost);
              setTimeout(grant, 0);
              return;
            }
            if (held === null) return grant();
            if (options.ifAvailable === true) return void callback(null).then(resolve, reject);
            const ask = { page, grant };
            waiting.push(ask);
            options.signal?.addEventListener('abort', () => {
              if (!waiting.includes(ask)) return;
              waiting = waiting.filter((w) => w !== ask);
              reject(new Error('the wait was left'));
            });
          });
        },
        query: () => new Promise((answer) => { setTimeout(() => tell(page, () => answer({})), 0); }),
      };
      const channel: WebChannel = {
        postMessage(message) {
          for (const ear of ears) {
            if (ear.page === page || deaf.has(ear.page)) continue;
            // A frozen page hears the word when it runs again; every other a turn later.
            const later = frozen.get(ear.page);
            if (later === undefined) setTimeout(() => ear.listener({ data: message }), 0);
            else later.push(() => ear.listener({ data: message }));
          }
        },
        addEventListener(_type, listener) {
          ears.push({ page, listener });
        },
      };
      const timer: PageTimer = (seconds, then) => {
        timed.push(seconds);
        const mine = { at: now + seconds, then, live: true };
        timers.push(mine);
        return () => { mine.live = false; };
      };
      return {
        tabs: { claim: webClaim(locks, CLAIM, timer), line: webLine(channel) },
        end() {
          deaf.add(page);
          waiting = waiting.filter((w) => w.page !== page);
          if (held !== null && held.page === page) {
            held = null;
            next();
          }
        },
        sleep() {
          deaf.add(page);
        },
        freeze() {
          if (frozen.has(page)) return;
          frozen.set(page, []);
          stale.set(page, new Map((stores.get(page) ?? []).map((kept) => [kept, new Map(kept)])));
        },
        async wake() {
          const later = frozen.get(page) ?? [];
          // The row that waited is told task by task, each to its end, and the page reads the old store
          // through all of it: the store's own news stands behind it. What is told meanwhile joins the row.
          const waited = later.length;
          for (let i = 0; i < later.length; i++) {
            later[i]!();
            if (i >= waited) continue;
            await turn();
            if (i === waited - 1) stale.delete(page);
          }
          frozen.delete(page);
          stale.delete(page);
        },
        sees(kept) {
          stores.set(page, [...(stores.get(page) ?? []), kept]);
          const old = (): Map<string, string> | undefined => stale.get(page)?.get(kept);
          return {
            read: async (key) => (old() ?? kept).get(key) ?? null,
            write: async (key, text) => { old()?.set(key, text); kept.set(key, text); },
            remove: async (key) => { old()?.delete(key); kept.delete(key); },
          };
        },
      };
    },
  };
}

/** A page of the game on a tab: a save, a ride, and the app's part between them. */
interface Page {
  saves: Saves;
  tab: Tab;
  sim: Sim | null;
  steps: number;
  events: ClaimEvent[];
  begin(): Promise<void>;
  ride(steps: number): Promise<void>;
}

async function openPage(door: SaveDoor, tab: Tab, under: SaveRules = rules): Promise<Page> {
  const saves = createSaves({ door, rules: under, tabs: tab.tabs });
  const page: Page = {
    saves,
    tab,
    sim: null,
    steps: 0,
    events: [],
    async begin() {
      page.sim = newRide(SEED + saves.rides());
      await saves.beginRun(page.sim.saved());
    },
    async ride(steps) {
      const sim = page.sim!;
      const waits: Promise<unknown>[] = [];
      rideOn(sim, page.steps, steps, (report) => {
        if (report.checkpoints.length > 0) waits.push(saves.checkpoint(sim.saved(), report.checkpoints[report.checkpoints.length - 1]!.why));
      });
      page.steps += steps;
      await Promise.all(waits);
    },
  };
  // The app's part when the profile goes to another page: pause the ride and, while it may, give its checkpoint.
  saves.onClaim(async (event) => {
    page.events.push(event);
    if (page.sim === null) return;
    const report = page.sim.step([{ type: 'background' }]);
    page.steps += 1;
    const made = report.checkpoints[report.checkpoints.length - 1];
    if (event === 'asked') await saves.checkpoint(page.sim.saved(), made === undefined ? 'background' : made.why);
  });
  await saves.open();
  return page;
}

const firstLevel = `${levels[0]!.code!}.${levels[0]!.levels[0]!.level}`;
const firstMount = catalogue['Stable']!.order[0]!;
const settlement = (gold: number): Settlement => ({ level: firstLevel, route: 'cleared', gold, mountUsedId: firstMount, end: { route: 'cleared', bankedGold: gold } });
const flag = (portable: boolean): string => settingRules().find((r) => r.portable === portable && typeof r.initial === 'boolean')!.name;
const whole = (kept: Map<string, string>): string[] => [...kept.entries()].map(([k, v]) => `${k}=${v}`).sort();

describe('M11: one tab writes the profile and the others read it (exact-rules H6, l.129; J20, l.226)', () => {
  it('the first page writes; a second page shows what was saved and can start, resume, buy, import and delete nothing', async () => {
    const store = lastingStore();
    const web = browser();
    const a = await openPage(store.door(), web.tab());
    expect(a.saves.status()).toBe('saved');
    expect(web.holder()).toBe(0);
    await a.saves.changeAccount((draft) => { draft.gold = 7; });
    await a.begin();
    await a.ride(Math.floor(STRETCH / 2));

    const b = createSaves({ door: store.door(), rules, tabs: web.tab().tabs });
    expect(await b.open()).toMatchObject({ status: 'elsewhere', local: 'loaded', run: { kind: 'ready' } });
    expect(web.holder()).toBe(0);
    expect(b.account().gold).toBe(7);
    expect(b.hasRun()).toBe(true);

    const before = whole(store.kept);
    const account = JSON.stringify(b.account());
    const other = exportCode({ ...newAccount(rules), gold: 99 }, rules);
    expect(b.previewCode(other).ok).toBe(true);
    expect((await b.changeAccount((draft) => { draft.gold = 500; })).saved).toBe(false);
    for (const portable of [true, false]) {
      const name = flag(portable);
      const was = b.setting(name);
      expect((await b.setSetting(name, was !== true)).saved).toBe(false);
      expect(b.setting(name)).toBe(was);
    }
    expect((await b.beginRun(newRide(SEED + 1).saved())).saved).toBe(false);
    expect((await b.checkpoint(newRide(SEED + 1).saved(), 'rideStart')).saved).toBe(false);
    expect((await b.discardRun()).saved).toBe(false);
    expect(await b.settle(settlement(40))).toMatchObject({ saved: false, paid: false });
    expect(await b.confirmImport(other)).toEqual({ saved: false, ok: false });
    expect((await b.deleteAll()).saved).toBe(false);
    expect((await b.reset()).saved).toBe(false);
    expect((await b.retry()).saved).toBe(false);
    expect(JSON.stringify(b.account())).toBe(account);
    expect(b.hasRun()).toBe(true);
    expect(b.rides()).toBe(1);
    expect(b.status()).toBe('elsewhere');
    expect(whole(store.kept)).toEqual(before);

    // The page that writes goes on writing.
    expect((await a.saves.changeAccount((draft) => { draft.gold = 8; })).saved).toBe(true);
    expect(whole(store.kept)).not.toEqual(before);
  }, LONG);

  it('J20: B takes over after A checkpoints; B holds the last saved state and the claim; A is paused and its click writes, pays and changes nothing', async () => {
    const store = lastingStore();
    const web = browser();
    const a = await openPage(store.door(), web.tab());
    await a.saves.changeAccount((draft) => { draft.gold = 3; });
    await a.begin();
    await a.ride(STRETCH + Math.floor(STRETCH / 2));
    const b = await openPage(store.door(), web.tab());
    expect(b.saves.status()).toBe('elsewhere');
    // A third page reads too, and is not the one asked.
    const c = await openPage(store.door(), web.tab());
    expect(a.saves.run()).toEqual({ kind: 'none' });
    // Another word on the line asks nothing of the page that writes.
    c.tab.tabs.line.say('another word');
    await turn();
    expect(a.events).toEqual([]);
    expect(a.saves.status()).toBe('saved');

    const taken = await within(b.saves.takeOver());
    await turn();
    // A was asked, paused its ride and gave the checkpoint; what B reads is that checkpoint, to the hash.
    expect(a.events).toEqual(['asked']);
    expect(c.events).toEqual([]);
    expect(c.saves.status()).toBe('elsewhere');
    expect(a.sim!.state.run.pause).not.toBeNull();
    expect(taken).toMatchObject({ status: 'saved', local: 'loaded', run: { kind: 'ready', why: 'background' } });
    expect(taken.run.kind === 'ready' && hashState(taken.run.state)).toBe(a.sim!.hash());
    expect(web.holder()).toBe(1);
    expect(b.saves.account().gold).toBe(3);
    expect(a.saves.status()).toBe('elsewhere');
    // A shows what the store last held: its own ride as saved, to offer under the notice and not to take up.
    expect(a.saves.run()).toMatchObject({ kind: 'ready', why: 'background' });
    // Take over pressed again by the page that writes asks nobody and changes nothing.
    expect(await within(b.saves.takeOver())).toMatchObject({ status: 'saved', run: { kind: 'ready' } });
    expect(a.events).toEqual(['asked']);
    expect(web.holder()).toBe(1);

    // B writes: a purchase, and the ride's settlement.
    expect((await b.saves.changeAccount((draft) => { draft.gold += 10; })).saved).toBe(true);
    expect(await b.saves.settle(settlement(5))).toMatchObject({ saved: true, paid: true });
    const after = whole(store.kept);

    // A's click (Collect is a pick of the rules, then a checkpoint; and the ride's end, a settlement).
    expect((await a.saves.checkpoint(a.sim!.saved(), 'pick')).saved).toBe(false);
    expect(await a.saves.settle(settlement(5))).toMatchObject({ saved: false, paid: false });
    expect((await a.saves.changeAccount((draft) => { draft.gold = 1000; })).saved).toBe(false);
    expect(a.saves.account().gold).toBe(3);
    expect(a.saves.account().receipts).toEqual({});
    expect(whole(store.kept)).toEqual(after);
    expect(b.saves.account().gold).toBe(18);
    expect(Object.keys(b.saves.account().receipts)).toHaveLength(1);
  }, LONG);

  it('an old tab that is gone cannot reply: the Take over falls back to the last successful save', async () => {
    const store = lastingStore();
    const web = browser();
    const a = await openPage(store.door(), web.tab());
    await a.begin();
    await a.ride(STRETCH + Math.floor(STRETCH / 2));
    const kept = hashState(a.sim!.saved());
    expect(a.sim!.hash()).not.toBe(kept);
    const b = await openPage(store.door(), web.tab());
    a.tab.end();

    const taken = await within(b.saves.takeOver());
    expect(a.events).toEqual([]);
    expect(taken).toMatchObject({ status: 'saved', run: { kind: 'ready' } });
    expect(taken.run.kind === 'ready' && hashState(taken.run.state)).toBe(kept);
    expect(web.holder()).toBe(1);
  }, LONG);

  it('until take_over_reply_s is up an old tab that does not answer keeps the claim: the Take over waits and may be left, and a wait that was left takes nothing later', async () => {
    const store = lastingStore();
    const web = browser();
    const a = await openPage(store.door(), web.tab());
    const b = await openPage(store.door(), web.tab());
    a.tab.sleep();

    let answered = false;
    const taking = b.saves.takeOver().then((opened) => { answered = true; return opened; });
    await turn();
    await turn();
    expect(answered).toBe(false);
    expect(web.holder()).toBe(0);
    // Short of the time nothing is taken.
    web.pass(REPLY_S / 2);
    await turn();
    expect(answered).toBe(false);
    expect(web.holder()).toBe(0);
    b.saves.stopTakeOver();
    expect(await taking).toMatchObject({ status: 'elsewhere' });
    expect((await b.saves.changeAccount((draft) => { draft.gold = 5; })).saved).toBe(false);
    // The wait was left: its timer is stopped, and the time going by takes nothing.
    web.pass(REPLY_S);
    await turn();
    expect(web.taken()).toBe(0);
    expect(web.holder()).toBe(0);
    // The page that kept the claim writes as before.
    expect((await a.saves.changeAccount((draft) => { draft.gold = 6; })).saved).toBe(true);
    expect(a.events).toEqual([]);
  });

  it('addendum 012, rule 6, beside J20: an old tab that holds the claim and never replies: when take_over_reply_s is up B takes the claim from it, writes the new token, reads the store again and stands on the last successful save; the old tab, when it wakes, writes nothing, its ride is paused and it shows the notice of another tab with Take over', async () => {
    const store = lastingStore();
    const web = browser();
    // The old tab looks at the store as a page of the browser does: frozen, and in its first task after, it
    // reads what the store held before.
    const old = web.tab();
    const a = await openPage(old.sees(store.kept), old);
    await a.saves.changeAccount((draft) => { draft.gold = 2; });
    await a.begin();
    await a.ride(STRETCH + Math.floor(STRETCH / 2));
    // The last successful save is the ride's last checkpoint; the old tab's ride is ahead of it in memory.
    const kept = hashState(a.sim!.saved());
    expect(a.sim!.hash()).not.toBe(kept);
    const b = await openPage(store.door(), web.tab());
    expect(b.saves.status()).toBe('elsewhere');
    const tokenOf = (): string[] => whole(store.kept).filter((line) => line.startsWith('claim'));
    const before = tokenOf();
    a.tab.freeze();

    let answered = false;
    const taking = b.saves.takeOver().then((opened) => { answered = true; return opened; });
    await turn();
    await turn();
    // The time waited is the setting's, asked of the page's own timer, once.
    expect(REPLY_S).toBe(addendumReplyS());
    expect(web.timed()).toEqual([REPLY_S]);
    web.pass(REPLY_S / 2);
    await turn();
    expect(answered).toBe(false);
    expect(web.holder()).toBe(0);
    expect(web.taken()).toBe(0);
    expect(tokenOf()).toEqual(before);

    web.pass(REPLY_S / 2);
    const taken = await within(taking);
    expect(web.taken()).toBe(1);
    expect(web.holder()).toBe(1);
    expect(tokenOf()).not.toEqual(before);
    expect(taken).toMatchObject({ status: 'saved', local: 'loaded', run: { kind: 'ready' } });
    expect(taken.run.kind === 'ready' && hashState(taken.run.state)).toBe(kept);
    expect(b.saves.account().gold).toBe(2);
    expect((await b.saves.changeAccount((draft) => { draft.gold = 30; })).saved).toBe(true);
    const after = whole(store.kept);

    // The old tab sleeps on: it has heard nothing and done nothing.
    expect(a.events).toEqual([]);
    expect(a.sim!.state.run.pause).toBeNull();

    // It wakes. First it hears the asking that waited on the line, and in that task it still reads its own
    // token in the store: a checkpoint given then would be written over B's profile. It gives none before the
    // browser has answered it; by then it was told that its claim was taken. It is told once that the profile
    // is gone, and is not asked for a checkpoint it may not write.
    await a.tab.wake();
    await turn();
    await turn();
    expect(a.events).toEqual(['lost']);
    expect(a.sim!.state.run.pause).not.toBeNull();
    expect(a.saves.status()).toBe('elsewhere');
    expect(whole(store.kept)).toEqual(after);
    // The notice the app lays for that standing is the addendum's, with its offer.
    const notice = addendumNotice();
    const banner = bannerOf(a.saves.status())!;
    expect(SAYS[banner]).toBe(notice.says);
    expect(OFFERS[banner]).toEqual([notice.offers]);
    // It shows what the store holds, and its clicks write, pay and change nothing.
    expect(a.saves.account().gold).toBe(30);
    expect((await a.saves.checkpoint(a.sim!.saved(), 'pick')).saved).toBe(false);
    expect(await a.saves.settle(settlement(9))).toMatchObject({ saved: false, paid: false });
    expect((await a.saves.changeAccount((draft) => { draft.gold = 1; })).saved).toBe(false);
    expect(whole(store.kept)).toEqual(after);
    expect(a.events).toEqual(['lost']);
    // The page that took over writes on.
    expect((await b.saves.changeAccount((draft) => { draft.gold += 1; })).saved).toBe(true);
    expect(b.events).toEqual([]);
  }, LONG);

  it('an old tab that runs and does not hear the line learns at once that its claim was taken: paused, the store\'s account shown, nothing written', async () => {
    const store = lastingStore();
    const web = browser();
    const a = await openPage(store.door(), web.tab());
    await a.begin();
    await a.ride(Math.floor(STRETCH / 2));
    const b = await openPage(store.door(), web.tab());
    a.tab.sleep();

    const taking = b.saves.takeOver();
    await turn();
    web.pass(REPLY_S);
    expect(await within(taking)).toMatchObject({ status: 'saved' });
    const after = whole(store.kept);
    await turn();
    expect(a.events).toEqual(['lost']);
    expect(a.saves.status()).toBe('elsewhere');
    expect(a.sim!.state.run.pause).not.toBeNull();
    expect(whole(store.kept)).toEqual(after);
    expect((await a.saves.checkpoint(a.sim!.saved(), 'pick')).saved).toBe(false);
    expect(whole(store.kept)).toEqual(after);
  }, LONG);

  it('an old tab whose write comes before the browser\'s word: refused by the token, and it is told once that the profile is gone', async () => {
    const store = lastingStore();
    const web = browser();
    const a = await openPage(store.door(), web.tab());
    await a.begin();
    await a.ride(Math.floor(STRETCH / 2));
    const b = await openPage(store.door(), web.tab());
    a.tab.freeze();
    const taking = b.saves.takeOver();
    await turn();
    web.pass(REPLY_S);
    await within(taking);
    const after = whole(store.kept);

    expect(a.saves.status()).toBe('saved');
    expect((await a.saves.checkpoint(a.sim!.saved(), 'pick')).saved).toBe(false);
    await turn();
    expect(a.events).toEqual(['lost']);
    await a.tab.wake();
    await turn();
    await turn();
    expect(a.events).toEqual(['lost']);
    expect(a.saves.status()).toBe('elsewhere');
    expect(whole(store.kept)).toEqual(after);
  }, LONG);

  it('an old tab that answers in its time lets go itself: the timer is stopped and nothing is taken when the time is up', async () => {
    const store = lastingStore();
    const web = browser();
    const a = await openPage(store.door(), web.tab());
    const b = await openPage(store.door(), web.tab());
    expect(await within(b.saves.takeOver())).toMatchObject({ status: 'saved' });
    await turn();
    expect(web.timed()).toEqual([REPLY_S]);
    expect(a.events).toEqual(['asked']);
    web.pass(REPLY_S);
    await turn();
    expect(web.taken()).toBe(0);
    expect(web.holder()).toBe(1);
    expect(a.events).toEqual(['asked']);
    expect(b.events).toEqual([]);
    expect((await b.saves.changeAccount((draft) => { draft.gold = 4; })).saved).toBe(true);
  });

  it('the old tab, awake again, may take over in its turn: it asks the page that writes, which checkpoints and lets go, and it reads the store first', async () => {
    const store = lastingStore();
    const web = browser();
    const a = await openPage(store.door(), web.tab());
    const b = await openPage(store.door(), web.tab());
    a.tab.freeze();
    const taking = b.saves.takeOver();
    await turn();
    web.pass(REPLY_S);
    await within(taking);
    await b.saves.changeAccount((draft) => { draft.gold = 12; });
    await a.tab.wake();
    await turn();
    expect(a.saves.status()).toBe('elsewhere');

    expect(await within(a.saves.takeOver())).toMatchObject({ status: 'saved' });
    await turn();
    expect(b.events).toEqual(['asked']);
    expect(web.taken()).toBe(1);
    expect(web.holder()).toBe(0);
    expect(a.saves.account().gold).toBe(12);
    expect((await a.saves.changeAccount((draft) => { draft.gold += 1; })).saved).toBe(true);
    expect((await b.saves.changeAccount((draft) => { draft.gold = 99; })).saved).toBe(false);
    expect(a.saves.account().gold).toBe(13);
  }, LONG);

  it('on a data set that holds no take_over_reply_s no timer is asked: the Take over waits for the claim itself, and takes nothing', async () => {
    const store = lastingStore();
    const web = browser();
    const none: SaveRules = { ...rules, takeOverReplyS: null };
    const a = await openPage(store.door(), web.tab(), none);
    const b = await openPage(store.door(), web.tab(), none);
    a.tab.sleep();

    let answered = false;
    const taking = b.saves.takeOver().then((opened) => { answered = true; return opened; });
    await turn();
    web.pass(REPLY_S + REPLY_S);
    await turn();
    expect(web.timed()).toEqual([]);
    expect(answered).toBe(false);
    expect(web.taken()).toBe(0);
    expect(web.holder()).toBe(0);
    b.saves.stopTakeOver();
    expect(await taking).toMatchObject({ status: 'elsewhere' });
  });

  it('a suspended old tab that lost its claim writes nothing when it wakes: the token is checked on every write', async () => {
    const store = lastingStore();
    const web = browser();
    const a = await openPage(store.door(), web.tab());
    await a.saves.changeAccount((draft) => { draft.gold = 2; });
    await a.begin();
    await a.ride(Math.floor(STRETCH / 2));
    // The browser took the sleeping page's claim back; another page opened and writes the profile.
    a.tab.end();
    const b = await openPage(store.door(), web.tab());
    expect(b.saves.status()).toBe('saved');
    await b.saves.changeAccount((draft) => { draft.gold = 30; });
    const after = whole(store.kept);

    // The old page wakes with its ride in memory and goes on as if nothing had been.
    expect(a.saves.status()).toBe('saved');
    expect((await a.saves.checkpoint(a.sim!.saved(), 'pick')).saved).toBe(false);
    expect(a.saves.status()).toBe('elsewhere');
    expect(whole(store.kept)).toEqual(after);
    await turn();
    expect(a.events).toEqual(['lost']);
    expect(a.sim!.state.run.pause).not.toBeNull();
    // It shows what the store holds, and its later clicks change nothing.
    expect(a.saves.account().gold).toBe(30);
    expect(await a.saves.settle(settlement(9))).toMatchObject({ saved: false, paid: false });
    expect((await a.saves.changeAccount((draft) => { draft.gold = 1; })).saved).toBe(false);
    expect(whole(store.kept)).toEqual(after);
  }, LONG);

  it('each kind of write is refused under another page\'s token: the account, the ride, its removal and the device\'s settings', async () => {
    const acts: Array<[string, (saves: Saves) => Promise<{ saved: boolean }>]> = [
      ['the account', (saves) => saves.changeAccount((draft) => { draft.gold = 4; })],
      ['the ride', (saves) => saves.checkpoint(newRide(SEED).saved(), 'pick')],
      ['the ride\'s removal', (saves) => saves.discardRun()],
      ['a setting of the device', (saves) => saves.setSetting(flag(false), saves.setting(flag(false)) !== true)],
      ['Delete save', (saves) => saves.deleteAll()],
    ];
    for (const [what, act] of acts) {
      const store = lastingStore();
      const web = browser();
      const a = await openPage(store.door(), web.tab());
      await a.begin();
      a.tab.end();
      const b = await openPage(store.door(), web.tab());
      expect(b.saves.status(), what).toBe('saved');
      const after = whole(store.kept);
      expect((await act(a.saves)).saved, what).toBe(false);
      expect(a.saves.status(), what).toBe('elsewhere');
      expect(whole(store.kept), what).toEqual(after);
    }
  });

  it('opened again, the page that writes still writes under its own token; a page whose token is another\'s by then reads only', async () => {
    const store = lastingStore();
    const web = browser();
    const a = await openPage(store.door(), web.tab());
    await a.saves.changeAccount((draft) => { draft.gold = 2; });
    const token = whole(store.kept).filter((line) => line.startsWith('claim'));
    expect(await a.saves.open()).toMatchObject({ status: 'saved', local: 'loaded' });
    expect(whole(store.kept).filter((line) => line.startsWith('claim'))).toEqual(token);
    expect((await a.saves.changeAccount((draft) => { draft.gold = 3; })).saved).toBe(true);
    expect(web.holder()).toBe(0);

    a.tab.end();
    const b = await openPage(store.door(), web.tab());
    await b.saves.changeAccount((draft) => { draft.gold = 40; });
    expect(whole(store.kept).filter((line) => line.startsWith('claim'))).not.toEqual(token);
    const after = whole(store.kept);
    expect(await a.saves.open()).toMatchObject({ status: 'elsewhere', local: 'loaded' });
    expect(a.saves.account().gold).toBe(40);
    expect((await a.saves.changeAccount((draft) => { draft.gold = 5; })).saved).toBe(false);
    expect(whole(store.kept)).toEqual(after);
    expect(web.holder()).toBe(1);
  });

  it('after a release the page that let go may take over again, and reads the store before it offers the ride: two rides are never merged', async () => {
    const store = lastingStore();
    const web = browser();
    const a = await openPage(store.door(), web.tab());
    await a.begin();
    await a.ride(Math.floor(STRETCH / 2));
    const b = await openPage(store.door(), web.tab());
    await within(b.saves.takeOver());
    // B abandons A's ride and begins its own.
    await b.saves.discardRun();
    await b.begin();
    await b.ride(Math.floor(STRETCH / 2));

    const back = await within(a.saves.takeOver());
    expect(b.events).toEqual(['asked']);
    expect(back).toMatchObject({ status: 'saved', run: { kind: 'ready' } });
    // What A is offered is B's ride as the store holds it, not the ride A's page still has in memory.
    expect(back.run.kind === 'ready' && hashState(back.run.state)).toBe(b.sim!.hash());
    expect(back.run.kind === 'ready' && hashState(back.run.state)).not.toBe(a.sim!.hash());
    expect(a.saves.rides()).toBe(2);
    expect(web.holder()).toBe(0);
    expect(b.saves.status()).toBe('elsewhere');
  }, LONG);

  it('with the store fully blocked each tab rides on its own in memory: no claim, no shared wallet, and neither is told it saves', async () => {
    const store = lastingStore();
    const web = browser();
    const doors = [faultyDoor(store.door()), faultyDoor(store.door())];
    for (const door of doors) { door.failReads = true; door.failWrites = true; }
    const a = await openPage(doors[0]!, web.tab());
    const b = await openPage(doors[1]!, web.tab());
    expect(a.saves.status()).toBe('cannotSave');
    expect(b.saves.status()).toBe('cannotSave');
    // No claim was asked for at all: a tab is never shut out of its own ride by another's.
    expect(web.holder()).toBeNull();
    expect(web.asked()).toBe(0);
    await a.begin();
    await b.begin();
    expect((await a.saves.changeAccount((draft) => { draft.gold = 11; })).saved).toBe(false);
    expect((await b.saves.changeAccount((draft) => { draft.gold = 22; })).saved).toBe(false);
    expect(a.saves.account().gold).toBe(11);
    expect(b.saves.account().gold).toBe(22);
    expect(a.saves.hasRun()).toBe(true);
    expect(b.saves.hasRun()).toBe(true);
    expect(store.kept.size).toBe(0);

    // The store answers again: the first to retry takes the claim and commits; the other's ride in memory is
    // not written over it and is not thrown away (H7: the export stays).
    for (const door of doors) { door.failReads = false; door.failWrites = false; }
    expect((await a.saves.retry()).saved).toBe(true);
    expect(web.holder()).toBe(0);
    const after = whole(store.kept);
    expect((await b.saves.retry()).saved).toBe(false);
    expect(b.saves.status()).toBe('cannotSave');
    expect(b.saves.account().gold).toBe(22);
    expect(whole(store.kept)).toEqual(after);
  });

  it('a page whose store took no write at launch takes the claim before it commits again; with the claim another page\'s it writes nothing and keeps its memory', async () => {
    const store = lastingStore();
    const web = browser();
    const first = await openPage(store.door(), web.tab());
    await first.saves.changeAccount((draft) => { draft.gold = 1; });
    first.tab.end();
    const doors = [faultyDoor(store.door()), faultyDoor(store.door())];
    for (const door of doors) door.failWrites = true;
    const b = await openPage(doors[0]!, web.tab());
    const c = await openPage(doors[1]!, web.tab());
    expect(await b.saves.open()).toMatchObject({ status: 'cannotSave', local: 'loaded' });
    expect(c.saves.status()).toBe('cannotSave');
    expect(web.holder()).toBeNull();
    await b.saves.changeAccount((draft) => { draft.gold = 11; });
    const blocked = whole(store.kept);

    for (const door of doors) door.failWrites = false;
    // The store takes writes again, and a page with no claim still writes none until its Retry save.
    expect((await c.saves.changeAccount((draft) => { draft.gold = 22; })).saved).toBe(false);
    expect(c.saves.status()).toBe('cannotSave');
    expect(whole(store.kept)).toEqual(blocked);
    expect((await b.saves.retry()).saved).toBe(true);
    expect(b.saves.status()).toBe('saved');
    expect(web.holder()).toBe(1);
    const after = whole(store.kept);
    expect((await c.saves.retry()).saved).toBe(false);
    expect(c.saves.status()).toBe('cannotSave');
    expect(c.saves.account().gold).toBe(22);
    expect(c.saves.exportCode()).toBe(exportCode({ ...b.saves.account(), gold: 22 }, rules));
    expect(whole(store.kept)).toEqual(after);
    expect((await b.saves.changeAccount((draft) => { draft.gold = 12; })).saved).toBe(true);
  });

  it('a page that cannot save when asked lets go all the same and keeps in memory what the store lacks, for the export', async () => {
    const store = lastingStore();
    const web = browser();
    const door = faultyDoor(store.door());
    const a = await openPage(door, web.tab());
    await a.saves.changeAccount((draft) => { draft.gold = 1; });
    door.failWrites = true;
    expect((await a.saves.changeAccount((draft) => { draft.gold = 2; })).saved).toBe(false);
    expect(a.saves.status()).toBe('cannotSave');
    const b = await openPage(store.door(), web.tab());
    const taken = await within(b.saves.takeOver());
    expect(taken.status).toBe('saved');
    expect(b.saves.account().gold).toBe(1);
    expect(a.saves.status()).toBe('elsewhere');
    expect(a.saves.account().gold).toBe(2);
    expect(a.saves.exportCode()).toBe(exportCode({ ...b.saves.account(), gold: 2 }, rules));
  });

  it('with no claim handed in (one page a profile) nothing is asked and the save works as it did', async () => {
    const store = lastingStore();
    const saves = createSaves({ door: store.door(), rules });
    await saves.open();
    expect((await saves.changeAccount((draft) => { draft.gold = 1; })).saved).toBe(true);
    expect(await saves.takeOver()).toMatchObject({ status: 'saved' });
    expect([...store.kept.keys()].some((key) => key.startsWith('claim'))).toBe(false);
  });
});

describe('the claim on the browser\'s locks and the line on its channel (src/app/save/claim.ts)', () => {
  it('one page holds the claim; a second is refused, waits, and has it when the first lets go', async () => {
    const web = browser();
    const [a, b] = [web.tab().tabs.claim, web.tab().tabs.claim];
    expect(await a.take()).toBe(true);
    expect(await b.take()).toBe(false);
    let got: boolean | null = null;
    const waiting = b.wait().then((answer) => { got = answer; });
    await turn();
    expect(got).toBeNull();
    a.release();
    await waiting;
    expect(got).toBe(true);
    expect(web.holder()).toBe(1);
    expect(await a.take()).toBe(false);
  });

  it('a wait that is left answers false and takes nothing; a second wait can follow', async () => {
    const web = browser();
    const [a, b] = [web.tab().tabs.claim, web.tab().tabs.claim];
    expect(await a.take()).toBe(true);
    const first = b.wait();
    expect(b.wait()).toBe(first);
    b.stopWaiting();
    expect(await first).toBe(false);
    a.release();
    await turn();
    expect(web.holder()).toBeNull();
    expect(await b.wait()).toBe(true);
  });

  it('what one page says every other page hears, and not itself; only words are heard', async () => {
    const web = browser();
    const heard: string[][] = [[], [], []];
    const lines = heard.map((list) => {
      const line = web.tab().tabs.line;
      line.hear((word) => list.push(word));
      return line;
    });
    lines[0]!.say('one');
    lines[2]!.say('three');
    await turn();
    expect(heard).toEqual([['three'], ['one', 'three'], ['one']]);
    const got: string[] = [];
    let listener: ((event: { data: unknown }) => void) | undefined;
    webLine({ postMessage: () => undefined, addEventListener: (_type, l) => { listener = l; } }).hear((word) => got.push(word));
    listener!({ data: 7 });
    listener!({ data: { word: 'x' } });
    listener!({ data: 'word' });
    expect(got).toEqual(['word']);
  });

  it('a wait with a time to reply takes the claim from its holder when the time is up; the holder hears it once, and what it lets go afterwards frees nothing', async () => {
    const web = browser();
    const [a, b] = [web.tab().tabs.claim, web.tab().tabs.claim];
    const heard = { a: 0, b: 0 };
    a.onTaken(() => { heard.a += 1; });
    b.onTaken(() => { heard.b += 1; });
    expect(await a.take()).toBe(true);
    let got: boolean | null = null;
    const waited = b.wait(REPLY_S).then((answer) => { got = answer; return answer; });
    // A second call while it waits is the same wait: one timer, one place in the queue.
    void b.wait(REPLY_S);
    await turn();
    expect(web.timed()).toEqual([REPLY_S]);
    expect(got).toBeNull();
    expect(heard).toEqual({ a: 0, b: 0 });

    web.pass(REPLY_S);
    expect(await waited).toBe(true);
    await turn();
    expect(web.holder()).toBe(1);
    expect(web.taken()).toBe(1);
    expect(heard).toEqual({ a: 1, b: 0 });
    // The old holder's letting go is nothing now, and it cannot take the claim while the new one holds it.
    a.release();
    await turn();
    expect(web.holder()).toBe(1);
    expect(await a.take()).toBe(false);
    b.release();
    await turn();
    expect(web.holder()).toBeNull();
    expect(await a.take()).toBe(true);
    expect(heard).toEqual({ a: 1, b: 0 });

    // A page that took the claim so can have it taken in its turn, and hears it as any holder.
    a.release();
    await turn();
    expect(await b.take()).toBe(true);
    const third = a.wait(REPLY_S);
    await turn();
    web.pass(REPLY_S);
    expect(await third).toBe(true);
    await turn();
    expect(web.holder()).toBe(0);
    expect(heard).toEqual({ a: 1, b: 1 });
  });

  it('the holder lets go before the time is up: the wait has the claim by the queue, and its timer is stopped', async () => {
    const web = browser();
    const [a, b] = [web.tab().tabs.claim, web.tab().tabs.claim];
    let taken = 0;
    a.onTaken(() => { taken += 1; });
    expect(await a.take()).toBe(true);
    const waited = b.wait(REPLY_S);
    await turn();
    a.release();
    expect(await waited).toBe(true);
    web.pass(REPLY_S);
    await turn();
    expect(web.taken()).toBe(0);
    expect(taken).toBe(0);
    expect(web.holder()).toBe(1);
  });

  it('a wait left before its time answers false, its timer is stopped and nothing is taken; a wait with no time asks no timer', async () => {
    const web = browser();
    const [a, b] = [web.tab().tabs.claim, web.tab().tabs.claim];
    expect(await a.take()).toBe(true);
    const waited = b.wait(REPLY_S);
    await turn();
    b.stopWaiting();
    expect(await waited).toBe(false);
    web.pass(REPLY_S);
    await turn();
    expect(web.taken()).toBe(0);
    expect(web.holder()).toBe(0);
    const plain = b.wait();
    await turn();
    web.pass(REPLY_S);
    await turn();
    expect(web.timed()).toEqual([REPLY_S]);
    expect(web.taken()).toBe(0);
    b.stopWaiting();
    expect(await plain).toBe(false);
  });

  it('a browser that refuses the taking: the wait answers false and the page holds nothing', async () => {
    let fire: (() => void) | null = null;
    const asks: string[] = [];
    const locks: WebLocks = {
      request(_name, options) {
        if (options.steal === true) {
          asks.push('steal');
          return Promise.reject(new Error('refused'));
        }
        asks.push('queue');
        return new Promise((_resolve, reject) => {
          options.signal?.addEventListener('abort', () => { asks.push('left'); reject(new Error('the wait was left')); });
        });
      },
    };
    const claim = webClaim(locks, CLAIM, (_seconds, then) => { fire = then; return () => { fire = null; }; });
    let taken = 0;
    claim.onTaken(() => { taken += 1; });
    const waited = claim.wait(REPLY_S);
    await turn();
    expect(fire).not.toBeNull();
    fire!();
    expect(await waited).toBe(false);
    // It left the queue before it asked for the holder's lock.
    expect(asks).toEqual(['queue', 'left', 'steal']);
    expect(taken).toBe(0);
    claim.release();
  });

  it('the queue gives the claim in the very turn the time is up: the page\'s own first hold, ended by its own taking, is not heard as a taking by another page, and the page holds the claim', async () => {
    let fire: (() => void) | null = null;
    let queued: { give: () => Promise<void>; end: (fault: Error) => void } | null = null;
    let open = 0;
    const locks: WebLocks = {
      request(_name, options, callback) {
        if (options.steal === true) {
          // The queue's request was granted before the leaving reached the browser; the taking then ends that hold.
          const first = queued!;
          void first.give();
          open += 1;
          const second = callback({}).then(() => { open -= 1; });
          setTimeout(() => first.end(new Error('the lock was taken')), 0);
          return second;
        }
        return new Promise((_resolve, reject) => {
          queued = { give: () => callback({}), end: reject };
        });
      },
    };
    const claim = webClaim(locks, CLAIM, (_seconds, then) => { fire = then; return () => { fire = null; }; });
    let taken = 0;
    claim.onTaken(() => { taken += 1; });
    const waited = claim.wait(REPLY_S);
    await turn();
    fire!();
    expect(await waited).toBe(true);
    await turn();
    await turn();
    expect(taken).toBe(0);
    // The hold the page keeps is the second: letting go ends it.
    expect(open).toBe(1);
    claim.release();
    await turn();
    expect(open).toBe(0);
  });

  it('the browser\'s answer to a page comes in the browser\'s turn: after what it had to tell the page before; a browser that refuses to answer, or has no such question, holds nothing up', async () => {
    const web = browser();
    const a = web.tab();
    const b = web.tab();
    expect(await a.tabs.claim.take()).toBe(true);
    const said: string[] = [];
    a.tabs.claim.onTaken(() => said.push('taken'));
    a.freeze();
    const taking = b.tabs.claim.wait(REPLY_S);
    web.pass(REPLY_S);
    expect(await taking).toBe(true);
    // The frozen page asks in its first task; the taking, told before, reaches it first.
    const waking = a.wake();
    void a.tabs.claim.heard().then(() => said.push('answered'));
    await waking;
    await turn();
    expect(said).toEqual(['taken', 'answered']);
    // An awake page is answered a turn later, not in the task that asks.
    let answered = false;
    void b.tabs.claim.heard().then(() => { answered = true; });
    await Promise.resolve();
    expect(answered).toBe(false);
    await turn();
    expect(answered).toBe(true);

    let asked = 0;
    const refuses: WebLocks = { request: () => Promise.resolve(), query: () => { asked += 1; return Promise.reject(new Error('no answer')); } };
    await webClaim(refuses, CLAIM).heard();
    expect(asked).toBe(1);
    const bare: WebLocks = { request: () => Promise.resolve() };
    await webClaim(bare, CLAIM).heard();
  });

  it('the page\'s own timer calls once when the seconds asked are up, and never when it was stopped', () => {
    vi.useFakeTimers();
    try {
      const MS_PER_S = 1000;
      let calls = 0;
      pageTimer(REPLY_S, () => { calls += 1; });
      const stop = pageTimer(REPLY_S, () => { calls += 100; });
      vi.advanceTimersByTime(REPLY_S * MS_PER_S - 1);
      expect(calls).toBe(0);
      stop();
      vi.advanceTimersByTime(1);
      expect(calls).toBe(1);
      vi.advanceTimersByTime(REPLY_S * MS_PER_S);
      expect(calls).toBe(1);
    } finally {
      vi.useRealTimers();
    }
  });
});
