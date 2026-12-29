// H6 of game-plan/GAME-PLAN-exact-rules.md l.129, in full, and its row J20 (l.226): "One browser tab can
// write and run against the profile. Other tabs ... can view the last saved menu and settings read-only
// ... A deliberate Take over asks the old tab to checkpoint and release; if it cannot reply and the writer
// claim is no longer live, fall back to the last successful save. Use a shared, exclusive writer claim and
// an atomic ownership token checked on every write; a suspended old tab cannot write after loss of its
// claim." The pages of a test share one store and one stand-in of the browser's locks and of its channel
// (the parts src/app/save/claim.ts names as WebLocks and WebChannel; the stand-in is ./web);
// tests/app/save/page-check.mjs drives the same on two real tabs.
import { describe, expect, it, vi } from 'vitest';
import { createSaves, exportCode, newAccount, pageTimer, settingRules, webClaim, webLine } from '../../../src/app/save/index';
import type { SaveDoor, SaveRules, Saves, Settlement, WebLocks, WriterClaim } from '../../../src/app/save/index';
import { bannerOf } from '../../../src/app/trouble';
import { OFFERS, SAYS } from '../../../src/ui/binders/save_notices';
import { catalogue, levels } from '../../../src/data/index';
import { buildModules, hashState, resumeSim } from '../../../src/sim/index';
import type { Sim } from '../../../src/sim/index';
import { SEED, STRETCH, addendumNotice, addendumReplyS, data, faultyDoor, lastingStore, newRide } from './kit';
import { CLAIM, LONG, REPLY_S, browser, openPage, rules, turn, unanswered, until, within } from './web';
import type { Page, Tab, Web } from './web';

// THE TIME LIMIT of every test of this file is LONG, a number of its own (the lead's rule 1 of Dec 4, 2026,
// 1:22 AM MT: at least 240,000 ms for a test that rides the real loop; none stands on vitest's own 5,000).
vi.setConfig({ testTimeout: LONG });

describe('silent launch locks', () => {
  it('returns a late grant unused and never releases a newer writer', async () => {
    vi.useFakeTimers();
    try {
      let late!: (lock: object) => Promise<void>;
      let released = false;
      const claim = webClaim({
        request: async (_name, _options, grant) => {
          if (!late) { late = grant; return new Promise<void>(() => {}); }
          await grant({});
          released = true;
        },
      }, CLAIM);
      const timeout = expect(claim.take()).rejects.toThrow('storage lock');
      await vi.advanceTimersByTimeAsync(5000);
      await timeout;
      expect(await claim.holds()).toBe(false);
      expect(await claim.take()).toBe(true);
      await late({});
      await vi.advanceTimersByTimeAsync(6000);
      expect(released).toBe(false);
      expect(await claim.holds()).toBe(true);
      claim.release();
      await Promise.resolve();
      expect(released).toBe(true);
    } finally { vi.useRealTimers(); }
  });

  it('rejects a silent ownership check without accepting a stale answer', async () => {
    vi.useFakeTimers();
    try {
      let reply!: (snapshot: unknown) => void;
      const claim = webClaim({
        request: (_key, _options, grant) => grant({}),
        query: () => new Promise(resolve => { reply = resolve; }),
      }, CLAIM);
      expect(await claim.take()).toBe(true);
      const timeout = expect(claim.holds()).rejects.toThrow('storage lock');
      await vi.advanceTimersByTimeAsync(5000);
      await timeout;
      claim.release();
      reply({ held: [{ name: CLAIM, clientId: 'old' }, { name: CLAIM + '.page.0', clientId: 'old' }] });
      expect(await claim.holds()).toBe(false);
    } finally { vi.useRealTimers(); }
  });
});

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
    // The page that rides is offered its own ride as the store holds it, the rules' last checkpoint (OWED O1360).
    const riding = a.saves.run();
    expect(riding.kind === 'ready' && hashState(riding.state)).toBe(hashState(a.sim!.saved()));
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
    // The claim is B's. The old tab, frozen, can still say the count of its last account write and says
    // none: B waits a count of its own, of the same length and by the same timer, begun when the claim came,
    // and writes no token before it is up (kit/addenda/021-the-account-at-a-taking.md, rule 3: "A Take over
    // can so last that time twice at worst").
    await until(() => web.timed().length > [REPLY_S].length, 'the taker\'s own count');
    expect(web.timed()).toEqual([REPLY_S, REPLY_S]);
    expect(web.taken()).toBe(1);
    expect(web.holder()).toBe(1);
    web.pass(REPLY_S / 2);
    await turn();
    await turn();
    expect(answered).toBe(false);
    expect(tokenOf()).toEqual(before);
    web.pass(REPLY_S / 2);
    const taken = await within(taking);
    expect(web.timed()).toEqual([REPLY_S, REPLY_S]);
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

  it('OWED O1360, I1 beside H6 ("starting, resuming ... is disabled there"): a page that reads only is shown the ride the store holds and may not resume it; after its Take over it may', async () => {
    const store = lastingStore();
    const web = browser();
    const a = await openPage(store.door(), web.tab());
    await a.begin();
    await a.ride(2);
    expect(a.saves.canResume()).toBe(true);
    const b = await openPage(store.door(), web.tab());
    expect(b.saves.status()).toBe('elsewhere');
    expect(b.saves.run().kind).toBe('ready');
    expect(b.saves.canResume()).toBe(false);
    expect(await within(b.saves.takeOver())).toMatchObject({ status: 'saved', run: { kind: 'ready' } });
    expect(b.saves.canResume()).toBe(true);
    expect(a.saves.status()).toBe('elsewhere');
    expect(a.saves.run().kind).toBe('ready');
    expect(a.saves.canResume()).toBe(false);
  }, LONG);

  it('OWED O1360, Take over pressed by the page that writes and rides: it asks nobody and answers with the ride as the store holds it', async () => {
    const store = lastingStore();
    const web = browser();
    const a = await openPage(store.door(), web.tab());
    await a.begin();
    await a.ride(2);
    const answer = await within(a.saves.takeOver());
    expect(answer.status).toBe('saved');
    expect(answer.run).toEqual(a.saves.run());
    expect(answer.run.kind).toBe('ready');
    expect(web.asked()).toBe(1);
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

  it('an old tab whose write comes before the browser\'s word: the write waits for the browser\'s answer and is refused by it, and the tab is told once that the profile is gone', async () => {
    const store = lastingStore();
    const web = browser();
    const a = await openPage(store.door(), web.tab());
    await a.begin();
    await a.ride(Math.floor(STRETCH / 2));
    const b = await openPage(store.door(), web.tab());
    a.tab.freeze();
    // The old tab is frozen and says nothing: both counts run out (addendum 021, rule 3: "twice at worst").
    await unanswered(web, b.saves.takeOver());
    const after = whole(store.kept);

    expect(a.saves.status()).toBe('saved');
    // The write is begun before the page has heard anything. It asks the browser who holds the claim, and
    // nothing is written while that answer is out (the guard at the write, src/app/save/claim.ts, `holds`).
    const click = a.saves.checkpoint(a.sim!.saved(), 'pick');
    await turn();
    expect(whole(store.kept)).toEqual(after);
    expect(a.events).toEqual([]);
    await a.tab.wake();
    expect((await click).saved).toBe(false);
    await turn();
    await turn();
    expect(a.events).toEqual(['lost']);
    expect(a.saves.status()).toBe('elsewhere');
    expect(whole(store.kept)).toEqual(after);
  }, LONG);

  // SAVES 10 (the lead's mail of Dec 3, 2026, 11:14 AM MT): the guard that stops the old tab's write when the
  // order the mend of SAVES 9 rests on fails. The order is forced wrong here: the browser's word of the taking
  // and the store's news never reach the old tab, so through every task, and after every answer of the
  // browser, it holds its claim in its own eyes and reads its own token in the store. `guarded: false` takes
  // the guard out of the old tab alone (its claim answers that it holds, unasked): the red control.
  async function takenUnheard(guarded: boolean): Promise<{ store: ReturnType<typeof lastingStore>; web: Web; a: Page; b: Page; sight: SaveDoor; after: string[]; offered: Sim['state'] }> {
    const store = lastingStore();
    const web = browser();
    const old = web.tab();
    const sight = old.sees(store.kept);
    const tab: Tab = guarded ? old : { ...old, tabs: { ...old.tabs, claim: { ...old.tabs.claim, holds: () => Promise.resolve(true) } } };
    const a = await openPage(sight, tab);
    await a.saves.changeAccount((draft) => { draft.gold = 2; });
    await a.begin();
    await a.ride(STRETCH + Math.floor(STRETCH / 2));
    const b = await openPage(store.door(), web.tab());
    old.freeze();
    old.holdNews();
    // The old tab is frozen and says nothing: both counts run out (addendum 021, rule 3: "twice at worst").
    const opened = await unanswered(web, b.saves.takeOver());
    expect(opened).toMatchObject({ status: 'saved', run: { kind: 'ready' } });
    if (opened.run.kind !== 'ready') throw new Error('The Take over was offered no ride.');
    expect(web.taken()).toBe(1);
    expect((await b.saves.changeAccount((draft) => { draft.gold = 30; })).saved).toBe(true);
    return { store, web, a, b, sight, after: whole(store.kept), offered: opened.run.state };
  }
  /** The order is the wrong one: the old tab still reads its own token where the store holds the new writer's. */
  async function readsOldToken(store: { kept: Map<string, string> }, sight: SaveDoor): Promise<void> {
    const [name, now] = [...store.kept].find(([key]) => key.startsWith('claim'))!;
    expect(await sight.read(name)).not.toBeNull();
    expect(await sight.read(name)).not.toBe(now);
  }

  it('SAVES 10, the wrong order forced, the asking that waited: the old tab is asked for its checkpoint, the write itself asks the browser who holds the claim, and nothing is written over the new writer\'s profile', async () => {
    const { store, a, b, sight, after } = await takenUnheard(true);
    await a.tab.wake();
    await turn();
    await turn();
    // No word of the taking came, and the token in its sight is its own: the mend of SAVES 9 let the asking through.
    await readsOldToken(store, sight);
    expect(a.events).toEqual(['asked', 'lost']);
    expect(whole(store.kept)).toEqual(after);
    expect(a.saves.status()).toBe('elsewhere');
    expect(a.sim!.state.run.pause).not.toBeNull();
    // Its clicks write, pay and change nothing; when the held word comes at last, it changes nothing either.
    expect((await a.saves.checkpoint(a.sim!.saved(), 'pick')).saved).toBe(false);
    expect((await a.saves.changeAccount((draft) => { draft.gold = 1; })).saved).toBe(false);
    a.tab.news();
    await turn();
    await turn();
    expect(a.events).toEqual(['asked', 'lost']);
    expect(whole(store.kept)).toEqual(after);
    // The page that took over writes on.
    expect((await b.saves.changeAccount((draft) => { draft.gold += 1; })).saved).toBe(true);
    expect(b.events).toEqual([]);
  }, LONG);

  it('SAVES 10, the wrong order forced, the old tab\'s first task is its own write: a click on its ride and a change of the wallet wait for the browser\'s answer and write nothing', async () => {
    const { store, a, b, sight, after } = await takenUnheard(true);
    const click = a.saves.checkpoint(a.sim!.saved(), 'pick');
    const bought = a.saves.changeAccount((draft) => { draft.gold = 1; });
    await turn();
    expect(whole(store.kept)).toEqual(after);
    await a.tab.wake();
    expect((await click).saved).toBe(false);
    expect((await bought).saved).toBe(false);
    await turn();
    await turn();
    await readsOldToken(store, sight);
    expect(a.events).toEqual(['lost']);
    expect(whole(store.kept)).toEqual(after);
    expect(a.saves.status()).toBe('elsewhere');
    expect(a.sim!.state.run.pause).not.toBeNull();
    expect((await b.saves.changeAccount((draft) => { draft.gold += 1; })).saved).toBe(true);
    expect(b.saves.account().gold).toBe(31);
    expect(b.events).toEqual([]);
  }, LONG);

  // (Until addendum 015 this title read: "its checkpoint and its wallet are written over the new writer's
  // profile". The checkpoint lands on the old tab's own name since addendum 015, rule 2. The wallet's record
  // kept its one name under rule 10 there and was written over; since addendum 021, rule 1, it lands on the
  // old tab's own name as well: with the guard out, the unguarded page still costs the new writer nothing.)
  it('SAVES 10, the red control: the same wrong order with the guard taken out of the old tab: its checkpoint is written (since addendum 015 to its own name, beside the new writer\'s ride) and its wallet is written (since addendum 021 to its own name, beside the new writer\'s wallet): every line of the new writer stands, a page opened then shows the new writer\'s wallet, and the new writer\'s next change goes through', async () => {
    // The asking that waited: the old tab's checkpoint is written, on its own name; the new writer's lines all stand.
    const asked = await takenUnheard(false);
    await asked.a.tab.wake();
    await turn();
    await turn();
    await readsOldToken(asked.store, asked.sight);
    expect(asked.a.events).toEqual(['asked']);
    expect(whole(asked.store.kept)).not.toEqual(asked.after);
    expect(whole(asked.store.kept).filter((line) => line.startsWith('account'))).toEqual(asked.after.filter((line) => line.startsWith('account')));
    const landed = whole(asked.store.kept).filter((line) => !asked.after.includes(line));
    expect(landed.length).toBeGreaterThan(0);
    expect(landed.every((line) => line.startsWith('run.'))).toBe(true);
    expect(asked.after.filter((line) => !whole(asked.store.kept).includes(line))).toEqual([]);

    // Its own write first: the wallet of the old tab (1) is written, with no guard to refuse it, beside the
    // wallet the new writer had paid (30): under the old tab's own name, which no page reads.
    const own = await takenUnheard(false);
    const bought = own.a.saves.changeAccount((draft) => { draft.gold = 1; });
    await own.a.tab.wake();
    expect((await bought).saved).toBe(true);
    await turn();
    await turn();
    expect(whole(own.store.kept)).not.toEqual(own.after);
    const beside = whole(own.store.kept).filter((line) => !own.after.includes(line));
    expect(beside.length).toBeGreaterThan(0);
    // (The asking that waited is heard as well: its checkpoint lands beside the wallet, on the old tab's name of a ride.)
    const oldToken = (await own.sight.read('claim'))!;
    expect(beside.some((line) => line.startsWith(`account.${oldToken}.`))).toBe(true);
    expect(beside.every((line) => line.startsWith(`account.${oldToken}.`) || line.startsWith(`run.${oldToken}.`))).toBe(true);
    expect(own.after.filter((line) => !whole(own.store.kept).includes(line))).toEqual([]);
    // What the player loses then: nothing. The new writer shows what it paid; a page opened now reads it,
    // and so does the next launch if the new tab is closed here; the new writer's next change goes through.
    expect(own.b.saves.account().gold).toBe(30);
    const next = await openPage(own.store.door(), own.web.tab());
    expect(next.saves.account().gold).toBe(30);
    expect((await own.b.saves.changeAccount((draft) => { draft.gold += 1; })).saved).toBe(true);
    expect(own.b.saves.status()).toBe('saved');
    expect(own.b.saves.account().gold).toBe(31);
  }, LONG);

  it('SAVES 10, the page that goes out of sight: its checkpoint is in the store while the browser has answered nothing, under its own token; a checkpoint as any other waits for the answer', async () => {
    const store = lastingStore();
    const web = browser();
    const a = await openPage(store.door(), web.tab());
    await a.begin();
    await a.ride(Math.floor(STRETCH / 2));
    const before = whole(store.kept);
    // From here on nothing the browser has to say reaches the page: what waits for its answer stays open.
    a.tab.freeze();
    a.sim!.step([{ type: 'background' }]);
    expect(await within(a.saves.leave(a.sim!.saved(), 'background'))).toEqual({ saved: true });
    expect(whole(store.kept)).not.toEqual(before);
    const b = await openPage(store.door(), web.tab());
    const seen = await b.saves.open();
    expect(seen).toMatchObject({ status: 'elsewhere', run: { kind: 'ready', why: 'background' } });
    expect(seen.run.kind === 'ready' && hashState(seen.run.state)).toBe(hashState(a.sim!.saved()));
    // Only the ride's record went that way: the wallet waits for the browser, and so does the click.
    const left = whole(store.kept);
    let answered = 0;
    void a.saves.checkpoint(a.sim!.saved(), 'pick').then(() => { answered += 1; });
    await turn();
    await turn();
    expect(answered).toBe(0);
    expect(whole(store.kept)).toEqual(left);
    void a.saves.changeAccount((draft) => { draft.gold = 6; }).then(() => { answered += 1; });
    await turn();
    await turn();
    expect(answered).toBe(0);
    expect(whole(store.kept)).toEqual(left);
    await a.tab.wake();
    await turn();
    expect(answered).toBe(2);
    expect(a.saves.status()).toBe('saved');
    expect(whole(store.kept)).not.toEqual(left);
  }, LONG);

  // Changed by kit/addenda/015-the-save-at-the-hiding.md, rule 1 ("A page that does not hold the claim, or
  // that cannot save, pauses and writes nothing"). It was: "SAVES 10, the page that goes out of sight with a
  // wallet the store did not take: the account waits for the browser's answer as ever, and the ride's record
  // behind it" (the hiding's pass wrote both once the browser had answered).
  it('addendum 015, rule 1, the page that goes out of sight under the banner (a wallet the store did not take): it writes nothing, in its task or after the browser\'s answer; memory keeps the wallet and the hiding\'s checkpoint, and Retry save commits both', async () => {
    const store = lastingStore();
    const web = browser();
    const door = faultyDoor(store.door());
    const a = await openPage(door, web.tab());
    await a.begin();
    door.failWrites = true;
    expect((await a.saves.changeAccount((draft) => { draft.gold = 8; })).saved).toBe(false);
    expect(a.saves.status()).toBe('cannotSave');
    door.failWrites = false;
    const before = whole(store.kept);
    a.tab.freeze();
    a.sim!.step([{ type: 'background' }]);
    expect(await within(a.saves.leave(a.sim!.saved(), 'background'))).toEqual({ saved: false });
    await turn();
    await turn();
    expect(whole(store.kept)).toEqual(before);
    await a.tab.wake();
    await turn();
    expect(whole(store.kept)).toEqual(before);
    expect(a.saves.status()).toBe('cannotSave');
    expect(a.saves.account().gold).toBe(8);
    expect((await within(a.saves.retry())).saved).toBe(true);
    expect(a.saves.status()).toBe('saved');
    const b = await openPage(store.door(), web.tab());
    expect(b.saves.account().gold).toBe(8);
    expect(await b.saves.open()).toMatchObject({ run: { kind: 'ready', why: 'background' } });
  }, LONG);

  // Changed by kit/addenda/015-the-save-at-the-hiding.md, rules 2, 5 and 6: the cure. It was: "SAVES 10, what
  // no guard stops (the open item): ... its ride's record, and nothing else, is written over the new writer's,
  // and stands until the new writer's next checkpoint" (a page opened then was offered the old tab's ride).
  it('addendum 015, the open item of SAVES 10 cured: the wrong order forced and the old tab\'s first task is its own going out of sight: its ride\'s record, and nothing else, is written, to its own name, which no page reads: a page opened then is offered the new writer\'s ride', async () => {
    const { store, web, a, b, sight, after, offered } = await takenUnheard(true);
    const oldToken = (await sight.read('claim'))!;
    const ownName = (line: string): boolean => line.startsWith(`run.${oldToken}.`);
    // The taking removed the old tab's name from the store (rule 5).
    expect(after.filter(ownName)).toEqual([]);
    a.sim!.step([{ type: 'background' }]);
    const left = a.saves.leave(a.sim!.saved(), 'background');
    expect((await within(left)).saved).toBe(true);
    await readsOldToken(store, sight);
    expect(whole(store.kept).filter(ownName).length).toBe(1);
    expect(whole(store.kept).filter((line) => !ownName(line))).toEqual(after);
    // Closed here, the next launch is offered the ride that was taken over, not the old tab's.
    const next = await openPage(store.door(), web.tab());
    const seen = await next.saves.open();
    expect(seen.run.kind === 'ready' && hashState(seen.run.state)).toBe(hashState(offered));
    expect(hashState(a.sim!.saved())).not.toBe(hashState(offered));
    expect(next.saves.account().gold).toBe(30);
    // The new writer writes on, and the old tab's next write of any kind asks the browser.
    expect((await b.saves.checkpoint(offered, 'pick')).saved).toBe(true);
    const again = await next.saves.open();
    expect(again.run).toMatchObject({ kind: 'ready', why: 'pick' });
    expect(again.run.kind === 'ready' && hashState(again.run.state)).toBe(hashState(offered));
    const stands = whole(store.kept);
    const bought = a.saves.changeAccount((draft) => { draft.gold = 1; });
    await turn();
    expect(whole(store.kept)).toEqual(stands);
    await a.tab.wake();
    expect((await bought).saved).toBe(false);
    await turn();
    expect(a.saves.status()).toBe('elsewhere');
    expect(a.events).toEqual(['lost']);
    expect(whole(store.kept)).toEqual(stands);
  }, LONG);

  it('SAVES 10, a browser that does not say who holds the claim: nothing is written and the page says it cannot save; when it says again, Retry save writes', async () => {
    const store = lastingStore();
    const web = browser();
    const real = web.tab();
    const says = { now: true };
    const claim: WriterClaim = { ...real.tabs.claim, holds: () => (says.now ? real.tabs.claim.holds() : Promise.reject(new Error('the browser did not say'))) };
    const a = await openPage(store.door(), { ...real, tabs: { ...real.tabs, claim } });
    await a.begin();
    const before = whole(store.kept);
    says.now = false;
    expect((await a.saves.changeAccount((draft) => { draft.gold = 5; })).saved).toBe(false);
    expect(a.saves.status()).toBe('cannotSave');
    expect((await a.saves.checkpoint(a.sim!.saved(), 'pick')).saved).toBe(false);
    expect((await a.saves.setSetting(flag(false), true)).saved).toBe(false);
    expect(whole(store.kept)).toEqual(before);
    expect(a.events).toEqual([]);
    // What memory holds is kept for the retry.
    says.now = true;
    expect((await a.saves.retry()).saved).toBe(true);
    expect(a.saves.status()).toBe('saved');
    expect(a.saves.account().gold).toBe(5);
    expect(whole(store.kept)).not.toEqual(before);
  });

  it('SAVES 10, the token is a write as any other: a page given the claim that the browser says it does not hold writes no token, reads only and lets go', async () => {
    const store = lastingStore();
    const web = browser();
    const first = await openPage(store.door(), web.tab());
    await first.saves.changeAccount((draft) => { draft.gold = 3; });
    first.tab.end();
    const before = whole(store.kept);
    const real = web.tab();
    const says = { holds: false };
    const claim: WriterClaim = { ...real.tabs.claim, holds: () => (says.holds ? real.tabs.claim.holds() : Promise.resolve(false)) };
    const b = await openPage(store.door(), { ...real, tabs: { ...real.tabs, claim } });
    expect(b.saves.status()).toBe('elsewhere');
    expect(b.saves.account().gold).toBe(3);
    expect(whole(store.kept)).toEqual(before);
    // It let the claim go: a Take over finds it free, and now the browser says the page holds it.
    expect(web.holder()).toBeNull();
    says.holds = true;
    expect(await within(b.saves.takeOver())).toMatchObject({ status: 'saved' });
    expect(whole(store.kept)).not.toEqual(before);
    expect((await b.saves.changeAccount((draft) => { draft.gold = 4; })).saved).toBe(true);

    // The same at Retry save, for a page whose store took no write at launch: no token, the claim let go, the banner stays.
    b.tab.end();
    const faulty = faultyDoor(store.door());
    faulty.failWrites = true;
    const third = web.tab();
    const thirdSays = { holds: false };
    const thirdClaim: WriterClaim = { ...third.tabs.claim, holds: () => (thirdSays.holds ? third.tabs.claim.holds() : Promise.resolve(false)) };
    const c = await openPage(faulty, { ...third, tabs: { ...third.tabs, claim: thirdClaim } });
    expect(c.saves.status()).toBe('cannotSave');
    faulty.failWrites = false;
    const kept = whole(store.kept);
    expect((await c.saves.retry()).saved).toBe(false);
    expect(c.saves.status()).toBe('cannotSave');
    expect(web.holder()).toBeNull();
    expect(whole(store.kept)).toEqual(kept);
    thirdSays.holds = true;
    expect((await c.saves.retry()).saved).toBe(true);
    expect(web.holder()).toBe(2);
    expect(whole(store.kept)).not.toEqual(kept);
  });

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
    // The old tab is frozen and says nothing: both counts run out (addendum 021, rule 3: "twice at worst").
    await unanswered(web, b.saves.takeOver());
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
      ['the ride, as the page goes out of sight', (saves) => saves.leave(newRide(SEED).saved(), 'background')],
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

    // The store answers again: the first to retry takes the claim and commits; what the other holds in memory
    // is not written over it and is not thrown away (H7: the export stays). The other finds a profile it never
    // read: it reads only from there, shows the stored wallet, and keeps its own as the temporary code (the
    // lead's ruling of Dec 10, 2026, 2:39 PM MT, fault 3a; until then this clause asked that it stayed under
    // the banner with its own wallet).
    for (const door of doors) { door.failReads = false; door.failWrites = false; }
    expect((await a.saves.retry()).saved).toBe(true);
    expect(web.holder()).toBe(0);
    const after = whole(store.kept);
    const code = b.saves.exportCode();
    expect(await b.saves.retry()).toEqual({ saved: false, why: 'moved' });
    expect(b.saves.status()).toBe('elsewhere');
    expect(b.saves.account().gold).toBe(11);
    expect(b.saves.temporaryExport()).toBe(code);
    expect(b.saves.previewCode(code)).toMatchObject({ ok: true, preview: { gold: 22 } });
    expect(web.holder()).toBe(0);
    expect(whole(store.kept)).toEqual(after);
    // A page whose loop has stopped has nothing a Retry could do: held, whatever stood before.
    b.saves.halt();
    expect(await b.saves.retry()).toEqual({ saved: false, why: 'held' });
  });

  // The last expects of this clause asked until Dec 10, 2026 that the page without the claim stayed 'cannotSave'
  // with its own wallet. RULED A FAULT (the lead, 2:39 PM MT, fault 3a; the tools builder's measure of 4:02 PM
  // MT with the other tab open): it reads only on the stored profile, and its own is the temporary code.
  it('a page whose store took no write at launch takes the claim before it commits again; with the claim another page\'s it writes nothing, reads only, and keeps what it held as the temporary code', async () => {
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
    expect(await c.saves.retry()).toEqual({ saved: false, why: 'held' });
    expect(c.saves.status()).toBe('elsewhere');
    expect(c.saves.account().gold).toBe(11);
    expect(c.saves.temporaryExport()).toBe(exportCode({ ...b.saves.account(), gold: 22 }, rules));
    expect(whole(store.kept)).toEqual(after);
    expect((await b.saves.changeAccount((draft) => { draft.gold = 12; })).saved).toBe(true);
  });

  /**
   * H7 (exact-rules l.131), a page whose store took no write at launch: it read the profile, holds no claim
   * and rides on in memory. `before`: the wallets the profile's writer wrote before it, one write each.
   * `ride`: 1, that writer began a ride and rode it a stretch; 2, and wrote it once more at its hiding (the
   * ride's newest record then lies in the other place of its name).
   */
  async function blockedAtLaunch(before: number[], ride: 0 | 1 | 2 = 0): Promise<{ store: ReturnType<typeof lastingStore>; web: Web; door: ReturnType<typeof faultyDoor>; b: Page }> {
    const store = lastingStore();
    const web = browser();
    const first = await openPage(store.door(), web.tab());
    for (const gold of before) expect((await first.saves.changeAccount((draft) => { draft.gold = gold; })).saved).toBe(true);
    if (ride > 0) {
      await first.begin();
      await first.ride(STRETCH);
    }
    if (ride > 1) {
      first.sim!.step([{ type: 'background' }]);
      expect((await first.saves.checkpoint(first.sim!.saved(), 'background')).saved).toBe(true);
    }
    first.tab.end();
    const door = faultyDoor(store.door());
    door.failWrites = true;
    const b = await openPage(door, web.tab());
    expect(b.saves.status()).toBe('cannotSave');
    expect(web.holder()).toBeNull();
    expect(b.saves.account().gold).toBe(before[before.length - 1]);
    expect((await b.saves.changeAccount((draft) => { draft.gold = 11; })).saved).toBe(false);
    return { store, web, door, b };
  }

  it('H7, "With no conflicting save, Retry save can commit the complete current state": a page whose store took no write at launch, the profile written once or more often before it and by no page since: Retry save takes the claim and commits memory, and the next launch shows it', async () => {
    for (const before of [[1], [1, 2, 3]]) {
      const { store, web, door, b } = await blockedAtLaunch(before);
      door.failWrites = false;
      expect((await b.saves.retry()).saved).toBe(true);
      expect(b.saves.status()).toBe('saved');
      expect(b.saves.account().gold).toBe(11);
      expect((await b.saves.changeAccount((draft) => { draft.gold = 12; })).saved).toBe(true);
      b.tab.end();
      const next = await openPage(store.door(), web.tab());
      expect(next.saves.status()).toBe('saved');
      expect(next.saves.account().gold).toBe(12);
    }
  }, LONG);

  // RULED A FAULT (the lead, Dec 10, 2026, 2:39 PM MT, fault 3a of the tools builder's five: "changed while
  // blocked: nothing offers the return to the existing saved profile and nothing says the progress changed"),
  // AND RULED AGAIN (the lead's sb47 of Dec 11, 2026, 1:06 AM MT, the rows O2851 with O2978, on exact rules H7,
  // l.131, "keep playing in memory", and H6, l.129): "The page is NOT stood aside as a second tab: no other tab
  // need be alive ... It stays a page that cannot save and keeps what it holds in memory." Between the two
  // rulings the three clauses below asked that the page read only on the stored profile, with Take over the
  // return. They ask now: nothing is written, no claim is held, the page still cannot save and holds what it
  // held, it says that the stored profile changed (`changed`), it is told nothing of a claim lost, and the
  // return to the saved profile is the store read again (`open`), with what the page held dropped. Where
  // another page lives and holds the claim nothing is changed (H6; the clauses of `held`).
  it('H7, "If shared progress changed while blocked, do not overwrite it automatically; offer export of temporary progress or return to the existing saved profile": another page had the profile meanwhile, changed the wallet and is gone. Retry save writes nothing, letter for letter, and holds no claim after it; the page still cannot save, holds its own wallet and says the stored profile changed; its export is its own; it is told nothing; asked again it answers the same; a change of memory after it is not written; the return is the store read again: the page holds the stored wallet, writes again, and says no more that the profile changed', async () => {
    for (const before of [[1], [1, 2, 3]]) {
      const { store, web, door, b } = await blockedAtLaunch(before);
      const c = await openPage(store.door(), web.tab());
      expect(c.saves.status()).toBe('saved');
      expect((await c.saves.changeAccount((draft) => { draft.gold = 22; })).saved).toBe(true);
      c.tab.end();
      door.failWrites = false;
      const stored = whole(store.kept);
      const code = b.saves.exportCode();
      expect(b.saves.changed()).toBe(false);
      expect(b.events).toEqual([]);
      for (const asked of [1, 2]) {
        expect(await b.saves.retry(), `asked ${asked}`).toEqual({ saved: false, why: 'moved' });
        await turn();
        expect(whole(store.kept)).toEqual(stored);
        // H7, "keep playing in memory": the page is the one that cannot save, with the wallet it held.
        expect(b.saves.status()).toBe('cannotSave');
        expect(b.saves.changed()).toBe(true);
        expect(b.saves.account().gold).toBe(11);
        // "offer export of temporary progress": the page's own export hands what it holds.
        expect(b.saves.exportCode()).toBe(code);
        expect(b.saves.temporaryExport()).toBeNull();
        expect(web.holder()).toBeNull();
        expect(b.events, 'no claim was lost: nothing is told').toEqual([]);
      }
      // The page plays on in memory and nothing of it reaches the store.
      expect((await b.saves.changeAccount((draft) => { draft.gold = 33; })).saved).toBe(false);
      expect(b.saves.account().gold).toBe(33);
      await turn();
      expect(whole(store.kept)).toEqual(stored);
      expect(b.saves.status()).toBe('cannotSave');
      expect(b.saves.changed()).toBe(true);
      expect(web.holder()).toBeNull();
      // "or return to the existing saved profile": the store read again, with no other page left to answer.
      expect((await within(b.saves.open())).status).toBe('saved');
      expect(b.saves.changed()).toBe(false);
      expect(b.saves.account().gold).toBe(22);
      expect(b.saves.temporaryExport()).toBeNull();
      expect((await b.saves.changeAccount((draft) => { draft.gold = 23; })).saved).toBe(true);
      // After the return the page is as any other: where another page then takes the profile, a Retry of
      // this one says the profile is held, and no longer that it moved.
      const d = await openPage(store.door(), web.tab());
      expect(d.saves.account().gold).toBe(23);
      expect((await within(d.saves.takeOver())).status).toBe('saved');
      expect(b.saves.status()).toBe('elsewhere');
      expect(b.saves.changed()).toBe(false);
      expect(await b.saves.retry()).toEqual({ saved: false, why: 'held' });
    }
  }, LONG);

  it('H7, the same where the ride moved and the wallet did not: another page took the ride up meanwhile, rode it to a later checkpoint and is gone. Retry save writes nothing and holds no claim after it; the page still cannot save and holds its own wallet and the ride it was offered; the return is the store read again, and the ride offered then is the stored one', async () => {
    const { store, web, door, b } = await blockedAtLaunch([1], 1);
    const read = b.saves.run();
    if (read.kind !== 'ready') throw new Error('The blocked page was offered no ride.');
    const c = await openPage(store.door(), web.tab());
    const offered = c.saves.run();
    if (offered.kind !== 'ready') throw new Error('No ride was offered.');
    expect(hashState(offered.state)).toBe(hashState(read.state));
    c.sim = resumeSim(offered.state, buildModules(), { data });
    c.sim.step([{ type: 'resume' }]);
    await c.ride(STRETCH);
    const left = hashState(c.sim.saved());
    expect(c.saves.account().gold).toBe(1);
    c.tab.end();
    door.failWrites = false;
    const stored = whole(store.kept);
    expect(await b.saves.retry()).toEqual({ saved: false, why: 'moved' });
    expect(whole(store.kept)).toEqual(stored);
    expect(b.saves.status()).toBe('cannotSave');
    expect(b.saves.changed()).toBe(true);
    // The wallet this page held stands, and the ride it was offered at launch.
    expect(b.saves.account().gold).toBe(11);
    expect(b.saves.temporaryExport()).toBeNull();
    const still = b.saves.run();
    if (still.kind !== 'ready') throw new Error('The blocked page lost the ride it was offered.');
    expect(hashState(still.state)).toBe(hashState(read.state));
    expect(web.holder()).toBeNull();
    expect(b.events).toEqual([]);
    const again = await within(b.saves.open());
    expect(again).toMatchObject({ status: 'saved', run: { kind: 'ready' } });
    expect(b.saves.changed()).toBe(false);
    expect(b.saves.account().gold).toBe(1);
    if (again.run.kind !== 'ready') throw new Error('No ride was offered.');
    expect(hashState(again.run.state)).not.toBe(hashState(read.state));
    expect(hashState(again.run.state)).toBe(left);
    expect(left).not.toBe(hashState(read.state));
  }, LONG);

  it('H7, the same on a page whose store could not be read at launch: it answers now and holds a profile this page never read, and the page that wrote it is gone. Retry save writes nothing; the page still cannot save, holds what it held and says the stored profile changed; the return is the store read again', async () => {
    const store = lastingStore();
    const web = browser();
    const first = await openPage(store.door(), web.tab());
    expect((await first.saves.changeAccount((draft) => { draft.gold = 22; })).saved).toBe(true);
    first.tab.end();
    const door = faultyDoor(store.door());
    door.failReads = true;
    const b = await openPage(door, web.tab());
    expect(b.saves.status()).toBe('cannotSave');
    expect((await b.saves.changeAccount((draft) => { draft.gold = 11; })).saved).toBe(false);
    const code = b.saves.exportCode();
    door.failReads = false;
    const stored = whole(store.kept);
    expect(await b.saves.retry()).toEqual({ saved: false, why: 'moved' });
    expect(whole(store.kept)).toEqual(stored);
    expect(b.saves.status()).toBe('cannotSave');
    expect(b.saves.changed()).toBe(true);
    expect(b.saves.account().gold).toBe(11);
    expect(b.saves.exportCode()).toBe(code);
    expect(b.saves.temporaryExport()).toBeNull();
    expect(web.holder()).toBeNull();
    expect(b.events).toEqual([]);
    // A change of memory after it is not written over the profile the page never read.
    expect((await b.saves.changeAccount((draft) => { draft.gold = 12; })).saved).toBe(false);
    await turn();
    expect(whole(store.kept)).toEqual(stored);
    expect(b.saves.status()).toBe('cannotSave');
    expect((await within(b.saves.open())).status).toBe('saved');
    expect(b.saves.changed()).toBe(false);
    expect(b.saves.account().gold).toBe(22);
    expect(b.saves.temporaryExport()).toBeNull();
    expect((await b.saves.changeAccount((draft) => { draft.gold = 23; })).saved).toBe(true);
  }, LONG);

  it('H7, the return is one deed to whoever reads the page: at no turn of it does the page say it saves, or reads only, while it still holds the wallet it held in memory alone', async () => {
    const store = lastingStore();
    const web = browser();
    const first = await openPage(store.door(), web.tab());
    expect((await first.saves.changeAccount((draft) => { draft.gold = 22; })).saved).toBe(true);
    first.tab.end();
    const door = faultyDoor(store.door());
    door.failWrites = true;
    const b = await openPage(door, web.tab());
    expect((await b.saves.changeAccount((draft) => { draft.gold = 11; })).saved).toBe(false);
    const c = await openPage(store.door(), web.tab());
    expect((await c.saves.changeAccount((draft) => { draft.gold = 33; })).saved).toBe(true);
    c.tab.end();
    door.failWrites = false;
    expect(await b.saves.retry()).toEqual({ saved: false, why: 'moved' });
    expect(b.saves.changed()).toBe(true);
    // The page as a reader finds it at each turn of the machine's timer, from the asking to the answer.
    const seen: { status: string; gold: number; changed: boolean }[] = [];
    let answered = false;
    const back = within(b.saves.open()).finally(() => { answered = true; });
    while (!answered) {
      seen.push({ status: b.saves.status(), gold: b.saves.account().gold, changed: b.saves.changed() });
      await turn();
    }
    expect((await back).status).toBe('saved');
    expect(b.saves.account().gold).toBe(33);
    expect(b.saves.changed()).toBe(false);
    // The return took more than one turn, so the middle of it was looked at.
    expect(seen.length).toBeGreaterThan(1);
    expect(seen.filter((at) => at.status !== 'cannotSave' && at.gold !== 33)).toEqual([]);
    // And while it holds that wallet it is the page in the changed state still: the banner's offers stand until the store is read.
    expect(seen.filter((at) => at.gold !== 33 && !at.changed)).toEqual([]);
  }, LONG);

  it('H7, "the complete current state" holds the ride: a blocked page rides the stored ride on in memory, past a checkpoint the store did not take; with no conflicting save, Retry save commits the wallet and the ride, the ride beside the last successful save and not over it (addendum 015, rule 4), in whichever place that save lay; the next launch is offered the ride as memory held it', async () => {
    /** The body of a record's text (`<check>.<count>.<body>`). */
    const bodyOf = (text: string): string => text.split('.').slice(2).join('.');
    const rides = (kept: Map<string, string>): [string, string][] => [...kept.entries()].filter(([key]) => key.startsWith('run.')).sort();
    const places = new Set<string>();
    for (const ride of [1, 2] as const) {
      const { store, web, door, b } = await blockedAtLaunch([1], ride);
      const read = b.saves.run();
      if (read.kind !== 'ready') throw new Error('The blocked page was offered no ride.');
      const stored = hashState(read.state);
      // The last successful save of the ride: the newest record of the name it stands under.
      const [lastKey, lastText] = rides(store.kept).reduce((best, at) => (Number(at[1].split('.')[1]) > Number(best[1].split('.')[1]) ? at : best));
      places.add(lastKey.slice(lastKey.lastIndexOf('.') + 1));
      b.sim = resumeSim(read.state, buildModules(), { data });
      b.sim.step([{ type: 'resume' }]);
      await b.ride(STRETCH);
      b.sim.step([{ type: 'background' }]);
      expect((await b.saves.checkpoint(b.sim.saved(), 'background')).saved).toBe(false);
      const held = hashState(b.sim.saved());
      expect(held).not.toBe(stored);
      door.failWrites = false;
      expect((await b.saves.retry()).saved).toBe(true);
      expect(b.saves.status()).toBe('saved');
      // Under this page's name: the last successful save as it was, and memory's ride beside it.
      const own = rides(store.kept).filter(([key]) => key.startsWith(`run.${store.kept.get('claim')!}.`));
      expect(own.length, `ride ${ride}`).toBe(2);
      expect(own.filter(([, text]) => bodyOf(text) === bodyOf(lastText)).length, `ride ${ride}`).toBe(1);
      b.tab.end();
      const next = await openPage(store.door(), web.tab());
      expect(next.saves.status()).toBe('saved');
      expect(next.saves.account().gold).toBe(11);
      const seen = next.saves.run();
      if (seen.kind !== 'ready') throw new Error('No ride was offered.');
      expect(hashState(seen.state)).toBe(held);
    }
    // The two cases are the two places: the last successful save lay in each of them once.
    expect(places.size).toBe(2);
  }, LONG);

  it('H7, a record of another ride beside the ride the account names is no conflict (addendum 015, rule 8): the blocked launch could not remove it; Retry save commits memory all the same, and the next launch shows the wallet of memory and the account\'s ride', async () => {
    const store = lastingStore();
    const web = browser();
    const first = await openPage(store.door(), web.tab());
    const rides = (): string[] => [...store.kept.keys()].filter((key) => key.startsWith('run.')).sort();
    // The first ride, saved twice (both places hold it), then settled; its newer record is kept aside.
    await first.begin();
    first.sim!.step([{ type: 'background' }]);
    expect((await first.saves.checkpoint(first.sim!.saved(), 'pick')).saved).toBe(true);
    const aside = rides().map((key) => [key, store.kept.get(key)!] as const);
    expect(aside.length).toBe(2);
    expect((await first.saves.settle(settlement(5))).paid).toBe(true);
    expect(rides()).toEqual([]);
    // The second ride, saved once: one place holds it. The first ride's newer record lies in the other place.
    first.sim = null;
    await first.begin();
    const begun = hashState(first.sim!.saved());
    const second = rides();
    expect(second.length).toBe(1);
    const stray = aside.find(([key]) => key !== second[0])!;
    store.kept.set(stray[0], stray[1]);
    first.tab.end();
    // The blocked launch: the account's ride is offered, and the stray stays (no write is taken).
    const door = faultyDoor(store.door());
    door.failWrites = true;
    const b = await openPage(door, web.tab());
    expect(b.saves.status()).toBe('cannotSave');
    const read = b.saves.run();
    if (read.kind !== 'ready') throw new Error('The blocked page was offered no ride.');
    expect(hashState(read.state)).toBe(begun);
    expect(rides().length).toBe(2);
    expect((await b.saves.changeAccount((draft) => { draft.gold = 11; })).saved).toBe(false);
    door.failWrites = false;
    expect((await b.saves.retry()).saved).toBe(true);
    expect(b.saves.status()).toBe('saved');
    b.tab.end();
    const next = await openPage(store.door(), web.tab());
    expect(next.saves.status()).toBe('saved');
    expect(next.saves.account().gold).toBe(11);
    const seen = next.saves.run();
    if (seen.kind !== 'ready') throw new Error('No ride was offered.');
    expect(hashState(seen.state)).toBe(begun);
  }, LONG);

  it('a page that cannot save when asked lets go all the same, shows the stored profile (H6; the lead, 11:44 PM MT, Dec 9: "the stored wallet shows") and keeps what the store lacks as a code, for the export (H7)', async () => {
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
    expect(a.saves.account().gold).toBe(1);
    expect(a.saves.exportCode()).toBe(b.saves.exportCode());
    expect(a.saves.temporaryExport()).toBe(exportCode({ ...b.saves.account(), gold: 2 }, rules));
  });

  it('OWED O1131, H7, "If shared progress changed while blocked, do not overwrite it automatically; offer export of temporary progress or return to the existing saved profile": a page that cannot save and never hears the asking learns that its claim was taken: it reads only, writes nothing, shows the stored profile and keeps what the store lacks as a code, for the export; opened again it holds the saved profile alone', async () => {
    const store = lastingStore();
    const web = browser();
    const door = faultyDoor(store.door());
    const a = await openPage(door, web.tab());
    await a.saves.changeAccount((draft) => { draft.gold = 1; });
    door.failWrites = true;
    expect((await a.saves.changeAccount((draft) => { draft.gold = 2; })).saved).toBe(false);
    expect(a.saves.status()).toBe('cannotSave');
    const b = await openPage(store.door(), web.tab());
    a.tab.sleep();
    expect(await unanswered(web, b.saves.takeOver())).toMatchObject({ status: 'saved' });
    expect(b.saves.account().gold).toBe(1);
    const after = whole(store.kept);
    await turn();
    expect(a.events).toEqual(['lost']);
    expect(a.saves.status()).toBe('elsewhere');
    // H6, "the last saved menu and settings": the stored wallet shows.
    expect(a.saves.account().gold).toBe(1);
    expect(a.saves.exportCode()).toBe(b.saves.exportCode());
    // What the banner promised (H7): the temporary progress is still there to export.
    expect(a.saves.temporaryExport()).toBe(exportCode({ ...b.saves.account(), gold: 2 }, rules));
    // H6: it changes the shared profile no more.
    expect((await a.saves.changeAccount((draft) => { draft.gold = 3; })).saved).toBe(false);
    expect(a.saves.account().gold).toBe(1);
    expect(a.saves.temporaryExport()).toBe(exportCode({ ...b.saves.account(), gold: 2 }, rules));
    expect(whole(store.kept)).toEqual(after);
    // "or return to the existing saved profile": the page opened again holds what the store holds, and no more.
    door.failWrites = false;
    expect((await a.saves.open()).status).toBe('elsewhere');
    expect(a.saves.account().gold).toBe(1);
    expect(a.saves.temporaryExport()).toBeNull();
    expect(whole(store.kept)).toEqual(after);
  }, LONG);

  it('OWED O1131, H7, the same found at a write: a page that cannot save and hears nothing of the taking, neither the asking nor the browser\'s word; its store answers again and Retry save finds the claim gone: nothing is written, the page reads only and shows the stored profile, and what the store lacks stays as a code', async () => {
    const store = lastingStore();
    const web = browser();
    const old = web.tab();
    const door = faultyDoor(old.sees(store.kept));
    const a = await openPage(door, old);
    await a.saves.changeAccount((draft) => { draft.gold = 1; });
    door.failWrites = true;
    expect((await a.saves.changeAccount((draft) => { draft.gold = 2; })).saved).toBe(false);
    expect(a.saves.status()).toBe('cannotSave');
    const b = await openPage(store.door(), web.tab());
    old.sleep();
    old.holdNews();
    expect(await unanswered(web, b.saves.takeOver())).toMatchObject({ status: 'saved' });
    expect(b.saves.account().gold).toBe(1);
    const after = whole(store.kept);
    await turn();
    // No word came: the page still stands under the banner, as it stood.
    expect(a.events).toEqual([]);
    expect(a.saves.status()).toBe('cannotSave');
    door.failWrites = false;
    expect(await a.saves.retry()).toEqual({ saved: false, why: 'held' });
    expect(a.events).toEqual(['lost']);
    expect(a.saves.status()).toBe('elsewhere');
    expect(a.saves.account().gold).toBe(1);
    expect(a.saves.temporaryExport()).toBe(exportCode({ ...b.saves.account(), gold: 2 }, rules));
    expect(whole(store.kept)).toEqual(after);
  }, LONG);

  it('OWED O1131, the bound: a page under the banner that holds nothing beyond the store has no temporary progress to export when its claim goes', async () => {
    const store = lastingStore();
    const web = browser();
    const door = faultyDoor(store.door());
    const a = await openPage(door, web.tab());
    await a.saves.changeAccount((draft) => { draft.gold = 1; });
    door.failWrites = true;
    expect((await a.saves.changeAccount((draft) => { draft.gold = 2; })).saved).toBe(false);
    expect((await a.saves.changeAccount((draft) => { draft.gold = 1; })).saved).toBe(false);
    expect(a.saves.status()).toBe('cannotSave');
    const b = await openPage(store.door(), web.tab());
    a.tab.sleep();
    expect(await unanswered(web, b.saves.takeOver())).toMatchObject({ status: 'saved' });
    await turn();
    expect(a.saves.status()).toBe('elsewhere');
    expect(a.saves.account().gold).toBe(1);
    expect(a.saves.temporaryExport()).toBeNull();
  }, LONG);

  it('OWED O1131, the bound: a page that could save has no temporary progress to export, though the write that found its claim gone held a change the store never took (H6: "fall back to the last successful save")', async () => {
    const store = lastingStore();
    const web = browser();
    const old = web.tab();
    const a = await openPage(old.sees(store.kept), old);
    await a.saves.changeAccount((draft) => { draft.gold = 1; });
    const b = await openPage(store.door(), web.tab());
    old.sleep();
    old.holdNews();
    expect(await unanswered(web, b.saves.takeOver())).toMatchObject({ status: 'saved' });
    const after = whole(store.kept);
    await turn();
    expect(a.saves.status()).toBe('saved');
    expect((await a.saves.changeAccount((draft) => { draft.gold = 5; })).saved).toBe(false);
    expect(a.events).toEqual(['lost']);
    expect(a.saves.status()).toBe('elsewhere');
    expect(a.saves.account().gold).toBe(1);
    expect(a.saves.temporaryExport()).toBeNull();
    expect(whole(store.kept)).toEqual(after);
  }, LONG);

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

  it('the guard at the write: the browser\'s one answer says whether this page holds the claim; a page whose claim was taken is told so by that answer while the word of the taking has not reached it', async () => {
    const web = browser();
    const a = web.tab();
    const b = web.tab();
    let told = 0;
    a.tabs.claim.onTaken(() => { told += 1; });
    // A page that holds no claim is told so without a question, and takes no lock of its own.
    expect(await a.tabs.claim.holds()).toBe(false);
    expect(web.locks()).toEqual([]);
    expect(await a.tabs.claim.take()).toBe(true);
    expect(await b.tabs.claim.take()).toBe(false);
    expect(await a.tabs.claim.holds()).toBe(true);
    expect(await b.tabs.claim.holds()).toBe(false);
    // The page knows itself by a lock of its own: the first name no page holds, taken once and kept.
    expect(web.locks()).toEqual([`${CLAIM}.page.0=0`, `${CLAIM}=0`]);
    expect(await a.tabs.claim.holds()).toBe(true);
    expect(web.locks()).toEqual([`${CLAIM}.page.0=0`, `${CLAIM}=0`]);
    // The answer is the browser's: a turn later, never in the task that asks.
    let answered = false;
    void a.tabs.claim.holds().then(() => { answered = true; });
    await Promise.resolve();
    expect(answered).toBe(false);
    await turn();
    expect(answered).toBe(true);

    // The claim is taken from the page, and the word of it is held back: in its own eyes it holds the claim.
    a.holdNews();
    const taking = b.tabs.claim.wait(REPLY_S);
    await turn();
    web.pass(REPLY_S);
    expect(await taking).toBe(true);
    await turn();
    expect(told).toBe(0);
    expect(await a.tabs.claim.holds()).toBe(false);
    expect(await b.tabs.claim.holds()).toBe(true);
    // The second page took the next name of the row; the first keeps its own while it lives.
    expect(web.locks()).toEqual([`${CLAIM}.page.0=0`, `${CLAIM}.page.1=1`, `${CLAIM}=1`]);
    a.news();
    await turn();
    expect(told).toBe(1);
    expect(await a.tabs.claim.holds()).toBe(false);
    // A page that let go holds nothing, and the next to take it does: also when it let go while the answer
    // was on its way, which still named it.
    b.freeze();
    const onItsWay = b.tabs.claim.holds();
    await turn();
    await turn();
    b.tabs.claim.release();
    await b.wake();
    expect(await onItsWay).toBe(false);
    await turn();
    expect(await b.tabs.claim.holds()).toBe(false);
    expect(await a.tabs.claim.take()).toBe(true);
    expect(await a.tabs.claim.holds()).toBe(true);
    expect(web.locks()).toEqual([`${CLAIM}.page.0=0`, `${CLAIM}.page.1=1`, `${CLAIM}=0`]);
  });

  it('the guard at the write, a browser that does not say: an answer that cannot be read, one that does not name the page\'s own lock, a refused question and a refused lock of its own all reject; a browser with no such question answers true', async () => {
    /** Locks that give every lock asked for, to one page, and answer the question as told. */
    const giving = (query?: () => Promise<unknown>, refuseOwn = { now: false }): { locks: WebLocks; names: string[] } => {
      const names: string[] = [];
      return {
        names,
        locks: {
          request(name, _options, callback) {
            if (name !== CLAIM && refuseOwn.now) return Promise.reject(new Error('refused'));
            names.push(name);
            return callback({});
          },
          ...(query === undefined ? {} : { query }),
        },
      };
    };
    const ME = 'page-me';
    const own = `${CLAIM}.page.0`;
    const answers: unknown[] = [
      null,
      {},
      { held: 'none' },
      { held: [{ name: CLAIM, clientId: ME }] },
      { held: [{ name: CLAIM, clientId: ME }, { name: own }] },
      { held: [null, { name: CLAIM, clientId: ME }, { name: own, clientId: 7 }] },
    ];
    for (const answer of answers) {
      const claim = webClaim(giving(() => Promise.resolve(answer)).locks, CLAIM);
      expect(await claim.take()).toBe(true);
      await expect(claim.holds()).rejects.toThrow('did not say');
    }
    // Read whole: the claim is this page's when one page holds both; another page's, or no page's, it is not.
    const reads: Array<[unknown, boolean]> = [
      [{ held: [{ name: own, clientId: ME }, { name: CLAIM, clientId: ME }] }, true],
      [{ held: [{ name: own, clientId: ME }, { name: CLAIM, clientId: 'page-other' }] }, false],
      [{ held: [{ name: own, clientId: ME }] }, false],
      [{ held: [{ name: own, clientId: ME }, { name: `${CLAIM}.page.1`, clientId: 'page-other' }, { name: CLAIM, clientId: 'page-other' }] }, false],
    ];
    for (const [answer, holds] of reads) {
      const claim = webClaim(giving(() => Promise.resolve(answer)).locks, CLAIM);
      expect(await claim.take()).toBe(true);
      expect(await claim.holds()).toBe(holds);
    }

    const refused = webClaim(giving(() => Promise.reject(new Error('no answer'))).locks, CLAIM);
    expect(await refused.take()).toBe(true);
    await expect(refused.holds()).rejects.toThrow('no answer');

    // The page's own lock refused: nothing is said; asked again at the next write, it is given.
    const refuseOwn = { now: true };
    const late = giving(() => Promise.resolve({ held: [{ name: own, clientId: ME }, { name: CLAIM, clientId: ME }] }), refuseOwn);
    const lateClaim = webClaim(late.locks, CLAIM);
    expect(await lateClaim.take()).toBe(true);
    await expect(lateClaim.holds()).rejects.toThrow('refused');
    refuseOwn.now = false;
    expect(await lateClaim.holds()).toBe(true);
    expect(await lateClaim.holds()).toBe(true);
    expect(late.names).toEqual([CLAIM, own]);

    // No such question: the token in the store is the only check, and no lock of the page's own is asked for.
    const bare = giving();
    const bareClaim = webClaim(bare.locks, CLAIM);
    expect(await bareClaim.holds()).toBe(false);
    expect(await bareClaim.take()).toBe(true);
    expect(await bareClaim.holds()).toBe(true);
    expect(bare.names).toEqual([CLAIM]);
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
