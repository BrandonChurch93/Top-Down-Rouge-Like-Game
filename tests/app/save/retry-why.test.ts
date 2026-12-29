// O1130: Retry save's answer says WHY it did not save, so the app can say the right thing under the banner
// `Progress cannot be saved` (game-plan/GAME-PLAN-exact-rules.md l.131, H7: "... Retry save ... If shared
// progress changed while blocked, do not overwrite it automatically; offer export of temporary progress or
// return to the existing saved profile"). One clause, one test. The three answers:
//   shut   the store still does not answer, or a write to it failed: the banner stays as it is.
//   moved  the store answers and the profile in it is not the one this page last knew: nothing is written;
//          the offers are H7's (the export of what memory holds, or the return to the stored profile).
//   held   the profile is not this page's to write: another page holds the claim or has written it since
//          (H6, l.129), this page's loop has stopped, or the store holds a record this build may not replace
//          (H9, l.135). A Retry save has nothing to do here; the page's other notice speaks.
// An answer that saved carries no reason.
import { describe, expect, it, vi } from 'vitest';
import { createSaves, keysOf } from '../../../src/app/save/index';
import type { SaveDoor, WriterClaim } from '../../../src/app/save/index';
import { faultyDoor, lastingStore, newRide, rideOn } from './kit';
import { LONG, browser, openPage, rules, turn, within } from './web';

// THE TIME LIMIT of every test of this file is LONG, a number of its own (the lead's rule 1 of Dec 4, 2026,
// 1:22 AM MT; tests/app/save/web.ts): none stands on vitest's own.
vi.setConfig({ testTimeout: LONG });

const whole = (kept: Map<string, string>): string[] => [...kept.entries()].map(([k, v]) => `${k}=${v}`).sort();

// Wait for the doorway itself, not a guess at how many turns a save takes.
function barrier() {
  let enter!: () => void;
  let release!: () => void;
  const entered = new Promise<void>((resolve) => { enter = resolve; });
  const released = new Promise<void>((resolve) => { release = resolve; });
  return {
    wait() { enter(); return released; },
    untilEntered(retry: Promise<unknown>) {
      return Promise.race([entered, retry.then(() => { throw new Error('Retry ended before reaching the doorway'); })]);
    },
    release,
  };
}

describe('O1130: Retry save says why it did not save (exact-rules H7, l.131)', () => {
  it('a successful probe is not a kept checkpoint: Retry stays cannotSave through write and readback', async () => {
    const store = lastingStore();
    const inner = store.door();
    const rejected = barrier();
    const writing = barrier();
    const checking = barrier();
    let alternate: string | undefined;
    let attempts = 0;
    let probes = 0;
    const door: SaveDoor = {
      ...inner,
      async write(key, text) {
        if (key === alternate) {
          attempts++;
          if (attempts === 2) await rejected.wait();
          if (attempts <= 2) throw new Error('No room for the checkpoint');
          await writing.wait();
        }
        await inner.write(key, text);
      },
      async read(key) {
        if (key === alternate && attempts === 3) await checking.wait();
        return inner.read(key);
      },
      async remove(key) {
        await inner.remove(key);
        if (key === 'probe') probes++;
      },
    };
    const saves = createSaves({ door, rules });
    expect((await saves.open()).status).toBe('saved');
    const ride = newRide();
    const begun = await saves.beginRun(ride.saved());
    expect(begun.saved).toBe(true);
    const start = saves.run();
    expect(start).toMatchObject({ kind: 'ready', runId: begun.runId, why: 'rideStart' });
    const kept = whole(store.kept);
    alternate = keysOf('run').find((key) => !store.kept.has(key));
    expect(alternate).toBeDefined();
    rideOn(ride, 0, 3);
    const next = ride.saved();
    expect((await saves.checkpoint(next, 'pause')).saved).toBe(false);
    expect(saves.status()).toBe('cannotSave');
    expect(attempts).toBe(1);

    const failed = saves.retry();
    await rejected.untilEntered(failed);
    const atRejection = saves.status();
    rejected.release();
    expect(await failed).toEqual({ saved: false, why: 'shut' });
    expect(saves.status()).toBe('cannotSave');
    expect(whole(store.kept)).toEqual(kept);
    expect(saves.run()).toEqual(start);

    const retried = saves.retry();
    await writing.untilEntered(retried);
    const atWrite = saves.status();
    writing.release();
    await checking.untilEntered(retried);
    const atReadback = saves.status();
    const beforeVerification = saves.run();
    checking.release();
    expect(await retried).toEqual({ saved: true });
    expect(probes).toBe(3); // launch and both retries
    expect(attempts).toBe(3);
    expect(beforeVerification).toEqual(start);
    expect(saves.status()).toBe('saved');
    const reopened = await createSaves({ door: store.door(), rules }).open();
    expect(reopened.run).toMatchObject({ kind: 'ready', runId: begun.runId, why: 'pause' });
    if (reopened.run.kind !== 'ready') throw new Error('The checkpoint was not readable');
    expect(JSON.stringify(reopened.run.state)).toBe(JSON.stringify(next));
    expect(saves.run()).toEqual(reopened.run);
    expect([atRejection, atWrite, atReadback]).toEqual(['cannotSave', 'cannotSave', 'cannotSave']);
  });

  // H7: writing a pause is not the same as keeping a later hiding. Exercise both
  // routes back from cannotSave: a probe, or a real write without a working probe.
  async function keepPause(attempt: 'retry' | 'failed probe' | 'checkpoint', hide: boolean) {
    const store = lastingStore();
    const inner = store.door();
    const writing = barrier();
    const writes: string[] = [];
    let probes = 0;
    let alternate: string | undefined;
    const door: SaveDoor = {
      ...inner,
      async write(key, text) {
        if (key === 'probe') {
          probes++;
          if (attempt === 'failed probe' && probes === 2) throw new Error('Probe refused');
        } else if (alternate !== undefined) {
          writes.push(key);
          if (key === alternate && writes.length === 1) throw new Error('No room for the pause');
          if (key === alternate && writes.length === 2) await writing.wait();
        }
        await inner.write(key, text);
      },
    };
    const saves = createSaves({ door, rules });
    expect((await saves.open()).status).toBe('saved');
    const ride = newRide();
    const begun = await saves.beginRun(ride.saved());
    expect(begun.saved).toBe(true);
    const slots = keysOf('run');
    const first = slots.find(key => store.kept.has(key));
    alternate = slots.find(key => !store.kept.has(key));
    expect(first).toBeDefined();
    expect(alternate).toBeDefined();
    const before = whole(store.kept);
    rideOn(ride, 0, 3);
    ride.step([{ type: 'pause' }]); // saved() returns the last actual checkpoint, not the live state.
    const pause = ride.saved();
    const pauseText = JSON.stringify(pause);
    expect((await saves.checkpoint(pause, 'pause')).saved).toBe(false);
    expect(saves.status()).toBe('cannotSave');
    expect(writes).toEqual([alternate]);

    const saving = attempt === 'checkpoint' ? saves.checkpoint(pause, 'pause') : saves.retry();
    await writing.untilEntered(saving);
    const atWrite = saves.status();
    const tries = probes;
    // Addendum 015 rule 1: the hidden page pauses but writes nothing while blocked.
    // Release before awaiting either answer, even if leave unexpectedly queues.
    if (hide) {
      ride.step([{ type: 'resume' }]);
      rideOn(ride, 5, 2);
      ride.step([{ type: 'background' }]);
    }
    const hidden = ride.saved();
    const hiddenText = JSON.stringify(hidden);
    const leaving = hide ? saves.leave(hidden, 'background') : null;
    const atHiding = whole(store.kept);
    writing.release();
    const [answer, left] = await Promise.all([saving, leaving]);
    const status = saves.status();
    expect(tries).toBe(attempt === 'checkpoint' ? 1 : 2);
    expect(atWrite).toBe('cannotSave');
    expect(atHiding).toEqual(before);
    expect(writes).toEqual([alternate, alternate]);

    async function readBack(why: string, expected: string) {
      const kept = whole(store.kept);
      const opened = await createSaves({ door: store.door(), rules }).open();
      expect(opened.run).toMatchObject({ kind: 'ready', runId: begun.runId, why });
      if (opened.run.kind !== 'ready') throw new Error('The checkpoint was not readable');
      expect(JSON.stringify(opened.run.state)).toBe(expected);
      expect(whole(store.kept)).toEqual(kept);
    }
    await readBack('pause', pauseText);
    if (!hide) {
      expect(answer).toEqual({ saved: true });
      expect(status).toBe('saved');
      return;
    }
    expect(hidden.clock.tick).toBeGreaterThan(pause.clock.tick);
    expect(hiddenText).not.toBe(pauseText);
    expect(left).toEqual({ saved: false });
    expect(await saves.retry()).toEqual({ saved: true });
    expect(writes).toEqual([alternate, alternate, first]);
    expect(saves.status()).toBe('saved');
    await readBack('background', hiddenText);
    const refused = attempt === 'checkpoint' ? { saved: false } : { saved: false, why: 'shut' };
    expect({ answer, status }).toEqual({ answer: refused, status: 'cannotSave' });
  }

  it('Retry with a successful probe still owes a hiding received during the pause write', () => keepPause('retry', true));
  it('Retry with a failed probe still owes a hiding received during the pause write', () => keepPause('failed probe', true));
  it('an ordinary checkpoint while blocked still owes a hiding received during its write', () => keepPause('checkpoint', true));
  it('a failed probe does not prevent recovery when the pause write keeps everything', () => keepPause('failed probe', false));

  it('a loaded profile with nothing pending recovers on a successful probe, not a failed one', async () => {
    const store = lastingStore();
    const first = createSaves({ door: store.door(), rules });
    await first.open();
    expect((await first.changeAccount((draft) => { draft.gold = 9; })).saved).toBe(true);
    const kept = whole(store.kept);
    const door = faultyDoor(store.door());
    door.failWrites = true;
    const saves = createSaves({ door, rules });
    expect(await saves.open()).toMatchObject({ status: 'cannotSave', local: 'loaded' });
    expect(await saves.retry()).toEqual({ saved: false, why: 'shut' });
    expect(saves.status()).toBe('cannotSave');
    door.failWrites = false;
    expect(await saves.retry()).toEqual({ saved: true });
    expect(saves.status()).toBe('saved');
    expect(saves.account().gold).toBe(9);
    expect(whole(store.kept)).toEqual(kept);
  });

  it('shut: the store still takes no write; and the answer that saved carries no reason', async () => {
    const store = lastingStore();
    const door = faultyDoor(store.door());
    const saves = createSaves({ door, rules });
    await saves.open();
    door.failWrites = true;
    expect((await saves.changeAccount((draft) => { draft.gold = 9; })).saved).toBe(false);
    expect(saves.status()).toBe('cannotSave');
    expect(await saves.retry()).toEqual({ saved: false, why: 'shut' });
    door.failWrites = false;
    expect(await saves.retry()).toEqual({ saved: true });
  });

  it('shut: a store that could not be read at launch and still cannot be read', async () => {
    const store = lastingStore();
    const door = faultyDoor(store.door());
    door.failReads = true;
    const saves = createSaves({ door, rules });
    expect(await saves.open()).toMatchObject({ status: 'cannotSave', local: 'unreachable' });
    expect(await saves.retry()).toEqual({ saved: false, why: 'shut' });
  });

  it('shut: a page among others whose store still takes no write asks for no claim', async () => {
    const store = lastingStore();
    const web = browser();
    const door = faultyDoor(store.door());
    door.failWrites = true;
    const b = await openPage(door, web.tab());
    expect(b.saves.status()).toBe('cannotSave');
    expect(await b.saves.retry()).toEqual({ saved: false, why: 'shut' });
    expect(web.holder()).toBeNull();
  });

  it('moved: a store that could not be read at launch answers now and holds a profile this page never read', async () => {
    const store = lastingStore();
    const first = createSaves({ door: store.door(), rules });
    await first.open();
    await first.changeAccount((draft) => { draft.gold = 11; });
    const door = faultyDoor(store.door());
    door.failReads = true;
    const saves = createSaves({ door, rules });
    expect(await saves.open()).toMatchObject({ status: 'cannotSave', local: 'unreachable' });
    await saves.changeAccount((draft) => { draft.gold = 1; });
    door.failReads = false;
    const stored = whole(store.kept);
    expect(saves.changed()).toBe(false);
    expect(await saves.retry()).toEqual({ saved: false, why: 'moved' });
    expect(whole(store.kept)).toEqual(stored);
    // The page stays one that cannot save, with what it holds, and says the stored profile changed (the lead's
    // sb47 of Dec 11, 2026, 1:06 AM MT: "It stays a page that cannot save and keeps what it holds in memory").
    expect(saves.status()).toBe('cannotSave');
    expect(saves.changed()).toBe(true);
    expect(saves.account().gold).toBe(1);
    expect(saves.temporaryExport()).toBeNull();
    // Nothing the page does in memory after it is written over the profile it never read.
    expect((await saves.changeAccount((draft) => { draft.gold = 2; })).saved).toBe(false);
    expect(whole(store.kept)).toEqual(stored);
    expect(saves.status()).toBe('cannotSave');
    expect(await saves.retry()).toEqual({ saved: false, why: 'moved' });
    expect(whole(store.kept)).toEqual(stored);
    // The return to the saved profile is the store read again: what the page held is dropped.
    expect(await saves.open()).toMatchObject({ status: 'saved', local: 'loaded' });
    expect(saves.changed()).toBe(false);
    expect(saves.account().gold).toBe(11);
    expect((await saves.changeAccount((draft) => { draft.gold = 12; })).saved).toBe(true);
  });

  it.each([false, true])('Retry with a tab claim only repairs the damage shown before reset (changed: %s)', async changed => {
    const store = lastingStore();
    const web = browser();
    const door = faultyDoor(store.door());
    const key = keysOf('account')[1]!;
    store.kept.set(key, 'interrupted copy');
    door.failWrites = true;
    const page = await openPage(door, web.tab());
    expect(page.saves.local()).toBe('invalid');
    expect((await page.saves.reset()).saved).toBe(false);
    await page.saves.changeAccount(draft => { draft.gold = 21; });
    if (changed) store.kept.set(key, 'different contents');
    const before = whole(store.kept);
    door.failWrites = false;
    const retry = await page.saves.retry();
    if (changed) {
      expect(retry).toEqual({ saved: false, why: 'moved' });
      expect(web.holder()).toBeNull();
      expect(whole(store.kept)).toEqual(before);
      expect(page.saves.account().gold).toBe(21);
    } else {
      expect(retry).toEqual({ saved: true });
      page.tab.end();
      const next = await openPage(store.door(), web.tab());
      expect(next.saves.local()).toBe('loaded');
      expect(next.saves.account().gold).toBe(21);
    }
  });

  it('Load saved releases its claim on a late read failure without writing the paused ride on hide', async () => {
    const store = lastingStore();
    const web = browser();
    const door = faultyDoor(store.door());
    door.failWrites = true;
    const waiting = barrier();
    const read = door.read;
    let interrupt = false;
    let readingProfile = false;
    door.read = async key => {
      if (interrupt && key === 'device') readingProfile = true;
      if (interrupt && readingProfile && key.startsWith('run.')) {
        await waiting.wait();
        throw new Error('The last record is unavailable');
      }
      return read(key);
    };
    const page = await openPage(door, web.tab());
    await page.saves.changeAccount(draft => { draft.gold = 11; });
    await page.begin();
    const temporary = page.saves.exportCode();
    const other = await openPage(store.door(), web.tab());
    await other.saves.changeAccount(draft => { draft.gold = 22; });
    const saved = await other.saves.beginRun(newRide(54).saved());
    expect(saved.saved).toBe(true);
    other.tab.end();
    door.failWrites = false;
    expect(await page.saves.retry()).toEqual({ saved: false, why: 'moved' });

    interrupt = true;
    const opening = page.saves.open();
    await waiting.untilEntered(opening);
    const holder = web.holder();
    const during = page.saves.exportCode();
    const atClaim = whole(store.kept);
    const hide = page.saves.leave(page.sim!.saved(), 'background');
    await turn();
    waiting.release();
    expect(await opening).toMatchObject({ local: 'unreachable', status: 'cannotSave' });
    expect(await hide).toEqual({ saved: false });
    expect(holder).not.toBeNull();
    expect(during).toBe(temporary);
    expect(web.holder()).toBeNull();
    expect(whole(store.kept)).toEqual(atClaim);
    expect(page.saves.changed()).toBe(true);
    expect(page.saves.exportCode()).toBe(temporary);
    expect(page.saves.hasRun()).toBe(true);
    expect(page.events).toEqual([]);

    interrupt = false;
    expect(await page.saves.open()).toMatchObject({ status: 'saved', local: 'loaded', run: { kind: 'ready', runId: saved.runId } });
    expect(page.saves.account().gold).toBe(22);
    expect(page.saves.changed()).toBe(false);
  });

  it('moved: another page had the profile while this one was blocked, changed the wallet and is gone', async () => {
    const store = lastingStore();
    const web = browser();
    const first = await openPage(store.door(), web.tab());
    expect((await first.saves.changeAccount((draft) => { draft.gold = 1; })).saved).toBe(true);
    first.tab.end();
    const door = faultyDoor(store.door());
    door.failWrites = true;
    const b = await openPage(door, web.tab());
    expect(b.saves.status()).toBe('cannotSave');
    expect((await b.saves.changeAccount((draft) => { draft.gold = 11; })).saved).toBe(false);
    const c = await openPage(store.door(), web.tab());
    expect((await c.saves.changeAccount((draft) => { draft.gold = 22; })).saved).toBe(true);
    c.tab.end();
    door.failWrites = false;
    const stored = whole(store.kept);
    expect(await b.saves.retry()).toEqual({ saved: false, why: 'moved' });
    expect(whole(store.kept)).toEqual(stored);
    expect(web.holder()).toBeNull();
    // No other page lives: this one is not a page beside one that writes (H6), it still cannot save (H7).
    expect(b.saves.status()).toBe('cannotSave');
    expect(b.saves.changed()).toBe(true);
    expect(b.saves.account().gold).toBe(11);
  });

  // RULED A FAULT (the lead, Dec 10, 2026, 2:39 PM MT, fault 3a; MEASURED on a built page by the tools builder,
  // 4:02 PM MT: "with the other tab still OPEN, Retry leaves Progress cannot be saved, no Take over"). Until
  // then this clause asked that the page stayed 'cannotSave' with its own wallet: under a Retry that could
  // never save while the other page lives, and with no way to the stored profile. It asks now what every page
  // beside the one that writes is (H6, l.129): it reads only and shows the stored profile, what it held is the
  // temporary code (H7, l.131), and Take over is the return.
  it('held: the store answers again and another page holds the claim: the page reads only on the stored profile, keeps what it held as the temporary code, and Take over is the return', async () => {
    const store = lastingStore();
    const web = browser();
    const doors = [faultyDoor(store.door()), faultyDoor(store.door())];
    for (const door of doors) door.failWrites = true;
    const b = await openPage(doors[0]!, web.tab());
    const c = await openPage(doors[1]!, web.tab());
    expect(b.saves.status()).toBe('cannotSave');
    expect(c.saves.status()).toBe('cannotSave');
    expect((await b.saves.changeAccount((draft) => { draft.gold = 2; })).saved).toBe(false);
    expect((await c.saves.changeAccount((draft) => { draft.gold = 3; })).saved).toBe(false);
    for (const door of doors) door.failWrites = false;
    expect(await b.saves.retry()).toEqual({ saved: true });
    const stored = whole(store.kept);
    const code = c.saves.exportCode();
    expect(c.events).toEqual([]);
    expect(await c.saves.retry()).toEqual({ saved: false, why: 'held' });
    await turn();
    expect(whole(store.kept)).toEqual(stored);
    expect(c.saves.status()).toBe('elsewhere');
    expect(c.saves.account().gold, 'the stored wallet shows').toBe(2);
    expect(c.saves.temporaryExport()).toBe(code);
    expect(c.saves.previewCode(code)).toMatchObject({ ok: true, preview: { gold: 3 } });
    expect(c.events, 'told once').toEqual(['lost']);
    // Asked again it is any page that reads only: held, and told no second time.
    expect(await c.saves.retry()).toEqual({ saved: false, why: 'held' });
    await turn();
    expect(c.events).toEqual(['lost']);
    // The return: the page that writes lets go when asked.
    expect((await within(c.saves.takeOver())).status).toBe('saved');
    expect(b.saves.status()).toBe('elsewhere');
    expect(c.saves.account().gold).toBe(2);
    expect(c.saves.temporaryExport()).toBeNull();
  });

  it('held: the browser gives the claim and says at the taking that it is not this page\'s', async () => {
    const store = lastingStore();
    const web = browser();
    const door = faultyDoor(store.door());
    door.failWrites = true;
    const tab = web.tab();
    const claim: WriterClaim = { ...tab.tabs.claim, holds: () => Promise.resolve(false) };
    const c = await openPage(door, { ...tab, tabs: { ...tab.tabs, claim } });
    expect(c.saves.status()).toBe('cannotSave');
    door.failWrites = false;
    const stored = whole(store.kept);
    expect(await c.saves.retry()).toEqual({ saved: false, why: 'held' });
    expect(whole(store.kept)).toEqual(stored);
    expect(web.holder()).toBeNull();
  });

  it('held: a page that reads only, the profile being another page\'s', async () => {
    const store = lastingStore();
    const web = browser();
    const a = await openPage(store.door(), web.tab());
    expect(a.saves.status()).toBe('saved');
    const b = await openPage(store.door(), web.tab());
    expect(b.saves.status()).toBe('elsewhere');
    expect(await b.saves.retry()).toEqual({ saved: false, why: 'held' });
  });

  it('held: a page whose loop has stopped', async () => {
    const store = lastingStore();
    const saves = createSaves({ door: store.door(), rules });
    await saves.open();
    saves.halt();
    expect(await saves.retry()).toEqual({ saved: false, why: 'held' });
  });

  it('held: the store holds a record this build may not read, which is not replaced (H9, l.135)', async () => {
    const store = lastingStore();
    const first = createSaves({ door: store.door(), rules });
    await first.open();
    await first.changeAccount((draft) => { draft.gold = 11; });
    // Every record of the store is cut short: none reads whole.
    for (const [key, text] of [...store.kept]) store.kept.set(key, text.slice(0, -2));
    const stored = whole(store.kept);
    const saves = createSaves({ door: store.door(), rules });
    expect(await saves.open()).toMatchObject({ local: 'invalid' });
    await saves.changeAccount((draft) => { draft.gold = 1; });
    expect(await saves.retry()).toEqual({ saved: false, why: 'held' });
    expect(whole(store.kept)).toEqual(stored);
  });

  it('held: a write of the retry finds the profile written by another page since', async () => {
    const store = lastingStore();
    const one = createSaves({ door: store.door(), rules });
    await one.open();
    await one.changeAccount((draft) => { draft.gold = 1; });
    const door = faultyDoor(store.door());
    const two = createSaves({ door, rules });
    await two.open();
    door.failWrites = true;
    expect((await two.changeAccount((draft) => { draft.gold = 2; })).saved).toBe(false);
    expect(two.status()).toBe('cannotSave');
    await one.changeAccount((draft) => { draft.gold = 20; });
    door.failWrites = false;
    const stored = whole(store.kept);
    expect(await two.retry()).toEqual({ saved: false, why: 'held' });
    expect(two.status()).toBe('elsewhere');
    expect(whole(store.kept)).toEqual(stored);
  });
});
