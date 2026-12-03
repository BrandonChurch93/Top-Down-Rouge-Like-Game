// H6 of game-plan/GAME-PLAN-exact-rules.md l.129, in full, and its row J20 (l.226): "One browser tab can
// write and run against the profile. Other tabs ... can view the last saved menu and settings read-only
// ... A deliberate Take over asks the old tab to checkpoint and release; if it cannot reply and the writer
// claim is no longer live, fall back to the last successful save. Use a shared, exclusive writer claim and
// an atomic ownership token checked on every write; a suspended old tab cannot write after loss of its
// claim." The pages of a test share one store and one stand-in of the browser's locks and of its channel
// (the parts src/app/save/claim.ts names as WebLocks and WebChannel); tests/app/save/page-check.mjs drives
// the same on two real tabs.
import { describe, expect, it } from 'vitest';
import { createSaves, exportCode, newAccount, settingRules, webClaim, webLine } from '../../../src/app/save/index';
import type { ClaimEvent, SaveDoor, Saves, Settlement, TabLine, WebChannel, WebLocks, WriterClaim } from '../../../src/app/save/index';
import { catalogue, levels } from '../../../src/data/index';
import { hashState } from '../../../src/sim/index';
import type { Sim } from '../../../src/sim/index';
import { SEED, STRETCH, faultyDoor, lastingStore, newRide, planRules, rideOn } from './kit';

const rules = planRules();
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
}

/** The locks and the channel of one browser, as its pages see them. */
function browser(): { tab(): Tab; holder(): number | null; asked(): number } {
  let held: { page: number } | null = null;
  let waiting: Array<{ page: number; grant: () => void }> = [];
  const ears: Array<{ page: number; listener: (event: { data: unknown }) => void }> = [];
  const deaf = new Set<number>();
  let pages = 0;
  let asked = 0;
  const next = (): void => {
    if (held === null) waiting.shift()?.grant();
  };
  return {
    holder: () => (held === null ? null : held.page),
    /** How often a page asked for the lock at all. */
    asked: () => asked,
    tab() {
      const page = pages++;
      const locks: WebLocks = {
        request(_name, options, callback) {
          asked += 1;
          return new Promise((resolve, reject) => {
            const grant = (): void => {
              const mine = { page };
              held = mine;
              callback(mine).then(() => {
                if (held === mine) {
                  held = null;
                  next();
                }
                resolve(undefined);
              }, reject);
            };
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
      };
      const channel: WebChannel = {
        postMessage(message) {
          for (const ear of ears) if (ear.page !== page && !deaf.has(ear.page)) setTimeout(() => ear.listener({ data: message }), 0);
        },
        addEventListener(_type, listener) {
          ears.push({ page, listener });
        },
      };
      return {
        tabs: { claim: webClaim(locks, CLAIM), line: webLine(channel) },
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

async function openPage(door: SaveDoor, tab: Tab): Promise<Page> {
  const saves = createSaves({ door, rules, tabs: tab.tabs });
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

  it('an old tab that holds the claim and does not answer keeps it: the Take over waits and may be left', async () => {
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
    b.saves.stopTakeOver();
    expect(await taking).toMatchObject({ status: 'elsewhere' });
    expect((await b.saves.changeAccount((draft) => { draft.gold = 5; })).saved).toBe(false);
    // The page that kept the claim writes as before.
    expect((await a.saves.changeAccount((draft) => { draft.gold = 6; })).saved).toBe(true);
    expect(a.events).toEqual([]);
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
});
